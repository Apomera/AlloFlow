// ═══════════════════════════════════════════════════════
// stem_tool_stewardship.js — Maine Stewardship Campaigns hub
// Cross-campaign launcher and progress dashboard. Surfaces all five
// environmental campaigns (Cultural Mosaic, Conservation Manager,
// Outbreak Response, Watershed Steward, Climate Policy Pathways) as
// one cohesive offering with state inspection, navigation, and
// cross-campaign mastery achievements.
// ═══════════════════════════════════════════════════════

// Defensive StemLab guard
window.StemLab = window.StemLab || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.StemLab.isRegistered && window.StemLab.isRegistered('stewardshipHub'))) {
(function() {
  'use strict';

  // ── Reduced motion CSS ──
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-stem-motion-reduce-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-stem-motion-reduce-css';
    st.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }';
    document.head.appendChild(st);
  })();

  // ── The five campaigns and their navigation targets ──
  // Each entry knows how to read its own state out of labToolData and
  // how to navigate the user into the right tool + tab/mode.
  var CAMPAIGNS = [
    {
      id: 'mosaic', label: 'Cultural Mosaic', icon: '🧩', color: '#15803d',
      hostTool: 'fireEcology', toolDataKey: 'fireEcology', stateField: 'mosaic',
      tabField: 'tab', tabValue: 'mosaic',
      scale: '8 years · 7 zones', mechanic: 'Fire-return intervals',
      desc: 'Steward a Wabanaki territory in Maine. Six stewardship techniques, seasonal cycles (Sigwan-Nipon and Toqaq-Pun), and the cultural craft of mosaic burning.',
      yearField: 'year', maxYearsField: 'maxYears', defaultMaxYears: 8,
      outcomeField: 'finalOutcome'
    },
    {
      id: 'conserve', label: 'Conservation Manager', icon: '🌲', color: '#16a34a',
      hostTool: 'ecosystem', toolDataKey: 'ecosystem', stateField: 'conserve',
      tabField: 'tab', tabValue: 'conserve',
      scale: '10 years · 6 species', mechanic: 'Trophic cascades',
      desc: 'Manage a Maine ecosystem across 10 years. Six species with population, habitat, and public support metrics tied together by trophic-cascade feedback rules.',
      yearField: 'year', maxYearsField: 'maxYears', defaultMaxYears: 10,
      outcomeField: 'finalOutcome'
    },
    {
      id: 'outbreak', label: 'Outbreak Response', icon: '🏥', color: '#0ea5e9',
      hostTool: 'epidemicSim', toolDataKey: 'epidemicSim', stateField: 'outbreak',
      tabField: 'tab', tabValue: 'outbreak',
      scale: '26 weeks · 4 demographics', mechanic: 'Trust feedback loops',
      desc: 'You are the County Public Health Officer in Maine. 26 weeks of decisions across four demographic groups, with hospital strain, trust, and vaccine uptake tied together.',
      yearField: 'week', maxYearsField: 'maxWeeks', defaultMaxYears: 26,
      outcomeField: 'finalOutcome'
    },
    {
      id: 'steward', label: 'Watershed Steward', icon: '💧', color: '#0ea5e9',
      hostTool: 'waterCycle', toolDataKey: 'waterCycle', stateField: 'steward',
      tabField: 'wcMode', tabValue: 'steward',     // Water Cycle uses wcMode, not tab
      scale: '10 years · 6 components', mechanic: 'Hydrological cascades',
      desc: 'Watershed Coordinator for a central Maine river system. Six watershed components (headwaters, mainstem, beaver wetlands, buffers, ag, suburban) and 10 years of decisions.',
      yearField: 'year', maxYearsField: 'maxYears', defaultMaxYears: 10,
      outcomeField: 'finalOutcome'
    },
    {
      id: 'pathway', label: 'Climate Policy Pathways', icon: '🗺️', color: '#15803d',
      hostTool: 'climateExplorer', toolDataKey: 'climateExplorer', stateField: 'pathway',
      tabField: 'tab', tabValue: 'pathways',
      scale: '40 years · 6 sectors', mechanic: 'Inter-sector policy feedback',
      desc: 'Maine\'s lead climate strategist, 2025 to 2065 in 5-year periods. Six policy sectors (grid, transport, buildings, working lands, adaptation, justice) tied by feedback rules.',
      yearField: 'year', maxYearsField: 'maxYears', defaultMaxYears: 8,
      outcomeField: 'finalOutcome'
    }
  ];

  // ── Read campaign state out of labToolData ──
  function readCampaignState(labToolData, campaign) {
    if (!campaign || typeof campaign !== 'object') return { status: 'notStarted', phase: null, year: 0, maxYears: 10, outcome: null, difficulty: null };
    var rawSlot = labToolData && typeof labToolData === 'object' && !Array.isArray(labToolData) ? labToolData[campaign.toolDataKey] : null;
    var slot = (rawSlot && typeof rawSlot === 'object' && !Array.isArray(rawSlot)) ? rawSlot : {};
    var rawState = slot[campaign.stateField];
    var state = (rawState && typeof rawState === 'object' && !Array.isArray(rawState)) ? rawState : null;
    if (!state) return { status: 'notStarted', phase: null, year: 0, maxYears: campaign.defaultMaxYears, outcome: null, difficulty: null };
    var phase = typeof state.phase === 'string' ? state.phase : 'setup';
    var year = (typeof state[campaign.yearField] === 'number' && isFinite(state[campaign.yearField])) ? state[campaign.yearField] : 0;
    var maxYears = (typeof state[campaign.maxYearsField] === 'number' && isFinite(state[campaign.maxYearsField]) && state[campaign.maxYearsField] > 0) ? state[campaign.maxYearsField] : campaign.defaultMaxYears;
    var rawOutcome = state[campaign.outcomeField];
    var outcome = (rawOutcome && typeof rawOutcome === 'object' && !Array.isArray(rawOutcome)) ? rawOutcome : null;
    var status;
    if (phase === 'setup') status = 'notStarted';
    else if (phase === 'debrief' && outcome) status = 'complete';
    else status = 'inProgress';
    return { status: status, phase: phase, year: year, maxYears: maxYears, outcome: outcome, difficulty: typeof state.difficulty === 'string' ? state.difficulty : null, seed: typeof state.seed === 'string' ? state.seed : null };
  }

  function statusLabel(status) {
    if (status === 'notStarted') return 'Not started';
    if (status === 'inProgress') return 'In progress';
    if (status === 'complete') return 'Complete';
    return status;
  }
  function stewardshipAccent(color) { return ({ '#15803d': '#86efac', '#166534': '#86efac', '#a855f7': '#d8b4fe', '#dc2626': '#fca5a5', '#ef4444': '#fca5a5' })[color] || color; }
  function statusColor(status) {
    if (status === 'notStarted') return '#94a3b8';
    if (status === 'inProgress') return '#fbbf24';
    if (status === 'complete') return '#86efac';
    return '#94a3b8';
  }

  // ── Cross-campaign mastery achievements ──
  var STEWARDSHIP_TIERS = [
    { id: 'apprentice',   label: 'Stewardship Apprentice',   minComplete: 1,  icon: '🌱', desc: 'Complete one campaign or scenario.' },
    { id: 'practitioner', label: 'Stewardship Practitioner', minComplete: 3,  icon: '🌿', desc: 'Complete three campaigns or scenarios.' },
    { id: 'regional',     label: 'Regional Specialist',      minComplete: 5,  icon: '🏆', desc: 'Complete five — for example all Maine anchors, or one from each of the five mechanic families.' },
    { id: 'global',       label: 'Cross-Region Steward',     minComplete: 8,  icon: '🌍', desc: 'Complete eight — including cross-region scenarios from at least three mechanic families.' },
    { id: 'multiregion',  label: 'Multi-Region Steward',     minComplete: 12, icon: '🪶', desc: 'Complete twelve — both Maine and at least one cross-region scenario from each of the five mechanic families.' },
    { id: 'grandmaster',  label: 'Stewardship Grandmaster',  minComplete: 15, requireTopTier: true, icon: '🌟', desc: 'Complete all fifteen with top-tier outcomes.' }
  ];

  function isTopTier(outcome) {
    if (!outcome) return false;
    var t = outcome.tier;
    // Each campaign uses a different best-tier label
    return t === 'excellent' || t === 'mastery' || t === 'recovery' || t === 'netzero';
  }

  // ── Cross-campaign synthesis patterns ──
  // Each pattern is a structural insight that shows up across multiple
  // campaigns. When the student has completed 2+ campaigns the panel
  // surfaces the patterns where at least one pair of completed campaigns
  // both participate.
  var SYNTHESIS_PATTERNS = [
    {
      id: 'loadBearingSupport',
      title: 'The "support" metric is load-bearing in every campaign',
      campaigns: ['conserve', 'outbreak', 'steward', 'pathway'],
      insight: 'Public support is not a flavor metric. In Conservation Manager, wolf support gates reintroduction. In Outbreak Response, working-age trust below 40 triggers vaccine refusal. In Watershed Steward, low support stalls dam removal. In Climate Pathways, the entire policy pathway collapses if climate-justice support drops below 40. In every campaign with a population, the social contract is structural to the science.'
    },
    {
      id: 'foundationalEquity',
      title: 'Equity / community is the foundation, not the topping',
      campaigns: ['mosaic', 'conserve', 'outbreak', 'pathway'],
      insight: 'Cultural Mosaic centers Wabanaki stewardship as the primary practice, not as a bolt-on. Conservation Manager makes public support load-bearing for any intervention. Outbreak Response\'s equity-PHO badge requires elderly vaccination AND maintained trust. Climate Pathways has an entire policy sector dedicated to Climate Justice with a feedback rule that drags every other sector down if you neglect it. Equity is upstream of effectiveness, not a moral add-on.'
    },
    {
      id: 'keystoneCascades',
      title: 'Keystone entities trigger cascade effects across the system',
      campaigns: ['conserve', 'steward', 'pathway'],
      insight: 'Wolves suppress deer which lets forests recover (Conservation Manager). Beaver wetlands raise water tables which cool streams which feed brook trout (Watershed Steward). Clean grid unlocks transportation and building electrification (Climate Pathways). One healthy keystone entity changes the math everywhere downstream. Identifying YOUR keystone is the first move in each campaign.'
    },
    {
      id: 'doNothingNotNeutral',
      title: 'Do-nothing is not neutral; it has a trajectory',
      campaigns: ['mosaic', 'conserve', 'outbreak', 'steward', 'pathway'],
      insight: 'Every campaign\'s do-nothing baseline shows a system drift. Mosaic land degrades. Deer hyperabundance ruins habitats. Pandemics burn through populations. Watersheds slip into ag-runoff dominance. Climate sectors decarbonize partially via market forces alone but adaptation and equity collapse. The choice is never "act vs do nothing"; it is "actively steward vs passively allow whatever direction the system already wants to go."'
    },
    {
      id: 'timeLagsMatter',
      title: 'Time lags determine which early moves matter most',
      campaigns: ['mosaic', 'conserve', 'pathway'],
      insight: 'Cultural Mosaic\'s coppice work pays off in basket splints years later. Conservation Manager\'s wolf reintroduction requires 2 to 4 years of habitat protection and support building first. Climate Pathways\' clean grid feedback rule only fires when grid decarb crosses 70, which can take 3 to 4 periods to set up. The campaigns reward strategists who play the long game.'
    },
    {
      id: 'wabanakiSafeFraming',
      title: 'AI features carry the same hard-constrained framing',
      campaigns: ['mosaic', 'conserve', 'outbreak', 'steward', 'pathway'],
      insight: 'The AI Reading feature in every campaign is built with the same hard constraints: never claim to be a Wabanaki person, never claim to be a real practitioner (PHO / wildlife biologist / watershed coordinator / climate strategist), never invent quotes, never invoke sacred or ceremonial claims, never romanticize. The visible disclaimer in every campaign points to Wabanaki-led organizations and agencies for authoritative voice. This is not a code-reuse pattern; it is a deliberate stance about who has authority to speak about real people and real practice.'
    }
  ];

  // ════════════════════════════════════════════════════════════
  // ── Scenarios Library: non-Maine case studies, fully playable ──
  // ════════════════════════════════════════════════════════════
  // Each family (fire/conservation/outbreak/watershed/climate) has
  // a Maine anchor (the original hosted-tool campaign above) PLUS
  // 1+ self-contained scenarios that play INSIDE the hub. The hub
  // owns scenario state, so we don't touch the 5 host tools.
  //
  // Scenario play model: linear sequence of 4-5 decisions, each
  // option mutates entity values, final state → outcome tier.
  // Same pedagogical spine as the Maine campaigns, smaller scale.
  // ════════════════════════════════════════════════════════════

  var FAMILY_COLORS = {
    fire:        { primary: '#15803d', accent: '#86efac', label: 'Fire stewardship',     mechanic: 'Fire-return intervals' },
    conservation:{ primary: '#16a34a', accent: '#86efac', label: 'Wildlife conservation', mechanic: 'Trophic cascades' },
    outbreak:    { primary: '#0ea5e9', accent: '#7dd3fc', label: 'Public health',        mechanic: 'Trust feedback loops' },
    watershed:   { primary: '#0ea5e9', accent: '#7dd3fc', label: 'Watershed restoration', mechanic: 'Hydrological cascades' },
    climate:     { primary: '#15803d', accent: '#86efac', label: 'Climate policy',       mechanic: 'Inter-sector feedback' }
  };

  // ── Map each Maine anchor campaign into a family for grouping ──
  var CAMPAIGN_FAMILY = {
    mosaic:   'fire',
    conserve: 'conservation',
    outbreak: 'outbreak',
    steward:  'watershed',
    pathway:  'climate'
  };

  // ── Tier thresholds for self-contained scenarios ──
  // Average entity score across all entities → tier
  function scenarioTierFromAvg(avg) {
    if (avg >= 78) return { tier: 'mastery',  label: 'Mastery outcome',   color: '#a855f7', icon: '🌟', desc: 'Every entity in the system reached a healthy stable state. Top-tier outcome.' };
    if (avg >= 62) return { tier: 'strong',   label: 'Strong stewardship', color: '#86efac', icon: '🌿', desc: 'Most entities recovered well. A few have unresolved tension you would address in a real follow-up plan.' };
    if (avg >= 45) return { tier: 'mixed',    label: 'Mixed outcome',     color: '#fbbf24', icon: '🌾', desc: 'Some entities recovered, others stalled. The system is stable but not flourishing.' };
    if (avg >= 28) return { tier: 'stressed', label: 'Stressed system',   color: '#f97316', icon: '🍂', desc: 'Significant unresolved damage across the system. Recovery is possible but will take another cycle of work.' };
    return                  { tier: 'collapse', label: 'System collapse',   color: '#dc2626', icon: '🔥', desc: 'The system passed an irreversible tipping point on your watch. In real life this is the outcome stewards work hardest to avoid.' };
  }

  // ── SCENARIOS LIBRARY ──
  // Each scenario is self-contained: briefing → 4-5 decisions → debrief.
  // Stored in hub.scenarioStates[id]. Counts toward mastery tiers.
  var SCENARIOS_LIBRARY = [
    // ────────────── FIRE FAMILY ──────────────
    {
      id: 'yarralin',
      family: 'fire',
      icon: '🪃',
      region: 'Yarralin community lands · Victoria River District',
      regionFlag: '🇦🇺',
      label: 'Yarralin Mosaic Burns',
      scale: '1 dry season · 5 zones',
      yearLabel: 'Phase',
      color: FAMILY_COLORS.fire.primary,
      shortDesc: 'Karangpurru and Mudburra-Jingili rangers steward mosaic cool burning across spinifex country and floodplains in Australia\'s Top End. Same principle as Wabanaki fire stewardship; vastly different country and seasons.',
      briefing: 'You are working alongside the Yarralin Aboriginal Corporation Indigenous Ranger team in the Victoria River District of Australia\'s Northern Territory, on Karangpurru and Mudburra-Jingili country. The 2024-25 dry season is starting. Without early-dry cool burning, the late dry season brings high-intensity wildfires that strip biodiversity and release stored carbon. With it, the country stays mosaic — patches of recently burned, mid-recovery, and long-unburned ground that support different species. You have 5 zones, 5 phases of the year (Wuwarl / Bowartla / Dudju / Warninbada / Magala), and 4 decisions to make.',
      entities: [
        { id: 'spinifex',   name: 'Spinifex Plain',         icon: '🌾', init: 55, label: 'patchwork health' },
        { id: 'stone',      name: 'Stone Country',          icon: '⛰️', init: 60, label: 'refuge condition' },
        { id: 'floodplain', name: 'Floodplain',             icon: '🦆', init: 50, label: 'wetland mosaic' },
        { id: 'riparian',   name: 'Pandanus Riparian',      icon: '🌿', init: 65, label: 'corridor health' },
        { id: 'community',  name: 'Ranger team capacity',   icon: '🤝', init: 60, label: 'people on country' }
      ],
      decisions: [
        {
          period: 'Wuwarl (early dry, May–June)',
          prompt: 'Country is still moist from the wet season. The window for cool burning is opening. Ranger team can deploy on foot, by quad, or by chopper. What is your priority?',
          options: [
            { id: 'a', label: 'Helicopter mosaic ignition across spinifex plains (efficient, big coverage)', effects: { spinifex: 18, stone: 3, floodplain: 0, riparian: 0, community: -5 }, narrative: 'Aerial ignition lays a strong early-dry mosaic across spinifex. Rangers on ground criticise reliance on helicopters — less learning, more diesel.' },
            { id: 'b', label: 'On-country foot patrols led by senior Karangpurru and Mudburra-Jingili knowledge holders, with rangers learning ignition cues from elders', effects: { spinifex: 10, stone: 8, riparian: 5, community: 18, floodplain: 3 }, narrative: 'Slower coverage, but intergenerational knowledge transfer. Younger rangers learn which grasses, winds, and times signal a cool burn.' },
            { id: 'c', label: 'Skip Wuwarl burning; wait for Bowartla (mid dry) when the team has more capacity', effects: { spinifex: -8, stone: -3, community: 5 }, narrative: 'Country dries out further. The cool-burn window narrows; the late-dry wildfire risk climbs.' }
          ]
        },
        {
          period: 'Bowartla–Dudju (mid to hot dry, July–September)',
          prompt: 'Spinifex is brittle. A neighbouring station accidentally ignites a wildfire that runs 8 km toward your floodplain zone. You can deploy any of:',
          options: [
            { id: 'a', label: 'Direct attack on the fire front with all 6 rangers + state fire service support', effects: { floodplain: 8, community: -10, riparian: 0, spinifex: -2 }, narrative: 'Fire contained at floodplain edge. Rangers exhausted; two weeks of other work pushed back.' },
            { id: 'b', label: 'Back-burn from existing Wuwarl burn scars to starve the fire', effects: { floodplain: 15, spinifex: 5, community: 3, riparian: 5 }, narrative: 'Early-dry mosaic pays off. The wildfire hits a recent cool-burn scar and starves. This is exactly why you burn in Wuwarl.' },
            { id: 'c', label: 'Let it burn; focus rangers on protecting cultural sites in stone country instead', effects: { floodplain: -25, stone: 10, riparian: -10 }, narrative: 'Floodplain takes a hot hit. Cultural sites preserved, but pandanus corridor scorched.' }
          ]
        },
        {
          period: 'Warninbada (build-up, October–November)',
          prompt: 'Air is heating up; storms are building. A national park manager from a neighbouring jurisdiction asks Yarralin rangers to consult on a fire-management plan for their adjoining country. How do you respond?',
          options: [
            { id: 'a', label: 'Decline; ranger team is already stretched and country comes first', effects: { community: 5, spinifex: 0, stone: 0 }, narrative: 'Boundaries held. The park burns hot two months later.' },
            { id: 'b', label: 'Accept under a paid Indigenous knowledge consultancy contract; senior knowledge holders lead, rangers translate', effects: { community: 20, spinifex: 5, stone: 5, riparian: 5, floodplain: 5 }, narrative: 'Income flows back into the ranger program. Cool-burn practice spreads across the jurisdiction. Yarralin rangers gain regional standing.' },
            { id: 'c', label: 'Accept as a free favour; rangers deploy without pay', effects: { community: -12, spinifex: 0 }, narrative: 'Goodwill burned. Ranger team has less capacity for own-country work next dry season.' }
          ]
        },
        {
          period: 'Magala (late wet, January–February)',
          prompt: 'Wet season has come. Country is greening. The team is debriefing what worked. NAILSMA and the Indigenous Land and Sea Corporation want to know what to fund for next year. What do you ask for?',
          options: [
            { id: 'a', label: 'More helicopter hours for next dry season', effects: { spinifex: 5, community: -5 }, narrative: 'Capacity up. Knowledge transfer flat. The program leans more on contractors.' },
            { id: 'b', label: 'A two-year intergenerational ranger training program: elders teaching younger Karangpurru and Mudburra-Jingili rangers full seasonal cycle', effects: { community: 25, spinifex: 8, stone: 8, riparian: 8, floodplain: 8 }, narrative: 'Funded. The Yarralin ranger team becomes a multi-generational institution, not just a project.' },
            { id: 'c', label: 'New ranger station infrastructure (vehicles, satellite comms, refuge huts)', effects: { community: 10, spinifex: 3, stone: 3 }, narrative: 'Better tools. The team is faster but still small.' }
          ]
        }
      ],
      synthesis: 'Yarralin and Wabanaki mosaic stewardship are the same practice on opposite sides of the world. Both interrupt the wildfire-fuel-accumulation cycle with low-intensity patchwork fire. Both center Indigenous knowledge as primary, not consultative. Both treat fire as a relationship, not a tool. The differences (spinifex vs blueberry barrens; Wuwarl vs Sigwan-Nipon; helicopters vs hand-tools) are local adaptations of one universal pattern: the people who lived with this country for tens of thousands of years know the cool-burn windows the climate models are only now confirming.',
      sources: [
        'Yarralin Aboriginal Corporation',
        'North Australian Indigenous Land and Sea Management Alliance (NAILSMA)',
        'Indigenous Land and Sea Corporation (ILSC)',
        'CSIRO Northern Australia · Tropical Savanna Fire Project',
        'Russell-Smith et al., "Bushfires Down Under" (2007)',
        'West Arnhem Land Fire Abatement (WALFA) program documentation'
      ],
      aiDisclaimer: 'AI scenario coach for teaching. Not a Karangpurru or Mudburra-Jingili person, not a Yarralin ranger, not NAILSMA staff. Real authority belongs to the cited organisations and the senior knowledge holders on country.'
    },

    // ────────────── CONSERVATION FAMILY ──────────────
    {
      id: 'yellowstone',
      family: 'conservation',
      icon: '🐺',
      region: 'Greater Yellowstone Ecosystem · Wyoming/Montana/Idaho',
      regionFlag: '🇺🇸',
      label: 'Yellowstone Wolf Restoration',
      scale: '30 years · 5 entities',
      yearLabel: 'Period',
      color: FAMILY_COLORS.conservation.primary,
      shortDesc: 'In 1995, 14 wolves from Jasper National Park were released into Lamar Valley after a 70-year absence. You are coordinating the recovery across NPS, USFWS, state agencies, and ranching communities. Textbook trophic cascade case.',
      briefing: 'January 12, 1995: 14 gray wolves from Jasper National Park, Canada, arrive at Yellowstone\'s Crystal Bench acclimation pen. They are the first wolves on the landscape since the federal government finished exterminating them in 1926. You are now the lead recovery coordinator for the next 30 years (1995–2025), working across the National Park Service, US Fish and Wildlife Service, three state wildlife agencies, ranching communities, and tribal nations. Your job: re-establish the trophic cascade Aldo Leopold described in "Thinking Like a Mountain" — and keep it intact through ESA delisting, lawsuits, livestock conflicts, and political reversals.',
      entities: [
        { id: 'wolf',     name: 'Gray Wolf packs',       icon: '🐺', init: 14, label: 'pack health' },
        { id: 'elk',      name: 'Elk herd pressure',     icon: '🦌', init: 88, label: 'overgrazing — INVERTED: lower is better' },
        { id: 'willow',   name: 'Riparian willows',      icon: '🌳', init: 22, label: 'regrowth' },
        { id: 'beaver',   name: 'Beaver colonies',       icon: '🦫', init: 8,  label: 'wetland building' },
        { id: 'support',  name: 'Rancher / public trust',icon: '🤝', init: 40, label: 'social license' }
      ],
      entityInverted: { elk: true }, // higher is worse for elk pressure
      decisions: [
        {
          period: '1995–2000 · Reintroduction',
          prompt: 'First five years. Wolves are still federally protected. Livestock losses are visible but small (~50 head/year regionally). Ranchers are organising politically. What is your top priority?',
          options: [
            { id: 'a', label: 'Build a robust state + private livestock-compensation program (Defenders of Wildlife model) and personally meet with ranching families', effects: { support: 28, wolf: 5, elk: -5 }, narrative: 'Trust capital built early. Ranchers grudging but engaged. The "Wolves Eat Cattle" narrative loses some ground.' },
            { id: 'b', label: 'Enforce ESA protections aggressively. Prosecute every illegal kill. Litigate state pushback.', effects: { wolf: 22, support: -22, elk: -8 }, narrative: 'Wolf population grows fast. Political backlash brewing. Several state legislators introduce anti-wolf bills.' },
            { id: 'c', label: 'Focus on corridor protection between Yellowstone and Glacier so wolves disperse naturally; minimal intervention', effects: { wolf: 12, elk: -8, willow: 6, support: -5 }, narrative: 'Wolves spread further but the political and social work falls behind the biology.' }
          ]
        },
        {
          period: '2000–2010 · Cascade emerging',
          prompt: 'Elk numbers are dropping. Wolf packs are stable. Researchers notice willows recovering along streams for the first time in 70 years. Beavers are slowly returning. State wildlife agencies want to delist the wolf. What do you support?',
          options: [
            { id: 'a', label: 'Push for delisting + state management with strict quota caps and federal oversight', effects: { support: 18, wolf: -8, willow: 8, beaver: 5, elk: 5 }, narrative: 'States gain authority. Hunting quotas kick in. Wolf numbers stabilise; cascade continues but slower.' },
            { id: 'b', label: 'Oppose delisting; wolves are not yet recovered in adjacent ranges', effects: { wolf: 15, support: -18, willow: 10, beaver: 6 }, narrative: 'Wolves keep growing. Rural communities feel ignored. ESA litigation enters a decade-long phase.' },
            { id: 'c', label: 'Negotiate a "soft delisting" — federal endangered status removed but mandatory federal monitoring continues for 10 years', effects: { wolf: 8, support: 12, willow: 8, beaver: 5, elk: -3 }, narrative: 'A middle path. Both sides grumble. Cascade continues. State agencies build internal capacity.' }
          ]
        },
        {
          period: '2010–2018 · The cascade catches',
          prompt: 'Aspen and cottonwood are returning. Songbird species counts have doubled along riparian corridors. But three states are hosting public hunts. A 2014 study shows the cascade is real but uneven — works in Lamar Valley, less in Hayden Valley. What now?',
          options: [
            { id: 'a', label: 'Invest in long-term research stations across all valleys; publish openly; refuse to spin uneven results', effects: { willow: 10, beaver: 12, support: 8, wolf: 0 }, narrative: 'The science gets cleaner. Honest reporting builds trust with ranchers AND scientists. The cascade is now textbook.' },
            { id: 'b', label: 'Emphasise the Lamar Valley results in public communication; downplay Hayden complications', effects: { support: -8, wolf: 0, willow: 5, beaver: 5 }, narrative: 'Short-term win. Long-term credibility cost. A 2017 Nature retraction-watch piece flags methodological cherry-picking.' },
            { id: 'c', label: 'Shift focus from wolves to beavers as a "second keystone" — fund beaver dam analogue projects across the watershed', effects: { beaver: 22, willow: 12, support: 5 }, narrative: 'A whole new ecological intervention emerges. Beaver-based stream restoration spreads beyond Yellowstone.' }
          ]
        },
        {
          period: '2018–2025 · Politics swing',
          prompt: 'A new federal administration delists wolves across the lower 48 (2020). Idaho passes a law authorising 90% wolf reduction. Montana removes wolf hunt quotas. The cascade is at risk. What is your move?',
          options: [
            { id: 'a', label: 'Coordinate with tribal nations (Crow, Northern Cheyenne, Confederated Salish and Kootenai) on tribal-land wolf refuges', effects: { wolf: 18, support: 15, willow: 8, beaver: 8 }, narrative: 'Tribal sovereignty creates protected zones the states cannot touch. Wolves persist. Long-term partnership formed.' },
            { id: 'b', label: 'Sue. Litigate every state action. Mobilise national environmental groups.', effects: { wolf: 8, support: -22, willow: 5 }, narrative: 'Some legal wins, but the political polarisation around wolves deepens. Rural community trust erodes further.' },
            { id: 'c', label: 'Accept the political reset; focus all remaining effort on monitoring and education so the next reintroduction (Colorado, 2024) inherits good data', effects: { wolf: -8, support: 18, willow: 0, beaver: 3 }, narrative: 'Yellowstone wolf numbers drop. But Colorado\'s 2024 reintroduction succeeds with cleaner public engagement, citing Yellowstone lessons learned.' }
          ]
        }
      ],
      synthesis: 'Yellowstone is the most-cited trophic cascade in conservation biology and the most-contested wildlife policy in American politics. The biology is unambiguous: wolves came back, elk redistributed, willows regrew, beavers returned, songbirds returned. The politics are unresolved: 30 years in, every state still fights about who owns wolf management. Aldo Leopold wrote "Thinking Like a Mountain" in 1949 after watching a mother wolf die — and recognising he had spent a career being wrong about predators. Yellowstone is the proof, at landscape scale, that he was right.',
      sources: [
        'Yellowstone Wolf Project (National Park Service)',
        'US Fish and Wildlife Service · Mountain-Prairie Region',
        'Aldo Leopold, "Thinking Like a Mountain" in A Sand County Almanac (1949)',
        'Cristina Eisenberg, "The Wolf\'s Tooth: Keystone Predators, Trophic Cascades, and Biodiversity" (2010)',
        'Doug Smith et al., annual NPS Wolf Project reports',
        'Beschta and Ripple, "Wolves and the Ecology of Fear" Bioscience (2004)',
        'Defenders of Wildlife livestock compensation program documentation'
      ],
      aiDisclaimer: 'AI scenario coach. Not an NPS biologist, USFWS officer, state wildlife manager, rancher, or tribal nation representative. For real expertise consult the cited organizations.'
    },

    // ────────────── OUTBREAK FAMILY ──────────────
    {
      id: 'mumbai',
      family: 'outbreak',
      icon: '🦟',
      region: 'Greater Mumbai · Maharashtra, India',
      regionFlag: '🇮🇳',
      label: 'Monsoon Dengue Response',
      scale: '20 weeks · 4 demographics',
      yearLabel: 'Phase',
      color: FAMILY_COLORS.outbreak.primary,
      shortDesc: 'You are a public health officer in the Brihanmumbai Municipal Corporation during a monsoon dengue surge. 4 demographics, multilingual communication, mobile clinics, monsoon water-vector pressure. Different scale, same trust mechanics as Maine.',
      briefing: 'You are a public health officer in the Brihanmumbai Municipal Corporation (BMC), the public-health agency for greater Mumbai (population 20 million). It is the start of the 2024 monsoon season. Dengue cases are doubling weekly. Aedes aegypti mosquitoes breed in standing water — and the city is full of it. You have 20 weeks until the monsoon ends and the vector pressure drops. Four demographic groups, each with different trust dynamics, different language preferences, different exposure profiles, and different relationships with the BMC.',
      entities: [
        { id: 'slum',     name: 'Slum-resident families',  icon: '🏚️', init: 28, label: 'health + trust' },
        { id: 'middle',   name: 'Urban middle class',      icon: '🏢', init: 55, label: 'health + trust' },
        { id: 'migrant',  name: 'Migrant labour',          icon: '🚚', init: 22, label: 'health + access' },
        { id: 'workers',  name: 'Healthcare workers',      icon: '🩺', init: 60, label: 'capacity + morale' }
      ],
      decisions: [
        {
          period: 'Weeks 1–5 · Surveillance',
          prompt: 'Cases are doubling. Cluster mapping shows hot spots in Dharavi (slum), Bandra (middle class), Vasai-Virar fringe (migrant labour camps). Your team has limited capacity. What do you fund first?',
          options: [
            { id: 'a', label: 'Larvicide spraying campaign in middle-class areas where political pressure is highest', effects: { middle: 18, slum: -8, migrant: -8, workers: 0 }, narrative: 'Middle-class case counts drop. Slum and migrant clusters explode. Trust collapses where it was already thinnest.' },
            { id: 'b', label: 'Community health workers in Dharavi, Marathi/Hindi/Urdu/Bhojpuri outreach, mobile clinics in migrant camps', effects: { slum: 22, migrant: 20, workers: -5, middle: 5 }, narrative: 'Cases drop in highest-risk demographics. Middle-class media complains. CHW network strained but mobilised.' },
            { id: 'c', label: 'Centralised hospital expansion: more beds, more IV fluids, more critical care', effects: { workers: 12, slum: 5, middle: 8, migrant: 3 }, narrative: 'Severe cases survive. Prevention lags. The system manages downstream consequences, not upstream causes.' }
          ]
        },
        {
          period: 'Weeks 6–10 · Vector control',
          prompt: 'Monsoon at peak. Standing water everywhere. Local landlords are refusing to clean overflow tanks (a known mosquito source). What is your enforcement strategy?',
          options: [
            { id: 'a', label: 'BMC inspectors with fining power; coordinate with media for public shaming of repeat-offender landlords', effects: { slum: 12, middle: 8, migrant: 5, workers: 5 }, narrative: 'Enforcement bites. Landlord lobby pushes back. A few high-profile fines change behaviour citywide.' },
            { id: 'b', label: 'Voluntary "blue dot" campaign: households mark cleaned tanks with paint; community pride, no fines', effects: { slum: 15, middle: 12, migrant: -3 }, narrative: 'Strong middle-class uptake. Migrant communities (rented, transient) cannot participate meaningfully.' },
            { id: 'c', label: 'Partner with SEWA (Self-Employed Women\'s Association) to pay community women as tank-cleaning auditors', effects: { slum: 22, migrant: 12, workers: 5, middle: 5 }, narrative: 'Income flows to women who already know every household. Tank-clean rates climb 40%. SEWA reports widely.' }
          ]
        },
        {
          period: 'Weeks 11–15 · The surge',
          prompt: 'A second wave of severe dengue (hemorrhagic) hits. Hospital ICU beds in Dharavi-adjacent wards are at 130% capacity. Healthcare workers are striking over pay and conditions. What is your move?',
          options: [
            { id: 'a', label: 'Cross-subsidy: redirect ICU beds from private hospitals via the BMC emergency-powers ordinance', effects: { workers: 8, slum: 12, migrant: 12, middle: -10 }, narrative: 'Private hospitals furious. ICU access opens for the underserved. Lawsuits filed.' },
            { id: 'b', label: 'Triple healthcare-worker hazard pay + meals + transport for monsoon duration', effects: { workers: 28, slum: 8, middle: 5, migrant: 5 }, narrative: 'Strike ends. Morale recovers. Budget overruns flagged for next-year audit.' },
            { id: 'c', label: 'Decline the strike demands; deploy state-government medical interns to plug gaps', effects: { workers: -22, slum: -8, migrant: -10 }, narrative: 'Interns inexperienced. Care quality drops. Healthcare worker trust collapses for next outbreak too.' }
          ]
        },
        {
          period: 'Weeks 16–20 · Tail and learning',
          prompt: 'Monsoon ending. Cases falling. The press wants a "victory" story. The Lancet South Asia wants your data. What do you publish?',
          options: [
            { id: 'a', label: 'Full open-data release including ALL demographic breakdowns, including the slum/migrant case spikes', effects: { slum: 12, migrant: 10, middle: 5, workers: 8 }, narrative: 'Honest reporting. Some political cost. Lancet piece becomes a methodological reference for South Asian urban outbreak response.' },
            { id: 'b', label: 'A "BMC success story" press release focused on overall case-trajectory; ICU bottlenecks framed as resolved', effects: { middle: 8, workers: -5, slum: -8, migrant: -8 }, narrative: 'Short-term political win. Long-term institutional learning lost. Next monsoon, same gaps.' },
            { id: 'c', label: 'Independent academic audit (Tata Institute of Social Sciences) of BMC response, full disclosure, published in 6 months', effects: { slum: 8, migrant: 8, middle: 8, workers: 12 }, narrative: 'Slower process. Deeper learning. Reforms move forward across multiple departments.' }
          ]
        }
      ],
      synthesis: 'Mumbai and rural Maine outbreak response operate on the same trust mechanic at vastly different scale. In both, the equity-PHO badge requires that the most-vulnerable demographic receives the most-targeted intervention AND that trust is maintained, not just outcomes. In both, the political ease of an aggressive media response trades against the long-term cost of suppressed honest reporting. The dengue vector is Aedes aegypti, monsoon water, and dense crowded housing; the underlying social physics — multilingual outreach, community health workers, transparent data — is identical.',
      sources: [
        'Brihanmumbai Municipal Corporation Public Health Department',
        'World Health Organization · South-East Asia Regional Office',
        'The Lancet · Regional Health Southeast Asia',
        'Self-Employed Women\'s Association (SEWA)',
        'Tata Institute of Social Sciences · Centre for Health and Mental Health',
        'Indian Council of Medical Research · National Institute of Virology',
        'Gupta and Pattanayak, "Climate Change and Vector-Borne Disease in South Asia" (2019)'
      ],
      aiDisclaimer: 'AI scenario coach. Not a BMC officer, ICMR researcher, SEWA worker, or a person who lives in any of the demographics named. For real expertise consult the cited organisations and Marathi/Hindi/Urdu-language local journalism.'
    },

    // ────────────── WATERSHED FAMILY ──────────────
    {
      id: 'klamath',
      family: 'watershed',
      icon: '🐟',
      region: 'Klamath River Basin · Oregon / California',
      regionFlag: '🇺🇸',
      label: 'Klamath River Restoration',
      scale: '10 years · 6 components',
      yearLabel: 'Year',
      color: FAMILY_COLORS.watershed.primary,
      shortDesc: 'Largest dam removal in US history (4 dams, 2023-24). You coordinate restoration across Yurok, Karuk, Klamath Tribes, agricultural water users, and federal agencies, with salmon recovery as the load-bearing outcome.',
      briefing: 'The Klamath River drains 16,000 square miles across Oregon and California. Four hydroelectric dams (Iron Gate, Copco 1, Copco 2, JC Boyle) have blocked salmon from 400 miles of historic habitat since the early 1900s. After 20+ years of advocacy led primarily by the Yurok Tribe, Karuk Tribe, and Klamath Tribes, the 2020 settlement authorises removal — the largest dam-removal project in US history. You are now the restoration coordinator working with Klamath River Renewal Corporation (KRRC), the tribes, US Bureau of Reclamation, agricultural water-rights holders in the Klamath Project, and Pacific Coast salmon fishery groups. The dams come out in 2023-24. You have 10 years.',
      entities: [
        { id: 'upper',    name: 'Upper Klamath Lake',      icon: '💧', init: 38, label: 'water quality' },
        { id: 'mainstem', name: 'Mainstem Klamath',        icon: '🌊', init: 28, label: 'fish passage + flow' },
        { id: 'salmon',   name: 'Salmon runs',             icon: '🐟', init: 18, label: 'returns' },
        { id: 'tribal',   name: 'Tribal fisheries',        icon: '🪶', init: 30, label: 'access + cultural use' },
        { id: 'ag',       name: 'Klamath Project ag',      icon: '🌾', init: 50, label: 'water access' },
        { id: 'estuary',  name: 'Coastal estuary',         icon: '🦀', init: 35, label: 'ecosystem health' }
      ],
      decisions: [
        {
          period: 'Year 1–2 · Pre-removal',
          prompt: 'Dams scheduled for removal. 15 million cubic yards of sediment behind the reservoirs is the central technical worry. Tribal communities are excited but cautious. Ag is nervous. What do you prioritize?',
          options: [
            { id: 'a', label: 'Pre-removal sediment characterization and downstream-impact modelling, with tribal monitors paid as co-leads', effects: { tribal: 18, mainstem: 12, salmon: 5, estuary: 8 }, narrative: 'Models clarify sediment risks. Tribal sovereignty over monitoring builds long-term trust. The plan tightens.' },
            { id: 'b', label: 'Fast-track removal on the political timeline; manage sediment as it comes', effects: { mainstem: -12, salmon: -8, estuary: -10, tribal: 5 }, narrative: 'Iron Gate comes out. Sediment plume in 2024 is severe. Short-term fish mortality high. Long-term recovery delayed.' },
            { id: 'c', label: 'Sequential removal: Copco first (smallest reservoir, smallest plume), then Iron Gate after 1-year sediment assessment', effects: { mainstem: 8, salmon: 8, estuary: 5, tribal: 12 }, narrative: 'Slower but safer. Sediment plume smaller. Salmon survive the first season. Tribal advisors vindicated.' }
          ]
        },
        {
          period: 'Year 3–4 · The dams come out',
          prompt: 'Dams gone. Salmon are running upstream for the first time in 100 years. But Klamath Project irrigators face a drought-year water cutback. Settled water-rights litigation is exploding. Where do you stand?',
          options: [
            { id: 'a', label: 'Defend tribal water rights as senior; cuts fall on Project agriculture under the 2013 adjudication framework', effects: { tribal: 22, salmon: 15, ag: -25, mainstem: 8 }, narrative: 'Law upheld. Salmon get water. Ranching families furious; political backlash builds in eastern Oregon.' },
            { id: 'b', label: 'Negotiate a temporary drought-emergency settlement: federal water-banking funding + ag transition to dryland farming for some parcels', effects: { tribal: 12, ag: 5, salmon: 8, upper: 5 }, narrative: 'Slow build of trust. Some ranchers transition; others sue. Federal funding becomes the political glue.' },
            { id: 'c', label: 'Prioritize ag through emergency water reallocation; tribal water deferred for one drought year', effects: { ag: 18, tribal: -28, salmon: -15, mainstem: -10 }, narrative: 'Tribal sovereignty violated. Lawsuits filed. Salmon returns crash. The 20 years of advocacy unravel publicly.' }
          ]
        },
        {
          period: 'Year 5–7 · Recovery',
          prompt: 'Salmon are spawning in tributaries unblocked for the first time in a century. But Upper Klamath Lake is suffering severe algal blooms from agricultural nutrient runoff. The estuary is recovering slowly. What is your move?',
          options: [
            { id: 'a', label: 'Fund Upper Klamath wetland restoration on former agricultural land; willing-seller program with the Klamath Tribes', effects: { upper: 25, salmon: 8, tribal: 15, ag: -5 }, narrative: 'Lake quality climbs. The Klamath Tribes regain wetland access. A 30-year nutrient problem starts to reverse.' },
            { id: 'b', label: 'Estuary-focused: kelp forest restoration, eelgrass replanting, coastal salmon-rearing pen sites', effects: { estuary: 22, salmon: 12, tribal: 8 }, narrative: 'Coastal ecosystem responds. Estuary salmon survival climbs. Upper basin nutrient issue continues.' },
            { id: 'c', label: 'Mainstem habitat work: pool-and-riffle restoration, shade plantings, side-channel reconnection', effects: { mainstem: 22, salmon: 18, upper: 0 }, narrative: 'Mid-river habitat thrives. Salmon returns increase faster than projected.' }
          ]
        },
        {
          period: 'Year 8–10 · Institutionalise',
          prompt: 'Project is on track for the most successful dam-removal in history. Permanent stewardship structure now needed. What do you support?',
          options: [
            { id: 'a', label: 'Tribally-led co-management authority (Yurok, Karuk, Klamath Tribes lead; federal agencies advise)', effects: { tribal: 28, salmon: 18, mainstem: 12, upper: 10, estuary: 8 }, narrative: 'Sovereignty institutionalised. The Klamath becomes the national model for Indigenous-led watershed governance.' },
            { id: 'b', label: 'A federal-state-tribal partnership council with rotating chairmanship', effects: { tribal: 12, salmon: 8, ag: 5, mainstem: 5 }, narrative: 'Balanced governance. Decisions slower; politically more durable across administrations.' },
            { id: 'c', label: 'Hand off to existing federal agency (US Bureau of Reclamation) with tribal consultation requirements', effects: { tribal: -10, salmon: 0, ag: 8 }, narrative: 'Tribal voice present but not load-bearing. Subject to political swings of federal administration.' }
          ]
        }
      ],
      synthesis: 'Klamath and central-Maine watershed restoration share the same hydrological cascade physics (flow → habitat → keystone fish → cultural fishery), but Klamath\'s dam-removal scale, water-rights complexity, and tribal-led advocacy timeline make it the most ambitious watershed restoration in US history. The lesson the Maine campaign teaches abstractly — that tribal nations and watershed councils are upstream of every other intervention — Klamath teaches concretely. The Yurok, Karuk, and Klamath Tribes did not get the dams removed by asking nicely; they led 20+ years of organising. Restoration is what comes after, and only because of, that work.',
      sources: [
        'Yurok Tribe (yuroktribe.org)',
        'Karuk Tribe Department of Natural Resources',
        'The Klamath Tribes (klamathtribes.org)',
        'Klamath River Renewal Corporation (klamathrenewal.org)',
        'US Bureau of Reclamation · Klamath Basin Area Office',
        'NOAA Fisheries West Coast · Klamath Basin recovery plan',
        'Atlantic Salmon Federation · Pacific Salmon Foundation comparative reports',
        'Robert Lackey, "Salmon 2100" Oregon State University Press (2006)'
      ],
      aiDisclaimer: 'AI scenario coach. Not a Yurok, Karuk, or Klamath Tribes member, not a KRRC engineer, not a Bureau of Reclamation officer, not an irrigator. For real authority consult the cited tribes and agencies directly.'
    },

    // ────────────── CLIMATE FAMILY ──────────────
    {
      id: 'atoll',
      family: 'climate',
      icon: '🏝️',
      region: 'Marshall Islands · Republic of the Marshall Islands',
      regionFlag: '🇲🇭',
      label: 'Atoll Climate Adaptation',
      scale: '30 years · 6 sectors',
      yearLabel: 'Period',
      color: FAMILY_COLORS.climate.primary,
      shortDesc: 'Republic of the Marshall Islands, 2025–2055. Sea-level rise existential. Migration as policy lever. International climate finance is the budget. Different stakes, same inter-sector feedback mechanics as Maine.',
      briefing: 'You are advising the Office of Environment, Planning and Policy Coordination of the Republic of the Marshall Islands (RMI), a Pacific atoll nation of 60,000 people spread across 29 low-lying coral atolls averaging 2 meters above sea level. IPCC projects 0.6–1.0m of sea-level rise by 2100 under SSP2-4.5. The RMI government adopted "we are not drowning, we are fighting" as national framing in 2017. You are working out the next 30 years (2025–2055) in six 5-year periods across six policy sectors. International climate finance is your central budget tool. Migration is a policy lever, not just a consequence.',
      entities: [
        { id: 'coast',     name: 'Coastal protection',      icon: '🌊', init: 32, label: 'shoreline resilience' },
        { id: 'water',     name: 'Freshwater (lens aquifer)', icon: '💧', init: 40, label: 'aquifer health' },
        { id: 'food',      name: 'Food security',           icon: '🥥', init: 45, label: 'local sufficiency' },
        { id: 'economy',   name: 'Economy + tourism',       icon: '🏖️', init: 38, label: 'GDP + diversification' },
        { id: 'migration', name: 'Migration pathway',       icon: '✈️', init: 50, label: 'Compact-of-Free-Association access + diaspora connection' },
        { id: 'finance',   name: 'Climate finance',         icon: '🌍', init: 42, label: 'international commitment + sovereignty' }
      ],
      decisions: [
        {
          period: '2025–2030',
          prompt: 'First five years. Adaptation budget is $50M/year from a mix of US Compact funds, Green Climate Fund grants, and bilateral agreements. Where do you spend the first wave?',
          options: [
            { id: 'a', label: 'Hard coastal infrastructure: seawalls, reef restoration, raised causeways across Majuro and Ebeye', effects: { coast: 22, finance: -8, water: 0, economy: 5 }, narrative: 'Visible protection of population centers. Outer atolls feel deprioritized. Reef-engineering trials yield mixed results.' },
            { id: 'b', label: 'Soft adaptation: mangrove planting, traditional reef weir restoration, atoll-by-atoll vulnerability assessments led by local communities', effects: { coast: 12, water: 10, food: 12, economy: 5, finance: 5 }, narrative: 'Slower visible progress. Traditional knowledge integrated. Outer atolls feel seen.' },
            { id: 'c', label: 'Aquifer protection: freshwater lens monitoring, rainwater catchment expansion, desalination pilot', effects: { water: 28, coast: 0, food: 5 }, narrative: 'Freshwater secured for next decade. Coastal infrastructure remains thin. Drought-year resilience improves significantly.' }
          ]
        },
        {
          period: '2030–2040',
          prompt: 'A category-5 cyclone hits Mili Atoll. 3 inhabited islets are uninhabitable for 6 months. International press is calling RMI "the canary." Your government must respond. What is your framing?',
          options: [
            { id: 'a', label: 'Frame this as climate-justice claim: tour world capitals demanding loss-and-damage funds from major emitters', effects: { finance: 22, migration: 5, economy: 5, coast: -3 }, narrative: 'Marshall Islands becomes the public face of climate-loss-and-damage diplomacy. Funds increase. Domestic recovery still slow.' },
            { id: 'b', label: 'Frame this as a stewardship challenge: build resilient relocation within RMI; affected families move to Majuro or other atolls with dignity', effects: { coast: 12, migration: 12, food: 8, economy: 0 }, narrative: 'Internal migration carefully managed. Cultural cohesion preserved. International donor fatigue mentioned.' },
            { id: 'c', label: 'Accelerate Compact-of-Free-Association migration to Hawaii / Arkansas Marshallese communities; framed as voluntary, supported', effects: { migration: 22, economy: -8, food: -5, finance: 0 }, narrative: 'Diaspora grows. Domestic population shrinks. The political symbolism shifts: "RMI is becoming a memory, not a nation."' }
          ]
        },
        {
          period: '2040–2050',
          prompt: 'Sea level up 30cm. Saltwater intrusion ruining taro pits and breadfruit. Tuna fishery shifting east as ocean warms. Tourism trying to pivot to "last-chance" climate-witness diving. Hard choices.',
          options: [
            { id: 'a', label: 'Diversify the economy: maritime registration revenue, tuna licensing renegotiation, digital sovereignty initiatives (RMI passport-as-service)', effects: { economy: 22, finance: 8, food: -5 }, narrative: 'New revenue streams. RMI passport gains demand from climate-anxious wealthy purchasers — controversial domestically.' },
            { id: 'b', label: 'Reorient food sovereignty: salt-tolerant crop research, integrated aquaculture, Pacific traditional-food revival programs', effects: { food: 22, water: 5, economy: 0, finance: 5 }, narrative: 'Local food sufficiency rebuilds. International food-aid dependence drops. Slow win.' },
            { id: 'c', label: 'Negotiate climate-witness tourism with strict carrying capacity; revenue funds adaptation', effects: { economy: 12, coast: 5, finance: 5, food: -8 }, narrative: 'Tourism revenue grows. Visitors increase footprint on already-strained atolls. Marshallese hosts grow weary of "doomsday tourists."' }
          ]
        },
        {
          period: '2050–2055',
          prompt: 'Mid-century. Sea level up 40-50cm. Population stable at 60K (some out-migration, some return migration from diaspora). World looks to RMI as a model. What is your closing move for this generation?',
          options: [
            { id: 'a', label: 'Institutionalise tribal-traditional-knowledge climate authority: every adaptation decision requires Iroij (chiefly) council co-approval', effects: { coast: 12, water: 12, food: 15, migration: 8, finance: 10 }, narrative: 'Marshallese sovereignty and traditional governance integrated into climate adaptation. Globally cited as a model.' },
            { id: 'b', label: 'Diaspora-as-strategy: formalize circular-migration pathways with US, Australia, NZ so out-migrants strengthen homeland through remittance and rotation', effects: { migration: 22, economy: 12, finance: 12 }, narrative: 'A nation distributed across the Pacific Rim, anchored in atoll homeland. Cultural and political resilience.' },
            { id: 'c', label: 'Climate-litigation strategy: lead ICJ advisory opinion on state climate obligations, partnership with Vanuatu, build legal precedent for next century', effects: { finance: 22, economy: 0, migration: 0, coast: 5 }, narrative: '2055 ICJ ruling cites RMI prominently. Legal architecture shifts globally. Domestic adaptation still under-funded.' }
          ]
        }
      ],
      synthesis: 'Atoll and Maine climate adaptation operate on the same inter-sector feedback mechanic (sectors strengthen or drag each other across decades) at radically different stakes. Maine\'s climate-justice sector is the load-bearing one in that campaign; for RMI, every sector is load-bearing because the existential stakes are universal. Equally important: international climate finance is upstream of every domestic policy. The "we are not drowning, we are fighting" framing is not rhetoric; it is the operating principle of a sovereign nation refusing to be narrated as a victim by emitters far larger than itself.',
      sources: [
        'Office of Environment, Planning and Policy Coordination · Republic of the Marshall Islands',
        'Pacific Climate Change Centre · Secretariat of the Pacific Regional Environment Programme (SPREP)',
        'Marshall Islands National Climate Adaptation Plan',
        'IPCC AR6 · Working Group II · Small Islands chapter',
        'Tony de Brum (former RMI Foreign Minister) climate diplomacy archive',
        'Vanuatu Ministry of Climate Change · ICJ advisory opinion campaign documentation',
        'Maina Talia, "Pacific Island Climate Diplomacy" (2022)'
      ],
      aiDisclaimer: 'AI scenario coach. Not a Marshallese person, not an RMI government official, not an Iroij council member, not a SPREP officer. For real authority consult the Republic of the Marshall Islands government, the Iroij council, and Marshallese communities in homeland and diaspora.'
    },

    // ────────────── CONSERVATION FAMILY · 2nd scenario ──────────────
    {
      id: 'akagera',
      family: 'conservation',
      icon: '🦁',
      region: 'Akagera National Park · Eastern Rwanda',
      regionFlag: '🇷🇼',
      label: 'Akagera Lion Reintroduction',
      scale: '10 years · 5 entities',
      yearLabel: 'Period',
      color: FAMILY_COLORS.conservation.primary,
      shortDesc: 'Post-1994-genocide Akagera National Park lost its lions. In 2015, seven lions arrived from South Africa under a community-managed park model. You coordinate African Parks, RDB, and surrounding communities through a 10-year recovery in a context Yellowstone never faced.',
      briefing: 'Akagera National Park, eastern Rwanda, 1,122 sq km of savanna and wetland. The 1994 genocide and its aftermath displaced both people and wildlife; by 2009, the last lions had been poisoned by herders defending cattle. In 2010, African Parks took over management in partnership with the Rwanda Development Board (RDB) under a community-revenue-share model. In 2015, seven lions arrived from KwaZulu-Natal — the first lions in Rwanda in 15 years. You are now the recovery coordinator, working across African Parks, RDB, surrounding pastoralist communities, and tourism operators. Your job: re-establish a viable lion population AND keep community trust intact in a country where the human-wildlife conflict carries layered historical weight.',
      entities: [
        { id: 'lions',    name: 'Lion pride',                 icon: '🦁', init: 18, label: 'pride size + viability' },
        { id: 'prey',     name: 'Prey base (impala/zebra/buffalo)', icon: '🦓', init: 60, label: 'population balance' },
        { id: 'fence',    name: 'Predator-proof fence',       icon: '🚧', init: 50, label: 'human-wildlife buffer' },
        { id: 'community',name: 'Surrounding communities',    icon: '🤝', init: 35, label: 'trust + revenue share' },
        { id: 'tourism',  name: 'Tourism revenue',            icon: '📸', init: 30, label: 'GDP contribution' }
      ],
      decisions: [
        {
          period: 'Year 1–2 · Lions arrive',
          prompt: 'The seven lions are released into a 100 sq km holding boma. Pastoralist communities at the southern boundary are anxious. Cattle losses at the southern fence already happen with leopards and crocodiles. What is your first move?',
          options: [
            { id: 'a', label: 'Build the predator-proof perimeter fence first; full release only after fence is complete and tested', effects: { fence: 22, lions: -3, community: 12, prey: 5 }, narrative: 'Fence operational by year 2. Lion release delayed but safer. Community sees concrete proof of investment.' },
            { id: 'b', label: 'Full release immediately; respond to incidents with rapid-response compensation', effects: { lions: 12, community: -15, fence: 5 }, narrative: 'Three cattle killings in first 8 months. Compensation slow. Community trust crashes early.' },
            { id: 'c', label: 'Phased community-fence build using local labour (revenue + employment + ownership), funded by African Parks', effects: { fence: 15, community: 22, lions: 5, tourism: 5 }, narrative: 'Slower fence completion but community-owned. Pastoralists earn wages on a project that protects them. Goodwill compounds.' }
          ]
        },
        {
          period: 'Year 3–5 · Pride forms',
          prompt: 'Lions hunting wild prey successfully. First cubs born. Prey populations dipping at expected pace. A neighbouring community reports two cattle killed by a lone wandering male. Tourism numbers climbing fast. What now?',
          options: [
            { id: 'a', label: 'Compensate fully (140% of market value) + community-livestock-guarding-dog program funded by tourism revenue share', effects: { community: 22, tourism: -5, lions: 5 }, narrative: 'Community partnerships deepen. Some tourism revenue redirected. Guard-dog program reduces future incidents 60%.' },
            { id: 'b', label: 'Move (relocate) the problem male back into core park; warn community to better protect livestock', effects: { lions: -3, community: -8, fence: 3 }, narrative: 'Quick fix. Community feels burden placed on them. Trust shaky.' },
            { id: 'c', label: 'Eliminate the problem male; "rogue individual" framing', effects: { lions: -8, community: 8, tourism: -3 }, narrative: 'Short-term community relief. Conservation community criticises decision. Future pride genetics narrowed.' }
          ]
        },
        {
          period: 'Year 6–7 · Recovery',
          prompt: 'Pride at 18 lions, healthy. Tourism revenue substantial (5x pre-reintroduction). Surrounding community has visible income from park-revenue-share fund. But poachers from across the Tanzanian border are increasing pressure. What is your priority?',
          options: [
            { id: 'a', label: 'Anti-poaching investment: drones, satellite collaring, training Rwandan-led ranger force', effects: { lions: 12, prey: 12, community: 5, tourism: 8 }, narrative: 'Poaching pressure drops. Ranger employment grows. Cross-border collaboration with Tanzania initiated.' },
            { id: 'b', label: 'Expand the lion population: import a second pride from Botswana for genetic diversity', effects: { lions: 18, prey: -8, community: 0 }, narrative: 'Population reaches viable genetic threshold. Some prey pressure. Tourism boom continues.' },
            { id: 'c', label: 'Pivot to broader Akagera mega-fauna: rhino reintroduction next', effects: { tourism: 18, community: 5, lions: 0 }, narrative: 'Rhinos arrive from South Africa year 8. Akagera becomes Big-Five tourism destination. Conservation footprint multiplies.' }
          ]
        },
        {
          period: 'Year 8–10 · Institutionalize',
          prompt: 'A decade after lion return. Park self-financing through tourism + carbon credits + community partnerships. Time to set the model for the next 30 years. What do you commit to?',
          options: [
            { id: 'a', label: 'Locally-led management: phase out African Parks role; transfer leadership to Rwandan staff and community-elected board', effects: { community: 25, tourism: 12, lions: 8, fence: 10 }, narrative: 'Akagera becomes a globally-cited model of African-led, community-owned conservation. Sovereignty + biodiversity aligned.' },
            { id: 'b', label: 'Expand the partnership: African Parks model replicated to Nyungwe and Volcanoes national parks (gorilla habitats)', effects: { tourism: 18, lions: 5, community: 8 }, narrative: 'Rwanda becomes the regional model. Tourism continues growing. Some community concerns about pace.' },
            { id: 'c', label: 'Climate adaptation: rewild buffer zones, expand connectivity corridor to Akagera-Uganda', effects: { prey: 18, lions: 12, community: 5 }, narrative: 'Ecological resilience built. Lion range expands across border. Climate-resilient landscape architecture.' }
          ]
        }
      ],
      synthesis: 'Akagera and Yellowstone are both predator reintroductions producing trophic cascades, but the political and historical contexts could not be more different. Yellowstone reintroduced wolves in a wealthy nation with deep, contested federal protection traditions. Akagera reintroduced lions in a country still recovering from genocide, under a community-managed model that combines conservation with economic recovery. Akagera proves that the trophic-cascade mechanic is universal AND that the social architecture around it must be locally co-designed. African Parks + RDB created a model where the predator AND the community benefit, financially and politically. That is the harder design challenge — and Akagera has done it well enough to be globally cited.',
      sources: [
        'African Parks Network · Akagera Management Company',
        'Rwanda Development Board · Tourism and Conservation Department',
        'Akagera National Park annual reports (2015–present)',
        'IUCN African Lion Working Group',
        'Lion Recovery Fund · Wildlife Conservation Network',
        'Save the Rhino International · Rwanda rhino reintroduction documentation',
        'Maisels et al., "Devastating decline of forest elephants in Central Africa" PLoS One (2013) — contextual'
      ],
      aiDisclaimer: 'AI scenario coach. Not a Rwandan park ranger, not an African Parks staff member, not a community representative from pastoralist groups near Akagera. For real authority consult African Parks, RDB, and the communities directly involved in park co-management.'
    },

    // ────────────── OUTBREAK FAMILY · 2nd scenario ──────────────
    {
      id: 'liberia',
      family: 'outbreak',
      icon: '🩺',
      region: 'Lofa County · Liberia',
      regionFlag: '🇱🇷',
      label: 'Liberia Ebola Response 2014',
      scale: '18 months · 4 demographics',
      yearLabel: 'Phase',
      color: FAMILY_COLORS.outbreak.primary,
      shortDesc: '2014 West African Ebola epidemic, the worst Ebola outbreak in history. You coordinate response in Lofa County, where the outbreak started. Community trust, traditional burial practice, and the WHO/MSF response architecture are all under simultaneous strain.',
      briefing: 'It is March 2014. A 2-year-old child in Meliandou village, Guinea, has died of an unknown illness. By June, cases have crossed into Lofa County in northern Liberia. By the end of the year this will become the worst Ebola epidemic in history: 28,600 cases, 11,300 deaths across West Africa. Liberia\'s health system, recovering from a 14-year civil war (1989–2003), has 50 doctors for 4 million people. You are coordinating Lofa County\'s response, working across the Liberian Ministry of Health, WHO Country Office, Médecins Sans Frontières (MSF), local chiefs, and traditional healers. Trust between communities and the post-war government is fragile. Traditional burial practices include ritual washing of the dead — a major Ebola transmission vector. Your decisions over 18 months will shape recovery for a generation.',
      entities: [
        { id: 'cases',    name: 'Case curve (lower is better)', icon: '📉', init: 25, label: 'epidemic trajectory — INVERTED' },
        { id: 'community',name: 'Community trust',             icon: '🏘️', init: 30, label: 'social license + cooperation' },
        { id: 'healers',  name: 'Traditional healers + chiefs',icon: '👴', init: 32, label: 'cultural partnership' },
        { id: 'health',   name: 'Health system capacity',      icon: '🏥', init: 28, label: 'ETU beds + staff' },
        { id: 'survivors',name: 'Survivor support',            icon: '🌅', init: 20, label: 'reintegration + care' }
      ],
      entityInverted: { cases: true },
      decisions: [
        {
          period: 'Phase 1 · Outbreak emerges (March–July 2014)',
          prompt: 'First cases in Lofa County. International attention minimal. Three options to coordinate the early response. Which?',
          options: [
            { id: 'a', label: 'Quarantine border communities + military checkpoint enforcement (the West Point precedent)', effects: { cases: 5, community: -25, healers: -15, health: 0 }, narrative: 'Cases keep spreading underground. West Point shootings (Monrovia, August 2014) become global news for the wrong reasons. Trust collapses.' },
            { id: 'b', label: 'Community-engagement-first: partner with chiefs and traditional healers from week 1, train them as transmission educators', effects: { healers: 28, community: 22, cases: -8, health: 5 }, narrative: 'Chiefs become the front-line educators. Traditional healers redirect patients to clinics. The "Community Care Centre" model emerges.' },
            { id: 'c', label: 'Build ETUs (Ebola Treatment Units) fast; partner with MSF for clinical capacity', effects: { health: 18, cases: -3, community: -5 }, narrative: 'Clinical capacity grows. Communities still seeing it as "Ebola is a government and foreigner problem." Cases continue.' }
          ]
        },
        {
          period: 'Phase 2 · The surge (August–November 2014)',
          prompt: 'Cases doubling weekly. International press calls Liberia "ground zero." US military deploys ~3,000 troops to build ETUs. WHO declares Public Health Emergency. Burial practice is the central transmission point. What do you support?',
          options: [
            { id: 'a', label: 'Government bans traditional burial; mandatory cremation enforced by police', effects: { cases: 8, community: -28, healers: -22 }, narrative: 'Burials go underground. Community-trust ruptures. The Sirleaf administration is criticised for years afterward. Cases spike.' },
            { id: 'b', label: 'Develop "Safe and Dignified Burial" protocols with traditional healers and Christian / Muslim leaders; train community burial teams', effects: { cases: -22, healers: 22, community: 18, health: 8 }, narrative: 'The single most important intervention of the entire response. Cases drop within 6 weeks. WHO cites this as a global model for future epidemics.' },
            { id: 'c', label: 'Let traditional burial continue; focus all effort on hospital infectious-disease control', effects: { cases: 15, healers: 5, health: -8 }, narrative: 'Cases keep climbing. Healthcare workers infected at scale. Some doctors flee Lofa County.' }
          ]
        },
        {
          period: 'Phase 3 · Curve bends (December 2014–April 2015)',
          prompt: 'Case curve flattening. ETUs running. Community Care Centres scaling. Survivor population growing — and getting stigmatised and ostracised in their villages. What is your priority?',
          options: [
            { id: 'a', label: 'Survivor support program: community reintegration ceremonies, psychological care, scholarships for orphans, mobile-clinic survivor cohort follow-up', effects: { survivors: 28, community: 12, healers: 8 }, narrative: 'Survivors regain place in community. Long-term Ebola sequelae (vision, joint problems) tracked and treated. Hard-earned trust deepens.' },
            { id: 'b', label: 'Focus on getting to zero cases as fast as possible; survivor care can come after', effects: { cases: -8, survivors: -15, community: -5 }, narrative: 'Cases reach near zero by spring. Survivor mental-health crisis intensifies. Some survivors take their own lives.' },
            { id: 'c', label: 'Rebuild the health system: expand training of Liberian doctors, nurses, lab technicians', effects: { health: 25, survivors: 8, community: 5 }, narrative: 'Long-term capacity built. Future-outbreak readiness improves. Surviving healthcare workers feel investment.' }
          ]
        },
        {
          period: 'Phase 4 · Recovery and learning (May 2015 onward)',
          prompt: 'Liberia declared Ebola-free in May 2015 (after a brief re-emergence). 18 months in. What is your closing legacy commitment?',
          options: [
            { id: 'a', label: 'Permanent community-health-worker network: every village has trained CHW for future outbreaks, integrated with traditional healers and chiefs', effects: { community: 25, healers: 18, health: 15, cases: -8 }, narrative: 'Liberia\'s 2018 Lassa fever outbreak and 2020 COVID response leverage this infrastructure. Globally cited as the lesson learned.' },
            { id: 'b', label: 'National Public Health Institute (NPHIL) — a CDC-style federal authority for disease surveillance', effects: { health: 22, community: 5, survivors: 5 }, narrative: 'NPHIL becomes regional leader. International funding flows. Some critics worry it pulls staff from local clinics.' },
            { id: 'c', label: 'International accountability: hold WHO, Western donors, and pharma accountable for the slow vaccine response and the late ZMapp trial controversy', effects: { community: 12, healers: 8, survivors: 8 }, narrative: 'Liberian-led documentation shapes future epidemic ethics. The "African voices first" principle becomes institutional in future global outbreak response.' }
          ]
        }
      ],
      synthesis: 'Liberia 2014 and Mumbai monsoon dengue both run on the trust-feedback mechanic, at vastly different scales of mortality and global attention. Liberia teaches the absolute central lesson: when the outbreak intersects with deeply held cultural practice (traditional burial), the choice between cultural-suppression and cultural-partnership determines the trajectory. The "Safe and Dignified Burial" protocol — a partnership with traditional and religious leaders rather than a ban — was the single most important intervention of the entire West African epidemic. The technical interventions (ETUs, contact tracing, vaccines in late 2015) were necessary; the cultural partnership was load-bearing.',
      sources: [
        'Liberian Ministry of Health · National Public Health Institute of Liberia (NPHIL)',
        'WHO West Africa Region · Ebola Situation Reports 2014–2016',
        'Médecins Sans Frontières (MSF) · "Pushed to the Limit and Beyond" report (2015)',
        'Paul Farmer, "Fevers, Feuds, and Diamonds: Ebola and the Ravages of History" (2020)',
        'Helen Epstein, "Ebola in Liberia: An Epidemic of Rumors" (NYRB)',
        'Sirleaf government archive · post-Ebola reflections',
        'WHO Independent Panel · "After Ebola in West Africa" Lancet (2016)'
      ],
      aiDisclaimer: 'AI scenario coach. Not a Liberian Ministry of Health officer, MSF clinician, traditional chief, healer, or Ebola survivor. For real authority consult the cited Liberian institutions and the survivor-led documentation projects.'
    },

    // ────────────── CLIMATE FAMILY · 2nd scenario ──────────────
    {
      id: 'bangladesh',
      family: 'climate',
      icon: '🌊',
      region: 'Bangladesh Delta · Bangladesh',
      regionFlag: '🇧🇩',
      label: 'Bangladesh Delta Adaptation',
      scale: '20 years · 6 sectors',
      yearLabel: 'Period',
      color: FAMILY_COLORS.climate.primary,
      shortDesc: '170M people in a country that is ~80% delta floodplain. Cyclones, salinity intrusion, internal migration to Dhaka. You advise the Bangladesh Climate Change Strategy and Action Plan team. Same inter-sector physics as Maine and Marshall Islands; vastly larger population and stakes.',
      briefing: 'You are working with the Bangladesh Climate Change Strategy and Action Plan (BCCSAP) team, advising the Department of Environment and the Ministry of Disaster Management. Bangladesh is 80% delta floodplain — the Ganges, Brahmaputra, and Meghna rivers converge in a low-lying country home to 170 million people. Sea-level rise of 0.5m by 2050 (IPCC SSP2-4.5) will displace ~17 million people. Cyclone intensity is increasing. Salinity intrusion is destroying rice paddies. Internal migration to Dhaka and Chittagong is reaching megacity capacity. International climate finance is constrained. You are working out the next 20 years (2025–2045) in four 5-year periods across six policy sectors. Unlike the Marshall Islands, migration cannot solve this — there are too many people, and no single country will absorb them.',
      entities: [
        { id: 'cyclone', name: 'Cyclone shelters + early warning', icon: '🌀', init: 45, label: 'evacuation capacity' },
        { id: 'salt',    name: 'Salinity + freshwater',           icon: '💧', init: 35, label: 'agricultural water access' },
        { id: 'food',    name: 'Food security',                   icon: '🌾', init: 42, label: 'rice + fisheries + aquaculture' },
        { id: 'dhaka',   name: 'Dhaka urban capacity',            icon: '🏙️', init: 30, label: 'megacity infrastructure + climate-migrant absorption' },
        { id: 'coastal', name: 'Coastal protection',              icon: '🌊', init: 40, label: 'embankments + Sundarbans + chars' },
        { id: 'finance', name: 'Climate finance + adaptation budget', icon: '🌍', init: 38, label: 'GCF + bilateral + domestic' }
      ],
      decisions: [
        {
          period: '2025–2030 · Foundation',
          prompt: 'BCCSAP refresh due. $8B/year adaptation gap. International climate finance at $2B/year. Where do you direct the first wave of investment?',
          options: [
            { id: 'a', label: 'Cyclone preparedness: more shelters, mobile evacuation systems, community-based early warning (the proven Bangladesh model)', effects: { cyclone: 25, coastal: 8, food: 5 }, narrative: 'Cyclone mortality continues its multi-decade decline. Bangladesh cited globally as the cyclone-preparedness model. Other sectors lagging.' },
            { id: 'b', label: 'Salinity-resistant agriculture: BRRI salt-tolerant rice varieties, integrated rice-fish-shrimp polyculture, women-led training', effects: { salt: 18, food: 22, dhaka: -3 }, narrative: 'Food production in coastal districts stabilises. Some farmers transition to aquaculture. BRRI becomes a regional research powerhouse.' },
            { id: 'c', label: 'Sundarbans mangrove restoration + coastal embankment overhaul (Polder Master Plan)', effects: { coastal: 25, cyclone: 12, food: 8, salt: 5 }, narrative: 'Nature-based defence layered with engineered protection. Long construction timeline but durable.' }
          ]
        },
        {
          period: '2030–2035 · The migration squeeze',
          prompt: 'Two consecutive cyclones (Cat 4 + Cat 5) hit in 2032 and 2033. Climate displacement accelerating. Dhaka receiving 500K climate migrants/year. The city is at infrastructure breaking point. Your policy lever:',
          options: [
            { id: 'a', label: 'Internal-migration infrastructure: build secondary climate-resilient cities (Khulna, Rajshahi, Sylhet) as alternative destinations to Dhaka', effects: { dhaka: 22, coastal: 8, finance: -8, food: 5 }, narrative: 'Secondary cities receive migration flow. Dhaka pressure eases. Climate-resilient urban planning template emerges.' },
            { id: 'b', label: 'In-place adaptation: massively scale BRAC-led community-based adaptation in vulnerable districts so people can stay', effects: { coastal: 15, food: 15, dhaka: 8, salt: 8 }, narrative: 'People stay in homeland longer. Climate-vulnerable districts strengthen. Dhaka pressure still acute but slowing.' },
            { id: 'c', label: 'International labour mobility agreements: pursue circular-migration pathways to Gulf states, Malaysia, EU under a climate-mobility framework', effects: { dhaka: 12, finance: 18 }, narrative: 'Migration becomes a sanctioned development pathway. Remittances flow. Some scholars critique the "exporting climate vulnerability" framing.' }
          ]
        },
        {
          period: '2035–2040 · Loss and damage',
          prompt: 'COP30 (2025) loss-and-damage fund operationalised. Bangladesh is positioned to be a leading recipient AND a leading voice. Strategic choice ahead:',
          options: [
            { id: 'a', label: 'Lead the V20 (Vulnerable Twenty) coalition; co-chair with Marshall Islands and Mozambique; build the global architecture for loss-and-damage', effects: { finance: 28, coastal: 8, dhaka: 5 }, narrative: 'Bangladesh becomes a global diplomatic leader on climate justice. Loss-and-damage funds flow predictably. Domestic adaptation accelerates.' },
            { id: 'b', label: 'Bilateral focus: maximise direct deals with EU, UK, Norway, US, Japan; less multilateral exposure', effects: { finance: 18, food: 5, coastal: 5 }, narrative: 'Predictable revenue. Bangladesh perceived as transactional rather than principled. Less international solidarity influence.' },
            { id: 'c', label: 'Domestic-finance pivot: green bonds, climate-tax on garment exports, sovereign-wealth-style climate fund', effects: { finance: 22, food: 8, dhaka: 5 }, narrative: 'Reduced international dependence. Garment industry partially co-opted to climate finance. Long-term sovereignty over adaptation.' }
          ]
        },
        {
          period: '2040–2045 · Institutionalise',
          prompt: '20 years in. Bangladesh has the world\'s best cyclone-preparedness system, a global voice on loss-and-damage, a transformed agricultural sector. Final commitment for the next 20 years:',
          options: [
            { id: 'a', label: 'Constitutional climate provisions: enshrine climate adaptation, intergenerational equity, and migrant rights in updated constitution', effects: { coastal: 12, dhaka: 12, food: 12, finance: 12, cyclone: 10, salt: 8 }, narrative: 'Climate sovereignty institutionalised across all sectors. Future political administrations bound to adaptation framework. Cited globally.' },
            { id: 'b', label: 'Mega-engineering: 30-year Coastal Defence Master Plan, Dutch-collaboration polder overhaul, full Sundarbans expansion', effects: { coastal: 28, cyclone: 12, food: 8, finance: -8 }, narrative: 'Engineered protection world-class. Significant cost. Some critique of over-reliance on infrastructure.' },
            { id: 'c', label: 'Diaspora-anchored sovereignty: formalise Bangladeshi diaspora (10M+ globally) as climate-finance and political-advocacy partners', effects: { finance: 22, dhaka: 12, food: 8 }, narrative: 'Diaspora becomes structural to homeland adaptation. Remittance + advocacy + return-investment circuits institutionalised.' }
          ]
        }
      ],
      synthesis: 'Bangladesh and Marshall Islands climate adaptation share the inter-sector feedback mechanic and the existential-stakes framing, but the absolute population scale changes everything. RMI can plausibly relocate its 60K citizens to Hawaii / Arkansas. Bangladesh\'s 170M cannot relocate; no country will absorb 17M climate migrants. Bangladesh\'s solution must be in-place adaptation at unprecedented scale. The lesson Marshall Islands teaches the world through small-island diplomacy, Bangladesh teaches through scale: cyclone-preparedness saves lives at scale, community-based adaptation works at scale, climate-finance can be domestically generated at scale. Both nations show climate justice is not a Western abstraction; it is a national-survival operating principle.',
      sources: [
        'Bangladesh Climate Change Strategy and Action Plan (BCCSAP) · Department of Environment',
        'Bangladesh Rice Research Institute (BRRI) · salt-tolerant variety program',
        'BRAC · community-based adaptation programs (largest NGO globally)',
        'Climate Vulnerable Forum / V20 Group',
        'IPCC AR6 Working Group II · Asia chapter',
        'Saleemul Huq (ICCCAD) — Bangladesh adaptation research',
        'Tasneem Siddiqui (RMMRU) — climate migration research'
      ],
      aiDisclaimer: 'AI scenario coach. Not a Bangladesh government official, BRRI scientist, BRAC field worker, char-dweller, or climate migrant. For real authority consult the cited institutions, ICCCAD, and Bangladeshi climate journalists.'
    },

    // ────────────── FIRE FAMILY · 2nd scenario ──────────────
    {
      id: 'karuk',
      family: 'fire',
      icon: '🌰',
      region: 'Karuk Aboriginal Territory · Klamath–Six Rivers National Forest, Northern California',
      regionFlag: '🇺🇸',
      label: 'Karuk Cultural Fire Partnership',
      scale: '10 years · 5 entities',
      yearLabel: 'Period',
      color: FAMILY_COLORS.fire.primary,
      shortDesc: 'After a century of fire suppression, the Karuk Tribe partners with US Forest Service to restore cultural fire on oak woodlands. Different country from Yarralin (temperate Pacific Northwest vs tropical Top End) and Wabanaki (Pacific vs Atlantic). Same Indigenous-led principle.',
      briefing: 'You are working with the Karuk Tribe Department of Natural Resources on the Klamath River corridor in Northern California, Karuk aboriginal territory since time immemorial. From 1911 until very recently, US Forest Service policy was total fire suppression. The Karuk people had practiced cultural burning (clearing oak woodland understory in the fall, protecting tan oak acorn crops, encouraging fire-following foods like camas and beargrass) for many generations before that. A century of suppression has produced massive fuel loads — and increasingly catastrophic late-summer wildfires (2008 Iron Complex, 2017 Klamathon, 2020 Slater fires). In 2015 the Karuk Tribe DNR signed an MOU with USFS to integrate Karuk fire knowledge into Klamath–Six Rivers management. You are coordinating the next 10 years. Note: this scenario is about the partnership work and the policy choices, NOT a representation of specific cultural fire knowledge, which belongs to the Karuk Tribe.',
      entities: [
        { id: 'oak',         name: 'Oak woodland + acorns',     icon: '🌰', init: 38, label: 'mast productivity' },
        { id: 'tanoak',      name: 'Tan oak (cultural food)',   icon: '🌳', init: 32, label: 'health + sudden-oak-death risk' },
        { id: 'understory',  name: 'Fire-following plants',     icon: '🌾', init: 28, label: 'camas + beargrass + huckleberry' },
        { id: 'partnership', name: 'Karuk DNR–USFS partnership',icon: '🤝', init: 35, label: 'tribal-federal trust' },
        { id: 'fuel',        name: 'Fuel load / wildfire risk', icon: '🔥', init: 78, label: 'tinder accumulated — INVERTED: lower is better' }
      ],
      entityInverted: { fuel: true },
      decisions: [
        {
          period: 'Year 1–2 · Building the MOU',
          prompt: 'MOU signed but fragile. USFS career staff range from enthusiastic to skeptical. Karuk fire practitioners want sovereignty over which knowledge is shared and how. What is your first build?',
          options: [
            { id: 'a', label: 'Co-develop a Karuk-led training program for USFS staff. Karuk Tribe DNR sets curriculum; USFS pays staff time to attend. No knowledge extracted to federal documents.', effects: { partnership: 25, oak: 5, fuel: -8 }, narrative: 'Trust foundation built. Several USFS fire staff become long-term partners. Karuk knowledge sovereignty respected.' },
            { id: 'b', label: 'Push USFS to formally adopt Karuk practices into federal fire-management plan; produce documents and procedures', effects: { partnership: -15, oak: 8, fuel: -10 }, narrative: 'Some technical wins. Karuk Tribe concerned about traditional knowledge being codified in federal documents without consent.' },
            { id: 'c', label: 'Start small: pilot prescribed-burn project on a single watershed, Karuk fire practitioners lead, USFS provides logistical support only', effects: { partnership: 18, oak: 12, understory: 12, fuel: -12 }, narrative: 'Proof of concept on the ground. Karuk practitioners on country. USFS learns by observing, not by directing.' }
          ]
        },
        {
          period: 'Year 3–5 · Scaling fall burns',
          prompt: 'First successful cultural-fire seasons. Oak woodlands responding. But a wildfire near Yreka in 2026 triggers political backlash. State legislators question prescribed-burn safety. What do you do?',
          options: [
            { id: 'a', label: 'Hold the line publicly: Karuk Tribe DNR and USFS jointly release data showing cultural-burn-treated areas reduced wildfire severity', effects: { partnership: 22, fuel: -15, oak: 8 }, narrative: 'Joint communication strengthens the partnership. Data convinces some legislators. Karuk practitioners gain regional standing.' },
            { id: 'b', label: 'Pause prescribed burns for one year while political heat cools', effects: { fuel: 12, oak: -5, partnership: -8 }, narrative: 'Politics calm. Fuel loads climb. Karuk practitioners express frustration that political risk falls on cultural work first.' },
            { id: 'c', label: 'Quietly continue burns under low-profile project codes; minimal communication', effects: { fuel: -10, oak: 5, partnership: -5 }, narrative: 'Work continues. Public narrative drifts. Eventually a journalist surfaces the work; framing is mixed.' }
          ]
        },
        {
          period: 'Year 6–7 · A megafire tests the model',
          prompt: 'A late-August lightning complex ignites in adjacent National Forest. Wildfire approaches Orleans (Karuk community). Cultural-fire-treated areas form a buffer in some directions. What is your strategic response?',
          options: [
            { id: 'a', label: 'Integrated incident-command: Karuk DNR fire practitioners co-lead burn operations with USFS Type 1 incident management team', effects: { partnership: 25, fuel: -18, oak: 5, tanoak: 8 }, narrative: 'Cultural-burn buffers slow the fire. Karuk practitioners save Orleans. Incident-command integration becomes a national model.' },
            { id: 'b', label: 'Defer to federal incident command; Karuk practitioners advise only', effects: { partnership: -8, fuel: 5, oak: -3 }, narrative: 'Fire managed federally. Some Karuk-treated areas saved by good luck. Partnership credibility cooled.' },
            { id: 'c', label: 'Karuk Tribe declares emergency on tribal trust land; tribal-led suppression with USFS providing aerial support only', effects: { partnership: 12, fuel: -8, tanoak: 12 }, narrative: 'Tribal sovereignty visible. Orleans safe. Some federal officials grumble about the precedent.' }
          ]
        },
        {
          period: 'Year 8–10 · Institutionalize',
          prompt: 'Decade in. Cultural fire restored on substantial Karuk aboriginal territory. Karuk Tribe DNR has trained dozens of practitioners. National attention. What is the closing commitment?',
          options: [
            { id: 'a', label: 'Karuk Climate Adaptation Plan implementation: full restoration of cultural fire across watershed, multi-generational practitioner training, food sovereignty linked to acorn + tan oak management', effects: { partnership: 18, oak: 22, tanoak: 22, understory: 18, fuel: -15 }, narrative: 'Cultural fire institutionalized as primary land management. Karuk food sovereignty rebuilt. National model for Indigenous-led fire.' },
            { id: 'b', label: 'Spread the model: support Yurok, Hupa, and other PNW tribes to develop parallel partnerships with their federal-land neighbours', effects: { partnership: 22, oak: 12, fuel: -10 }, narrative: 'Regional network of Indigenous-led fire programs forms. Karuk Tribe DNR becomes consulting hub. Knowledge transfers within Indigenous community, not extracted.' },
            { id: 'c', label: 'Constitutional protection: pursue federal co-management designation for Karuk aboriginal territory, beyond an MOU', effects: { partnership: 15, oak: 8, fuel: -8, tanoak: 5 }, narrative: 'Slow legal process. Some progress under future administrations. Eventually opens the door to genuine co-management.' }
          ]
        }
      ],
      synthesis: 'Karuk and Wabanaki and Yarralin cultural fire stewardship are three points on the same map. All three operate on the same physics (early/cool fire interrupts fuel accumulation that produces destructive late/hot fire). All three were systematically suppressed by colonial fire policies. All three are now being institutionally restored — and in every case the restoration depends on Indigenous-led organising that preceded the federal partnership by decades. Karuk teaches one additional, sharp lesson: traditional knowledge sovereignty is structural. Knowledge can be partnered with, learned from, and applied alongside; it cannot be extracted into federal documents without consent. The MOU model that respects that sovereignty is also the model that produces the most durable on-the-ground stewardship.',
      sources: [
        'Karuk Tribe · Department of Natural Resources',
        'Karuk Tribe · Eco-Cultural Resources Management Plan',
        'Cultural Fire Management Council (Karuk + Yurok partnership)',
        'Indigenous Peoples Burning Network (IPBN)',
        'Frank Lake (Karuk descendant, USFS PSW Research Station) publications',
        'US Forest Service · Klamath National Forest + Six Rivers National Forest',
        'Sarah Hardy (USFS) and Bill Tripp (Karuk DNR), various publications',
        'Norgaard, "Salmon and Acorns Feed Our People: Colonialism, Nature, and Social Action" (2019)'
      ],
      aiDisclaimer: 'AI scenario coach for teaching about the partnership and policy choices, NOT a representation of Karuk cultural fire knowledge, which belongs to the Karuk Tribe and is not appropriate to render in software. Not a Karuk person, not a Karuk Tribe DNR staff member, not a USFS officer. For real authority consult the Karuk Tribe directly.'
    },

    // ────────────── WATERSHED FAMILY · 2nd scenario ──────────────
    {
      id: 'murraydarling',
      family: 'watershed',
      icon: '🪶',
      region: 'Murray–Darling Basin · Australia (NSW, VIC, SA, QLD, ACT)',
      regionFlag: '🇦🇺',
      label: 'Murray–Darling Basin Plan',
      scale: '15 years · 6 components',
      yearLabel: 'Period',
      color: FAMILY_COLORS.watershed.primary,
      shortDesc: 'Largest river basin in Australia, 1M sq km, 7 jurisdictions. Over-allocation through the 20th century, Millennium Drought collapse, 2012 Basin Plan, ongoing political battles. You coordinate between Murray–Darling Basin Authority, MLDRIN/NBAN First Nations, irrigators, and the Lower Lakes communities.',
      briefing: 'You are working with the Murray–Darling Basin Authority (MDBA), the federal agency coordinating water across the 1-million-square-kilometre Murray–Darling Basin — Australia\'s largest river system and the country\'s agricultural heartland. It is 2010. The basin is emerging from the Millennium Drought (2001–2009), the worst drought in Australian recorded history. The Lower Lakes (Lake Alexandrina and Lake Albert at the river\'s mouth in South Australia) were acid-sulfate hellscapes by 2009. Aboriginal and Torres Strait Islander peoples — Barkindji, Ngarrindjeri, Yorta Yorta, Wiradjuri, Murrawarri, and dozens of other Nations — have had unbroken cultural and ceremonial relationships with this river system for tens of thousands of years. Irrigators (cotton, dairy, citrus, rice) hold senior water entitlements. Environmental water managers are a new actor with new powers. The 2012 Basin Plan is being negotiated. You have 15 years.',
      entities: [
        { id: 'headwaters',  name: 'Headwaters / Snowy alpine', icon: '🏔️', init: 55, label: 'flow + snowmelt' },
        { id: 'redgum',      name: 'River red gum forests',     icon: '🌳', init: 35, label: 'flood-dependent health' },
        { id: 'cultural',    name: 'Aboriginal cultural flows', icon: '🪶', init: 22, label: 'access + ceremony + fishery' },
        { id: 'irrigation',  name: 'Irrigation agriculture',    icon: '🚜', init: 60, label: 'allocation + viability' },
        { id: 'lowerlakes',  name: 'Lower Lakes + Coorong',     icon: '🦢', init: 28, label: 'estuary + Ramsar wetland health' },
        { id: 'market',      name: 'Water-trading market',      icon: '💱', init: 50, label: 'transparency + manipulation risk' }
      ],
      decisions: [
        {
          period: '2010–2012 · Basin Plan negotiation',
          prompt: 'Guide to the Basin Plan released October 2010. Irrigators burn copies of it in regional towns. South Australia (downstream, getting almost no water during drought) demands big cuts. First Nations want water rights, not just consultation. What is your negotiating priority?',
          options: [
            { id: 'a', label: 'Hold the line on the science-recommended Sustainable Diversion Limit (~3000–4000 GL recovery for the environment), even if political cost is high', effects: { redgum: 18, lowerlakes: 22, irrigation: -22, cultural: 8 }, narrative: 'Strong environmental outcome enshrined in legislation. Irrigator backlash sustained. Some basin towns hollow out as irrigators sell entitlements.' },
            { id: 'b', label: 'Negotiate down to a politically-survivable 2750 GL with "efficiency offsets" so irrigators keep some allocation through infrastructure upgrades', effects: { redgum: 8, lowerlakes: 12, irrigation: 5, cultural: 3, market: 5 }, narrative: 'Plan passes. Compromise hailed politically. Environmental groups call it inadequate. The 2750 number becomes the political baseline forever.' },
            { id: 'c', label: 'Build the Plan around cultural flows from the start; MLDRIN and NBAN are signatory partners; Aboriginal Nations water entitlements become a separate class', effects: { cultural: 25, redgum: 8, lowerlakes: 8, irrigation: -10 }, narrative: 'Genuinely sovereignty-respecting framework. Politically harder to deliver but globally cited as a model.' }
          ]
        },
        {
          period: '2013–2017 · Implementation and water-buybacks',
          prompt: 'Federal government buying back water entitlements from willing-seller irrigators. Some basin towns losing population. Northern Basin water-theft allegations surface (Four Corners report, 2017). What is your enforcement strategy?',
          options: [
            { id: 'a', label: 'Major federal compliance crackdown: independent water inspectorate, satellite metering, prosecutions', effects: { market: 25, redgum: 8, lowerlakes: 8, irrigation: -8, cultural: 5 }, narrative: 'Compliance regime hardens. Cotton-industry leaders prosecuted. The Northern Basin gets real oversight for the first time.' },
            { id: 'b', label: 'State-level enforcement only; preserve federal-state cooperation', effects: { market: -8, irrigation: 5, redgum: -5 }, narrative: 'State agencies under-resource enforcement. Water theft continues. South Australian premier publicly attacks NSW.' },
            { id: 'c', label: 'Modernize the market: real-time satellite metering for all licensees, full transparency portal, automated compliance', effects: { market: 28, irrigation: 5, redgum: 5, cultural: 8 }, narrative: 'Australia\'s water market becomes the most transparent in the world. Public trust slowly rebuilds.' }
          ]
        },
        {
          period: '2017–2020 · Fish kills and Black Summer',
          prompt: 'Late 2018 / early 2019: mass fish kills at Menindee (Barkindji country) on the Darling River — hundreds of thousands of native fish (Murray cod, golden perch) dead. Royal Commission underway. 2019–2020 Black Summer bushfires hit headwaters. Climate change is no longer abstract. Strategic choice:',
          options: [
            { id: 'a', label: 'Climate-adjust the entire Basin Plan: re-baseline ecological flows on post-2020 hydrology, increase environmental water reserves', effects: { redgum: 22, lowerlakes: 18, cultural: 12, irrigation: -18 }, narrative: 'Plan refreshed for climate reality. Irrigator political revolt sustained but science position strengthened. Globally cited as climate-realist water reform.' },
            { id: 'b', label: 'Emergency cultural-flows partnership with MLDRIN/NBAN: First Nations co-designed Northern Basin recovery, with Barkindji-led monitoring at Menindee', effects: { cultural: 28, redgum: 12, lowerlakes: 5 }, narrative: 'Cultural flows become a permanent program element. Barkindji rangers monitor the Menindee Lakes. Sovereignty + science aligned.' },
            { id: 'c', label: 'Maintain plan; focus on Lower Lakes barrage operations to keep the river mouth open', effects: { lowerlakes: 22, redgum: 5, irrigation: 0 }, narrative: 'Estuary stabilises. Upstream issues continue. South Australia happier; NSW and QLD irrigators unchanged.' }
          ]
        },
        {
          period: '2020–2025 · Long-term governance',
          prompt: '15 years in. Basin Plan delivery is partial, contested, but durable. First Nations have more authority than before but less than they sought. Climate change is making the original recovery targets harder. Closing commitment:',
          options: [
            { id: 'a', label: 'Treaty pathway: integrate cultural flows + Aboriginal water rights into the developing Australian treaty process', effects: { cultural: 28, redgum: 12, lowerlakes: 8, irrigation: -5 }, narrative: 'Cultural flows become legally entrenched in a constitutional way. Globally cited Indigenous-water-rights framework. Slow but durable.' },
            { id: 'b', label: 'Climate-adaptive water market: integrate climate scenarios into entitlement valuations, sovereign-wealth-style basin-recovery fund', effects: { market: 22, irrigation: 12, redgum: 12, lowerlakes: 8 }, narrative: 'Market becomes a true climate-adaptation instrument. Irrigators with marginal land transition out via market signals.' },
            { id: 'c', label: 'Reorient to nature-based solutions: floodplain re-connection, wetland restoration funded by carbon-credit revenue', effects: { redgum: 22, lowerlakes: 22, cultural: 12, market: 8 }, narrative: 'River-red-gum forests recover. Coorong rebuilds. The river system breathes again.' }
          ]
        }
      ],
      synthesis: 'Murray–Darling and Klamath and central-Maine watershed restoration share the same hydrological-cascade physics (flow → habitat → cultural fishery → estuary), but each operates at a different scale and political configuration. Klamath\'s breakthrough was Indigenous-led dam removal at unprecedented scale; Murray–Darling\'s breakthrough is contested cultural-flows policy at continental scale; Maine\'s is integrated state-tribal-federal river restoration. In every case, the political work of organising — Yurok/Karuk/Klamath in the PNW, MLDRIN/NBAN/Barkindji/Ngarrindjeri/Yorta Yorta in Australia, Penobscot Nation in Maine — preceded the engineering. The water comes back when the people who have been organising for generations are finally heard.',
      sources: [
        'Murray–Darling Basin Authority (MDBA)',
        'Murray Lower Darling Rivers Indigenous Nations (MLDRIN)',
        'Northern Basin Aboriginal Nations (NBAN)',
        'Yorta Yorta Nation Aboriginal Corporation',
        'CSIRO Land and Water · Basin science publications',
        'Productivity Commission · Murray–Darling Basin Plan: Five-Year Assessment (2018)',
        'Independent Assessment of the 2018–19 Lower Darling Fish Death Event (Vertessy review)',
        'Mary White, "Listen to the Rivers" (2018)'
      ],
      aiDisclaimer: 'AI scenario coach. Not a MDBA officer, not a member of Barkindji / Ngarrindjeri / Yorta Yorta / Wiradjuri / Murrawarri or any other Basin First Nation, not an irrigator. For real authority consult the cited institutions, the First Nations Boards (MLDRIN, NBAN), and the rivers themselves.'
    }
  ];

  // ── Group scenarios by family for the catalog UI ──
  function scenariosByFamily(familyId) {
    return SCENARIOS_LIBRARY.filter(function(s) { return s.family === familyId; });
  }

  // ── Family Pairing Insight: deep cross-region synthesis ──
  // Surfaces only when a student has completed BOTH a Maine anchor AND
  // at least one cross-region scenario in the same mechanic family.
  // Each is hand-written to land the specific cross-region lesson.
  var FAMILY_PAIRING_INSIGHTS = {
    fire: {
      title: 'Indigenous fire stewardship is a continental practice, not a regional curiosity',
      text: 'You have now stewarded Wabanaki mosaic fire on Maine\'s blueberry barrens, Karangpurru / Mudburra-Jingili cool burning in Australia\'s Top End, AND Karuk cultural fire partnership in the Klamath–Six Rivers National Forest. Three continents, three biomes (Northeast forest, tropical savanna, temperate oak woodland), three different colonial histories of fire suppression, and identical underlying physics: low-intensity early-season patchwork fire interrupts the fuel-accumulation cycle that produces destructive late-season wildfire. All three centre Indigenous knowledge as primary, not consultative. The Karuk scenario adds a sharp lesson: traditional knowledge sovereignty is structural — knowledge can be partnered with and applied alongside but cannot be extracted into federal documents without consent. The IPCC, USFS, NAILSMA, and the CSIRO are all converging on what these knowledge holders have practiced for tens of thousands of years.'
    },
    conservation: {
      title: 'Trophic cascades reorganise systems; the social architecture around them is locally specific',
      text: 'You have now restored wolves in Yellowstone AND lions in Akagera. Both produced trophic cascades. Both required two decades of community work. But the social architectures are completely different: Yellowstone navigated a wealthy nation\'s contested federal-state-tribal jurisdictions and a 70-year political grievance. Akagera navigated post-genocide community recovery, African Parks public-private management, and active community revenue-sharing with pastoralists. The biology was the cleaner part in both cases. The social architecture is where the actual stewardship work happens — and it cannot be imported across borders.'
    },
    outbreak: {
      title: 'Trust feedback is the universal currency of public health',
      text: 'You have now coordinated outbreak response in Maine, Mumbai during dengue monsoon, AND Liberia during the 2014 Ebola epidemic. Different pathogens, different scales (4 demographics vs 20 million vs national survival), different baseline trust. Universal lesson: in every single case, the cultural-partnership intervention beat the cultural-suppression intervention. Mumbai\'s SEWA partnership beat top-down landlord fines. Liberia\'s Safe-and-Dignified-Burial partnership with chiefs and traditional healers beat the burial-ban + military approach. Maine\'s community-health-worker model outperforms top-down mandates. The pattern is so consistent it\'s worth holding as a working rule of thumb (a point CDC\'s Tom Frieden has argued): the technical intervention is downstream of the cultural partnership.'
    },
    watershed: {
      title: 'Watersheds are restored by Indigenous-led organising, not by engineering alone',
      text: 'You have now restored watersheds in Maine, the Klamath, AND the Murray–Darling Basin. Three different scales (one river / 16K sq miles / 1 million sq km), three different problems (dam-blocked salmon / dam-blocked salmon / over-allocated water in a 7-jurisdiction basin), three different First Nations / Tribal leadership traditions. Universal lesson: the celebrated technical work (dam removal, environmental flows, cultural flows) is downstream of Indigenous-led political organising that preceded it by decades. Penobscot Nation organising in Maine; Yurok / Karuk / Klamath Tribes in the PNW; MLDRIN, NBAN, Barkindji, Ngarrindjeri, Yorta Yorta in Australia. The water comes back when the people who have been organising for generations are finally heard.'
    },
    climate: {
      title: 'Climate justice is a national-survival operating principle, not a Western moral overlay',
      text: 'You have now stewarded climate policy across Maine, the Marshall Islands, AND Bangladesh. Three different population scales (1.3M / 60K / 170M), three different sea-level-rise risks (significant / existential / displacement of 17M people). One universal pattern: the climate-justice sector is load-bearing in every single one. Maine\'s Pathway campaign collapses if justice support drops below 40. Marshall Islands\' "we are not drowning, we are fighting" framing is the foundation of every policy. Bangladesh\'s V20 leadership is what produces predictable climate finance. Equity is upstream of effectiveness in climate policy at every scale. The vulnerable nations have taught the wealthy nations this lesson; the wealthy nations are still partially learning it.'
    }
  };

  // Detect which families have both Maine+cross-region completion
  function getPairedFamilies(snapshots, scenarioSnaps) {
    var safeSnaps = Array.isArray(snapshots) ? snapshots : [];
    var safeScens = Array.isArray(scenarioSnaps) ? scenarioSnaps : [];
    var paired = [];
    Object.keys(FAMILY_PAIRING_INSIGHTS).forEach(function(famId) {
      var maineDone = safeSnaps.some(function(s) { return s && s.state && s.campaign && s.state.status === 'complete' && CAMPAIGN_FAMILY[s.campaign.id] === famId; });
      var scenarioDone = safeScens.some(function(s) { return s && s.state && s.scenario && s.state.status === 'complete' && s.scenario.family === famId; });
      if (maineDone && scenarioDone) paired.push(famId);
    });
    return paired;
  }

  // ── Compute a scenario's status from hub state ──
  function readScenarioState(hub, scenario) {
    var safeStates = (hub && typeof hub === 'object' && !Array.isArray(hub) && hub.scenarioStates && typeof hub.scenarioStates === 'object' && !Array.isArray(hub.scenarioStates)) ? hub.scenarioStates : null;
    var rawSt = safeStates && scenario ? safeStates[scenario.id] : null;
    var st = (rawSt && typeof rawSt === 'object' && !Array.isArray(rawSt)) ? rawSt : null;
    if (!st) return { status: 'notStarted', phase: 'briefing', step: 0, entities: null, outcome: null };
    var safeEntities = (st.entities && typeof st.entities === 'object' && !Array.isArray(st.entities)) ? st.entities : null;
    var safeOutcome = (st.outcome && typeof st.outcome === 'object' && !Array.isArray(st.outcome)) ? st.outcome : null;
    var safeLog = Array.isArray(st.decisionLog) ? st.decisionLog : [];
    var safeStep = (typeof st.step === 'number' && isFinite(st.step) && st.step >= 0) ? Math.floor(st.step) : 0;
    if (st.phase === 'debrief' && safeOutcome) return { status: 'complete', phase: 'debrief', step: scenario.decisions.length, entities: safeEntities, outcome: safeOutcome, decisionLog: safeLog };
    if (st.phase === 'playing') return { status: 'inProgress', phase: 'playing', step: safeStep, entities: safeEntities, outcome: null, decisionLog: safeLog };
    return { status: st.phase === 'briefing' ? 'inProgress' : 'notStarted', phase: typeof st.phase === 'string' ? st.phase : 'briefing', step: safeStep, entities: safeEntities, outcome: null, decisionLog: safeLog };
  }

  // ── Compute final outcome from entity averages ──
  function computeScenarioOutcome(scenario, entities) {
    var sc = typeof scenario === 'string' ? SCENARIOS_LIBRARY.find(function(s) { return s.id === scenario; }) : scenario;
    if (!sc || !Array.isArray(sc.entities)) return scenarioTierFromAvg(0);
    var safeEntities = (entities && typeof entities === 'object' && !Array.isArray(entities)) ? entities : {};
    var values = sc.entities.map(function(ent) {
      var raw = safeEntities[ent.id];
      var v = (typeof raw === 'number' && isFinite(raw)) ? raw : ent.init;
      v = Math.max(0, Math.min(100, v));
      // Handle inverted entities (e.g., elk pressure — lower is better)
      if (sc.entityInverted && sc.entityInverted[ent.id]) v = 100 - v;
      return v;
    });
    var avg = values.length ? (values.reduce(function(a, b) { return a + b; }, 0) / values.length) : 0;
    return scenarioTierFromAvg(avg);
  }

  function isScenarioTopTier(outcome) {
    return !!(outcome && (outcome.tier === 'mastery' || outcome.tier === 'strong'));
  }

  // Read recorded values first; older decisions can be replayed without
  // mutating their saved entries. Unreadable decisions stay unavailable.
  function scenarioEvidence(scenario, st) {
    var sc = typeof scenario === 'string' ? SCENARIOS_LIBRARY.find(function(s) { return s.id === scenario; }) : scenario;
    if (!sc || !Array.isArray(sc.entities)) return { entries: [], series: {}, rows: [] };
    var safeSt = (st && typeof st === 'object' && !Array.isArray(st)) ? st : {};
    var entries = Array.isArray(safeSt.decisionLog) ? safeSt.decisionLog : [];
    var safeEntities = (safeSt.entities && typeof safeSt.entities === 'object' && !Array.isArray(safeSt.entities)) ? safeSt.entities : {};
    var series = {}, changes = {};
    function recorded(values, id) {
      var value = (values && typeof values === 'object' && !Array.isArray(values)) ? values[id] : null;
      return typeof value === 'number' && isFinite(value) ? value : null;
    }
    sc.entities.forEach(function(ent) {
      var first = entries[0] && recorded(entries[0].entityValuesBefore, ent.id);
      series[ent.id] = [first != null ? first : ent.init];
    });
    entries.forEach(function(entry) {
      var decision = entry && typeof entry.step === 'number' && sc.decisions[entry.step];
      var option = decision && decision.options.filter(function(opt) { return opt.id === entry.optionId; })[0];
      sc.entities.forEach(function(ent) {
        var points = series[ent.id];
        var before = entry && recorded(entry.entityValuesBefore, ent.id);
        if (before == null) before = points[points.length - 1];
        var after = entry && recorded(entry.entityValuesAfter, ent.id);
        if (after == null && before != null && option) after = Math.max(0, Math.min(100, before + ((option.effects && option.effects[ent.id]) || 0)));
        points.push(after);
        changes[ent.id] = before != null && after != null ? after - before : null;
      });
    });
    return { entries: entries, series: series, rows: sc.entities.map(function(ent) {
      var value = recorded(safeEntities, ent.id);
      if (value == null) value = ent.init;
      var inverted = !!(sc.entityInverted && sc.entityInverted[ent.id]);
      var effective = inverted ? 100 - value : value;
      return { entity: ent, value: value, inverted: inverted, status: effective >= 60 ? 'Healthy' : effective >= 30 ? 'Stressed' : 'Critical', lastChange: entries.length ? changes[ent.id] : null };
    }) };
  }

  var FAMILY_FEEDBACK_NOTES = {
    fire: 'fire-return intervals link fuel reduction directly to elder/ranger capacity and cool-burn timing',
    conservation: 'trophic cascades link predator recovery to habitat regrowth and rural/community social license',
    outbreak: 'trust feedback loops make community partnership upstream of clinical reach and containment compliance',
    watershed: 'hydrological cascades bind upstream flows, Indigenous water governance, habitat, and downstream fisheries together',
    climate: 'inter-sector policy feedback couples coastal protection, freshwater/food security, climate finance, and local sovereignty'
  };

  function resolveStewardshipScenario(scenario) {
    if (!scenario) return null;
    if (typeof scenario === 'string') return SCENARIOS_LIBRARY.find(function(s) { return s.id === scenario; }) || null;
    if (typeof scenario === 'object' && Array.isArray(scenario.entities) && Array.isArray(scenario.decisions)) return scenario;
    return null;
  }

  function evaluateDecisionTradeoffs(scenario, step, optId, predictedEntityId) {
    var sc = resolveStewardshipScenario(scenario);
    if (!sc) return null;
    var stepIdx = (typeof step === 'number' && isFinite(step)) ? Math.floor(step) : -1;
    var decision = (stepIdx >= 0 && stepIdx < sc.decisions.length) ? sc.decisions[stepIdx] : null;
    if (!decision || !Array.isArray(decision.options)) return null;
    var targetOptId = (optId && typeof optId === 'object') ? optId.id : optId;
    var option = decision.options.find(function(o) { return o.id === targetOptId; });
    if (!option) return null;

    var effects = (option.effects && typeof option.effects === 'object') ? option.effects : {};
    var improved = [], degraded = [], unchanged = [];
    var dominantShift = null;
    var netEffectiveDelta = 0;

    sc.entities.forEach(function(ent) {
      var delta = typeof effects[ent.id] === 'number' && isFinite(effects[ent.id]) ? effects[ent.id] : 0;
      var inverted = !!(sc.entityInverted && sc.entityInverted[ent.id]);
      var effectiveDelta = inverted ? -delta : delta;
      netEffectiveDelta += effectiveDelta;
      var rec = {
        id: ent.id,
        name: ent.name,
        icon: ent.icon,
        label: ent.label,
        delta: delta,
        effectiveDelta: effectiveDelta,
        inverted: inverted,
        direction: effectiveDelta > 0 ? 'improving' : (effectiveDelta < 0 ? 'worsening' : 'unchanged')
      };
      if (effectiveDelta > 0) improved.push(rec);
      else if (effectiveDelta < 0) degraded.push(rec);
      else unchanged.push(rec);
      if (effectiveDelta !== 0 && (!dominantShift || Math.abs(effectiveDelta) > Math.abs(dominantShift.effectiveDelta))) {
        dominantShift = rec;
      }
    });

    improved.sort(function(a, b) { return b.effectiveDelta - a.effectiveDelta; });
    degraded.sort(function(a, b) { return a.effectiveDelta - b.effectiveDelta; });

    var bestAlternative = null;
    decision.options.forEach(function(alt) {
      if (alt.id === option.id) return;
      var altFx = (alt.effects && typeof alt.effects === 'object') ? alt.effects : {};
      var altNet = 0;
      var altGains = [];
      sc.entities.forEach(function(ent) {
        var d = typeof altFx[ent.id] === 'number' && isFinite(altFx[ent.id]) ? altFx[ent.id] : 0;
        var inv = !!(sc.entityInverted && sc.entityInverted[ent.id]);
        var eff = inv ? -d : d;
        altNet += eff;
        if (eff > 0) altGains.push(ent.name + ' (' + (d > 0 ? '+' : '') + d + ')');
      });
      if (!bestAlternative || altNet > bestAlternative.netEffectiveDelta) {
        bestAlternative = { id: alt.id, label: alt.label, netEffectiveDelta: altNet, keyGains: altGains };
      }
    });

    function fmtDelta(r) {
      var sign = r.delta > 0 ? '+' : '';
      return r.name + ' (' + sign + r.delta + (r.inverted ? ', lower is healthier' : '') + ')';
    }

    var famMeta = FAMILY_COLORS[sc.family] || { label: sc.family, mechanic: 'coupled feedback loops' };
    var famNote = FAMILY_FEEDBACK_NOTES[sc.family] || 'coupled ecological and governance feedback loops tie every part together';
    var whyNot = '';
    if (degraded.length > 0 && improved.length > 0) {
      whyNot = 'Systems tradeoff in ' + famMeta.mechanic.toLowerCase() + ': ' +
        improved.slice(0, 2).map(fmtDelta).join(' and ') + ' improved, while ' +
        degraded.slice(0, 2).map(fmtDelta).join(' and ') + ' degraded. ' +
        'Short-term or single-metric fixes can backfire because ' + famNote +
        ' — weakening one link raises the cost of every later turn.' +
        (bestAlternative && bestAlternative.netEffectiveDelta > netEffectiveDelta
          ? ' By contrast, an alternative at this step raised broader system resilience (net ' + (bestAlternative.netEffectiveDelta >= 0 ? '+' : '') + bestAlternative.netEffectiveDelta + ' vs. ' + (netEffectiveDelta >= 0 ? '+' : '') + netEffectiveDelta + ').'
          : '');
    } else if (degraded.length > 0) {
      whyNot = 'Negative cascade warning in ' + famMeta.mechanic.toLowerCase() + ': ' +
        degraded.slice(0, 2).map(fmtDelta).join(' and ') + ' worsened with no compensating gains. ' +
        'Deferring action or forcing top-down fixes backfires because ' + famNote + '.';
    } else if (improved.length > 0) {
      if (bestAlternative && bestAlternative.netEffectiveDelta >= netEffectiveDelta + 15) {
        whyNot = 'Narrow gain without direct loss: ' + improved.slice(0, 2).map(fmtDelta).join(' and ') +
          ' improved, but coupled parts stayed flat. Because ' + famNote +
          ', narrow fixes can leave unaddressed pressures compounding for later turns (stronger multi-part option net ' + (bestAlternative.netEffectiveDelta >= 0 ? '+' : '') + bestAlternative.netEffectiveDelta + ' vs. +' + netEffectiveDelta + ').';
      } else {
        whyNot = 'Reinforcing systems feedback: ' + improved.slice(0, 3).map(fmtDelta).join(', ') +
          ' strengthened together with zero collateral decline. Because ' + famNote +
          ', pairing ecological action with community capacity avoids the backlash of short-term fixes.';
      }
    } else {
      whyNot = 'No net entity movement on this turn; in ' + famMeta.mechanic.toLowerCase() + ', standing still still leaves underlying system pressures unresolved.';
    }

    var prediction = null;
    if (typeof predictedEntityId === 'string' && predictedEntityId) {
      var predEnt = sc.entities.find(function(e) { return e.id === predictedEntityId; });
      if (predEnt) {
        var pDelta = typeof effects[predEnt.id] === 'number' && isFinite(effects[predEnt.id]) ? effects[predEnt.id] : 0;
        var pInv = !!(sc.entityInverted && sc.entityInverted[predEnt.id]);
        var pEff = pInv ? -pDelta : pDelta;
        var pDir = pEff > 0 ? 'improving' : (pEff < 0 ? 'worsening' : 'unchanged');
        var wasLargest = !!(dominantShift && pEff !== 0 && Math.abs(pEff) === Math.abs(dominantShift.effectiveDelta));
        var verdict = wasLargest ? 'hit' : (pEff !== 0 ? 'partial' : 'miss');
        var pSigned = (pDelta > 0 ? '+' : '') + pDelta;
        var domSigned = dominantShift ? ((dominantShift.delta > 0 ? '+' : '') + dominantShift.delta) : '0';
        var pSummary = verdict === 'hit'
          ? 'Your prediction matched the largest shift: ' + predEnt.name + ' moved ' + pSigned + ' points (' + pDir + ').'
          : verdict === 'partial'
            ? predEnt.name + ' shifted ' + pSigned + ' points (' + pDir + '), while the biggest cascade hit ' + (dominantShift ? dominantShift.name + ' (' + domSigned + ' points, ' + dominantShift.direction + ')' : 'another part') + '.'
            : predEnt.name + ' held steady (0 points) on this choice; the largest shift landed on ' + (dominantShift ? dominantShift.name + ' (' + domSigned + ' points, ' + dominantShift.direction + ')' : 'none of the parts') + '.';
        prediction = {
          entityId: predEnt.id,
          entityName: predEnt.name,
          entityIcon: predEnt.icon,
          actualDelta: pDelta,
          effectiveDelta: pEff,
          direction: pDir,
          wasLargestShift: wasLargest,
          matched: wasLargest,
          shifted: pEff !== 0,
          verdict: verdict,
          summary: pSummary
        };
      }
    }

    return {
      scenarioId: sc.id,
      step: stepIdx,
      period: decision.period,
      optionId: option.id,
      optionLabel: option.label,
      narrative: option.narrative,
      improved: improved,
      degraded: degraded,
      unchanged: unchanged,
      dominantShift: dominantShift,
      netEffectiveDelta: netEffectiveDelta,
      bestAlternative: bestAlternative,
      prediction: prediction,
      whyNot: whyNot
    };
  }

  function buildOfflineSystemsCoach(scenario, st) {
    var sc = resolveStewardshipScenario(scenario);
    if (!sc) return null;
    var safeSt = (st && typeof st === 'object' && !Array.isArray(st)) ? st : {};
    var safeEntities = (safeSt.entities && typeof safeSt.entities === 'object' && !Array.isArray(safeSt.entities)) ? safeSt.entities : {};
    var outcome = (safeSt.outcome && typeof safeSt.outcome === 'object' && !Array.isArray(safeSt.outcome))
      ? safeSt.outcome
      : computeScenarioOutcome(sc, safeEntities);
    var famMeta = FAMILY_COLORS[sc.family] || { label: sc.family, mechanic: 'Systems feedback' };
    var maineAnchor = CAMPAIGNS.find(function(c) { return CAMPAIGN_FAMILY[c.id] === sc.family; }) || null;
    var sisterScenarios = SCENARIOS_LIBRARY.filter(function(s) { return s.family === sc.family && s.id !== sc.id; }).map(function(s) {
      return { id: s.id, label: s.label, region: s.region, regionFlag: s.regionFlag };
    });

    var ranked = sc.entities.map(function(ent) {
      var raw = safeEntities[ent.id];
      var val = (typeof raw === 'number' && isFinite(raw)) ? Math.max(0, Math.min(100, raw)) : ent.init;
      var inv = !!(sc.entityInverted && sc.entityInverted[ent.id]);
      var eff = inv ? 100 - val : val;
      return { id: ent.id, name: ent.name, icon: ent.icon, value: Math.round(val), effective: Math.round(eff), inverted: inv };
    }).sort(function(a, b) { return b.effective - a.effective; });

    var strongest = ranked[0] || null;
    var weakest = ranked[ranked.length - 1] || null;
    var entries = Array.isArray(safeSt.decisionLog) ? safeSt.decisionLog : [];

    var sharpestTradeoff = null;
    entries.forEach(function(entry) {
      if (!entry || typeof entry !== 'object') return;
      var ev = evaluateDecisionTradeoffs(sc, entry.step, entry.optionId, entry.predictedEntityId);
      if (!ev) return;
      var lossScore = ev.degraded.reduce(function(sum, d) { return sum + Math.abs(d.effectiveDelta); }, 0);
      var altGap = ev.bestAlternative ? Math.max(0, ev.bestAlternative.netEffectiveDelta - ev.netEffectiveDelta) : 0;
      var score = lossScore * 2 + altGap;
      if (!sharpestTradeoff || score > sharpestTradeoff.score) {
        sharpestTradeoff = { score: score, eval: ev };
      }
    });

    var headline = outcome.label + ' in ' + sc.label + ' (' + famMeta.mechanic + ')';
    var diagnostics = [];
    if (strongest && weakest) {
      diagnostics.push(
        'System balance: ' + strongest.name + ' finished strongest (' + strongest.value + '/100' + (strongest.inverted ? ', lower is healthier' : '') + '), while ' +
        weakest.name + ' remains the tightest constraint (' + weakest.value + '/100' + (weakest.inverted ? ', lower is healthier' : '') + '). ' +
        (strongest.effective - weakest.effective >= 25
          ? 'A wide gap between parts signals uneven resilience — strengthening ' + weakest.name + ' prevents downstream drag.'
          : 'Parts moved together cleanly, showing balanced multi-entity stewardship.')
      );
    }
    var sisterNames = sisterScenarios.map(function(s) { return s.label + ' (' + s.region.split(' · ')[0] + ')'; }).join(' and ');
    diagnostics.push(
      'Cross-region comparison (' + famMeta.label + '): Compare ' + sc.label + ' with Maine anchor ' +
      (maineAnchor ? maineAnchor.label + ' (' + maineAnchor.scale + ')' : 'campaign') +
      (sisterNames ? ' and sister case ' + sisterNames : '') +
      '. All share ' + (FAMILY_FEEDBACK_NOTES[sc.family] || famMeta.mechanic.toLowerCase()) + ', while local governance and history shape which moves earn durable trust.'
    );
    if (sharpestTradeoff && sharpestTradeoff.eval && sharpestTradeoff.score > 0) {
      diagnostics.push(
        'Key leverage turn (' + sharpestTradeoff.eval.period + '): ' + sharpestTradeoff.eval.whyNot
      );
    } else if (entries.length > 0) {
      diagnostics.push(
        'Decision consistency: Across ' + entries.length + ' recorded turns, your choices reinforced coupled entities without major backlash — try replaying to test how a short-term fix shifts the cascade.'
      );
    } else {
      diagnostics.push(
        'Before deciding: Watch ' + (weakest ? weakest.name : 'your lowest-health entity') + ' closely — early investments in community partnership and capacity usually compound across later periods.'
      );
    }

    var crossRegionPrompt = 'Compare ' + sc.label + ' against ' + (maineAnchor ? maineAnchor.label : 'the Maine anchor') +
      (sisterScenarios[0] ? ' and ' + sisterScenarios[0].label : '') +
      ': which feedback loop behaved identically across regions, and which governance choice depended on local sovereignty?';

    return {
      scenarioId: sc.id,
      scenarioLabel: sc.label,
      region: sc.region,
      family: sc.family,
      familyLabel: famMeta.label,
      mechanic: famMeta.mechanic,
      maineAnchor: maineAnchor ? { id: maineAnchor.id, label: maineAnchor.label, scale: maineAnchor.scale, mechanic: maineAnchor.mechanic } : null,
      sisterScenarios: sisterScenarios,
      outcome: outcome,
      strongestEntity: strongest,
      weakestEntity: weakest,
      headline: headline,
      diagnostics: diagnostics,
      crossRegionPrompt: crossRegionPrompt,
      text: [headline].concat(diagnostics, [crossRegionPrompt]).join(' ')
    };
  }

  function isStewardshipGlobalMuted() {
    var fnMuted = false;
    try {
      if (typeof window !== 'undefined' && typeof window.__alloIsGlobalMuted === 'function') {
        fnMuted = !!window.__alloIsGlobalMuted();
      }
    } catch (e) { fnMuted = false; }
    var flagMuted = false;
    try {
      if (typeof window !== 'undefined') flagMuted = !!(window._alloGlobalMute || window.__alloGlobalMuted === true);
    } catch (e) { flagMuted = false; }
    return fnMuted || flagMuted;
  }

  var StewardshipPure = Object.freeze({
    computeScenarioOutcome: computeScenarioOutcome,
    scenarioEvidence: scenarioEvidence,
    getPairedFamilies: getPairedFamilies,
    evaluateDecisionTradeoffs: evaluateDecisionTradeoffs,
    buildOfflineSystemsCoach: buildOfflineSystemsCoach
  });
  if (typeof window !== 'undefined') {
    window.StewardshipPure = StewardshipPure;
  }

  // ── Tool registration ──
  if (typeof document !== 'undefined' && !document.getElementById('stewardship-mission-css')) {
    var stewardshipStyle = document.createElement('style');
    stewardshipStyle.id = 'stewardship-mission-css';
    stewardshipStyle.textContent = [
      '.stewardship-menu-shell{background:var(--allo-stem-canvas,#0f172a);border-radius:18px;padding:18px 14px;min-height:calc(100vh - 32px);color:#e2e8f0;}',
      '.stewardship-menu-shell *{box-sizing:border-box;}',
      '.stewardship-layout{max-width:1080px!important;margin:0 auto;}',
      '.stewardship-command{padding:20px;border:1px solid rgba(134,239,172,.36);border-radius:20px;background:radial-gradient(circle at 92% 8%,rgba(168,85,247,.18),transparent 32%),linear-gradient(135deg,rgba(22,101,52,.56),rgba(2,6,23,.98) 68%);box-shadow:0 18px 44px rgba(2,6,23,.3);margin-bottom:14px;}',
      '.stewardship-command-top{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;}',
      '.stewardship-command-title{display:flex;align-items:flex-start;gap:11px;min-width:0;}',
      '.stewardship-back{flex:0 0 auto;min-height:36px;padding:6px 10px;border:1px solid #475569;border-radius:9px;background:rgba(15,23,42,.7);color:#cbd5e1;cursor:pointer;}',
      '.stewardship-eyebrow{margin:0 0 6px;color:#86efac;font-size:10px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;}',
      '.stewardship-title{margin:0;color:#f0fdf4;font-size:clamp(22px,3vw,31px);line-height:1.12;}',
      '.stewardship-subtitle{max-width:760px;margin:8px 0 0;color:#cbd5e1;font-size:12px;line-height:1.55;}',
      '.stewardship-tour{flex:0 0 auto;min-height:38px;padding:7px 11px;border:1px solid #86efac;border-radius:9px;background:rgba(134,239,172,.1);color:#bbf7d0;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;}',
      '.stewardship-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:17px;}',
      '.stewardship-metric{min-width:0;padding:10px;border:1px solid rgba(148,163,184,.18);border-radius:12px;background:rgba(15,23,42,.72);}',
      '.stewardship-metric-label{display:block;color:#94a3b8;font-size:9px;font-weight:900;letter-spacing:.07em;text-transform:uppercase;}',
      '.stewardship-metric-value{display:block;margin-top:3px;color:#f8fafc;font-size:14px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.stewardship-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:15px;}',
      '.stewardship-primary{min-height:44px;padding:10px 16px;border:1px solid rgba(220,252,231,.42);border-radius:12px;background:linear-gradient(135deg,#15803d,#166534);color:#fff;font-size:13px;font-weight:900;cursor:pointer;box-shadow:0 10px 24px rgba(22,163,74,.22);transition:transform .18s,box-shadow .18s;}',
      '.stewardship-primary:hover{transform:translateY(-1px);box-shadow:0 14px 28px rgba(22,163,74,.3);}',
      '.stewardship-action-note{color:#bbf7d0;font-size:10px;line-height:1.45;}',
      '.stewardship-inquiry{margin-bottom:14px;border:1px solid #334155;border-radius:14px;background:rgba(15,23,42,.78);overflow:hidden;}',
      '.stewardship-inquiry summary{min-height:48px;padding:13px 15px;cursor:pointer;color:#e9d5ff;font-size:12px;font-weight:900;}',
      '.stewardship-inquiry-body{padding:0 13px 13px;}',
      '.stewardship-hero-badge{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;background:rgba(134,239,172,.14);border:1px solid rgba(134,239,172,.42);color:#bbf7d0;font-size:11px;font-weight:800;letter-spacing:.04em;margin-bottom:6px;}',
      '.stewardship-constellation{margin-bottom:16px;padding:14px 16px;border-radius:14px;background:linear-gradient(135deg,rgba(15,23,42,.92),rgba(20,83,45,.22));border:1px solid rgba(134,239,172,.32);box-shadow:0 10px 26px rgba(2,6,23,.24);}',
      '.stewardship-card-elevated{border:1px solid rgba(148,163,184,.24);box-shadow:0 6px 18px rgba(2,6,23,.26);transition:transform .16s ease,border-color .16s ease,box-shadow .16s ease;}',
      '.stewardship-card-elevated:hover{transform:translateY(-1px);border-color:rgba(134,239,172,.5);box-shadow:0 10px 24px rgba(2,6,23,.36);}',
      '.stewardship-family-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;}',
      '.stewardship-family-tab{min-height:36px!important;min-width:auto!important;padding:6px 11px;border-radius:999px;border:1px solid #475569;background:rgba(15,23,42,.82);color:#cbd5e1;font-size:12px;font-weight:700;cursor:pointer;}',
      '.stewardship-family-tab[aria-selected="true"]{background:#166534;border-color:#86efac;color:#ffffff;font-weight:800;}',
      '.stewardship-preset-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px;}',
      '.stewardship-preset-chip{min-height:34px!important;min-width:auto!important;padding:5px 10px;border-radius:999px;border:1px solid #475569;background:rgba(15,23,42,.85);color:#e2e8f0;font-size:11px;font-weight:700;cursor:pointer;}',
      '.stewardship-preset-chip:hover{border-color:#86efac;color:#ffffff;}',
      '@media(max-width:760px){.stewardship-metrics{grid-template-columns:repeat(2,minmax(0,1fr));}.stewardship-command-top{flex-direction:column;}.stewardship-tour{white-space:normal;}}',
      '@media(max-width:520px){.stewardship-menu-shell{padding:8px 0;border-radius:14px;}.stewardship-command{padding:14px;border-radius:16px;}.stewardship-command-title{flex-direction:column;}.stewardship-primary{width:100%;}.stewardship-actions{align-items:stretch;}.stewardship-action-note{width:100%;}}',
      '@keyframes stewOrbitDrift{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}',
      '@keyframes stewOrbitDriftRev{from{transform:rotate(360deg)}to{transform:rotate(0deg)}}',
      '@keyframes stewConduitFlow{from{stroke-dashoffset:0}to{stroke-dashoffset:-24}}',
      '@keyframes stewBeaconPulse{0%,100%{opacity:0.15;transform:scale(0.90)}50%{opacity:0.42;transform:scale(1.18)}}',
      '@keyframes stewAuraBreathe{0%,100%{opacity:0.14}50%{opacity:0.34}}',
      '@keyframes stewSheenDrift{0%{transform:translateX(-90px);opacity:0}18%{opacity:0.42}82%{opacity:0.42}100%{transform:translateX(350px);opacity:0}}',
      '[data-stewardship-view] .stew-orbit-cw{transform-box:fill-box;transform-origin:center;animation:stewOrbitDrift 34s linear infinite;will-change:transform;}',
      '[data-stewardship-view] .stew-orbit-ccw{transform-box:fill-box;transform-origin:center;animation:stewOrbitDriftRev 46s linear infinite;will-change:transform;}',
      '[data-stewardship-view] .stew-flow-dash{animation:stewConduitFlow 2.6s linear infinite;will-change:stroke-dashoffset;}',
      '[data-stewardship-view] .stew-beacon-pulse{transform-box:fill-box;transform-origin:center;animation:stewBeaconPulse 3.2s ease-in-out infinite;will-change:transform,opacity;}',
      '[data-stewardship-view] .stew-aura-breathe{animation:stewAuraBreathe 3.8s ease-in-out infinite;will-change:opacity;}',
      '[data-stewardship-view] .stew-bar-sheen{animation:stewSheenDrift 5.4s cubic-bezier(0.4,0,0.2,1) infinite;will-change:transform,opacity;}',
      '@media(prefers-reduced-motion:reduce){.stewardship-primary,.stewardship-card-elevated{transition:none;}.stewardship-primary:hover,.stewardship-card-elevated:hover{transform:none;}[data-stewardship-view] .stew-orbit-cw,[data-stewardship-view] .stew-orbit-ccw,[data-stewardship-view] .stew-flow-dash,[data-stewardship-view] .stew-beacon-pulse,[data-stewardship-view] .stew-aura-breathe{animation:none!important;transform:none!important;}[data-stewardship-view] .stew-bar-sheen{display:none!important;animation:none!important;}}',
      '[data-stewardship-reduce-motion="true"] .stewardship-primary,[data-stewardship-reduce-motion="true"] .stewardship-card-elevated{transition:none!important;}',
      '[data-stewardship-reduce-motion="true"] .stewardship-primary:hover,[data-stewardship-reduce-motion="true"] .stewardship-card-elevated:hover{transform:none!important;}',
      '[data-stewardship-reduce-motion="true"] .stew-orbit-cw,[data-stewardship-reduce-motion="true"] .stew-orbit-ccw,[data-stewardship-reduce-motion="true"] .stew-flow-dash,[data-stewardship-reduce-motion="true"] .stew-beacon-pulse,[data-stewardship-reduce-motion="true"] .stew-aura-breathe{animation:none!important;transform:none!important;}',
      '[data-stewardship-reduce-motion="true"] .stew-bar-sheen{display:none!important;animation:none!important;}',
      "\n[data-stewardship-view]{min-width:0;overflow-wrap:anywhere;line-height:1.6;--allo-stem-canvas:#0f172a;--allo-stem-panel:#1e293b;--allo-stem-text:#e2e8f0;--allo-stem-text-soft:#a8b8cc;--allo-stem-border:#64748b}\n[data-stewardship-view] *,[data-stewardship-view] *:before,[data-stewardship-view] *:after{box-sizing:border-box}\n[data-stewardship-view] :is(button,summary){min-height:44px;min-width:44px}\n[data-stewardship-view] button{white-space:normal;line-height:1.5}\n[data-stewardship-view] :is(button,summary,input,textarea,[tabindex]):focus-visible,[data-stewardship-heading]:focus{outline:3px solid #fde68a;outline-offset:3px}\n[data-stewardship-heading]{scroll-margin-block:18px}\n[data-stewardship-view] [aria-pressed=true]{border-width:3px!important}\n[data-stewardship-inquiry] input[type=range]{min-height:32px;accent-color:#facc15}\n[data-stewardship-inquiry] textarea{font-size:16px!important;line-height:1.6;min-height:100px}\n[data-stewardship-inquiry] label{font-size:13px!important;line-height:1.6}\n[data-stewardship-inquiry] [data-stewardship-inquiry-log]{font-size:12px!important;line-height:1.6!important;max-height:200px!important}\n[data-stewardship-inquiry-log] ol{margin:0;padding:0 0 0 22px}[data-stewardship-inquiry-log] li{padding:6px 2px}\n[data-stewardship-inquiry] p{opacity:1!important;font-size:13px!important;line-height:1.6!important}\n[data-stewardship-inquiry-questions]{font-size:13px!important;line-height:1.6!important}\n[data-stewardship-view^=report]{--allo-stem-text:#0f172a;--allo-stem-text-soft:#475569;--allo-stem-border:#94a3b8;color:#0f172a}\n[data-stewardship-view^=report] :is(button,summary,input,textarea,[tabindex]):focus-visible,[data-stewardship-view^=report] [data-stewardship-heading]:focus{outline-color:#9a5800}\n[data-stewardship-view] [data-stewardship-primary-action]{background:#166534!important;color:#fff!important;border:1px solid #86efac!important}\n@media(max-width:600px){.stewardship-inquiry-parameters{grid-template-columns:minmax(0,1fr)!important}.stewardship-comparison-grid{grid-template-columns:minmax(0,1fr)!important}[data-stewardship-view] div[style*=\"display: flex\"]{flex-wrap:wrap}[data-stewardship-view] div[style*=\"min-width\"]{min-width:0!important}[data-stewardship-view] div[style*=\"display: grid\"]>*{min-width:0}[data-stewardship-view^=report]>div{padding:14px!important}.stewardship-metric-value{white-space:normal;overflow:visible}.stewardship-metric-label{font-size:11px}}\n@media(forced-colors:active){[data-stewardship-view] :is(button,summary,input,textarea,[tabindex]):focus-visible,[data-stewardship-heading]:focus{outline-color:Highlight}[data-stewardship-view] [aria-pressed=true]{border-color:Highlight!important}[data-stewardship-view] svg text{fill:CanvasText}[data-stewardship-view] [data-stewardship-primary-action]{background:ButtonFace!important;color:ButtonText!important;border-color:ButtonText!important}}\n",
      "\n[data-stewardship-view] .stewardship-inquiry>summary:focus-visible,[data-stewardship-view] .stewardship-scenario-data>summary:focus-visible{outline-offset:-5px!important}\n.stewardship-scenario-data{margin:14px 0;border:1px solid var(--allo-stem-border,#64748b);border-radius:12px;background:var(--allo-stem-canvas,#0f172a);color:var(--allo-stem-text,#e2e8f0)}\n.stewardship-scenario-data>summary{padding:12px 14px;cursor:pointer;font-size:14px;font-weight:700;color:var(--allo-stem-text,#e2e8f0)}\n.stewardship-scenario-data p{margin:4px 14px 12px;font-size:13px;line-height:1.6;color:var(--allo-stem-text-soft,#a8b8cc)}\n.stewardship-scenario-data-scroll{margin:0 12px 12px;max-height:none;overflow:auto;scroll-margin-block:16px;border:1px solid var(--allo-stem-border,#64748b);border-radius:8px}\n[data-stewardship-view] .stewardship-scenario-data-scroll:focus-visible{outline-offset:-4px!important}\n.stewardship-scenario-data-table{width:100%;min-width:620px;border-collapse:collapse;table-layout:auto;font-size:13px;line-height:1.6;color:var(--allo-stem-text,#e2e8f0)}\n.stewardship-scenario-data-table caption{text-align:left;padding:12px;font-size:14px;font-weight:700;background:var(--allo-stem-panel,#1e293b);color:var(--allo-stem-text,#e2e8f0)}\n.stewardship-scenario-data-table :is(th,td){padding:10px 12px;vertical-align:top;text-align:left;border-bottom:1px solid var(--allo-stem-border,#64748b);overflow-wrap:normal}\n.stewardship-scenario-data-table td{white-space:nowrap}.stewardship-scenario-data-table th{font-weight:700}.stewardship-scenario-data-detail{display:block;font-size:12px;font-weight:400;line-height:1.5;color:var(--allo-stem-text-soft,#a8b8cc);margin-top:3px}.stewardship-scenario-data-table thead{background:var(--allo-stem-panel,#1e293b)}\n.stewardship-scenario-data-table tbody tr:nth-child(even){background:rgba(148,163,184,.06)}\n@media(max-width:600px){[data-stewardship-view] [data-stewardship-report-header]{display:grid!important;grid-template-columns:auto minmax(0,1fr);align-items:start!important}[data-stewardship-report-header]>.no-print{grid-column:1/-1}}.theme-contrast [data-stewardship-report-header] [data-stewardship-heading=report],[data-stewardship-contrast=\"true\"] [data-stewardship-report-header] [data-stewardship-heading=report]{margin-bottom:14px!important}.theme-contrast [data-stewardship-view],[data-stewardship-contrast=\"true\"]{--allo-stem-canvas:#000;--allo-stem-panel:#000;--allo-stem-text:#ffff00;--allo-stem-text-soft:#ffff00;--allo-stem-border:#ffff00}\n.theme-contrast [data-stewardship-inquiry-outcome],.theme-contrast [data-stewardship-report-metadata],[data-stewardship-contrast=\"true\"] [data-stewardship-inquiry-outcome],[data-stewardship-contrast=\"true\"] [data-stewardship-report-metadata]{background:#000!important;color:#ffff00!important;border:1px solid #ffff00!important}\n.theme-contrast [data-stewardship-view] [data-stewardship-primary-action],[data-stewardship-contrast=\"true\"] [data-stewardship-primary-action]{background:#000!important;color:#ffff00!important;border-color:#ffff00!important}\n.theme-contrast .stewardship-scenario-data :is(table,caption,th,td),[data-stewardship-contrast=\"true\"] .stewardship-scenario-data :is(table,caption,th,td){background:#000!important;color:#ffff00!important;border-color:#ffff00!important}\n.theme-contrast [data-stewardship-view] :is([data-stewardship-system-map],[data-stewardship-inquiry-chart]) text,[data-stewardship-contrast=\"true\"] :is([data-stewardship-system-map],[data-stewardship-inquiry-chart]) text{fill:#ffff00}\n@media(forced-colors:active){.stewardship-scenario-data,.stewardship-scenario-data-scroll,.stewardship-scenario-data-table :is(th,td){border-color:CanvasText}.stewardship-scenario-data-table,.stewardship-scenario-data-table caption,.stewardship-scenario-data-table thead{background:Canvas;color:CanvasText}[data-stewardship-system-map] circle{fill:Canvas;stroke:CanvasText}[data-stewardship-system-map] line{stroke:CanvasText;opacity:1}[data-stewardship-inquiry-chart] rect{fill:Canvas;stroke:CanvasText}[data-stewardship-inquiry-chart] rect:nth-of-type(2){fill:Highlight;opacity:1}[data-stewardship-inquiry-chart] rect:nth-of-type(3){fill:Canvas}[data-stewardship-view] :is([data-stewardship-system-map],[data-stewardship-inquiry-chart]) text{fill:CanvasText!important}}\n",
      "@media(max-width:600px){[data-stewardship-view] [data-stewardship-scenario-header]{display:grid!important;grid-template-columns:auto minmax(0,1fr);align-items:start!important}[data-stewardship-scenario-header]>span{justify-self:end}[data-stewardship-scenario-header]>div{grid-column:1/-1}}@media(forced-colors:active){[data-stewardship-view] [data-stewardship-inquiry-chart]{background:Canvas!important}[data-stewardship-view] .stewardship-scenario-data :is(table,caption,th,td){background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}",
      ".stewardship-model-explanation{margin:0 0 14px;border:1px solid var(--allo-stem-border,#64748b);border-radius:10px;background:var(--allo-stem-canvas,#0f172a);color:var(--allo-stem-text,#e2e8f0)}.stewardship-model-explanation>summary{padding:10px 12px;font-size:13px;font-weight:700;cursor:pointer}[data-stewardship-view] .stewardship-model-explanation>summary:focus-visible{outline-offset:-5px!important}.stewardship-model-body{padding:0 12px 12px}.stewardship-model-body table{width:100%;border-collapse:collapse;font-size:13px;line-height:1.6;margin-bottom:12px}.stewardship-model-body caption{text-align:left;font-weight:700;padding:8px 0}.stewardship-model-body :is(th,td){padding:8px 6px;text-align:left;vertical-align:top;border-bottom:1px solid var(--allo-stem-border,#64748b)}.stewardship-model-body td{white-space:nowrap;font-variant-numeric:tabular-nums}.stewardship-model-body th[scope=row]{font-weight:400}.stewardship-model-body [data-stewardship-model-displayed]{font-weight:700}.stewardship-model-body p{margin:8px 0}.theme-contrast .stewardship-model-explanation :is(table,caption,th,td),[data-stewardship-contrast=\"true\"] .stewardship-model-explanation :is(table,caption,th,td){background:#000!important;color:#ffff00!important;border-color:#ffff00!important}@media(forced-colors:active){[data-stewardship-view] .stewardship-model-explanation :is(table,caption,th,td){background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}",
      '.theme-contrast .stewardship-command,.theme-contrast .stewardship-inquiry,.theme-contrast .stewardship-constellation,.theme-contrast .stewardship-card-elevated,[data-stewardship-contrast="true"] .stewardship-command,[data-stewardship-contrast="true"] .stewardship-inquiry,[data-stewardship-contrast="true"] .stewardship-constellation,[data-stewardship-contrast="true"] .stewardship-card-elevated{box-shadow:none!important;border-width:2px!important;background:#000000!important;border-color:#ffff00!important;}',
      '.theme-contrast .stewardship-family-tab,.theme-contrast .stewardship-preset-chip,.theme-contrast .stewardship-hero-badge,[data-stewardship-contrast="true"] .stewardship-family-tab,[data-stewardship-contrast="true"] .stewardship-preset-chip,[data-stewardship-contrast="true"] .stewardship-hero-badge{background:#000000!important;color:#ffff00!important;border-color:#ffff00!important;}',
      '.theme-contrast .stewardship-family-tab[aria-selected="true"],[data-stewardship-contrast="true"] .stewardship-family-tab[aria-selected="true"]{background:#ffff00!important;color:#000000!important;border-color:#ffff00!important;}',
      '.theme-contrast [data-stewardship-constellation-svg] text,[data-stewardship-contrast="true"] [data-stewardship-constellation-svg] text{fill:#ffff00!important;}',
      '.theme-contrast .stew-svg-fx,[data-stewardship-contrast="true"] .stew-svg-fx{display:none!important;}',
      '.theme-contrast [data-stewardship-view] .stew-orbit-cw,.theme-contrast [data-stewardship-view] .stew-orbit-ccw,.theme-contrast [data-stewardship-view] .stew-flow-dash,.theme-contrast [data-stewardship-view] .stew-beacon-pulse,.theme-contrast [data-stewardship-view] .stew-aura-breathe,[data-stewardship-contrast="true"] .stew-orbit-cw,[data-stewardship-contrast="true"] .stew-orbit-ccw,[data-stewardship-contrast="true"] .stew-flow-dash,[data-stewardship-contrast="true"] .stew-beacon-pulse,[data-stewardship-contrast="true"] .stew-aura-breathe{animation:none!important;}',
      '.theme-contrast [data-stewardship-view] .stew-bar-sheen,[data-stewardship-contrast="true"] .stew-bar-sheen{display:none!important;animation:none!important;}'
    ].join('\n');
    if (document.head) document.head.appendChild(stewardshipStyle);
  }

  function _stewIsHC() {
    try {
      if (typeof document === 'undefined') return false;
      var r = document.documentElement, b = document.body;
      return !!((r && r.classList && r.classList.contains('theme-contrast')) || (b && b.classList && b.classList.contains('theme-contrast')));
    } catch (e) { return false; }
  }

  // Only one report can own the browser print lifecycle at a time.
  var stewardshipActivePrint = null;

  var STEW_MAP_STUDY_CFG = {
    attr: 'data-stewardship-3d', rot: { x: 30, y: -18 }, fov: 33, fitSlack: 1.2,
    lights: function (T, sc) { window.StemLab.studyLights(T, sc, 0.74); },
    build: function (T, S, m) {
      var hc = !!m.hc;
      var shade = window.StemLab.studyBackdrop(T, S, hc ? 0 : 0x051411, hc ? 0 : 0x0f172a);
      shade(0, -0.5, 0, 6.2, 3.6, 0.5);
      // Biosphere disc platform
      var disc = new T.Mesh(new T.CylinderGeometry(2.35, 2.45, 0.14, 48), new T.MeshStandardMaterial({ color: hc ? 0x000000 : 0x0b1622, roughness: 0.88 }));
      disc.position.set(0, -0.07, 0); S.model.add(disc);
      var ring = new T.Mesh(new T.TorusGeometry(1.62, 0.018, 8, 48), new T.MeshStandardMaterial({ color: hc ? 0xffff00 : 0x334155, emissive: hc ? 0xffff00 : 0x1e293b, emissiveIntensity: 0.25 }));
      ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.02, 0); S.model.add(ring);
      // Central stewardship hub dome
      var hubCol = parseInt(String(m.hubColor || '#34d399').replace('#', ''), 16) || 0x34d399;
      var hub = new T.Mesh(new T.CylinderGeometry(0.32, 0.40, 0.48, 24), new T.MeshStandardMaterial({ color: hc ? 0x000000 : 0x1e293b, emissive: hc ? 0xffff00 : hubCol, emissiveIntensity: hc ? 0.35 : 0.22, roughness: 0.35 }));
      hub.position.set(0, 0.24, 0); S.model.add(hub);
      var mkLbl = window.StemLab.makeStudyLabel;
      if (mkLbl) {
        var hlb = mkLbl(T, String(m.hubLabel || 'System').slice(0, 20), { pos: [0, 0.72, 0], color: '#f8fafc', border: hc ? '#ffff00' : (m.hubColor || '#34d399'), height: 0.16, hc: hc });
        if (hlb) S.model.add(hlb);
      }
      // Surrounding entity health towers (height = health hv 0..100!)
      var nodes = Array.isArray(m.nodes) ? m.nodes : [];
      var N = Math.max(1, nodes.length);
      nodes.forEach(function (nd, i) {
        var ang = (i / N) * Math.PI * 2 - Math.PI / 2;
        var R = 1.62;
        var nx = R * Math.cos(ang), nz = R * Math.sin(ang);
        var hv = Math.max(0, Math.min(100, Number(nd.hv) || 0));
        var th = 0.18 + (hv / 100) * 1.42;
        var col = hv >= 60 ? (hc ? 0x00ff00 : 0x86efac) : (hv >= 30 ? (hc ? 0xffff00 : 0xfbbf24) : (hc ? 0xff4dff : 0xfca5a5));
        var tw = new T.Mesh(new T.CylinderGeometry(0.18, 0.22, th, 16), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: hc ? 0.32 : 0.22, roughness: 0.3 }));
        tw.position.set(nx, th / 2, nz); S.model.add(tw);
        // Connecting feedback arc spoke (solid improving, dashed worsening, thin steady)
        var sState = nd.state || 'steady';
        var eCol = sState === 'improving' ? (hc ? 0x00ff00 : 0x34d399) : (sState === 'worsening' ? (hc ? 0xff4dff : 0xf43f5e) : (hc ? 0x00ffff : 0x64748b));
        var eMat = new T.MeshStandardMaterial({ color: eCol, emissive: eCol, emissiveIntensity: sState === 'steady' ? 0.1 : 0.32 });
        var p0 = new T.Vector3(0, 0.38, 0), pM = new T.Vector3(nx * 0.5, 0.62, nz * 0.5), p1 = new T.Vector3(nx, Math.min(0.6, th), nz);
        var cv = new T.QuadraticBezierCurve3(p0, pM, p1);
        if (sState === 'worsening') {
          for (var k = 0; k < 6; k++) {
            var a = cv.getPoint(k / 6), b = cv.getPoint((k + 0.58) / 6);
            S.model.add(new T.Mesh(new T.TubeGeometry(new T.LineCurve3(a, b), 2, 0.036, 6, false), eMat));
          }
        } else {
          S.model.add(new T.Mesh(new T.TubeGeometry(cv, 18, sState === 'improving' ? 0.042 : 0.024, 6, false), eMat));
        }
        if (mkLbl) {
          var lbl = String(nd.name || '').length > 15 ? String(nd.name).slice(0, 14) + '…' : String(nd.name || '');
          var dTxt = nd.d ? ' (' + (nd.d > 0 ? '+' : '') + nd.d + ')' : '';
          var nlb = mkLbl(T, lbl + ' ' + nd.v + dTxt, { pos: [nx * 1.12, th + 0.24, nz * 1.12], color: '#f8fafc', border: hc ? (hv >= 60 ? '#00ff00' : (hv >= 30 ? '#ffff00' : '#ff4dff')) : (hv >= 60 ? '#86efac' : (hv >= 30 ? '#fbbf24' : '#fca5a5')), height: 0.145, hc: hc });
          if (nlb) S.model.add(nlb);
        }
      });
      S.target.set(0, 0.58, 0);
      S.fitPts = [
        new T.Vector3(-2.55, -0.18, -2.35),
        new T.Vector3(2.55, -0.18, 2.35),
        new T.Vector3(-2.55, 1.98, 2.35),
        new T.Vector3(2.55, 1.98, -2.35)
      ];
    }
  };

  // ═══════════════════════════════════════════════════════════════════
  // Wave 7 — Maine & Global Bioregional Stewardship Relief Map + Index
  // ═══════════════════════════════════════════════════════════════════
  var STEWARDSHIP_FAMILY_VISUALS = {
    fire:         { id: 'fire',         label: 'Fire',          mechanic: 'Fire-return intervals',       color: '#f97316', glow: 'rgba(249,115,22,0.45)' },
    conservation: { id: 'conservation', label: 'Conservation',  mechanic: 'Trophic cascades',            color: '#22c55e', glow: 'rgba(34,197,94,0.45)' },
    outbreak:     { id: 'outbreak',     label: 'Public Health', mechanic: 'Trust feedback loops',        color: '#38bdf8', glow: 'rgba(56,189,248,0.45)' },
    watershed:    { id: 'watershed',    label: 'Watershed',     mechanic: 'Hydrological cascades',       color: '#06b6d4', glow: 'rgba(6,182,212,0.45)' },
    climate:      { id: 'climate',      label: 'Climate',       mechanic: 'Inter-sector policy feedback', color: '#a855f7', glow: 'rgba(168,85,247,0.48)' }
  };

  var STEWARDSHIP_BIOREGIONS = [
    // 5 Maine Anchor Campaigns
    { id: 'mosaic',        kind: 'maine',  family: 'fire',         label: 'Cultural Mosaic',             shortLabel: 'ME Fire',       region: 'Wabanaki Territory · Downeast Maine',     flag: '🇺🇸', biome: 'Boreal-Acadian Mosaic',   lat: 44.7,  lon: -67.8, anchorId: 'mosaic',   mechanic: 'Fire-return intervals' },
    { id: 'conserve',      kind: 'maine',  family: 'conservation', label: 'Conservation Manager',        shortLabel: 'ME Wildlife',   region: 'North Woods · Northern Maine',            flag: '🇺🇸', biome: 'Northern Hardwood Forest', lat: 46.1,  lon: -69.0, anchorId: 'conserve', mechanic: 'Trophic cascades' },
    { id: 'outbreak',      kind: 'maine',  family: 'outbreak',     label: 'Outbreak Response',           shortLabel: 'ME Health',     region: 'County Health District · Central Maine',  flag: '🇺🇸', biome: 'Rural Watershed Counties', lat: 44.5,  lon: -69.6, anchorId: 'outbreak', mechanic: 'Trust feedback loops' },
    { id: 'steward',       kind: 'maine',  family: 'watershed',    label: 'Watershed Steward',           shortLabel: 'ME Rivers',     region: 'Penobscot & Kennebec · Central Maine',    flag: '🇺🇸', biome: 'Cold-Water River Basin',   lat: 44.9,  lon: -68.7, anchorId: 'steward',  mechanic: 'Hydrological cascades' },
    { id: 'pathway',       kind: 'maine',  family: 'climate',      label: 'Climate Policy Pathways',     shortLabel: 'ME Climate',    region: 'Gulf of Maine & Working Lands · Maine',   flag: '🇺🇸', biome: 'Coastal Working Lands',    lat: 43.8,  lon: -70.1, anchorId: 'pathway',  mechanic: 'Inter-sector policy feedback' },
    // 10 Global Cross-Region Scenarios (2 per mechanic family)
    { id: 'yarralin',      kind: 'global', family: 'fire',         label: 'Yarralin Mosaic Burns',       shortLabel: 'Yarralin',      region: 'Victoria River District · Australia',     flag: '🇦🇺', biome: 'Tropical Savanna',        lat: -16.4, lon: 131.5, anchorId: 'mosaic',   mechanic: 'Fire-return intervals' },
    { id: 'karuk',         kind: 'global', family: 'fire',         label: 'Karuk Cultural Fire',         shortLabel: 'Karuk',         region: 'Klamath-Six Rivers · N. California',      flag: '🇺🇸', biome: 'Mixed Conifer & Oak',     lat: 41.5,  lon: -123.5, anchorId: 'mosaic',  mechanic: 'Fire-return intervals' },
    { id: 'yellowstone',   kind: 'global', family: 'conservation', label: 'Yellowstone Wolves',          shortLabel: 'Yellowstone',   region: 'Greater Yellowstone · WY/MT/ID',          flag: '🇺🇸', biome: 'Subalpine Steppe',        lat: 44.6,  lon: -110.5, anchorId: 'conserve', mechanic: 'Trophic cascades' },
    { id: 'akagera',       kind: 'global', family: 'conservation', label: 'Akagera Lions',               shortLabel: 'Akagera',       region: 'Eastern Rwanda · Akagera Basin',          flag: '🇷🇼', biome: 'East African Savanna',    lat: -1.9,  lon: 30.7,  anchorId: 'conserve', mechanic: 'Trophic cascades' },
    { id: 'mumbai',        kind: 'global', family: 'outbreak',     label: 'Monsoon Dengue Response',     shortLabel: 'Mumbai',        region: 'Greater Mumbai · Maharashtra, India',     flag: '🇮🇳', biome: 'Coastal Megacity',        lat: 19.1,  lon: 72.9,  anchorId: 'outbreak', mechanic: 'Trust feedback loops' },
    { id: 'liberia',       kind: 'global', family: 'outbreak',     label: 'Lofa County Ebola',           shortLabel: 'Liberia',       region: 'Lofa County · Liberia',                   flag: '🇱🇷', biome: 'Upper Guinean Forest',    lat: 8.2,   lon: -9.8,  anchorId: 'outbreak', mechanic: 'Trust feedback loops' },
    { id: 'klamath',       kind: 'global', family: 'watershed',    label: 'Klamath River Restoration',   shortLabel: 'Klamath',       region: 'Klamath Basin · Oregon/California',       flag: '🇺🇸', biome: 'Pacific Salmon Basin',    lat: 42.0,  lon: -122.4, anchorId: 'steward', mechanic: 'Hydrological cascades' },
    { id: 'murraydarling', kind: 'global', family: 'watershed',    label: 'Murray-Darling Basin',        shortLabel: 'Murray-Darling',region: 'SE Australia · Murray-Darling',           flag: '🇦🇺', biome: 'Semi-Arid Floodplain',    lat: -34.0, lon: 142.0, anchorId: 'steward',  mechanic: 'Hydrological cascades' },
    { id: 'atoll',         kind: 'global', family: 'climate',      label: 'Marshall Islands Atolls',     shortLabel: 'Marshalls',     region: 'Republic of the Marshall Islands',        flag: '🇲🇭', biome: 'Coral Atoll Archipelago', lat: 7.1,   lon: 171.2, anchorId: 'pathway',  mechanic: 'Inter-sector policy feedback' },
    { id: 'bangladesh',    kind: 'global', family: 'climate',      label: 'Bangladesh Delta',            shortLabel: 'Bangladesh',    region: 'Ganges-Brahmaputra Delta · Bangladesh',   flag: '🇧🇩', biome: 'Tidal Estuarine Delta',   lat: 22.8,  lon: 90.3,  anchorId: 'pathway',  mechanic: 'Inter-sector policy feedback' }
  ];

  function _stewProjectLonLat(lon, lat) {
    var x = Math.max(0.03, Math.min(0.97, (lon + 180) / 360));
    var y = Math.max(0.06, Math.min(0.94, (90 - lat) / 180));
    return { xNorm: x, yNorm: y };
  }

  function computeStewardshipSystemIndex(campaignsState) {
    var input = (campaignsState && typeof campaignsState === 'object' && !Array.isArray(campaignsState)) ? campaignsState : {};
    var activeFamily = typeof input.activeFamily === 'string' && (input.activeFamily === 'all' || STEWARDSHIP_FAMILY_VISUALS[input.activeFamily]) ? input.activeFamily : 'all';

    var statusById = {};
    var topTierById = {};
    var progressById = {};

    // Support direct snapshots/scenarioSnaps (hub render), labToolData/hub, or explicit id arrays (unit tests)
    if (Array.isArray(input.snapshots)) {
      input.snapshots.forEach(function(sn) {
        if (!sn || !sn.campaign || !sn.state) return;
        statusById[sn.campaign.id] = sn.state.status || 'notStarted';
        topTierById[sn.campaign.id] = sn.state.status === 'complete' && isTopTier(sn.state.outcome);
        progressById[sn.campaign.id] = sn.state.status === 'complete' ? 100 : (sn.state.year && sn.state.maxYears ? Math.round((sn.state.year / sn.state.maxYears) * 100) : 0);
      });
    }
    if (Array.isArray(input.scenarioSnaps)) {
      input.scenarioSnaps.forEach(function(sn) {
        if (!sn || !sn.scenario || !sn.state) return;
        statusById[sn.scenario.id] = sn.state.status || 'notStarted';
        topTierById[sn.scenario.id] = sn.state.status === 'complete' && isScenarioTopTier(sn.state.outcome);
        progressById[sn.scenario.id] = sn.state.status === 'complete' ? 100 : (sn.state.step && sn.scenario.decisions ? Math.round((sn.state.step / sn.scenario.decisions.length) * 100) : 0);
      });
    }
    if (input.labToolData && typeof input.labToolData === 'object') {
      CAMPAIGNS.forEach(function(c) {
        if (statusById[c.id]) return;
        var st = readCampaignState(input.labToolData, c);
        statusById[c.id] = st.status;
        topTierById[c.id] = st.status === 'complete' && isTopTier(st.outcome);
        progressById[c.id] = st.status === 'complete' ? 100 : (st.year && st.maxYears ? Math.round((st.year / st.maxYears) * 100) : 0);
      });
      var hObj = input.hub || input.labToolData.stewardshipHub || {};
      SCENARIOS_LIBRARY.forEach(function(sc) {
        if (statusById[sc.id]) return;
        var st = readScenarioState(hObj, sc);
        statusById[sc.id] = st.status;
        topTierById[sc.id] = st.status === 'complete' && isScenarioTopTier(st.outcome);
        progressById[sc.id] = st.status === 'complete' ? 100 : (st.step && sc.decisions ? Math.round((st.step / sc.decisions.length) * 100) : 0);
      });
    }
    if (Array.isArray(input.completedIds)) {
      input.completedIds.forEach(function(id) {
        if (typeof id === 'string') { statusById[id] = 'complete'; progressById[id] = 100; }
      });
    }
    if (Array.isArray(input.inProgressIds)) {
      input.inProgressIds.forEach(function(id) {
        if (typeof id === 'string' && statusById[id] !== 'complete') { statusById[id] = 'inProgress'; progressById[id] = 50; }
      });
    }
    if (Array.isArray(input.topTierIds)) {
      input.topTierIds.forEach(function(id) {
        if (typeof id === 'string') { topTierById[id] = true; if (statusById[id] !== 'complete') { statusById[id] = 'complete'; progressById[id] = 100; } }
      });
    }

    var familiesOrder = ['fire', 'conservation', 'outbreak', 'watershed', 'climate'];
    var maineCompleted = 0, globalCompleted = 0, inProgressCount = 0, topTierCount = 0;
    var pairedFamilies = [];
    var familyBreakdown = familiesOrder.map(function(famId) {
      var vis = STEWARDSHIP_FAMILY_VISUALS[famId];
      var maineNode = STEWARDSHIP_BIOREGIONS.find(function(b) { return b.kind === 'maine' && b.family === famId; });
      var globalNodes = STEWARDSHIP_BIOREGIONS.filter(function(b) { return b.kind === 'global' && b.family === famId; });
      var maineStatus = (maineNode && statusById[maineNode.id]) || 'notStarted';
      var gDone = globalNodes.filter(function(g) { return statusById[g.id] === 'complete'; }).length;
      var gProg = globalNodes.filter(function(g) { return statusById[g.id] === 'inProgress'; }).length;
      var paired = maineStatus === 'complete' && gDone >= 1;
      if (paired) pairedFamilies.push(famId);
      var famScore = Math.min(100, Math.round((maineStatus === 'complete' ? 38 : maineStatus === 'inProgress' ? 16 : 0) + gDone * 24 + gProg * 8 + (paired ? 14 : 0)));
      return {
        family: famId,
        label: vis.label,
        mechanic: vis.mechanic,
        color: vis.color,
        glow: vis.glow,
        maineId: maineNode ? maineNode.id : null,
        maineStatus: maineStatus,
        globalIds: globalNodes.map(function(g) { return g.id; }),
        globalCompleted: gDone,
        globalTotal: globalNodes.length,
        paired: paired,
        resilienceIndex: famScore
      };
    });

    var nodes = STEWARDSHIP_BIOREGIONS.map(function(b) {
      var st = statusById[b.id] || 'notStarted';
      if (st === 'complete') {
        if (b.kind === 'maine') maineCompleted++;
        else globalCompleted++;
      } else if (st === 'inProgress') {
        inProgressCount++;
      }
      if (topTierById[b.id]) topTierCount++;
      var proj = _stewProjectLonLat(b.lon, b.lat);
      var vis = STEWARDSHIP_FAMILY_VISUALS[b.family] || STEWARDSHIP_FAMILY_VISUALS.fire;
      return Object.assign({}, b, {
        status: st,
        topTier: !!topTierById[b.id],
        progressPct: typeof progressById[b.id] === 'number' ? progressById[b.id] : (st === 'complete' ? 100 : 0),
        isPaired: pairedFamilies.indexOf(b.family) >= 0,
        color: vis.color,
        glow: vis.glow,
        xNorm: proj.xNorm,
        yNorm: proj.yNorm
      });
    });

    var arcs = nodes.filter(function(n) { return n.kind === 'global'; }).map(function(gNode) {
      var mNode = nodes.find(function(m) { return m.id === gNode.anchorId; }) || nodes[0];
      var mDone = mNode && mNode.status === 'complete';
      var gDone = gNode.status === 'complete';
      var arcStatus = (mDone && gDone) ? 'paired' : (mDone || gDone || mNode.status === 'inProgress' || gNode.status === 'inProgress') ? 'partial' : 'unstarted';
      return {
        id: mNode.id + '->' + gNode.id,
        family: gNode.family,
        fromId: mNode.id,
        toId: gNode.id,
        color: gNode.color,
        glow: gNode.glow,
        status: arcStatus,
        highlighted: activeFamily === 'all' || activeFamily === gNode.family
      };
    });

    var totalCompleted = maineCompleted + globalCompleted;
    var breadthFamilies = familyBreakdown.filter(function(f) { return f.maineStatus === 'complete' || f.globalCompleted > 0; }).length;
    var systemIndex = Math.max(0, Math.min(100, Math.round(
      (totalCompleted / 15) * 52 +
      (pairedFamilies.length / 5) * 28 +
      (breadthFamilies / 5) * 12 +
      (topTierCount / 15) * 8 +
      Math.min(6, inProgressCount * 2)
    )));
    var tier = totalCompleted >= 15 && topTierCount >= 15 ? 'grandmaster'
      : totalCompleted >= 12 ? 'multiregion'
      : totalCompleted >= 8 ? 'global'
      : totalCompleted >= 5 ? 'regional'
      : totalCompleted >= 3 ? 'practitioner'
      : totalCompleted >= 1 ? 'apprentice'
      : 'none';

    return {
      totalCampaigns: STEWARDSHIP_BIOREGIONS.length,
      maineCount: 5,
      globalCount: 10,
      maineCompleted: maineCompleted,
      globalCompleted: globalCompleted,
      totalCompleted: totalCompleted,
      inProgressCount: inProgressCount,
      topTierCount: topTierCount,
      pairedFamilies: pairedFamilies,
      familyBreakdown: familyBreakdown,
      nodes: nodes,
      arcs: arcs,
      activeFamily: activeFamily,
      systemIndex: systemIndex,
      tier: tier,
      summary: 'System Index ' + systemIndex + '/100 · ' + totalCompleted + '/15 bioregions complete · ' + pairedFamilies.length + '/5 mechanic families paired'
    };
  }

  function _stewMapPalette(themeName) {
    var tName = themeName === 'contrast' ? 'contrast' : (themeName === 'light' ? 'light' : 'dark');
    var base = null;
    try {
      if (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function') {
        base = window.AlloStemTheme.palette(tName);
      }
    } catch (_) {}
    if (tName === 'contrast') {
      return {
        theme: 'contrast', oceanTop: '#000000', oceanBot: '#000000', grid: 'rgba(255,255,0,0.28)',
        land: '#000000', landStroke: '#ffff00', insetBg: '#000000', insetBorder: '#ffff00',
        text: '#ffffff', muted: '#ffff00', nodeIdle: '#000000', nodeStroke: '#ffff00'
      };
    }
    if (tName === 'light') {
      return {
        theme: 'light', oceanTop: '#dbeafe', oceanBot: '#eff6ff', grid: 'rgba(30,64,175,0.12)',
        land: '#cbd8c4', landStroke: '#64748b', insetBg: 'rgba(255,255,255,0.92)', insetBorder: '#0f766e',
        text: (base && base.text) || '#0f172a', muted: (base && base.textMuted) || '#334155', nodeIdle: '#ffffff', nodeStroke: '#475569'
      };
    }
    return {
      theme: 'dark', oceanTop: '#061322', oceanBot: '#0b1e33', grid: 'rgba(148,163,184,0.13)',
      land: '#17313a', landStroke: '#355c63', insetBg: 'rgba(6,16,30,0.92)', insetBorder: '#4ade80',
      text: (base && base.text) || '#f1f5f9', muted: (base && base.textMuted) || '#94a3b8', nodeIdle: '#0f172a', nodeStroke: '#64748b'
    };
  }

  // Simplified continental landmass polygons (normalized equirectangular [lon, lat] rings)
  var STEW_WORLD_POLYS = [
    // North America
    [[-166,65],[-140,70],[-95,70],[-60,52],[-66,44],[-80,25],[-96,19],[-106,20],[-124,42],[-136,58]],
    // South America
    [[-80,10],[-60,8],[-35,-6],[-42,-24],[-58,-38],[-68,-54],[-75,-42],[-81,-5]],
    // Europe + Eurasia West
    [[-10,36],[0,49],[14,58],[30,68],[60,68],[60,46],[42,42],[28,40],[12,42]],
    // Africa
    [[-17,15],[10,36],[33,31],[43,12],[51,11],[40,-15],[28,-33],[18,-34],[11,-5],[-8,5]],
    // Asia + India + SE Asia
    [[60,68],[135,70],[168,64],[142,44],[122,30],[108,16],[98,8],[88,22],[77,8],[66,24],[48,30],[60,46]],
    // Australia
    [[114,-22],[130,-12],[144,-14],[153,-26],[148,-38],[136,-35],[116,-34]]
  ];

  function drawStewardshipBioregionMap(canvas, systemData, opts) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var data = systemData && Array.isArray(systemData.nodes) ? systemData : computeStewardshipSystemIndex(systemData);
    var pal = _stewMapPalette(o.theme || 'dark');
    var activeFamily = o.activeFamily || data.activeFamily || 'all';
    var selectedId = o.selectedRegionId || null;

    var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
    var cssW = Math.max(300, Math.round(o.width || (rect && rect.width) || canvas.clientWidth || 680));
    var cssH = Math.max(220, Math.round(o.height || (rect && rect.height) || canvas.clientHeight || 295));
    var rawDpr = (typeof window !== 'undefined' && typeof window.devicePixelRatio === 'number' && isFinite(window.devicePixelRatio)) ? window.devicePixelRatio : 1;
    var dpr = Math.max(1, Math.min(2.5, rawDpr));
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    if (typeof ctx.setTransform === 'function') ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var W = cssW, H = cssH;
    var mapX = 10, mapY = 10, mapW = W - 20, mapH = H - 20;
    function toXY(lon, lat) {
      var p = _stewProjectLonLat(lon, lat);
      return { x: mapX + p.xNorm * mapW, y: mapY + p.yNorm * mapH };
    }

    // 1. Ocean relief gradient + graticule
    if (pal.theme === 'contrast') {
      ctx.fillStyle = '#000000';
    } else {
      var og = ctx.createLinearGradient(0, 0, 0, H);
      og.addColorStop(0, pal.oceanTop);
      og.addColorStop(1, pal.oceanBot);
      ctx.fillStyle = og;
    }
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (var lon = -150; lon <= 150; lon += 30) {
      var px = toXY(lon, 0).x;
      ctx.beginPath(); ctx.moveTo(px, mapY); ctx.lineTo(px, mapY + mapH); ctx.stroke();
    }
    for (var lat = -60; lat <= 60; lat += 30) {
      var py = toXY(0, lat).y;
      ctx.beginPath(); ctx.moveTo(mapX, py); ctx.lineTo(mapX + mapW, py); ctx.stroke();
    }

    // 2. Continental relief silhouettes
    ctx.fillStyle = pal.land;
    ctx.strokeStyle = pal.landStroke;
    ctx.lineWidth = 1.1;
    for (var pi = 0; pi < STEW_WORLD_POLYS.length; pi++) {
      var ring = STEW_WORLD_POLYS[pi];
      ctx.beginPath();
      for (var ri = 0; ri < ring.length; ri++) {
        var pt = toXY(ring[ri][0], ring[ri][1]);
        if (ri === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // 3. Magnified Maine Anchor Inset (bottom-left corner over South Pacific ocean)
    var insetW = Math.min(186, W * 0.30);
    var insetH = 104;
    var insetX = 16;
    var insetY = H - insetH - 14;
    var maineHubPt = toXY(-69.0, 44.8);

    ctx.save();
    ctx.fillStyle = pal.insetBg;
    ctx.strokeStyle = pal.insetBorder;
    ctx.lineWidth = 1.5;
    ctx.fillRect(insetX, insetY, insetW, insetH);
    ctx.strokeRect(insetX, insetY, insetW, insetH);
    // Leader line linking inset to real Maine coast
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = pal.insetBorder;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(insetX + insetW * 0.72, insetY);
    ctx.lineTo(maineHubPt.x, maineHubPt.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = pal.insetBorder;
    ctx.font = '800 9.5px system-ui, -apple-system, sans-serif';
    ctx.fillText('MAINE ANCHORS (5)', insetX + 8, insetY + 15);
    ctx.restore();

    // Compute exact rendered screen positions for all 15 nodes (hit-testable)
    var maineSlots = {
      conserve: { rx: 0.42, ry: 0.34 },
      mosaic:   { rx: 0.78, ry: 0.46 },
      steward:  { rx: 0.56, ry: 0.56 },
      outbreak: { rx: 0.25, ry: 0.68 },
      pathway:  { rx: 0.46, ry: 0.84 }
    };
    var hitNodes = [];
    var posById = {};
    for (var ni = 0; ni < data.nodes.length; ni++) {
      var nd = data.nodes[ni];
      var pos;
      if (nd.kind === 'maine') {
        var sl = maineSlots[nd.id] || { rx: 0.5, ry: 0.5 };
        pos = { x: insetX + sl.rx * insetW, y: insetY + 12 + sl.ry * (insetH - 18) };
      } else {
        pos = toXY(nd.lon, nd.lat);
      }
      posById[nd.id] = pos;
      hitNodes.push({ id: nd.id, x: pos.x, y: pos.y, r: nd.kind === 'maine' ? 11 : 10, node: nd });
    }

    // 4. Glowing Mechanic-Family Pairing Arcs (Maine -> 10 Global Bioregions)
    for (var ai = 0; ai < data.arcs.length; ai++) {
      var arc = data.arcs[ai];
      var fromPt = maineHubPt;
      var toPt = posById[arc.toId];
      if (!fromPt || !toPt) continue;
      var isLit = activeFamily === 'all' || activeFamily === arc.family;
      var arcColor = pal.theme === 'contrast' ? '#ffff00' : arc.color;
      var mx = (fromPt.x + toPt.x) / 2;
      var my = Math.min(fromPt.y, toPt.y) - Math.min(72, Math.abs(toPt.x - fromPt.x) * 0.22 + 18);

      ctx.save();
      ctx.globalAlpha = isLit ? (arc.status === 'paired' ? 0.95 : 0.68) : 0.14;
      if (isLit && pal.theme !== 'contrast') {
        ctx.strokeStyle = arc.glow;
        ctx.lineWidth = arc.status === 'paired' ? 6.5 : 4.2;
        ctx.beginPath(); ctx.moveTo(fromPt.x, fromPt.y); ctx.quadraticCurveTo(mx, my, toPt.x, toPt.y); ctx.stroke();
      }
      ctx.strokeStyle = arcColor;
      ctx.lineWidth = arc.status === 'paired' ? 2.4 : 1.5;
      if (arc.status !== 'paired') ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(fromPt.x, fromPt.y); ctx.quadraticCurveTo(mx, my, toPt.x, toPt.y); ctx.stroke();
      ctx.restore();
    }

    // Maine coastal beacon marker on world map
    ctx.save();
    ctx.fillStyle = pal.insetBorder;
    ctx.beginPath(); ctx.arc(maineHubPt.x, maineHubPt.y, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 5. Render all 15 Bioregion Nodes + Labels
    for (var hi = 0; hi < hitNodes.length; hi++) {
      var hn = hitNodes[hi];
      var node = hn.node;
      var matchFam = activeFamily === 'all' || activeFamily === node.family;
      var isSel = selectedId === node.id;
      var cStroke = pal.theme === 'contrast' ? '#ffff00' : node.color;
      var radius = node.kind === 'maine' ? 6.2 : 6.6;

      ctx.save();
      ctx.globalAlpha = matchFam ? 1 : 0.25;
      if (isSel || node.status === 'complete') {
        ctx.beginPath();
        ctx.arc(hn.x, hn.y, radius + 4.5, 0, Math.PI * 2);
        ctx.strokeStyle = isSel ? '#ffffff' : cStroke;
        ctx.lineWidth = isSel ? 2.2 : 1.5;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(hn.x, hn.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = node.status === 'complete' ? cStroke : (node.status === 'inProgress' ? '#fbbf24' : pal.nodeIdle);
      ctx.fill();
      ctx.strokeStyle = cStroke;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label
      if (matchFam) {
        ctx.fillStyle = pal.text;
        ctx.font = (isSel ? '800 ' : '700 ') + (node.kind === 'maine' ? '9px' : '9.5px') + ' system-ui, -apple-system, sans-serif';
        ctx.textAlign = hn.x > W * 0.84 ? 'right' : 'left';
        var lx = hn.x > W * 0.84 ? hn.x - radius - 4 : hn.x + radius + 4;
        ctx.fillText(node.shortLabel, lx, hn.y + 3);
      }
      ctx.restore();
    }

    return { width: canvas.width, height: canvas.height, dpr: dpr, hitNodes: hitNodes };
  }

  function StewardshipBioregionMapCanvas(props) {
    var p = props || {};
    var ReactLib = p.React || (typeof window !== 'undefined' && window.React) || null;
    if (!ReactLib || typeof ReactLib.createElement !== 'function') return null;
    var h = ReactLib.createElement;
    var useRef = ReactLib.useRef;
    var useEffect = ReactLib.useEffect;
    var useState = ReactLib.useState;

    var localFamState = useState(p.activeFamily || 'all');
    var activeFamily = p.activeFamily !== undefined ? p.activeFamily : localFamState[0];
    var setFamily = function(fid) {
      if (typeof p.onSelectFamily === 'function') p.onSelectFamily(fid);
      else localFamState[1](fid);
    };

    var localSelState = useState(p.selectedRegionId || 'steward');
    var selectedRegionId = p.selectedRegionId !== undefined ? (p.selectedRegionId || 'steward') : localSelState[0];
    var setSelectedRegion = function(rid) {
      if (typeof p.onSelectRegion === 'function') p.onSelectRegion(rid);
      else localSelState[1](rid);
    };

    var systemData = p.systemData && Array.isArray(p.systemData.nodes)
      ? p.systemData
      : computeStewardshipSystemIndex(Object.assign({}, p.campaignsState || {}, { activeFamily: activeFamily }));
    var themeName = p.theme || (p.isContrast ? 'contrast' : (p.isDark === false ? 'light' : 'dark'));
    var pal = _stewMapPalette(themeName);

    var wrapRef = useRef(null);
    var canvasRef = useRef(null);
    var hitNodesRef = useRef([]);
    var headingId = p.headingId || 'stewardship-bioregion-map-heading';
    var summaryId = headingId + '-summary';

    useEffect(function() {
      var cvs = canvasRef.current;
      var wrap = wrapRef.current;
      if (!cvs) return undefined;
      var redraw = function() {
        var w = wrap ? Math.max(300, Math.round(wrap.clientWidth || 680)) : 680;
        var res = drawStewardshipBioregionMap(cvs, systemData, {
          width: w,
          height: p.height || 290,
          theme: themeName,
          activeFamily: activeFamily,
          selectedRegionId: selectedRegionId
        });
        if (res && Array.isArray(res.hitNodes)) hitNodesRef.current = res.hitNodes;
      };
      redraw();
      var ro = null;
      if (typeof ResizeObserver === 'function' && wrap) {
        ro = new ResizeObserver(function() { redraw(); });
        ro.observe(wrap);
      }
      return function() { if (ro) ro.disconnect(); };
    }, [systemData.systemIndex, systemData.totalCompleted, systemData.pairedFamilies.length, activeFamily, selectedRegionId, themeName, p.height]);

    function handleCanvasClick(ev) {
      var cvs = canvasRef.current;
      if (!cvs || !cvs.getBoundingClientRect) return;
      var rect = cvs.getBoundingClientRect();
      var x = ev.clientX - rect.left;
      var y = ev.clientY - rect.top;
      var hits = hitNodesRef.current || [];
      var best = null, bestD = 22;
      for (var i = 0; i < hits.length; i++) {
        var dx = hits[i].x - x, dy = hits[i].y - y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < bestD) { bestD = dist; best = hits[i]; }
      }
      if (best && best.id) setSelectedRegion(best.id);
    }

    var filterDefs = [
      { id: 'all', label: 'All (15)', color: '#86efac' },
      { id: 'fire', label: 'Fire', color: STEWARDSHIP_FAMILY_VISUALS.fire.color },
      { id: 'conservation', label: 'Conservation', color: STEWARDSHIP_FAMILY_VISUALS.conservation.color },
      { id: 'outbreak', label: 'Public Health', color: STEWARDSHIP_FAMILY_VISUALS.outbreak.color },
      { id: 'watershed', label: 'Watershed', color: STEWARDSHIP_FAMILY_VISUALS.watershed.color },
      { id: 'climate', label: 'Climate', color: STEWARDSHIP_FAMILY_VISUALS.climate.color }
    ];
    var selectedNode = systemData.nodes.find(function(n) { return n.id === selectedRegionId; }) || systemData.nodes[0];

    return h('div', {
      'data-stewardship-bioregion-map': 'true',
      style: { marginBottom: 12 }
    },
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 8 } },
        h('div', { style: { minWidth: 0 } },
          h('h3', { id: headingId, style: { margin: 0, fontSize: 14, fontWeight: 900, color: pal.theme === 'contrast' ? '#ffff00' : (pal.theme === 'light' ? '#0f766e' : '#86efac') } },
            'Maine & Global Bioregional Stewardship Map'
          ),
          h('p', { id: summaryId, style: { margin: '2px 0 0', fontSize: 12, color: pal.muted } },
            systemData.summary
          )
        ),
        h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
          filterDefs.map(function(fd) {
            var on = activeFamily === fd.id;
            return h('button', {
              key: fd.id,
              type: 'button',
              'data-stewardship-map-filter': fd.id,
              'aria-pressed': on ? 'true' : 'false',
              onClick: function() { setFamily(fd.id); },
              style: {
                minHeight: 44,
                padding: '6px 12px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
                border: '1px solid ' + (pal.theme === 'contrast' ? '#ffff00' : (on ? fd.color : 'rgba(148,163,184,0.35)')),
                background: on ? (pal.theme === 'contrast' ? '#ffff00' : fd.color + '29') : (pal.theme === 'light' ? '#ffffff' : 'rgba(15,23,42,0.75)'),
                color: on ? (pal.theme === 'contrast' ? '#000000' : (pal.theme === 'light' ? '#0f172a' : '#ffffff')) : pal.text
              }
            }, fd.label);
          })
        )
      ),
      h('div', { ref: wrapRef, style: { width: '100%', borderRadius: 12, overflow: 'hidden', border: '1px solid ' + (pal.theme === 'contrast' ? '#ffff00' : 'rgba(134,239,172,0.28)') } },
        h('canvas', {
          ref: canvasRef,
          'data-stewardship-bioregion-canvas': 'true',
          role: 'img',
          'aria-labelledby': headingId,
          'aria-describedby': summaryId,
          onClick: handleCanvasClick,
          style: { display: 'block', width: '100%', height: (p.height || 290) + 'px', cursor: 'pointer' }
        })
      ),
      selectedNode ? h('div', {
        'data-stewardship-selected-bioregion': selectedNode.id,
        style: {
          marginTop: 8,
          padding: '8px 12px',
          borderRadius: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          background: pal.theme === 'contrast' ? '#000000' : (pal.theme === 'light' ? '#f8fafc' : 'rgba(15,23,42,0.72)'),
          border: '1px solid ' + (pal.theme === 'contrast' ? '#ffff00' : selectedNode.color + '66'),
          fontSize: 12,
          color: pal.text
        }
      },
        h('span', null,
          selectedNode.flag + ' ' + selectedNode.label + ' — ' + selectedNode.region + ' (' + selectedNode.biome + ')'
        ),
        h('span', { style: { fontWeight: 700, color: pal.theme === 'contrast' ? '#ffff00' : selectedNode.color } },
          selectedNode.mechanic + ' · ' + statusLabel(selectedNode.status)
        )
      ) : null
    );
  }

  try {
    if (typeof window !== 'undefined') {
      window.__alloStewardshipPure = {
        STEWARDSHIP_BIOREGIONS: STEWARDSHIP_BIOREGIONS,
        STEWARDSHIP_FAMILY_VISUALS: STEWARDSHIP_FAMILY_VISUALS,
        computeStewardshipSystemIndex: computeStewardshipSystemIndex,
        drawStewardshipBioregionMap: drawStewardshipBioregionMap,
        StewardshipBioregionMapCanvas: StewardshipBioregionMapCanvas
      };
    }
  } catch (_) {}

  window.StemLab.registerTool('stewardshipHub', {
    themeMode: 'native',
    icon: '\u267B\uFE0F',
    label: 'Environmental Stewardship Campaigns',
    desc: 'Cross-campaign launcher across multiple regions and biomes. 5 deep Maine campaigns plus 10 cross-region scenarios across all five mechanic families: fire (Yarralin Australia, Karuk Northern California), conservation (Yellowstone wolves, Akagera Rwanda lions), public health (Mumbai dengue, Liberia 2014 Ebola), watershed (Klamath River, Murray–Darling Basin), climate (Marshall Islands atolls, Bangladesh delta). Same universal mechanics taught through grounded regional case studies. Family Pairing Insights unlock as you complete Maine + cross-region scenarios in the same mechanic family.',
    color: 'emerald',
    category: 'science',
    _engine: StewardshipPure,
    questHooks: [
      { id: 'launch_any_campaign', label: 'Launch any campaign or scenario', icon: '🌍', check: function(d) { var hub = (d && d.stewardshipHub) || {}; return !!hub.launchedAny; }, progress: function(d) { var hub = (d && d.stewardshipHub) || {}; return hub.launchedAny ? 'Done!' : 'Not yet'; } },
      { id: 'complete_one', label: 'Complete one', icon: '🌱', check: function(d) { return countCompletedFromTopLevel(d) >= 1; }, progress: function(d) { return countCompletedFromTopLevel(d) + '/1 complete'; } },
      { id: 'complete_three', label: 'Complete three', icon: '🌿', check: function(d) { return countCompletedFromTopLevel(d) >= 3; }, progress: function(d) { return countCompletedFromTopLevel(d) + '/3 complete'; } },
      { id: 'complete_five', label: 'Complete five — regional specialist', icon: '🏆', check: function(d) { return countCompletedFromTopLevel(d) >= 5; }, progress: function(d) { return countCompletedFromTopLevel(d) + '/5 complete'; } },
      { id: 'complete_eight', label: 'Complete eight — cross-region steward', icon: '🌍', check: function(d) { return countCompletedFromTopLevel(d) >= 8; }, progress: function(d) { return countCompletedFromTopLevel(d) + '/8 complete'; } },
      { id: 'complete_twelve', label: 'Complete twelve — multi-region steward', icon: '🪶', check: function(d) { return countCompletedFromTopLevel(d) >= 12; }, progress: function(d) { return countCompletedFromTopLevel(d) + '/12 complete'; } },
      { id: 'complete_all_fifteen', label: 'Complete all fifteen — grandmaster', icon: '🌟', check: function(d) { return countCompletedFromTopLevel(d) >= 15; }, progress: function(d) { return countCompletedFromTopLevel(d) + '/15 complete'; } }
    ],
    render: function(ctx) {
      var __alloT = function (k, fb) { var v; try { v = (typeof ctx.t === "function") ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null || v === k || v === '') ? (fb != null ? fb : k) : v; };
      var t = (ctx.t && function (k, fb) { var v; try { v = (typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null || v === k || v === '') ? (fb != null ? fb : k) : v; }) || function (k, fb) { return fb != null ? fb : k; };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = (ctx.toolData && typeof ctx.toolData === 'object' && !Array.isArray(ctx.toolData)) ? ctx.toolData : {};
      var setLabToolData = typeof ctx.setToolData === 'function' ? ctx.setToolData : function() {};
      var setStemLabTool = typeof ctx.setStemLabTool === 'function' ? ctx.setStemLabTool : function() {};
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var ArrowLeft = ctx.icons && ctx.icons.ArrowLeft;
      var isContrast = !!(ctx.isContrast || ctx.theme === 'contrast' || _stewIsHC());
      var isDark = !isContrast && !!(ctx.isDark || ctx.theme === 'dark');
      var stewardshipThemeName = isContrast ? 'contrast' : (isDark ? 'dark' : 'light');
      var stewardshipStemPalette = (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function')
        ? window.AlloStemTheme.palette(stewardshipThemeName)
        : null;
      var isReducedMotion = !!ctx.reduceMotion;
      var canSpeak = typeof ctx.callTTS === 'function';
      function speakStewardship(text) {
        if (!text || !canSpeak || isStewardshipGlobalMuted()) return;
        try {
          var res = ctx.callTTS(String(text), undefined, undefined, { force: true });
          if (res && typeof res.catch === 'function') res.catch(function() {});
        } catch (e) {}
      }

      var rawHub = labToolData.stewardshipHub;
      var hub = (rawHub && typeof rawHub === 'object' && !Array.isArray(rawHub)) ? rawHub : {};
      var safeScenarioStates = (hub.scenarioStates && typeof hub.scenarioStates === 'object' && !Array.isArray(hub.scenarioStates)) ? hub.scenarioStates : {};
      var safeXpCredited = (hub._xpCredited && typeof hub._xpCredited === 'object' && !Array.isArray(hub._xpCredited)) ? hub._xpCredited : {};
      var xpGuardRef = React.useRef({});
      var predState = React.useState({ key: '', entityId: null });
      var pendingPred = predState[0], setPendingPred = predState[1];

      function claimStewardshipXP(grants) {
        var eligible = [];
        for (var gi = 0; gi < grants.length; gi++) {
          var g = grants[gi];
          if (!g || !g.id) continue;
          if (safeXpCredited[g.id] || xpGuardRef.current[g.id]) continue;
          xpGuardRef.current[g.id] = true;
          eligible.push(g);
        }
        return eligible;
      }
      function dispatchStewardshipXP(eligible) {
        if (!eligible || !eligible.length || typeof ctx.awardXP !== 'function') return;
        for (var di = 0; di < eligible.length; di++) {
          try { ctx.awardXP('stewardshipHub', eligible[di].points, eligible[di].reason); } catch (e) {}
        }
      }
      function makeXpPatch(eligible) {
        if (!eligible || !eligible.length) return null;
        var patch = {};
        for (var pi = 0; pi < eligible.length; pi++) patch[eligible[pi].id] = true;
        return patch;
      }

      var stewardshipRootRef = React.useRef(null), stewardshipFocusRequest = React.useRef(null), stewardshipReturnAction = React.useRef(null);
      function stewardshipViewKey(state) {
        var s = (state && typeof state === 'object' && !Array.isArray(state)) ? state : {};
        if (s.comparing && typeof s.comparing === 'object' && !Array.isArray(s.comparing)) return 'comparison:' + s.comparing.mode + (s.comparing.mode === 'viewing' ? ':' + s.comparing.a + ':' + s.comparing.b : '');
        if (typeof s.viewingReport === 'string' && s.viewingReport) return 'report:' + s.viewingReport;
        if (typeof s.playingScenario === 'string' && s.playingScenario) {
          var scMap = (s.scenarioStates && typeof s.scenarioStates === 'object' && !Array.isArray(s.scenarioStates)) ? s.scenarioStates : null;
          var rawScenarioState = scMap && scMap[s.playingScenario];
          var scenarioState = (rawScenarioState && typeof rawScenarioState === 'object' && !Array.isArray(rawScenarioState)) ? rawScenarioState : null;
          return 'scenario:' + s.playingScenario + ':' + (scenarioState && typeof scenarioState.phase === 'string' ? scenarioState.phase : 'briefing') + ':' + (scenarioState && typeof scenarioState.step === 'number' && isFinite(scenarioState.step) ? scenarioState.step : 0);
        }
        if (s.tutorialStep !== null && s.tutorialStep !== undefined) {
          var ts = (typeof s.tutorialStep === 'number' && isFinite(s.tutorialStep)) ? s.tutorialStep : 0;
          return 'tutorial:' + Math.min(4, Math.max(0, ts));
        }
        var firstVisit = !s.tutorialSeen && !s.launchedAny && !CAMPAIGNS.some(function(c) { return readCampaignState(labToolData, c).status !== 'notStarted'; });
        return firstVisit ? 'tutorial:0' : 'hub';
      }
      var stewardshipView = stewardshipViewKey(hub);
      function requestStewardshipFocus(destination, returning) {
        var root = stewardshipRootRef.current, source = document.activeElement;
        if (!root || !root.isConnected || !source || !root.contains(source) || root.closest('[hidden]')) return;
        if (stewardshipView === 'hub' && destination !== 'hub') stewardshipReturnAction.current = source.getAttribute('data-stewardship-action');
        stewardshipFocusRequest.current = { source: source, destination: destination, returnAction: returning ? stewardshipReturnAction.current : null };
      }
      function transitionHub(patch, returning) {
        requestStewardshipFocus(stewardshipViewKey(Object.assign({}, hub, patch)), returning);
        setHub(patch);
      }
      function stewardshipSubview(content) {
        return h('div', {
          ref: stewardshipRootRef,
          'data-stewardship-view': stewardshipView,
          'data-stewardship-contrast': isContrast ? 'true' : undefined,
          'data-stewardship-reduce-motion': isReducedMotion ? 'true' : undefined
        }, content);
      }
      React.useEffect(function () {
        var wanted = stewardshipFocusRequest.current;
        if (!wanted) return;
        stewardshipFocusRequest.current = null;
        var root = stewardshipRootRef.current;
        if (!root || !root.isConnected || root.closest('[hidden]') || stewardshipView !== wanted.destination) return;
        var active = document.activeElement;
        if (active !== wanted.source && (active !== document.body || wanted.source.isConnected)) return;
        var target = wanted.returnAction && Array.prototype.find.call(root.querySelectorAll('[data-stewardship-action]'), function(button) { return button.getAttribute('data-stewardship-action') === wanted.returnAction && !button.disabled && !button.closest('[hidden]'); });
        if (!target) target = root.querySelector('[data-stewardship-heading]');
        if (!target || !target.isConnected || target.closest('[hidden]')) return;
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
        if (target.scrollIntoView) target.scrollIntoView({ block: 'nearest', behavior: 'auto' });
        if (stewardshipView === 'hub') stewardshipReturnAction.current = null;
      });
      var inquiryId = 'stewardship-inquiry-' + React.useId().replace(/:/g, '');
      var reportPrintSession = React.useRef(null);
      var launchTimerRef = React.useRef(null);
      React.useEffect(function() {
        return function() {
          if (launchTimerRef.current) { clearTimeout(launchTimerRef.current); launchTimerRef.current = null; }
        };
      }, []);
      var reportPrintState = React.useState(''), reportPrintError = reportPrintState[0], setReportPrintError = reportPrintState[1];
      var reportPrintAttemptState = React.useState(0), reportPrintAttempt = reportPrintAttemptState[0], setReportPrintAttempt = reportPrintAttemptState[1];
      React.useEffect(function() {
        setReportPrintError('');
        return function() { if (reportPrintSession.current) reportPrintSession.current.finish(false); };
      }, [hub.viewingReport]);
      function setHub(patch) {
        setLabToolData(function(prev) {
          var safePrev = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var hubPrev = (safePrev.stewardshipHub && typeof safePrev.stewardshipHub === 'object' && !Array.isArray(safePrev.stewardshipHub)) ? safePrev.stewardshipHub : {};
          return Object.assign({}, safePrev, { stewardshipHub: Object.assign({}, hubPrev, patch) });
        });
      }

      function campaignPeriodLabel(campaign) {
        return campaign.id === 'pathway' ? __alloT('stem.stewardship.period_label', 'Period') : campaign.yearField === 'week' ? __alloT('stem.stewardship.week_label', 'Week') : __alloT('stem.stewardship.year_label', 'Year');
      }

      // ── Campaign Comparison: pair-specific reflection prompts ──
      // 10 unique pairs from 5 campaigns. Each prompt is hand-written
      // to draw out the specific structural insight that pair surfaces.
      var PAIR_REFLECTIONS = {
        'mosaic+conserve': {
          title: __alloT('stem.stewardship.stewardship_as_multi_generational_prac', 'Stewardship as multi-generational practice'),
          text: __alloT('stem.stewardship.cultural_mosaic_and_conservation_manag', 'Cultural Mosaic and Conservation Manager are both multi-year stewardship campaigns where the moves you make in year 2 only pay off in year 7. Mosaic\'s coppice plantings, Conservation Manager\'s wolf-support building. The discipline is the same: invest in slow infrastructure before you need it. What other domains in your life reward this kind of patience?')
        },
        'mosaic+outbreak': {
          title: __alloT('stem.stewardship.time_scales_of_stewardship', 'Time scales of stewardship'),
          text: __alloT('stem.stewardship.cultural_mosaic_operates_on_8_years_ou', 'Cultural Mosaic operates on 8 years; Outbreak Response on 26 weeks. The shorter time scale of pandemic response means your trust capital regenerates more slowly than your fire-return cycles do. Notice how the same kind of decision (a controversial intervention) carries different weight depending on how long the system has to recover. Real Maine planners juggle both time horizons in parallel.')
        },
        'mosaic+steward': {
          title: __alloT('stem.stewardship.actively_tending_land_and_water', 'Actively tending land and water'),
          text: __alloT('stem.stewardship.both_campaigns_are_about_active_stewar', 'Both campaigns are about active stewardship of physical Maine landscape: fire on the barrens, water in the streams. Both involve Wabanaki-led work as the historical and ongoing foundation. Both reward you for matching technique to season and to specific zones. Mosaic\'s riparian zone (sweetgrass, beaver) is literally the same physical place as Watershed Steward\'s floodplain wetlands.')
        },
        'mosaic+pathway': {
          title: __alloT('stem.stewardship.indigenous_led_work_as_primary_not_bol', 'Indigenous-led work as primary, not bolt-on'),
          text: __alloT('stem.stewardship.both_cultural_mosaic_and_climate_pathw', 'Both Cultural Mosaic and Climate Pathways center Indigenous-led work as foundational. Mosaic IS Wabanaki practice; Pathway\'s Climate Justice sector has the largest feedback-rule reach (low support there drags every other sector down). What pattern do you notice about how systems perform when Indigenous leadership is centered versus appended?')
        },
        'conserve+outbreak': {
          title: __alloT('stem.stewardship.trust_and_support_as_gating_mechanisms', 'Trust and support as gating mechanisms'),
          text: __alloT('stem.stewardship.conservation_manager_s_wolf_reintroduc', 'Conservation Manager\'s wolf reintroduction requires habitat 60+ AND public support 50+. Outbreak Response\'s vaccine uptake collapses when working-age trust drops below 40. In both cases, technical feasibility is downstream of social acceptance. The technical move you most want to make is often the one you most have to earn.')
        },
        'conserve+steward': {
          title: __alloT('stem.stewardship.keystone_entities_reshape_entire_syste', 'Keystone entities reshape entire systems'),
          text: __alloT('stem.stewardship.wolves_in_conservation_manager_and_bea', 'Wolves in Conservation Manager and beavers in Watershed Steward are both keystone species. A small change in their population produces large changes everywhere downstream. The lesson: in any complex system, identify your keystone first. Most of your effort should go into the entity whose effect ripples furthest.')
        },
        'conserve+pathway': {
          title: __alloT('stem.stewardship.cascades_at_the_species_and_sector_sca', 'Cascades at the species and sector scale'),
          text: __alloT('stem.stewardship.conservation_manager_s_trophic_cascade', 'Conservation Manager\'s trophic cascades (wolf-deer-forest) and Climate Pathway\'s sector cascades (clean-grid-transport-buildings) are structurally identical: high state in one entity unlocks accelerated change in another. The math is the same; only the units differ. This is what makes systems thinking transferable across domains.')
        },
        'outbreak+steward': {
          title: __alloT('stem.stewardship.constrained_hours_public_resource_mana', 'Constrained-hours public-resource management'),
          text: __alloT('stem.stewardship.both_outbreak_response_and_watershed_s', 'Both Outbreak Response and Watershed Steward run a constrained hours budget per period. Both involve weighing politically expensive moves (mandates, dam removal) against trust-building moves (communication, citizen science). Both expose the same painful truth: the right intervention at the wrong time costs more than it gains.')
        },
        'outbreak+pathway': {
          title: __alloT('stem.stewardship.equity_as_foundation_not_topping', 'Equity as foundation, not topping'),
          text: __alloT('stem.stewardship.outbreak_response_s_equity_pho_badge_r', 'Outbreak Response\'s equity-PHO badge requires elderly vaccination above 80 WITH maintained trust. Climate Pathway\'s Justice sector has the biggest feedback-rule reach across all five campaigns. In both, equity is a structural input to system performance, not a moral overlay. Watch what happens to ANY policy in either campaign when equity drops below 40.')
        },
        'steward+pathway': {
          title: __alloT('stem.stewardship.land_use_decisions_compound_over_decad', 'Land-use decisions compound over decades'),
          text: __alloT('stem.stewardship.watershed_restoration_on_a_10_year_sca', 'Watershed restoration on a 10-year scale and climate policy on a 40-year scale share the same fundamental pattern: land-use decisions compound. Riparian buffer plantings show up as cold-water trout populations 8 years later. Forest carbon protection shows up as adaptation co-benefits two decades later. The decisions feel small at the moment of action and only become visible at scale years later.')
        }
      };

      function pairKey(a, b) {
        var order = ['mosaic', 'conserve', 'outbreak', 'steward', 'pathway'];
        var ia = order.indexOf(a), ib = order.indexOf(b);
        if (ia < 0 || ib < 0 || ia === ib) return null;
        return ia < ib ? a + '+' + b : b + '+' + a;
      }

      function startComparison() { transitionHub({ comparing: { mode: 'selecting', a: null, b: null } }); }
      function closeComparison() { transitionHub({ comparing: null }, true); }
      function pickComparisonCampaign(id) {
        var cmp = (hub.comparing && typeof hub.comparing === 'object' && !Array.isArray(hub.comparing)) ? hub.comparing : { mode: 'selecting', a: null, b: null };
        if (!cmp.a) {
          setHub({ comparing: { mode: 'selecting', a: id, b: null } });
        } else if (cmp.a === id) {
          // Deselect
          setHub({ comparing: { mode: 'selecting', a: null, b: null } });
        } else {
          var cmpPatch = { comparing: { mode: 'viewing', a: cmp.a, b: id } };
          var cmpXp = claimStewardshipXP([{ id: 'compare:first', points: 10, reason: 'Completed cross-campaign comparison' }]);
          var xpPatch = makeXpPatch(cmpXp);
          requestStewardshipFocus(stewardshipViewKey(Object.assign({}, hub, cmpPatch)), false);
          setLabToolData(function(prev) {
            var safePrev = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
            var hubPrev = (safePrev.stewardshipHub && typeof safePrev.stewardshipHub === 'object' && !Array.isArray(safePrev.stewardshipHub)) ? safePrev.stewardshipHub : {};
            var nextHub = Object.assign({}, hubPrev, cmpPatch);
            if (xpPatch) {
              var xpPrev = (hubPrev._xpCredited && typeof hubPrev._xpCredited === 'object' && !Array.isArray(hubPrev._xpCredited)) ? hubPrev._xpCredited : {};
              nextHub._xpCredited = Object.assign({}, xpPrev, xpPatch);
            }
            return Object.assign({}, safePrev, { stewardshipHub: nextHub });
          });
          dispatchStewardshipXP(cmpXp);
        }
      }

      function renderComparison() {
        var cmp = (hub.comparing && typeof hub.comparing === 'object' && !Array.isArray(hub.comparing)) ? hub.comparing : null;
        if (!cmp) return null;
        var completedSnaps = snapshots.filter(function(s) { return s.state.status === 'complete'; });
        var cmpShellBg = isContrast ? '#000000' : 'var(--allo-stem-canvas, #0f172a)';

        // ── Selection phase ──
        if (cmp.mode === 'selecting') {
          return h('div', {
            // Dark shell — see note on the hub view above; same palette
            // dependency on a dark background to meet WCAG AA.
            style: { background: cmpShellBg, borderRadius: 16, padding: '20px 16px', minHeight: 'calc(100vh - 32px)' }
          }, h('div', { style: { maxWidth: 800, margin: '0 auto' } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 } },
              h('button', { type: 'button', 'data-stewardship-action': 'return', onClick: closeComparison, 'aria-label': __alloT('stem.stewardship.back_to_hub', '← Back to hub'),
                style: { background: 'transparent', border: '1px solid var(--allo-stem-border, #334155)', color: 'var(--allo-stem-text, #cbd5e1)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 13 } }, __alloT('stem.stewardship.back_to_hub', '← Back to hub')),
              h('h2', { tabIndex: -1, 'data-stewardship-heading': 'comparison', style: { margin: 0, color: isContrast ? '#ffff00' : '#a855f7', fontSize: 20 } }, __alloT('stem.stewardship.compare_two_campaigns', '🔀 Compare two campaigns'))
            ),
            h('div', { id: inquiryId + '-comparison-selection', 'data-stewardship-comparison-selection': 'true', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', style: { padding: 12, borderRadius: 10, background: isContrast ? '#000000' : 'rgba(168,85,247,0.10)', borderTop: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(168,85,247,0.4)'), borderRight: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(168,85,247,0.4)'), borderBottom: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(168,85,247,0.4)'), borderLeft: '3px solid ' + (isContrast ? '#ffff00' : '#a855f7'), marginBottom: 14, fontSize: 13, color: isContrast ? '#ffff00' : '#e9d5ff', lineHeight: 1.55 } },
              cmp.a
                ? 'Selected: ' + (CAMPAIGNS.find(function(c) { return c.id === cmp.a; }) || {}).label + '. Pick a second completed campaign to compare against.'
                : 'Pick any two of your completed campaigns. The hub will show them side-by-side with a pair-specific reflection prompt.'
            ),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 } },
              completedSnaps.map(function(snap) {
                var c = snap.campaign;
                var picked = cmp.a === c.id;
                return h('button', { type: 'button', key: c.id, 'data-stewardship-action': 'pick:' + c.id, 'aria-pressed': picked, 'aria-describedby': inquiryId + '-comparison-selection', onClick: function() { pickComparisonCampaign(c.id); },
                  style: { padding: 12, borderRadius: 10, border: '2px solid ' + (isContrast ? '#ffff00' : (picked ? c.color : '#94a3b8')), background: isContrast ? '#000000' : (picked ? c.color + '22' : '#0f172a'), cursor: 'pointer', textAlign: 'left' } },
                  h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                    h('span', { style: { fontSize: 22 } }, c.icon),
                    h('div', { style: { flex: 1 } },
                      h('div', { style: { fontWeight: 800, color: isContrast ? '#ffff00' : stewardshipAccent(c.color), fontSize: 13 } }, c.label),
                      h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, c.scale)
                    ),
                    picked ? h('span', { style: { fontSize: 16, color: isContrast ? '#ffff00' : stewardshipAccent(c.color) } }, '✓') : null
                  )
                );
              })
            ),
            completedSnaps.length < 2 ? h('p', { style: { marginTop: 12, fontSize: 12, color: isContrast ? '#ffff00' : '#fbbf24', fontStyle: 'italic' } },
              'You need at least 2 completed campaigns to compare. Currently you have ' + completedSnaps.length + '.'
            ) : null
          )); // close inner maxWidth + outer dark shell
        }

        function renderComparisonFallback() {
          return h('div', {
            style: { background: cmpShellBg, borderRadius: 16, padding: '20px 16px', minHeight: 'calc(100vh - 32px)' }
          }, h('div', { style: { maxWidth: 680, margin: '0 auto' } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 } },
              h('button', { type: 'button', 'data-stewardship-action': 'return', onClick: closeComparison, 'aria-label': __alloT('stem.stewardship.back', '← Back'),
                style: { background: 'transparent', border: '1px solid var(--allo-stem-border, #334155)', color: 'var(--allo-stem-text, #cbd5e1)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 13 } }, __alloT('stem.stewardship.back', '← Back')),
              h('h2', { tabIndex: -1, 'data-stewardship-heading': 'comparison', style: { margin: 0, color: isContrast ? '#ffff00' : '#a855f7', fontSize: 20 } }, __alloT('stem.stewardship.campaign_comparison', '🔀 Campaign Comparison'))
            ),
            h('p', { style: { margin: 0, color: 'var(--allo-stem-text-soft, #94a3b8)', fontSize: 13 } }, 'The selected campaigns could not be loaded for comparison. Return to the hub to choose another pair.')
          ));
        }

        // ── Viewing phase ──
        if (cmp.mode === 'viewing' && cmp.a && cmp.b) {
          var snapA = snapshots.find(function(s) { return s.campaign.id === cmp.a; });
          var snapB = snapshots.find(function(s) { return s.campaign.id === cmp.b; });
          if (!snapA || !snapB) return renderComparisonFallback();
          var cA = snapA.campaign, cB = snapB.campaign;
          var sA = snapA.state, sB = snapB.state;
          var key = pairKey(cA.id, cB.id);
          var reflection = key ? PAIR_REFLECTIONS[key] : null;

          // Pull yearLog feedback-rule frequency for each
          var rawSlotA = labToolData[cA.toolDataKey];
          var rawSlotB = labToolData[cB.toolDataKey];
          var slotA = (rawSlotA && typeof rawSlotA === 'object' && !Array.isArray(rawSlotA)) ? rawSlotA : {};
          var slotB = (rawSlotB && typeof rawSlotB === 'object' && !Array.isArray(rawSlotB)) ? rawSlotB : {};
          var stateA = (slotA[cA.stateField] && typeof slotA[cA.stateField] === 'object' && !Array.isArray(slotA[cA.stateField])) ? slotA[cA.stateField] : {};
          var stateB = (slotB[cB.stateField] && typeof slotB[cB.stateField] === 'object' && !Array.isArray(slotB[cB.stateField])) ? slotB[cB.stateField] : {};
          var logA = Array.isArray(stateA.yearLog || stateA.weekLog) ? (stateA.yearLog || stateA.weekLog) : [];
          var logB = Array.isArray(stateB.yearLog || stateB.weekLog) ? (stateB.yearLog || stateB.weekLog) : [];

          function tallyRules(log) {
            var counts = Object.create(null);
            (Array.isArray(log) ? log : []).forEach(function(snap) {
              var cs = snap && (snap.cascades || snap.feedbacks || snap.cascadesFired);
              (Array.isArray(cs) ? cs : []).forEach(function(c) {
                if (!c || (typeof c !== 'string' && typeof c !== 'object') || Array.isArray(c)) return;
                var message = typeof c === 'string' ? c.trim() : typeof c.msg === 'string' ? c.msg.trim() : '';
                var id = typeof c.id === 'string' ? c.id.trim() : '';
                if (!message && !id) return;
                // Stable rule IDs keep repeated events together; readers see
                // the recorded description, including older string-only logs.
                var k = id ? 'id:' + id : 'message:' + message;
                if (!counts[k]) counts[k] = { count: 0, label: message || id };
                counts[k].count += 1;
                if (message) counts[k].label = message;
              });
            });
            return counts;
          }
          var rulesA = tallyRules(logA);
          var rulesB = tallyRules(logB);

          function ruleList(counts, color, headingId) {
            var keys = Object.keys(counts).sort(function(a, b) { return counts[b].count - counts[a].count; });
            if (keys.length === 0) return h('p', { 'data-stewardship-feedback-empty': 'true', style: { margin: 0, fontSize: 12, color: 'var(--allo-stem-text-soft, #64748b)', fontStyle: 'italic' } }, __alloT('stem.stewardship.no_feedback_rules_fired_or_no_log_capt', 'No feedback rules fired (or no log captured).'));
            return h('ul', { 'data-stewardship-feedback-list': 'true', 'aria-labelledby': headingId, style: { margin: 0, paddingLeft: 20, listStyle: 'disc', display: 'flex', flexDirection: 'column', gap: 6 } },
              keys.map(function(k) {
                var recorded = counts[k].count === 1 ? __alloT('stem.stewardship.feedback_recorded_once', 'Recorded once') : __alloT('stem.stewardship.feedback_recorded_times', 'Recorded {count} times').replace('{count}', counts[k].count);
                return h('li', { key: k, style: { fontSize: 12, color: 'var(--allo-stem-text, #cbd5e1)' } },
                  h('span', { style: { color: isContrast ? '#ffff00' : stewardshipAccent(color), fontWeight: 700, marginRight: 6 } }, recorded + ': '),
                  counts[k].label
                );
              })
            );
          }

          function outcomeChip(c, outcome) {
            if (!outcome) return h('div', { style: { fontSize: 12, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, __alloT('stem.stewardship.no_outcome', 'No outcome'));
            return h('div', { style: { padding: 10, borderRadius: 8, background: isContrast ? '#000000' : ((outcome.color || '#86efac') + '15'), borderLeft: '3px solid ' + (isContrast ? '#ffff00' : (outcome.color || '#86efac')), border: isContrast ? '1px solid #ffff00' : undefined } },
              h('div', { style: { fontSize: 13, fontWeight: 700, color: isContrast ? '#ffff00' : stewardshipAccent(outcome.color || '#86efac') } }, (outcome.icon || '🏆') + ' ' + (outcome.label || 'Complete')),
              h('p', { style: { margin: '4px 0 0', color: 'var(--allo-stem-text, #cbd5e1)', fontSize: 12, lineHeight: 1.5 } }, outcome.desc || '')
            );
          }

          var cmpReadLabel = t('stem.stewardship.read_aloud', '🔊 Read aloud');

          return h('div', {
            // Dark shell — same WCAG reason as the other view roots
            style: { background: cmpShellBg, borderRadius: 16, padding: '20px 16px', minHeight: 'calc(100vh - 32px)' }
          }, h('div', { style: { maxWidth: 900, margin: '0 auto' } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' } },
              h('button', { type: 'button', 'data-stewardship-action': 'return', onClick: closeComparison, 'aria-label': __alloT('stem.stewardship.back', '← Back'),
                style: { background: 'transparent', border: '1px solid var(--allo-stem-border, #334155)', color: 'var(--allo-stem-text, #cbd5e1)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 13 } }, __alloT('stem.stewardship.back', '← Back')),
              h('h2', { tabIndex: -1, 'data-stewardship-heading': 'comparison', style: { margin: 0, color: isContrast ? '#ffff00' : '#a855f7', fontSize: 20 } }, __alloT('stem.stewardship.campaign_comparison', '🔀 Campaign Comparison')),
              h('button', { type: 'button', 'data-stewardship-action': 'pick-again', onClick: function() { transitionHub({ comparing: { mode: 'selecting', a: null, b: null } }); },
                style: { marginLeft: 'auto', background: 'transparent', border: '1px solid var(--allo-stem-border, #475569)', color: 'var(--allo-stem-text, #cbd5e1)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 12 } }, __alloT('stem.stewardship.pick_different_pair', 'Pick different pair'))
            ),

            // Pair-specific reflection
            reflection ? h('div', {
              style: {
                padding: 14, borderRadius: 12, marginBottom: 14,
                background: isContrast ? '#000000' : 'linear-gradient(135deg, rgba(168,85,247,0.14) 0%, rgba(56,189,248,0.04) 100%)',
                borderTop: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(168,85,247,0.4)'), borderRight: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(168,85,247,0.4)'), borderBottom: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(168,85,247,0.4)'), borderLeft: '4px solid ' + (isContrast ? '#ffff00' : '#a855f7')
              }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 4 } },
                h('div', { style: { fontSize: 11, color: isContrast ? '#ffff00' : '#d8b4fe', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 } }, __alloT('stem.stewardship.pair_reflection', 'Pair reflection')),
                canSpeak ? h('button', {
                  type: 'button',
                  'data-stewardship-read-aloud': 'comparison',
                  'aria-label': cmpReadLabel + ': ' + reflection.title,
                  onClick: function() { speakStewardship(reflection.title + '. ' + reflection.text); },
                  style: { padding: '4px 10px', borderRadius: 8, border: '1px solid ' + (isContrast ? '#ffff00' : '#a855f7'), background: isContrast ? '#000000' : 'rgba(15,23,42,0.85)', color: isContrast ? '#ffff00' : '#e9d5ff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }
                }, cmpReadLabel) : null
              ),
              h('h3', { style: { margin: '0 0 6px', color: isContrast ? '#ffff00' : '#e9d5ff', fontSize: 16, fontWeight: 800 } }, reflection.title),
              h('p', { style: { margin: 0, color: 'var(--allo-stem-text, #e2e8f0)', fontSize: 13.5, lineHeight: 1.65 } }, reflection.text)
            ) : null,

            // Side-by-side outcome and state cards
            h('div', { className: 'stewardship-comparison-grid', style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 } },
              [{ c: cA, s: sA, log: logA, rules: rulesA }, { c: cB, s: sB, log: logB, rules: rulesB }].map(function(side) {
                return h('section', { key: side.c.id, 'data-stewardship-comparison-card': side.c.id, 'aria-labelledby': inquiryId + '-comparison-' + side.c.id,
                  style: { background: cmpShellBg, borderRadius: 12, padding: 14, border: isContrast ? '1px solid #ffff00' : undefined, borderLeft: '3px solid ' + (isContrast ? '#ffff00' : side.c.color) }
                },
                  h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 } },
                    h('span', { style: { fontSize: 24 } }, side.c.icon),
                    h('div', { style: { flex: 1 } },
                      h('h3', { id: inquiryId + '-comparison-' + side.c.id, style: { margin: 0, fontWeight: 800, color: isContrast ? '#ffff00' : stewardshipAccent(side.c.color), fontSize: 14 } }, side.c.label),
                      h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, side.c.scale)
                    )
                  ),
                  outcomeChip(side.c, side.s.outcome),
                  h('div', { style: { marginTop: 10, padding: 8, background: 'var(--allo-stem-panel, #1e293b)', borderRadius: 6, fontSize: 11, color: 'var(--allo-stem-text, #cbd5e1)', border: isContrast ? '1px solid #ffff00' : undefined } },
                    h('div', null, 'Difficulty: ' + (side.s.difficulty || 'Standard')),
                    h('div', null, 'Periods played: ' + side.log.length),
                    h('div', { style: { color: side.s.outcome && isTopTier(side.s.outcome) ? (isContrast ? '#ffff00' : '#d8b4fe') : (isContrast ? '#ffff00' : '#94a3b8'), fontWeight: 700, marginTop: 4 } }, side.s.outcome && isTopTier(side.s.outcome) ? '🌟 Top-tier outcome' : '')
                  ),
                  h('div', { style: { marginTop: 10 } },
                    h('h4', { id: inquiryId + '-comparison-feedback-' + side.c.id, style: { margin: '0 0 4px', fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 } }, __alloT('stem.stewardship.feedback_rules_fired', 'Feedback rules fired')),
                    ruleList(side.rules, side.c.color, inquiryId + '-comparison-feedback-' + side.c.id)
                  )
                );
              })
            )
          )); // close inner maxWidth + outer dark shell
        }

        return renderComparisonFallback();
      }

      // ── First-time onboarding tutorial ──
      // Five-step walkthrough that introduces the universal campaign
      // pattern before students pick a campaign. Auto-shows on first
      // hub visit. Returning players can re-launch via "Take the tour"
      // in the header. Dismissible at any step.
      var TUTORIAL_STEPS = [
        {
          icon: '🌍',
          title: __alloT('stem.stewardship.fifteen_campaigns_two_formats_five_mec', 'Fifteen campaigns, two formats, five mechanic families'),
          body: __alloT('stem.stewardship.you_have_fifteen_campaigns_to_choose_f', 'You have fifteen campaigns to choose from. Five are deep Maine anchor campaigns (multi-period simulations grounded in documented Maine practice — Wabanaki fire stewardship, wildlife conservation, public health, watershed restoration, climate policy). Ten are self-contained cross-region scenarios (4-decision, 5–10 minute experiences from Yarralin Australia, Karuk Northern California, Yellowstone, Akagera Rwanda, Mumbai monsoon dengue, Liberia 2014 Ebola, Klamath River, Murray–Darling Basin, Marshall Islands, and Bangladesh delta) that teach the same universal mechanic on different country. Same five mechanic families, two case studies per family minimum. Family Pairing Insights unlock as you complete a Maine anchor + a cross-region scenario in the same family.')
        },
        {
          icon: '🔁',
          title: __alloT('stem.stewardship.the_campaign_loop', 'The campaign loop'),
          body: __alloT('stem.stewardship.every_campaign_cycles_through_four_pha', 'Every campaign cycles through four phases. Setup: pick a difficulty and read about the entities. Period (year, week, or 5-year period depending on the campaign): allocate stewardship hours to interventions on specific entities. Review: see how the system drifted and which events fired. Debrief at the end: see your outcome tier, a do-nothing comparison, and a trend chart. The pattern is the same in every campaign; the moves differ.')
        },
        {
          icon: '🔄',
          title: __alloT('stem.stewardship.feedback_rules_are_the_campaign_s_spin', 'Feedback rules are the campaign\'s spine'),
          body: __alloT('stem.stewardship.each_campaign_has_3_to_4_feedback_rule', 'Each campaign has 3 to 4 feedback rules that fire AFTER your actions resolve. They tie entities together. Wolves suppress deer (Conservation Manager). Beavers help salmon and brook trout (Watershed Steward). Clean grid unlocks transport electrification (Climate Pathways). Low working-age trust triggers vaccine refusal (Outbreak Response). Read the year-end review for which feedback rules fired this period; that is where the real strategy lives.')
        },
        {
          icon: '🔍',
          title: __alloT('stem.stewardship.ai_reading_what_it_is_and_what_it_is_n', 'AI Reading: what it is and what it is NOT'),
          body: __alloT('stem.stewardship.every_campaign_has_a_read_the_land_cou', 'Every campaign has a "Read the [land/county/watershed/etc] (AI)" button. This is an AI educator that reads your current state and offers coaching grounded in research and Maine case studies. It is NOT a Wabanaki person, NOT a real Public Health Officer, NOT a wildlife biologist, NOT an agency staff member. Real voices belong to real organizations: Wabanaki Public Health and Wellness, Maine Indian Basketmakers Alliance, Penobscot Nation CHPD, Maine CDC, Atlantic Salmon Federation, and others, named in every AI response disclaimer. The AI is a teaching helper, not an authority.')
        },
        {
          icon: '🌱',
          title: __alloT('stem.stewardship.choose_your_first_campaign_or_scenario', 'Choose your first campaign or scenario'),
          body: __alloT('stem.stewardship.no_required_order_conservation_manager', 'No required order. Conservation Manager (Maine anchor) has the cleanest feedback rules for first-timers. Yellowstone Wolf Restoration is the textbook trophic cascade case study — a great first cross-region scenario after the Maine one. For shorter sessions try a cross-region scenario (5–10 min) first; for longer sessions try a Maine anchor (multi-period campaign). The strongest learning move: pair a Maine anchor with a cross-region scenario in the same mechanic family, then compare. After two completions the hub surfaces cross-campaign patterns you would not see from any single run.')
        }
      ];

      function startTutorial() { transitionHub({ tutorialStep: 0, tutorialSeen: false }); }
      function advanceTutorial() {
        var step = (hub.tutorialStep || 0);
        if (step + 1 >= TUTORIAL_STEPS.length) {
          transitionHub({ tutorialStep: null, tutorialSeen: true }, true);
        } else {
          transitionHub({ tutorialStep: step + 1 });
        }
      }
      function backTutorial() {
        var step = (hub.tutorialStep || 0);
        if (step > 0) transitionHub({ tutorialStep: step - 1 });
      }
      function dismissTutorial() { transitionHub({ tutorialStep: null, tutorialSeen: true }, true); }

      function renderTutorial() {
        var step = hub.tutorialStep || 0;
        if (step >= TUTORIAL_STEPS.length) step = TUTORIAL_STEPS.length - 1;
        var s = TUTORIAL_STEPS[step];
        var tutorialNextLabel = step === TUTORIAL_STEPS.length - 1 ? __alloT('stem.stewardship.finish_tour_action', 'Got it, take me to the hub →') : __alloT('stem.stewardship.next_tour_action', 'Next →');
        return h('div', {
          // Dark shell — see hub view for WCAG rationale
          style: { background: 'var(--allo-stem-canvas, #0f172a)', borderRadius: 16, padding: '20px 16px', minHeight: 'calc(100vh - 32px)' },
          role: 'region', 'aria-label': __alloT('stem.stewardship.stewardship_hub_onboarding_tutorial', 'Stewardship Hub onboarding tutorial')
        }, h('div', { style: { maxWidth: 700, margin: '0 auto' } },
          // Header
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 } },
            h('div', null,
              h('h2', { style: { margin: 0, color: 'var(--allo-stem-text, #f0fdf4)', fontSize: 22, fontWeight: 900 } }, __alloT('stem.stewardship.welcome_to_environmental_stewardship_c', '🌍 Welcome to Environmental Stewardship Campaigns')),
              h('div', { style: { fontSize: 12, color: 'var(--allo-stem-text-soft, #94a3b8)', marginTop: 4 } }, __alloT('stem.stewardship.a_5_step_tour_before_your_first_campai', 'A 5-step tour before your first campaign or scenario.'))
            ),
            h('button', { type: 'button', 'data-stewardship-action': 'tutorial-skip', onClick: dismissTutorial, 'aria-label': __alloT('stem.stewardship.skip_tour', 'Skip tour'),
              style: { marginLeft: 'auto', background: 'transparent', border: '1px solid var(--allo-stem-border, #334155)', color: 'var(--allo-stem-text-soft, #94a3b8)', borderRadius: 8, padding: '6px 12px', fontWeight: 700, fontSize: 12, cursor: 'pointer' } }, __alloT('stem.stewardship.skip_tour', 'Skip tour'))
          ),

          // Step counter
          h('div', { 'aria-hidden': 'true', style: { display: 'flex', gap: 6, marginBottom: 14 } },
            TUTORIAL_STEPS.map(function(_, i) {
              return h('div', { key: i,
                style: { flex: 1, height: 4, borderRadius: 2, background: i <= step ? '#86efac' : '#334155', transition: 'background 0.3s' }
              });
            })
          ),

          // Step content
          h('div', {
            style: {
              padding: 20, borderRadius: 14,
              background: 'linear-gradient(135deg, rgba(134,239,172,0.10) 0%, rgba(56,189,248,0.04) 100%)',
              borderTop: '1px solid rgba(134,239,172,0.4)', borderRight: '1px solid rgba(134,239,172,0.4)', borderBottom: '1px solid rgba(134,239,172,0.4)', borderLeft: '4px solid #86efac',
              marginBottom: 14
            }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 } },
              h('span', { style: { fontSize: 36 } }, s.icon),
              h('div', null,
                h('div', { id: inquiryId + '-tour-step', 'data-stewardship-tour-step': 'true', style: { fontSize: 11, color: '#86efac', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' } }, __alloT('stem.stewardship.tour_step_counter', 'Step {step} of {total}').replace('{step}', String(step + 1)).replace('{total}', String(TUTORIAL_STEPS.length))),
                h('h3', { tabIndex: -1, 'data-stewardship-heading': 'tutorial', 'aria-describedby': inquiryId + '-tour-step', style: { margin: '2px 0 0', color: '#fff', fontSize: 18, fontWeight: 800 } }, s.title)
              )
            ),
            h('p', { style: { margin: 0, color: 'var(--allo-stem-text, #e2e8f0)', fontSize: 14, lineHeight: 1.7 } }, s.body)
          ),

          // Navigation
          h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } },
            step > 0 ? h('button', { type: 'button', 'data-stewardship-action': 'tutorial-back', onClick: backTutorial, 'aria-label': __alloT('stem.stewardship.back_2', '← Back'),
              style: { padding: '8px 16px', borderRadius: 10, border: '1px solid var(--allo-stem-border, #475569)', background: 'var(--allo-stem-panel, #1e293b)', color: 'var(--allo-stem-text, #cbd5e1)', cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, __alloT('stem.stewardship.back_2', '← Back')) : null,
            h('div', { style: { flex: 1 } }),
            h('button', { type: 'button', 'data-stewardship-action': 'tutorial-next', onClick: advanceTutorial, 'aria-label': tutorialNextLabel,
              style: { padding: '10px 22px', borderRadius: 10, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg, #15803d 0%, #166534 100%)', color: '#fff', fontWeight: 800, fontSize: 14 } },
              tutorialNextLabel)
          )
        )); // close inner maxWidth + outer dark shell
      }

      // ── Printable Campaign Report mode ──
      // When hub.viewingReport is set to a campaign id, the hub renders a
      // clean printable summary of that completed campaign (instead of the
      // main hub view). The report is designed for browser print preview
      // and EL-style "exhibitions of learning" portfolios.
      function viewReport(id) { transitionHub({ viewingReport: id }); }
      function closeReport() { transitionHub({ viewingReport: null }, true); }
      function printReport(event) {
        // A fresh alert node also announces an identical error after a retry.
        setReportPrintAttempt(function(attempt) { return attempt + 1; });
        setReportPrintError('');
        if (stewardshipActivePrint) {
          setReportPrintError(__alloT('stem.stewardship.print_busy', 'Another report is waiting for the print dialog. Close that dialog, then try Print again.'));
          return;
        }
        var root = stewardshipRootRef.current;
        var report = root && root.querySelector('[data-stewardship-report]');
        if (!report || !report.isConnected || report.closest('[hidden]')) return;
        var trigger = event && event.currentTarget;
        var ownedFocus = !!trigger && document.activeElement === trigger;
        var copy = null, style = null, session = null;
        var token = report.id + '-print', priorOwner = document.body.getAttribute('data-stewardship-print-owner');
        function finish(restoreFocus) {
          if (session && session.finished) return;
          if (session) session.finished = true;
          window.removeEventListener('beforeprint', beforePrint);
          window.removeEventListener('afterprint', afterPrint);
          var active = document.activeElement;
          var mayRestore = ownedFocus && restoreFocus && (active === trigger || active === document.body || (copy && copy.contains(active)));
          if (copy && copy.parentNode) copy.parentNode.removeChild(copy);
          if (style && style.parentNode) style.parentNode.removeChild(style);
          if (document.body.getAttribute('data-stewardship-print-owner') === token) {
            if (priorOwner == null) document.body.removeAttribute('data-stewardship-print-owner');
            else document.body.setAttribute('data-stewardship-print-owner', priorOwner);
          }
          if (stewardshipActivePrint === session) stewardshipActivePrint = null;
          if (reportPrintSession.current === session) reportPrintSession.current = null;
          if (mayRestore && trigger.isConnected && root.isConnected && !trigger.closest('[hidden]') && !trigger.closest('[inert]')) {
            try { trigger.focus({ preventScroll: true }); } catch (e) { trigger.focus(); }
          }
        }
        function beforePrint() { if (session) session.started = true; }
        function afterPrint() { finish(true); }
        try {
          if (typeof window.print !== 'function') throw new Error('Print unavailable');
          copy = report.cloneNode(true);
          copy.id = token;
          copy.removeAttribute('data-stewardship-report');
          copy.setAttribute('data-stewardship-print-copy', token);
          copy.style.display = 'none';
          // The screen-only controls and live feedback do not belong in the report.
          Array.prototype.forEach.call(copy.querySelectorAll('.no-print'), function(node) { node.remove(); });
          // Preserve any future labelled report content without duplicating IDs.
          var copiedIds = {};
          Array.prototype.forEach.call(copy.querySelectorAll('[id]'), function(node, index) { copiedIds[node.id] = token + '-item-' + index; node.id = copiedIds[node.id]; });
          Array.prototype.forEach.call(copy.querySelectorAll('[aria-labelledby],[aria-describedby],[headers],[for]'), function(node) {
            ['aria-labelledby', 'aria-describedby', 'headers', 'for'].forEach(function(attr) {
              var value = node.getAttribute(attr);
              if (value) node.setAttribute(attr, value.split(/\s+/).map(function(id) { return copiedIds[id] || id; }).join(' '));
            });
          });
          var ownerSelector = 'body[data-stewardship-print-owner="' + token + '"]';
          var copySelector = ownerSelector + ' > [data-stewardship-print-copy="' + token + '"]';
          style = document.createElement('style');
          style.setAttribute('data-stewardship-print-style', token);
          style.textContent = '@media print {' +
            ownerSelector + ' { margin:0!important; padding:0!important; background:#fff!important; }' +
            ownerSelector + ' > :not([data-stewardship-print-copy="' + token + '"]) { display:none!important; }' +
            copySelector + ' { display:block!important; position:static!important; width:auto!important; max-width:none!important; margin:0!important; padding:10mm!important; border:0!important; border-radius:0!important; --allo-stem-text:#0f172a; --allo-stem-text-soft:#475569; --allo-stem-border:#64748b; }' +
            copySelector + ', ' + copySelector + ' * { color:#0f172a!important; background-color:transparent!important; background-image:none!important; box-shadow:none!important; text-shadow:none!important; outline:0!important; border-color:#64748b!important; }' +
            copySelector + ' h2, ' + copySelector + ' h3 { break-after:avoid; }' +
            copySelector + ' .no-print { display:none!important; } }';
          session = { finish: finish, started: false, finished: false };
          stewardshipActivePrint = session;
          reportPrintSession.current = session;
          window.addEventListener('beforeprint', beforePrint);
          window.addEventListener('afterprint', afterPrint);
          document.head.appendChild(style);
          document.body.appendChild(copy);
          document.body.setAttribute('data-stewardship-print-owner', token);
          window.print();
          // Browsers without print lifecycle events return after their dialog.
          // If beforeprint did fire, keep the copy until afterprint (including
          // browsers whose print() returns before the dialog closes).
          if (!session.started) finish(true);
        } catch (e) {
          finish(true);
          setReportPrintError(__alloT('stem.stewardship.print_failed', 'Printing could not start. Your report and saved progress are unchanged. Try Print again.'));
        }
      }

      function renderCampaignReport(campaignId) {
        var c = CAMPAIGNS.find(function(x) { return x.id === campaignId; });
        if (!c) return null;
        var slot = (labToolData[c.toolDataKey]) || {};
        var state = slot[c.stateField] || {};
        var outcome = state.finalOutcome || null;
        var rawYearLog = state.yearLog || state.weekLog;
        var yearLog = Array.isArray(rawYearLog) ? rawYearLog : [];
        var rawEntities = state.zones || state.species || state.groups || state.components || state.sectors;
        var entities = Array.isArray(rawEntities) ? rawEntities : [];

        // Pull the entity definitions from the campaign-specific arrays
        // (these were duplicated in each tool file, so the hub does not
        // import them directly; we render with whatever the state holds).
        var entityFieldMap = {
          mosaic: { name: __alloT('stem.stewardship.zone', 'Zone'), metricLabel: 'Health' },
          conserve: { name: __alloT('stem.stewardship.species', 'Species'), metricLabel: 'Population' },
          outbreak: { name: __alloT('stem.stewardship.demographic', 'Demographic'), metricLabel: 'Vaccinated' },
          steward: { name: __alloT('stem.stewardship.component', 'Component'), metricLabel: 'Quality' },
          pathway: { name: __alloT('stem.stewardship.sector', 'Sector'), metricLabel: 'Decarbonization' }
        };
        var fm = entityFieldMap[campaignId] || { name: __alloT('stem.stewardship.entity', 'Entity'), metricLabel: 'Score' };

        function primaryMetric(entity) {
          if (campaignId === 'mosaic') return entity.health;
          if (campaignId === 'conserve') return entity.pop;
          if (campaignId === 'outbreak') return entity.vaccinated;
          if (campaignId === 'steward') return entity.quality;
          if (campaignId === 'pathway') return entity.decarb;
          return 0;
        }

        function readableReportFeedback(entries) {
          return (Array.isArray(entries) ? entries : []).map(function(entry) {
            if (typeof entry === 'string') return entry.trim();
            if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return '';
            var message = typeof entry.msg === 'string' ? entry.msg.trim() : '';
            var id = typeof entry.id === 'string' ? entry.id.trim() : '';
            return message || id;
          }).filter(function(text) { return !!text; });
        }

        // Collect the year-by-year event log highlights
        var eventHighlights = yearLog.map(function(snap) {
          return {
            label: campaignPeriodLabel(c) + (snap[c.yearField] != null ? ' ' + snap[c.yearField] : ''),
            event: (snap.event || snap.eventName || 'quiet'),
            cascades: readableReportFeedback(snap.cascades || snap.feedbacks || snap.cascadesFired)
          };
        });

        return h('div', {
          id: inquiryId + '-campaign-report-' + campaignId, 'data-stewardship-report': campaignId,
          style: {
            maxWidth: 720, margin: '0 auto', padding: 24,
            background: '#fff', color: '#0f172a',
            borderRadius: 14, border: '1px solid var(--allo-stem-border, #cbd5e1)'
          }
        },
          // Header
          h('div', { 'data-stewardship-report-header': 'true', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, paddingBottom: 14, borderBottom: '2px solid ' + c.color } },
            h('span', { style: { fontSize: 40 } }, c.icon),
            h('div', { style: { flex: 1 } },
              h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #64748b)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 } }, __alloT('stem.stewardship.maine_stewardship_campaign_report', 'Maine Stewardship Campaign Report')),
              h('h2', { tabIndex: -1, 'data-stewardship-heading': 'report', style: { margin: '4px 0 0', color: c.color === '#0ea5e9' ? '#0369a1' : '#166534', fontSize: 24, fontWeight: 900 } }, c.label),
              h('div', { style: { fontSize: 12, color: 'var(--allo-stem-text-soft, #475569)', marginTop: 4 } }, c.scale + ' · ' + c.mechanic)
            ),
            h('div', { className: 'no-print', style: { display: 'flex', gap: 6 } },
              h('button', { type: 'button', 'data-stewardship-action': 'print', onClick: printReport, 'aria-label': __alloT('stem.stewardship.print', '🖨 Print') + ': ' + c.label,
                style: { padding: '6px 14px', borderRadius: 8, border: '1px solid #15803d', background: '#15803d', color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: 12 } }, __alloT('stem.stewardship.print', '🖨 Print')),
              h('button', { type: 'button', 'data-stewardship-action': 'return', onClick: closeReport, 'aria-label': __alloT('stem.stewardship.back_3', '← Back'),
                style: { padding: '6px 14px', borderRadius: 8, border: '1px solid var(--allo-stem-border, #cbd5e1)', background: '#fff', color: 'var(--allo-stem-text-soft, #475569)', cursor: 'pointer', fontWeight: 700, fontSize: 12 } }, __alloT('stem.stewardship.back_3', '← Back'))
            )
          ),

          reportPrintError ? h('p', { key: reportPrintAttempt, className: 'no-print', 'data-stewardship-print-error': 'true', role: 'alert', style: { margin: '0 0 16px', padding: 12, borderRadius: 8, border: '1px solid #b91c1c', color: '#7f1d1d', background: '#fff', fontSize: 14, lineHeight: 1.6 } }, reportPrintError) : null,

          // Final outcome
          outcome ? h('div', {
            style: { padding: 14, borderRadius: 10, marginBottom: 16, background: (outcome.color || '#86efac') + '18', border: '1px solid ' + (outcome.color || '#86efac') + '66' }
          },
            h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #64748b)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 4 } }, __alloT('stem.stewardship.final_outcome', 'Final outcome')),
            h('div', { style: { fontSize: 18, fontWeight: 800, color: '#14532d' } }, (outcome.icon || '🏆') + ' ' + (outcome.label || 'Complete')),
            h('p', { style: { margin: '6px 0 0', color: '#475569', fontSize: 13, lineHeight: 1.55 } }, outcome.desc || '')
          ) : null,

          // Campaign metadata
          h('div', {
            'data-stewardship-report-metadata': 'true', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 16, padding: 12, background: '#f1f5f9', borderRadius: 8 }
          },
            h('div', null,
              h('div', { style: { fontSize: 10, color: 'var(--allo-stem-text-soft, #64748b)', textTransform: 'uppercase', letterSpacing: 0.5 } }, __alloT('stem.stewardship.difficulty', 'Difficulty')),
              h('div', { style: { fontSize: 14, fontWeight: 700, color: '#0f172a' } }, state.difficulty || 'Standard')
            ),
            h('div', null,
              h('div', { style: { fontSize: 10, color: 'var(--allo-stem-text-soft, #64748b)', textTransform: 'uppercase', letterSpacing: 0.5 } }, __alloT('stem.stewardship.periods_played', 'Periods played')),
              h('div', { style: { fontSize: 14, fontWeight: 700, color: '#0f172a' } }, yearLog.length + ' of ' + (state.maxYears || state.maxWeeks || c.defaultMaxYears))
            ),
            h('div', null,
              h('div', { style: { fontSize: 10, color: 'var(--allo-stem-text-soft, #64748b)', textTransform: 'uppercase', letterSpacing: 0.5 } }, __alloT('stem.stewardship.campaign_seed', 'Campaign seed')),
              h('div', { style: { fontSize: 11, fontWeight: 700, fontFamily: 'ui-monospace, monospace', color: '#0f172a' } }, state.seed || 'unsaved')
            )
          ),

          // Final entity state
          entities.length > 0 ? h('div', { style: { marginBottom: 16 } },
            h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #64748b)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 8 } }, 'Final ' + fm.name + ' State'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 } },
              entities.map(function(e) {
                var pm = primaryMetric(e);
                return h('div', { key: e.id, style: { padding: 8, background: '#f8fafc', borderRadius: 6, border: '1px solid #e2e8f0' } },
                  h('div', { style: { fontSize: 12, fontWeight: 700, color: '#0f172a' } }, e.id),
                  h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #475569)', marginTop: 2 } }, fm.metricLabel + ': ' + Math.round(pm || 0))
                );
              })
            )
          ) : null,

          // Event log highlights
          eventHighlights.length > 0 ? h('div', { style: { marginBottom: 16 } },
            h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #64748b)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 8 } }, __alloT('stem.stewardship.campaign_log', 'Campaign Log')),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
              eventHighlights.map(function(eh, i) {
                return h('div', { key: i, style: { padding: '6px 10px', background: '#f8fafc', borderLeft: '3px solid ' + c.color, borderRadius: 4, fontSize: 12, color: '#334155' } },
                  h('strong', null, eh.label + ': '),
                  eh.event,
                  eh.cascades.length > 0 ? h('div', { 'data-stewardship-report-feedback': 'true', style: { marginTop: 2, fontSize: 11, color: 'var(--allo-stem-text-soft, #64748b)', fontStyle: 'italic' } },
                    '↳ ' + eh.cascades.join(' · ')
                  ) : null
                );
              })
            )
          ) : null,

          // Signature line
          h('div', {
            style: { marginTop: 24, paddingTop: 16, borderTop: '1px dashed var(--allo-stem-border, #cbd5e1)', display: 'flex', gap: 32, fontSize: 11, color: 'var(--allo-stem-text-soft, #475569)' }
          },
            h('div', { style: { flex: 1 } },
              h('div', { style: { borderTop: '1px solid #0f172a', paddingTop: 4 } }, __alloT('stem.stewardship.student_name', 'Student name')),
              h('div', { style: { marginTop: 16, borderTop: '1px solid #0f172a', paddingTop: 4 } }, __alloT('stem.stewardship.date', 'Date'))
            ),
            h('div', { style: { flex: 1 } },
              h('div', { style: { borderTop: '1px solid #0f172a', paddingTop: 4 } }, __alloT('stem.stewardship.reflection_one_thing_you_learned', 'Reflection (one thing you learned)')),
              h('div', { style: { marginTop: 16, borderTop: '1px solid #0f172a', paddingTop: 4 } }, __alloT('stem.stewardship.teacher_signature', 'Teacher signature'))
            )
          ),

          h('div', { style: { marginTop: 18, fontSize: 10, color: 'var(--allo-stem-text-soft, #94a3b8)', textAlign: 'center', fontStyle: 'italic' } },
            __alloT('stem.stewardship.generated_by_environmental_stewardship', 'Generated by Environmental Stewardship Campaigns · AlloFlow · Campaign data is a teaching simplification grounded in documented practice.')
          )
        );
      }

      // ════════════════════════════════════════════════════════════
      // ── Self-contained scenario player ──
      // Used for non-Maine scenarios stored in SCENARIOS_LIBRARY.
      // State lives entirely in hub.scenarioStates[scenarioId].
      // ════════════════════════════════════════════════════════════
      function setScenarioState(scenarioId, patch) {
        setLabToolData(function(prev) {
          var safePrev = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var hubPrev = (safePrev.stewardshipHub && typeof safePrev.stewardshipHub === 'object' && !Array.isArray(safePrev.stewardshipHub)) ? safePrev.stewardshipHub : {};
          var statesPrev = (hubPrev.scenarioStates && typeof hubPrev.scenarioStates === 'object' && !Array.isArray(hubPrev.scenarioStates)) ? hubPrev.scenarioStates : {};
          var curr = (statesPrev[scenarioId] && typeof statesPrev[scenarioId] === 'object' && !Array.isArray(statesPrev[scenarioId])) ? statesPrev[scenarioId] : {};
          var next = Object.assign({}, curr, patch);
          var newStates = Object.assign({}, statesPrev);
          newStates[scenarioId] = next;
          return Object.assign({}, safePrev, {
            stewardshipHub: Object.assign({}, hubPrev, { scenarioStates: newStates, launchedAny: true })
          });
        });
      }
      function openScenario(scenarioId, fresh) {
        var destinationState = Object.assign({}, hub, { playingScenario: scenarioId, launchedAny: true });
        if (fresh) { destinationState.scenarioStates = Object.assign({}, safeScenarioStates); delete destinationState.scenarioStates[scenarioId]; }
        requestStewardshipFocus(stewardshipViewKey(destinationState));
        setHub({ playingScenario: scenarioId, launchedAny: true });
        if (announceToSR) announceToSR(__alloT('stem.stewardship.sr_opening_scenario', 'Opening scenario'));
      }
      function closeScenario() { transitionHub({ playingScenario: null }, true); }
      function resetScenario(scenarioId) {
        setPendingPred({ key: '', entityId: null });
        setLabToolData(function(prev) {
          var safePrev = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var hubPrev = (safePrev.stewardshipHub && typeof safePrev.stewardshipHub === 'object' && !Array.isArray(safePrev.stewardshipHub)) ? safePrev.stewardshipHub : {};
          var statesPrev = (hubPrev.scenarioStates && typeof hubPrev.scenarioStates === 'object' && !Array.isArray(hubPrev.scenarioStates)) ? hubPrev.scenarioStates : {};
          var newStates = Object.assign({}, statesPrev);
          delete newStates[scenarioId];
          return Object.assign({}, safePrev, { stewardshipHub: Object.assign({}, hubPrev, { scenarioStates: newStates }) });
        });
      }
      function beginScenarioPlay(scenario) {
        setPendingPred({ key: '', entityId: null });
        requestStewardshipFocus('scenario:' + scenario.id + ':playing:0');
        var initial = {};
        scenario.entities.forEach(function(ent) { initial[ent.id] = ent.init; });
        setScenarioState(scenario.id, { phase: 'playing', step: 0, entities: initial, decisionLog: [] });
        if (announceToSR) announceToSR(__alloT('stem.stewardship.sr_scenario_started', 'Scenario started'));
      }
      function chooseScenarioOption(scenario, decisionIndex, option, predictedEntityId) {
        var rawSt = safeScenarioStates[scenario.id];
        var st = (rawSt && typeof rawSt === 'object' && !Array.isArray(rawSt)) ? rawSt : {};
        var baseEntities = (st.entities && typeof st.entities === 'object' && !Array.isArray(st.entities)) ? st.entities : {};
        var entities = Object.assign({}, baseEntities);
        var entityValuesBefore = Object.assign({}, entities);
        Object.keys(option.effects || {}).forEach(function(k) {
          var curr = (typeof entities[k] === 'number' && isFinite(entities[k])) ? entities[k] : 0;
          entities[k] = Math.max(0, Math.min(100, curr + option.effects[k]));
        });
        var logEntry = {
          step: decisionIndex,
          optionId: option.id,
          label: option.label,
          narrative: option.narrative,
          entityValuesBefore: entityValuesBefore,
          entityValuesAfter: Object.assign({}, entities)
        };
        if (typeof predictedEntityId === 'string' && predictedEntityId) {
          logEntry.predictedEntityId = predictedEntityId;
        }
        var existingLog = Array.isArray(st.decisionLog) ? st.decisionLog : [];
        var newLog = existingLog.concat([logEntry]);
        var nextStep = decisionIndex + 1;
        var isComplete = nextStep >= scenario.decisions.length;
        var outcome = isComplete ? computeScenarioOutcome(scenario, entities) : null;

        var xpGrants = [
          { id: 'turn:' + scenario.id, points: 5, reason: 'First decision in ' + scenario.label }
        ];
        if (isComplete) {
          xpGrants.push({ id: 'debrief:' + scenario.id, points: 15, reason: 'Completed ' + scenario.label });
          var maineAnchorDone = CAMPAIGNS.some(function(c) {
            return CAMPAIGN_FAMILY[c.id] === scenario.family && readCampaignState(labToolData, c).status === 'complete';
          });
          if (maineAnchorDone) {
            xpGrants.push({
              id: 'pair:' + scenario.family,
              points: 20,
              reason: 'Unlocked cross-region pairing: ' + (FAMILY_COLORS[scenario.family] ? FAMILY_COLORS[scenario.family].label : scenario.family)
            });
          }
        }
        var xpEarned = claimStewardshipXP(xpGrants);
        var xpPatch = makeXpPatch(xpEarned);
        var scenarioPatch = isComplete
          ? { phase: 'debrief', step: nextStep, entities: entities, decisionLog: newLog, outcome: outcome }
          : { phase: 'playing', step: nextStep, entities: entities, decisionLog: newLog };

        setPendingPred({ key: '', entityId: null });
        requestStewardshipFocus('scenario:' + scenario.id + ':' + (isComplete ? 'debrief' : 'playing') + ':' + nextStep);
        setLabToolData(function(prev) {
          var safePrev = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var hubPrev = (safePrev.stewardshipHub && typeof safePrev.stewardshipHub === 'object' && !Array.isArray(safePrev.stewardshipHub)) ? safePrev.stewardshipHub : {};
          var statesPrev = (hubPrev.scenarioStates && typeof hubPrev.scenarioStates === 'object' && !Array.isArray(hubPrev.scenarioStates)) ? hubPrev.scenarioStates : {};
          var currState = (statesPrev[scenario.id] && typeof statesPrev[scenario.id] === 'object' && !Array.isArray(statesPrev[scenario.id])) ? statesPrev[scenario.id] : {};
          var newStates = Object.assign({}, statesPrev);
          newStates[scenario.id] = Object.assign({}, currState, scenarioPatch);
          var nextHub = Object.assign({}, hubPrev, { scenarioStates: newStates, launchedAny: true });
          if (xpPatch) {
            var xpPrev = (hubPrev._xpCredited && typeof hubPrev._xpCredited === 'object' && !Array.isArray(hubPrev._xpCredited)) ? hubPrev._xpCredited : {};
            nextHub._xpCredited = Object.assign({}, xpPrev, xpPatch);
          }
          return Object.assign({}, safePrev, { stewardshipHub: nextHub });
        });
        dispatchStewardshipXP(xpEarned);
        if (isComplete) {
          if (announceToSR) announceToSR(t('stem.stewardship.sr_scenario_complete', 'Scenario complete: {label}').replace('{label}', outcome.label));
          if (typeof ctx.addXP === 'function') ctx.addXP(20, 'Stewardship scenario complete');
        } else {
          if (announceToSR) announceToSR(t('stem.stewardship.sr_decision_recorded', 'Decision recorded. Moving to step {step}').replace('{step}', String(nextStep + 1)));
        }
      }

      function scenarioChangeMeaning(delta, inverted) {
        if (typeof delta !== 'number' || !isFinite(delta)) return { state: 'unavailable', label: __alloT('stem.stewardship.change_unavailable', 'Change unavailable'), color: '#a8b8cc' };
        if (delta === 0) return { state: 'unchanged', label: __alloT('stem.stewardship.no_change', 'No change (0 points)'), color: '#a8b8cc' };
        var improving = inverted ? delta < 0 : delta > 0;
        return { state: improving ? 'improving' : 'worsening', label: improving ? __alloT('stem.stewardship.change_improving', 'Improving') : __alloT('stem.stewardship.change_worsening', 'Worsening'), color: improving ? '#86efac' : '#fca5a5' };
      }
      function scenarioChangeText(delta, inverted) {
        var meaning = scenarioChangeMeaning(delta, inverted);
        if (meaning.state === 'unavailable' || meaning.state === 'unchanged') return meaning.label;
        return (delta > 0 ? '+' : '') + Math.round(delta) + ' points · ' + meaning.label;
      }
      function renderScenarioEvidence(scenario, st, mode) {
        var evidence = scenarioEvidence(scenario, st);
        var id = inquiryId + '-scenario-' + scenario.id + '-' + mode;
        var history = mode === 'trajectory';
        var summary = history ? __alloT('stem.stewardship.decision_data', 'Decision-by-decision system data') : __alloT('stem.stewardship.system_data', 'System data: scores and latest changes');
        function score(value) { return value == null ? __alloT('stem.stewardship.data_unavailable', 'Unavailable') : Math.round(value) + ' / 100'; }
        function direction(row) { return row.inverted ? __alloT('stem.stewardship.lower_healthier', 'Lower is healthier') : __alloT('stem.stewardship.higher_healthier', 'Higher is healthier'); }
        function change(row) {
          if (!evidence.entries.length) return __alloT('stem.stewardship.no_decision_yet', 'No decision yet');
          return scenarioChangeText(row.lastChange, row.inverted);
        }
        return h('details', { className: 'stewardship-scenario-data', 'data-stewardship-scenario-data': mode },
          h('summary', { id: id + '-summary' }, summary),
          h('p', { id: id + '-help' }, history ? __alloT('stem.stewardship.history_data_help', 'Initial scores and the values after each recorded decision. Unavailable means an older decision could not be read. Scroll horizontally to review all columns.') : __alloT('stem.stewardship.current_data_help', 'Scores range from 0 to 100. Condition accounts for whether higher or lower values are healthier. Latest changes show the points actually applied after the score limits, with improving or worsening based on the healthier direction.')),
          h('div', { className: 'stewardship-scenario-data-scroll', role: 'region', tabIndex: 0, 'aria-labelledby': id + '-summary', 'aria-describedby': id + '-help' },
            h('table', { className: 'stewardship-scenario-data-table' },
              h('caption', null, scenario.label + ' · ' + (history ? __alloT('stem.stewardship.recorded_scores', 'Recorded system scores') : __alloT('stem.stewardship.current_scores', 'Current system scores'))),
              h('thead', null, h('tr', null,
                h('th', { scope: 'col' }, __alloT('stem.stewardship.system_part', 'System part')),
                history ? h(React.Fragment, null,
                  h('th', { scope: 'col' }, __alloT('stem.stewardship.initial_score', 'Initial')),
                  evidence.entries.map(function(entry, index) {
                    var decision = entry && scenario.decisions[entry.step];
                    return h('th', { key: index, scope: 'col' }, scenario.yearLabel + ' ' + (entry && typeof entry.step === 'number' ? entry.step + 1 : index + 1), decision ? h('span', { className: 'stewardship-scenario-data-detail' }, decision.period) : null);
                  })
                ) : h(React.Fragment, null,
                  h('th', { scope: 'col' }, __alloT('stem.stewardship.current_score', 'Current score')),
                  h('th', { scope: 'col' }, __alloT('stem.stewardship.condition', 'Condition')),
                  h('th', { scope: 'col' }, __alloT('stem.stewardship.last_decision', 'Last decision'))
                )
              )),
              h('tbody', null, evidence.rows.map(function(row) {
                return h('tr', { key: row.entity.id, 'data-stewardship-entity-row': row.entity.id },
                  h('th', { scope: 'row' }, row.entity.name, h('span', { className: 'stewardship-scenario-data-detail' }, row.entity.label), history ? h('span', { className: 'stewardship-scenario-data-detail' }, direction(row)) : null),
                  history ? evidence.series[row.entity.id].map(function(value, index) { return h('td', { key: index }, score(value)); }) : h(React.Fragment, null,
                    h('td', null, score(row.value)),
                    h('td', null, __alloT('stem.stewardship.condition_' + row.status.toLowerCase(), row.status), h('span', { className: 'stewardship-scenario-data-detail' }, direction(row))),
                    h('td', null, change(row))
                  )
                );
              }))
            )
          )
        );
      }

      function renderScenarioPlay(scenarioId) {
        var scenario = SCENARIOS_LIBRARY.find(function(s) { return s.id === scenarioId; });
        if (!scenario) return null;
        var rawSt = safeScenarioStates[scenarioId];
        var st = (rawSt && typeof rawSt === 'object' && !Array.isArray(rawSt)) ? rawSt : null;
        var phase = (st && typeof st.phase === 'string') ? st.phase : 'briefing';
        var familyMeta = FAMILY_COLORS[scenario.family] || { primary: '#86efac', accent: '#86efac' };
        var shellBg = isContrast ? '#000000' : 'var(--allo-stem-canvas, #0f172a)';
        var readAloudLabel = t('stem.stewardship.read_aloud', '🔊 Read aloud');
        var readBtnStyle = {
          padding: '4px 10px', borderRadius: 8,
          border: '1px solid ' + (isContrast ? '#ffff00' : '#475569'),
          background: isContrast ? '#000000' : 'rgba(15,23,42,0.85)',
          color: isContrast ? '#ffff00' : '#e2e8f0',
          fontSize: 12, fontWeight: 700, cursor: 'pointer'
        };

        // ── Briefing phase ──
        if (!st || phase === 'briefing') {
          return h('div', {
            // Dark shell — see hub view for WCAG rationale
            style: { background: shellBg, borderRadius: 16, padding: '20px 16px', minHeight: 'calc(100vh - 32px)' },
            role: 'region', 'aria-label': t('stem.stewardship.scenario_briefing_aria', '{label} briefing').replace('{label}', scenario.label)
          }, h('div', { style: { maxWidth: 800, margin: '0 auto' } },
            h('div', { 'data-stewardship-scenario-header': 'true', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' } },
              h('button', { type: 'button', 'data-stewardship-action': 'return', onClick: closeScenario, 'aria-label': __alloT('stem.stewardship.back_to_hub_4', '← Back to hub'),
                style: { background: 'transparent', border: '1px solid var(--allo-stem-border, #334155)', color: 'var(--allo-stem-text, #cbd5e1)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 13 } }, __alloT('stem.stewardship.back_to_hub_4', '← Back to hub')),
              h('span', { style: { fontSize: 36 } }, scenario.icon),
              h('div', { style: { flex: 1, minWidth: 220 } },
                h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 } }, scenario.regionFlag + ' ' + scenario.region),
                h('h2', { tabIndex: -1, 'data-stewardship-heading': 'scenario', style: { margin: '2px 0 0', color: isContrast ? '#ffff00' : stewardshipAccent(scenario.color), fontSize: 22, fontWeight: 900 } }, scenario.label),
                h('div', { style: { fontSize: 12, color: isContrast ? '#ffff00' : '#fbbf24', marginTop: 4, fontStyle: 'italic' } }, scenario.scale + ' · ' + scenario.mechanic)
              )
            ),
            h('div', {
              style: { padding: 16, borderRadius: 12, background: isContrast ? '#000000' : 'rgba(15,23,42,0.7)', border: '1px solid ' + (isContrast ? '#ffff00' : scenario.color + '55'), borderLeft: '4px solid ' + (isContrast ? '#ffff00' : scenario.color), marginBottom: 14 }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 6 } },
                h('div', { style: { fontSize: 11, color: isContrast ? '#ffff00' : stewardshipAccent(scenario.color), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 } }, __alloT('stem.stewardship.briefing', 'Briefing')),
                canSpeak ? h('button', {
                  type: 'button',
                  'data-stewardship-read-aloud': 'briefing',
                  'aria-label': readAloudLabel + ': ' + t('stem.stewardship.read_briefing_target', '{label} briefing').replace('{label}', scenario.label),
                  onClick: function() { speakStewardship(scenario.label + '. ' + scenario.briefing); },
                  style: readBtnStyle
                }, readAloudLabel) : null
              ),
              h('p', { style: { margin: 0, color: 'var(--allo-stem-text, #e2e8f0)', fontSize: 14, lineHeight: 1.7 } }, scenario.briefing)
            ),
            h('div', { style: { marginBottom: 14 } },
              h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 8 } }, __alloT('stem.stewardship.entities_you_steward', 'Entities you steward')),
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 } },
                scenario.entities.map(function(ent) {
                  return h('div', { key: ent.id, style: { padding: 10, borderRadius: 10, background: shellBg, border: '1px solid var(--allo-stem-border, #1e293b)' } },
                    h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                      h('span', { style: { fontSize: 22 } }, ent.icon),
                      h('div', null,
                        h('div', { style: { fontWeight: 800, color: 'var(--allo-stem-text, #cbd5e1)', fontSize: 13 } }, ent.name),
                        h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, ent.label + ' · starts at ' + ent.init)
                      )
                    )
                  );
                })
              )
            ),
            h('div', {
              style: { padding: 12, borderRadius: 10, background: isContrast ? '#000000' : 'rgba(251,191,36,0.08)', border: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(251,191,36,0.3)'), marginBottom: 14, fontSize: 12.5, color: 'var(--allo-stem-text, #fef3c7)', lineHeight: 1.55 }
            },
              h('strong', null, __alloT('stem.stewardship.ai_scenario_notice', '⚠️ AI scenario notice: ')),
              scenario.aiDisclaimer
            ),
            h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
              h('button', { type: 'button', 'data-stewardship-action': 'scenario-begin', onClick: function() { beginScenarioPlay(scenario); }, 'data-stewardship-primary-action': 'true', 'aria-label': __alloT('stem.stewardship.begin_scenario_2', 'Begin scenario →') + ': ' + scenario.label,
                style: { padding: '10px 22px', borderRadius: 10, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg, ' + scenario.color + ' 0%, ' + scenario.color + 'cc 100%)', color: '#fff', fontWeight: 800, fontSize: 14 } }, __alloT('stem.stewardship.begin_scenario_2', 'Begin scenario →')),
              h('button', { type: 'button', 'data-stewardship-action': 'return', onClick: closeScenario, 'aria-label': __alloT('stem.stewardship.cancel_2', 'Cancel'),
                style: { padding: '10px 16px', borderRadius: 10, border: '1px solid var(--allo-stem-border, #334155)', cursor: 'pointer', background: 'transparent', color: 'var(--allo-stem-text, #cbd5e1)', fontWeight: 700, fontSize: 13 } }, __alloT('stem.stewardship.cancel_2', 'Cancel'))
            )
          )); // close inner maxWidth + outer dark shell
        }

        // ── Playing phase ──
        if (phase === 'playing') {
          var step = (typeof st.step === 'number' && isFinite(st.step) && st.step >= 0) ? Math.floor(st.step) : 0;
          var decision = scenario.decisions[step];
          if (!decision) return null;
          var predKey = scenario.id + ':' + step;
          var activePredId = (pendingPred && pendingPred.key === predKey) ? pendingPred.entityId : null;
          var logList = Array.isArray(st.decisionLog) ? st.decisionLog : [];
          var lastEntry = logList.length > 0 ? logList[logList.length - 1] : null;
          var lastTradeoff = lastEntry ? evaluateDecisionTradeoffs(scenario, lastEntry.step, lastEntry.optionId, lastEntry.predictedEntityId) : null;

          return h('div', {
            // Dark shell — same WCAG rationale
            style: { background: shellBg, borderRadius: 16, padding: '20px 16px', minHeight: 'calc(100vh - 32px)' },
            role: 'region', 'aria-label': t('stem.stewardship.scenario_decision_aria', '{label}, decision {step}').replace('{label}', scenario.label).replace('{step}', String(step + 1))
          }, h('div', { style: { maxWidth: 820, margin: '0 auto' } },
            // Header bar
            h('div', { 'data-stewardship-scenario-header': 'true', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' } },
              h('button', { type: 'button', 'data-stewardship-action': 'return', onClick: closeScenario, 'aria-label': __alloT('stem.stewardship.pause', '← Pause') + ': ' + scenario.label,
                style: { background: 'transparent', border: '1px solid var(--allo-stem-border, #334155)', color: 'var(--allo-stem-text, #cbd5e1)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 13 } }, __alloT('stem.stewardship.pause', '← Pause')),
              h('span', { style: { fontSize: 28 } }, scenario.icon),
              h('div', { style: { flex: 1, minWidth: 220 } },
                h('div', { style: { fontWeight: 800, color: isContrast ? '#ffff00' : stewardshipAccent(scenario.color), fontSize: 16 } }, scenario.label),
                h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, scenario.region)
              ),
              h('div', { style: { fontSize: 12, color: isContrast ? '#ffff00' : '#fbbf24', fontWeight: 700 } }, scenario.yearLabel + ' ' + (step + 1) + ' of ' + scenario.decisions.length)
            ),
            // Progress dots
            h('div', { style: { display: 'flex', gap: 6, marginBottom: 14 } },
              scenario.decisions.map(function(_, i) {
                return h('div', { key: i, style: { flex: 1, height: 4, borderRadius: 2, background: i < step ? (isContrast ? '#ffff00' : scenario.color) : (i === step ? (isContrast ? '#ffff00' : '#fbbf24') : '#334155'), transition: isReducedMotion ? 'none' : 'background 0.3s' } });
              })
            ),
            // ── Cascade Map (node-link SYSTEM view; replaces the flat bars) ──
            // The tool's whole thesis is "keystone -> cascade", but it had no
            // systems diagram. Hub = the decision point; each entity is a node
            // with a health ring. After a choice, THAT decision's effects light
            // the spokes green/red and drop +N/-N deltas on the parts it moved —
            // the cascade made literal. The NEXT choice's effects stay hidden
            // (you still choose from the labels), preserving predict-then-see.
            h('div', { style: { marginBottom: 14, padding: 12, borderRadius: 12, background: shellBg, border: '1px solid var(--allo-stem-border, #334155)' } },
              (function() {
                var ents = scenario.entities, N = ents.length, W = 460, Hh = 276, cx = W / 2, cy = Hh / 2, R = 92;
                var evidenceRows = scenarioEvidence(scenario, st).rows;
                var nodes = ents.map(function(ent, i) {
                  var ang = (i / N) * Math.PI * 2 - Math.PI / 2;
                  var v = (st.entities && st.entities[ent.id] != null) ? st.entities[ent.id] : ent.init;
                  var inv = scenario.entityInverted && scenario.entityInverted[ent.id];
                  var hv = inv ? (100 - v) : v;
                  var col = hv >= 60 ? '#86efac' : hv >= 30 ? '#fbbf24' : '#fca5a5';
                  return { ent: ent, x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang), v: Math.round(v), hv: Math.max(0, Math.min(100, hv)), col: col, d: evidenceRows[i].lastChange != null ? evidenceRows[i].lastChange : 0, change: scenarioChangeMeaning(evidenceRows[i].lastChange, !!inv) };
                });
                var ringC = 2 * Math.PI * 20;
                var hcS = isContrast;
                var stewMap2d = h('svg', { 'data-stewardship-system-map': 'true', 'aria-describedby': inquiryId + '-scenario-' + scenario.id + '-current-summary', width: '100%', viewBox: '0 0 ' + W + ' ' + Hh, style: { maxWidth: 540, display: 'block', margin: '0 auto', borderRadius: 10 }, role: 'img', 'aria-label': t('stem.stewardship.system_map_aria', 'System map of {label}: {count} interconnected parts; your last decision shifted the highlighted ones.').replace('{label}', scenario.label).replace('{count}', String(N)) },
                  !hcS && h('defs', null,
                    h('radialGradient', { id: 'stew-map-well', cx: '50%', cy: '48%', r: '58%' },
                      h('stop', { offset: '0%', stopColor: '#132a24' }),
                      h('stop', { offset: '62%', stopColor: '#0b1622' }),
                      h('stop', { offset: '100%', stopColor: '#030712' })
                    ),
                    h('radialGradient', { id: 'stew-map-hub', cx: '38%', cy: '32%', r: '68%' },
                      h('stop', { offset: '0%', stopColor: '#1e293b' }),
                      h('stop', { offset: '100%', stopColor: '#020617' })
                    )
                  ),
                  // Recessed sunlit-biosphere telemetry well + gently drifting orbital sustainability rings (no extra <line> or <g> so spoke/node indices remain strictly 1:1)
                  h('rect', { x: 1, y: 1, width: W - 2, height: Hh - 2, rx: 10, fill: hcS ? '#000000' : 'url(#stew-map-well)', stroke: hcS ? '#ffff00' : 'rgba(134,239,172,0.20)', strokeWidth: 1 }),
                  h('circle', { cx: cx, cy: cy, r: 48, fill: 'none', stroke: hcS ? 'rgba(255,255,0,0.35)' : '#334155', strokeWidth: 1, strokeDasharray: '2 4', opacity: 0.65, className: hcS ? undefined : 'stew-orbit-ccw' }),
                  h('circle', { cx: cx, cy: cy, r: 92, fill: 'none', stroke: hcS ? 'rgba(255,255,0,0.45)' : 'rgba(134,239,172,0.24)', strokeWidth: 1.1, strokeDasharray: '3 5', opacity: 0.65, className: hcS ? undefined : 'stew-orbit-cw' }),
                  // Soft glow aura + flowing connector dash paths behind shifted spokes (uses <path>, NOT <line>)
                  !hcS && nodes.map(function(nd, i) {
                    if (nd.d === 0) return null;
                    return h('path', { key: 'eg-' + i, className: 'stew-svg-fx stew-aura-breathe', d: 'M ' + cx + ' ' + cy + ' L ' + nd.x.toFixed(1) + ' ' + nd.y.toFixed(1), fill: 'none', stroke: nd.change.color, strokeWidth: 7.5, strokeOpacity: 0.18, strokeLinecap: 'round' });
                  }),
                  nodes.map(function(nd, i) {
                    var ec = nd.d === 0 ? '#64748b' : nd.change.color;
                    var ew = nd.d !== 0 ? Math.min(5, 1.5 + Math.abs(nd.d) / 5.5) : 1.25;
                    return h('line', { key: 'e' + i, 'data-stewardship-map-change': nd.ent.id, 'data-change-direction': nd.change.state, x1: cx, y1: cy, x2: nd.x, y2: nd.y, stroke: ec, strokeWidth: ew, strokeDasharray: nd.change.state === 'worsening' ? '4 3' : undefined, opacity: nd.d !== 0 ? 0.94 : 0.55 });
                  }),
                  !hcS && nodes.map(function(nd, i) {
                    if (nd.d === 0) return null;
                    return h('path', { key: 'ef-' + i, className: 'stew-svg-fx stew-flow-dash', d: 'M ' + cx + ' ' + cy + ' L ' + nd.x.toFixed(1) + ' ' + nd.y.toFixed(1), fill: 'none', stroke: '#ffffff', strokeWidth: 1.3, strokeDasharray: '4 8', strokeOpacity: 0.62, strokeLinecap: 'round' });
                  }),
                  // Sculpted central stewardship hub
                  !hcS && h('circle', { className: 'stew-svg-fx stew-beacon-pulse', cx: cx, cy: cy, r: 32, fill: stewardshipAccent(scenario.color), opacity: 0.16 }),
                  h('circle', { cx: cx, cy: cy, r: 28, fill: 'none', stroke: hcS ? '#ffff00' : stewardshipAccent(scenario.color), strokeWidth: 1, strokeDasharray: '3 3', opacity: 0.6, className: hcS ? undefined : 'stew-orbit-cw' }),
                  h('circle', { cx: cx, cy: cy, r: 23, fill: hcS ? '#000000' : 'url(#stew-map-hub)', stroke: hcS ? '#ffff00' : scenario.color, strokeWidth: 2.5 }),
                  h('text', { x: cx, y: cy + 6, textAnchor: 'middle', fontSize: 18 }, scenario.icon),
                  nodes.map(function(nd, i) {
                    var lbl = nd.ent.name.length > 16 ? nd.ent.name.slice(0, 15) + '…' : nd.ent.name;
                    var arcLen = (nd.hv / 100) * ringC;
                    var deltaX = nd.x > cx + 24 ? nd.x - 24 : nd.x + 24;
                    var deltaAnchor = nd.x > cx + 24 ? 'end' : 'start';
                    return h('g', { key: 'n' + i },
                      !hcS && h('circle', { className: 'stew-svg-fx stew-beacon-pulse', cx: nd.x, cy: nd.y, r: 24.5, fill: nd.col, opacity: nd.d !== 0 ? 0.24 : 0.11, style: { animationDelay: (i * 0.42).toFixed(2) + 's' } }),
                      h('circle', { cx: nd.x, cy: nd.y, r: 20, fill: hcS ? '#000000' : '#0b1220', stroke: hcS ? '#ffff00' : '#1e293b', strokeWidth: 3.5 }),
                      h('circle', { cx: nd.x, cy: nd.y, r: 20, fill: 'none', stroke: hcS ? '#ffff00' : nd.col, strokeWidth: 3.5, strokeLinecap: 'round', strokeDasharray: arcLen.toFixed(1) + ' ' + ringC.toFixed(1), transform: 'rotate(-90 ' + nd.x.toFixed(1) + ' ' + nd.y.toFixed(1) + ')' }),
                      h('text', { x: nd.x, y: nd.y + 5, textAnchor: 'middle', fontSize: 15 }, nd.ent.icon),
                      h('text', { x: nd.x, y: nd.y - 25, textAnchor: 'middle', fontSize: 10.5, fontWeight: 700, fill: '#e2e8f0' }, lbl),
                      h('text', { x: nd.x, y: nd.y + 33, textAnchor: 'middle', fontSize: 11, fontWeight: 800, fill: nd.col }, '' + nd.v),
                      nd.d !== 0 ? h('text', { x: deltaX, y: nd.y - 11, textAnchor: deltaAnchor, fontSize: 11, fontWeight: 800, fill: nd.change.color }, (nd.d > 0 ? '+' : '') + nd.d) : null
                    );
                  })
                );
                if (!(window.StemLab && window.StemLab.StudyStage)) return stewMap2d;
                var smNodes = nodes.map(function (nd) { return { name: nd.ent.name, v: nd.v, hv: nd.hv, d: nd.d, state: nd.change.state }; });
                var smModel = {
                  sig: [scenario.id, smNodes.map(function (n) { return n.v + '_' + n.d; }).join(','), hcS ? 1 : 0].join('|'),
                  hc: hcS, hubLabel: scenario.label, hubColor: stewardshipAccent(scenario.color), nodes: smNodes
                };
                var smCap = '3D system map of ' + scenario.label + ' — tower height shows condition health; curved arcs show feedback changes (drag to orbit).';
                var smLeg = [
                  { color: hcS ? '#00ff00' : '#86efac', label: __alloT('stem.stewardship.study_leg_good', 'Healthy / improving') },
                  { color: hcS ? '#ffff00' : '#fbbf24', label: __alloT('stem.stewardship.study_leg_mid', 'Watch / steady') },
                  { color: hcS ? '#ff4dff' : '#fca5a5', label: __alloT('stem.stewardship.study_leg_bad', 'At risk / worsening') }
                ];
                return h('div', { style: { width: '100%', minWidth: 0 } },
                  h(window.StemLab.StudyStage, {
                    React: React, t: __alloT, name: 'stewardship', compareColumns: 420,
                    cfg: STEW_MAP_STUDY_CFG, height: 'clamp(225px,29vw,320px)', contrast: hcS,
                    editorLabel: __alloT('stem.stewardship.study_2d', '2D map'),
                    title: __alloT('stem.stewardship.study_views', 'System map views'),
                    views: [
                      { label: __alloT('stem.stewardship.study_3d', '3D system map'), description: smCap, caption: smCap, legend: smLeg, model: smModel },
                      { label: __alloT('stem.stewardship.study_compare', 'Compare'), paired: true, description: smCap, caption: smCap, legend: smLeg, model: smModel }
                    ]
                  }, stewMap2d));
              })(),
              h('div', { 'data-stewardship-change-legend': 'true', style: { fontSize: 12, color: 'var(--allo-stem-text-soft, #94a3b8)', textAlign: 'center', marginTop: 8, lineHeight: 1.5 } }, __alloT('stem.stewardship.system_map_change_legend', 'Ring colors show condition. Solid green spokes mean improving; dashed rose spokes mean worsening. Numbers show score changes: lower can be healthier. Open System data for full names, conditions, and changes.'))
            ),
            // Immediate Systems Feedback + whyNot Tradeoff card after previous turn
            lastTradeoff ? h('div', {
              'data-stewardship-tradeoff-feedback': 'true',
              role: 'status',
              'aria-live': 'polite',
              style: {
                padding: 12, borderRadius: 10, marginBottom: 14,
                background: isContrast ? '#000000' : 'rgba(30,41,59,0.85)',
                border: '1px solid ' + (isContrast ? '#ffff00' : (lastTradeoff.degraded.length > 0 ? 'rgba(251,191,36,0.45)' : 'rgba(134,239,172,0.4)')),
                borderLeft: '4px solid ' + (isContrast ? '#ffff00' : (lastTradeoff.degraded.length > 0 ? '#fbbf24' : '#86efac'))
              }
            },
              h('div', { style: { fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5, color: isContrast ? '#ffff00' : (lastTradeoff.degraded.length > 0 ? '#fde68a' : '#86efac'), marginBottom: 4 } },
                t('stem.stewardship.systems_tradeoff_heading', 'Systems feedback from your last decision')
              ),
              lastTradeoff.prediction ? h('div', {
                'data-stewardship-prediction-result': lastTradeoff.prediction.verdict,
                style: { fontSize: 12.5, fontWeight: 700, color: isContrast ? '#ffff00' : (lastTradeoff.prediction.verdict === 'hit' ? '#86efac' : '#fde68a'), marginBottom: 6 }
              }, lastTradeoff.prediction.summary) : null,
              h('p', { style: { margin: 0, fontSize: 12.5, color: 'var(--allo-stem-text, #e2e8f0)', lineHeight: 1.55 } }, lastTradeoff.whyNot)
            ) : null,
            renderScenarioEvidence(scenario, st, 'current'),
            // Decision prompt
            h('div', {
              style: { padding: 14, borderRadius: 12, background: isContrast ? '#000000' : 'rgba(15,23,42,0.7)', border: '1px solid ' + (isContrast ? '#ffff00' : scenario.color + '55'), borderLeft: '4px solid ' + (isContrast ? '#ffff00' : scenario.color), marginBottom: 14 }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 4 } },
                h('div', { style: { fontSize: 11, color: isContrast ? '#ffff00' : stewardshipAccent(scenario.color), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 } }, decision.period),
                canSpeak ? h('button', {
                  type: 'button',
                  'data-stewardship-read-aloud': 'decision',
                  'aria-label': readAloudLabel + ': ' + t('stem.stewardship.read_decision_target', 'Decision {step}').replace('{step}', String(step + 1)),
                  onClick: function() {
                    var spokenOpts = decision.options.map(function(o, idx) { return 'Option ' + (idx + 1) + ': ' + o.label; }).join('. ');
                    speakStewardship(decision.period + '. ' + decision.prompt + ' ' + spokenOpts);
                  },
                  style: readBtnStyle
                }, readAloudLabel) : null
              ),
              h('h2', { tabIndex: -1, 'data-stewardship-heading': 'scenario', style: { margin: 0, color: 'var(--allo-stem-text, #e2e8f0)', fontSize: 14, lineHeight: 1.65, fontWeight: 600 } }, decision.prompt)
            ),
            // Optional Predict-Before-Decide commitment chips
            h('div', {
              'data-stewardship-predict-panel': 'true',
              style: {
                padding: '10px 12px', borderRadius: 10, marginBottom: 12,
                background: isContrast ? '#000000' : 'rgba(15,23,42,0.65)',
                border: '1px dashed ' + (isContrast ? '#ffff00' : 'rgba(148,163,184,0.45)')
              }
            },
              h('div', { style: { fontSize: 12, fontWeight: 700, color: isContrast ? '#ffff00' : '#e2e8f0', marginBottom: 4 } },
                t('stem.stewardship.predict_before_decide_title', 'Before you choose (optional): which system part will shift most?')
              ),
              h('div', { style: { fontSize: 11.5, color: 'var(--allo-stem-text-soft, #a8b8cc)', marginBottom: 8 } },
                t('stem.stewardship.predict_before_decide_help', 'Tap a part below to test your systems hunch, then choose a decision to compare your expectation against the cascade tradeoff.')
              ),
              h('div', {
                role: 'group',
                'aria-label': t('stem.stewardship.predict_shift_group_aria', 'Optional: predict which system part will shift most'),
                style: { display: 'flex', flexWrap: 'wrap', gap: 6 }
              },
                scenario.entities.map(function(ent) {
                  var picked = activePredId === ent.id;
                  return h('button', {
                    key: ent.id,
                    type: 'button',
                    'data-stewardship-predict-chip': ent.id,
                    'aria-pressed': picked ? 'true' : 'false',
                    onClick: function() {
                      setPendingPred({ key: predKey, entityId: picked ? null : ent.id });
                    },
                    style: {
                      padding: '6px 10px', borderRadius: 999, cursor: 'pointer', fontSize: 12, fontWeight: picked ? 800 : 600,
                      border: '1px solid ' + (isContrast ? '#ffff00' : (picked ? '#86efac' : '#475569')),
                      background: isContrast ? (picked ? '#ffff00' : '#000000') : (picked ? '#14532d' : '#0f172a'),
                      color: isContrast ? (picked ? '#000000' : '#ffff00') : (picked ? '#ffffff' : '#e2e8f0')
                    }
                  }, ent.icon + ' ' + ent.name);
                })
              )
            ),
            // Options
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
              decision.options.map(function(opt) {
                return h('button', { type: 'button', key: opt.id, 'data-stewardship-action': 'option:' + opt.id, onClick: function() { chooseScenarioOption(scenario, step, opt, activePredId); }, 'aria-label': t('stem.stewardship.choose_option_aria', 'Choose: {label}').replace('{label}', opt.label),
                  style: {
                    padding: 14, borderRadius: 10, border: '1px solid var(--allo-stem-border, #334155)', cursor: 'pointer',
                    background: shellBg, color: 'var(--allo-stem-text, #e2e8f0)', textAlign: 'left',
                    fontSize: 13.5, lineHeight: 1.55, fontWeight: 600, transition: isReducedMotion ? 'none' : 'all 0.2s'
                  },
                  onMouseEnter: function(e) { if (!isContrast) { e.currentTarget.style.borderColor = scenario.color; e.currentTarget.style.background = 'rgba(15,23,42,0.9)'; } },
                  onMouseLeave: function(e) { if (!isContrast) { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.background = '#0f172a'; } }
                }, opt.label);
              })
            ),
            // Recent decision log
            (logList.length > 0) ? h('details', { style: { marginTop: 16, padding: '10px 14px', borderRadius: 10, background: shellBg, border: '1px solid var(--allo-stem-border, #1e293b)' } },
              h('summary', { style: { fontSize: 11, fontWeight: 700, color: 'var(--allo-stem-text-soft, #94a3b8)', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: 0.5 } }, __alloT('stem.stewardship.decisions_so_far', '📓 Decisions so far')),
              h('div', { style: { marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 } },
                logList.map(function(entry, i) {
                  return h('div', { key: i, style: { padding: 8, borderRadius: 6, background: 'var(--allo-stem-panel, #1e293b)', borderLeft: '3px solid ' + (isContrast ? '#ffff00' : scenario.color) } },
                    h('div', { style: { fontSize: 11, color: isContrast ? '#ffff00' : stewardshipAccent(scenario.color), fontWeight: 700, marginBottom: 2 } }, scenario.yearLabel + ' ' + (entry.step + 1) + ' · ' + (scenario.decisions[entry.step] ? scenario.decisions[entry.step].period : '')),
                    h('div', { style: { fontSize: 12, color: 'var(--allo-stem-text, #cbd5e1)', marginBottom: 4 } }, entry.label),
                    h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', fontStyle: 'italic' } }, '↳ ' + entry.narrative)
                  );
                })
              )
            ) : null
          )); // close inner maxWidth + outer dark shell
        }

        // ── Debrief phase ──
        if (phase === 'debrief') {
          var outcome = st.outcome || computeScenarioOutcome(scenario, st.entities);
          var offlineCoach = buildOfflineSystemsCoach(scenario, st);
          var debriefLog = Array.isArray(st.decisionLog) ? st.decisionLog : [];
          return h('div', {
            // Dark shell — same WCAG rationale
            style: { background: shellBg, borderRadius: 16, padding: '20px 16px', minHeight: 'calc(100vh - 32px)' },
            role: 'region', 'aria-label': t('stem.stewardship.scenario_debrief_aria', '{label} debrief').replace('{label}', scenario.label)
          }, h('div', { style: { maxWidth: 820, margin: '0 auto' } },
            h('div', { 'data-stewardship-scenario-header': 'true', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' } },
              h('button', { type: 'button', 'data-stewardship-action': 'return', onClick: closeScenario, 'aria-label': __alloT('stem.stewardship.back_to_hub_6', '← Back to hub'),
                style: { background: 'transparent', border: '1px solid var(--allo-stem-border, #334155)', color: 'var(--allo-stem-text, #cbd5e1)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 13 } }, __alloT('stem.stewardship.back_to_hub_6', '← Back to hub')),
              h('span', { style: { fontSize: 36 } }, scenario.icon),
              h('div', { style: { flex: 1, minWidth: 200 } },
                h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, scenario.regionFlag + ' ' + scenario.region),
                h('h2', { tabIndex: -1, 'data-stewardship-heading': 'scenario', style: { margin: '2px 0 0', color: isContrast ? '#ffff00' : stewardshipAccent(scenario.color), fontSize: 20, fontWeight: 900 } }, scenario.label + ' · Debrief')
              )
            ),
            // Outcome tier
            h('div', {
              style: { padding: 18, borderRadius: 12, marginBottom: 16, background: isContrast ? '#000000' : ((outcome.color || '#86efac') + '18'), border: '2px solid ' + (isContrast ? '#ffff00' : ((outcome.color || '#86efac') + '88')), borderLeft: '4px solid ' + (isContrast ? '#ffff00' : (outcome.color || '#86efac')), boxShadow: isContrast ? 'none' : ('0 0 24px ' + (outcome.color || '#86efac') + '33') }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 } },
                h('span', { style: { fontSize: 36 } }, outcome.icon || '🏆'),
                h('div', null,
                  h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 } }, __alloT('stem.stewardship.final_outcome_2', 'Final outcome')),
                  h('h3', { style: { margin: '2px 0 0', color: isContrast ? '#ffff00' : stewardshipAccent(outcome.color || '#86efac'), fontSize: 20, fontWeight: 900 } }, outcome.label)
                )
              ),
              h('p', { style: { margin: '8px 0 0', color: 'var(--allo-stem-text, #e2e8f0)', fontSize: 13.5, lineHeight: 1.6 } }, outcome.desc)
            ),
            // Final entity state
            h('div', { style: { marginBottom: 16 } },
              h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 8 } }, __alloT('stem.stewardship.final_entity_state', 'Final entity state')),
              (function() {
                // Reconstruct each entity's trajectory by replaying the decision
                // log's effects from the initial values — so the debrief shows
                // the TREND the tutorial promises, not just the final delta.
                var traj = scenarioEvidence(scenario, st).series;
                return h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 } },
                  scenario.entities.map(function(ent) {
                    var v = (st.entities && st.entities[ent.id] != null) ? st.entities[ent.id] : ent.init;
                    var inverted = scenario.entityInverted && scenario.entityInverted[ent.id];
                    var effective = inverted ? 100 - v : v;
                    var barColor = effective >= 60 ? '#86efac' : effective >= 30 ? '#fbbf24' : '#fca5a5';
                    var initialValue = traj[ent.id] && traj[ent.id][0] != null ? traj[ent.id][0] : ent.init;
                    var delta = Math.round(v - initialValue);
                    var netChange = scenarioChangeMeaning(delta, !!inverted);
                    var pts = traj[ent.id] || [v], n = pts.length;
                    var SW = 100, SH = 24, px = function(i) { return (n <= 1 ? 0.5 : i / (n - 1)) * SW; }, pyv = function(val) { return SH - 3 - (val / 100) * (SH - 6); };
                    return h('div', { key: ent.id, style: { padding: 10, borderRadius: 8, background: shellBg, border: '1px solid var(--allo-stem-border, #1e293b)' } },
                      h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 } },
                        h('span', { style: { fontSize: 18 } }, ent.icon),
                        h('div', { style: { flex: 1 } },
                          h('div', { style: { fontWeight: 700, fontSize: 12, color: 'var(--allo-stem-text, #cbd5e1)' } }, ent.name),
                          h('div', { style: { fontSize: 10, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, ent.label)
                        ),
                        h('div', { style: { textAlign: 'right' } },
                          h('div', { style: { fontSize: 14, fontWeight: 900, color: isContrast ? '#ffff00' : barColor } }, Math.round(v))
                        )
                      ),
                      h('div', { 'data-stewardship-net-change': ent.id, 'data-change-direction': netChange.state, style: { fontSize: 12, color: netChange.color, lineHeight: 1.5, marginBottom: 6, overflowWrap: 'anywhere' } }, __alloT('stem.stewardship.since_start', 'Since start') + ': ' + scenarioChangeText(delta, !!inverted)),
                      n >= 2 && pts.every(function(value) { return value != null; }) ? (function() {
                        var hcSp = isContrast;
                        var polyStr = pts.map(function(val, i) { return px(i).toFixed(1) + ',' + pyv(val).toFixed(1); }).join(' ');
                        var areaStr = '0,' + SH + ' ' + polyStr + ' ' + SW + ',' + SH;
                        var spId = 'stew-sp-' + ent.id;
                        return h('svg', { width: '100%', viewBox: '0 0 ' + SW + ' ' + SH, preserveAspectRatio: 'none', style: { display: 'block', height: 24, borderRadius: 4 }, 'aria-hidden': 'true' },
                          !hcSp && h('defs', null,
                            h('linearGradient', { id: spId, x1: '0', y1: '0', x2: '0', y2: '1' },
                              h('stop', { offset: '0%', stopColor: barColor, stopOpacity: 0.34 }),
                              h('stop', { offset: '100%', stopColor: barColor, stopOpacity: 0.02 })
                            )
                          ),
                          h('rect', { x: 0, y: 0, width: SW, height: SH, fill: hcSp ? '#000000' : 'rgba(2,6,23,0.55)' }),
                          !hcSp && h('polygon', { className: 'stew-svg-fx stew-aura-breathe', points: areaStr, fill: 'url(#' + spId + ')', stroke: 'none' }),
                          h('line', { x1: 0, y1: pyv(initialValue), x2: SW, y2: pyv(initialValue), stroke: hcSp ? '#ffff00' : '#64748b', strokeWidth: 0.75, strokeDasharray: '2 2', opacity: 0.65 }),
                          h('polyline', { points: polyStr, fill: 'none', stroke: hcSp ? '#ffff00' : barColor, strokeWidth: 1.8, vectorEffect: 'non-scaling-stroke' }),
                          !hcSp && h('ellipse', { className: 'stew-svg-fx stew-beacon-pulse', cx: px(n - 1), cy: pyv(pts[n - 1]), rx: 3.1, ry: 4.4, fill: barColor, opacity: 0.3 }),
                          h('ellipse', { cx: px(n - 1), cy: pyv(pts[n - 1]), rx: 1.6, ry: 2.3, fill: hcSp ? '#ffff00' : barColor, stroke: '#0f172a', strokeWidth: 0.5 })
                        );
                      })() : h('div', { style: { height: 4, background: 'var(--allo-stem-panel, #1e293b)', borderRadius: 2, overflow: 'hidden' } },
                        h('div', { style: { width: v + '%', height: '100%', background: isContrast ? '#ffff00' : barColor } }))
                    );
                  })
                );
              })()
            ),
            renderScenarioEvidence(scenario, st, 'trajectory'),
            // Decision log with systems tradeoff & prediction feedback
            (debriefLog.length > 0) ? h('div', { style: { marginBottom: 16 } },
              h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 8 } }, __alloT('stem.stewardship.your_decision_path', 'Your decision path')),
              h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                debriefLog.map(function(entry, i) {
                  var turnTradeoff = evaluateDecisionTradeoffs(scenario, entry.step, entry.optionId, entry.predictedEntityId);
                  return h('div', { key: i, style: { padding: 10, borderRadius: 8, background: shellBg, border: isContrast ? '1px solid #ffff00' : undefined, borderLeft: '3px solid ' + (isContrast ? '#ffff00' : scenario.color), fontSize: 12.5, color: 'var(--allo-stem-text, #cbd5e1)' } },
                    h('div', { style: { fontWeight: 700, color: isContrast ? '#ffff00' : stewardshipAccent(scenario.color), marginBottom: 3 } }, scenario.yearLabel + ' ' + (entry.step + 1) + ' · ' + (scenario.decisions[entry.step] ? scenario.decisions[entry.step].period : '')),
                    h('div', { style: { marginBottom: 4 } }, entry.label),
                    h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', fontStyle: 'italic' } }, '↳ ' + entry.narrative),
                    turnTradeoff && turnTradeoff.prediction ? h('div', { style: { marginTop: 6, fontSize: 11.5, fontWeight: 700, color: isContrast ? '#ffff00' : (turnTradeoff.prediction.verdict === 'hit' ? '#86efac' : '#fde68a') } }, turnTradeoff.prediction.summary) : null,
                    turnTradeoff ? h('div', { style: { marginTop: 4, fontSize: 11.5, color: 'var(--allo-stem-text, #cbd5e1)', lineHeight: 1.5 } }, turnTradeoff.whyNot) : null
                  );
                })
              )
            ) : null,
            // Synthesis + Read Aloud
            h('div', {
              style: { padding: 14, borderRadius: 12, marginBottom: 16, background: isContrast ? '#000000' : 'rgba(168,85,247,0.10)', borderTop: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(168,85,247,0.4)'), borderRight: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(168,85,247,0.4)'), borderBottom: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(168,85,247,0.4)'), borderLeft: '3px solid ' + (isContrast ? '#ffff00' : '#a855f7') }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 6 } },
                h('div', { style: { fontSize: 11, color: isContrast ? '#ffff00' : '#d8b4fe', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 } }, __alloT('stem.stewardship.cross_region_synthesis', '🧠 Cross-region synthesis')),
                canSpeak ? h('button', {
                  type: 'button',
                  'data-stewardship-read-aloud': 'debrief',
                  'aria-label': readAloudLabel + ': ' + t('stem.stewardship.read_debrief_target', '{label} synthesis debrief').replace('{label}', scenario.label),
                  onClick: function() {
                    speakStewardship(scenario.label + '. ' + outcome.label + '. ' + scenario.synthesis + (offlineCoach && offlineCoach.text ? ' ' + offlineCoach.text : ''));
                  },
                  style: readBtnStyle
                }, readAloudLabel) : null
              ),
              h('p', { style: { margin: 0, color: isContrast ? '#ffff00' : '#e9d5ff', fontSize: 13.5, lineHeight: 1.65 } }, scenario.synthesis)
            ),
            // Deterministic Offline Cross-Region Systems Coach
            offlineCoach ? h('div', {
              'data-stewardship-offline-coach': 'true',
              style: {
                padding: 14, borderRadius: 12, marginBottom: 16,
                background: isContrast ? '#000000' : 'rgba(15,23,42,0.85)',
                border: '1px solid ' + (isContrast ? '#ffff00' : 'rgba(134,239,172,0.38)'),
                borderLeft: '4px solid ' + (isContrast ? '#ffff00' : '#86efac')
              }
            },
              h('details', { 'data-stewardship-coach-details': 'true' },
                h('summary', { style: { cursor: 'pointer', fontSize: 11, color: isContrast ? '#ffff00' : '#86efac', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 800, listStylePosition: 'inside' } },
                  t('stem.stewardship.offline_systems_coach_label', 'Offline Cross-Region Systems Coach')
                ),
                h('div', { style: { marginTop: 8 } },
                  h('div', { style: { fontSize: 14, fontWeight: 800, color: 'var(--allo-stem-text, #f8fafc)', marginBottom: 8 } }, offlineCoach.headline),
                  h('ul', { style: { margin: '0 0 8px 18px', padding: 0, fontSize: 12.5, color: 'var(--allo-stem-text, #cbd5e1)', lineHeight: 1.6 } },
                    offlineCoach.diagnostics.map(function(line, di) { return h('li', { key: di, style: { marginBottom: 4 } }, line); })
                  ),
                  h('p', { style: { margin: 0, fontSize: 12, color: isContrast ? '#ffff00' : '#fde68a', fontStyle: 'italic', lineHeight: 1.55 } }, offlineCoach.crossRegionPrompt)
                )
              )
            ) : null,
            // Sources
            h('details', { open: false, style: { marginBottom: 16, padding: '10px 14px', borderRadius: 10, background: shellBg, border: '1px solid var(--allo-stem-border, #1e293b)' } },
              h('summary', { style: { fontSize: 11, fontWeight: 700, color: 'var(--allo-stem-text-soft, #94a3b8)', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: 0.5 } }, __alloT('stem.stewardship.cited_organizations_and_sources', '📚 Cited organizations and sources')),
              h('ul', { style: { margin: '10px 0 0 18px', padding: 0, fontSize: 12.5, color: 'var(--allo-stem-text, #cbd5e1)', lineHeight: 1.65 } },
                scenario.sources.map(function(src, i) { return h('li', { key: i }, src); })
              ),
              h('div', { style: { marginTop: 10, padding: 8, background: 'var(--allo-stem-panel, #1e293b)', borderRadius: 6, fontSize: 11, color: 'var(--allo-stem-text, #fef3c7)', fontStyle: 'italic' } },
                scenario.aiDisclaimer
              )
            ),
            // Actions
            h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
              h('button', { type: 'button', 'data-stewardship-action': 'scenario-replay', onClick: function() { resetScenario(scenario.id); beginScenarioPlay(scenario); }, 'aria-label': __alloT('stem.stewardship.replay', '↻ Replay') + ': ' + scenario.label,
                style: { padding: '10px 18px', borderRadius: 10, border: '1px solid ' + (isContrast ? '#ffff00' : scenario.color), cursor: 'pointer', background: 'transparent', color: isContrast ? '#ffff00' : stewardshipAccent(scenario.color), fontWeight: 700, fontSize: 13 } }, __alloT('stem.stewardship.replay', '↻ Replay')),
              h('button', { type: 'button', 'data-stewardship-action': 'return', onClick: closeScenario, 'data-stewardship-primary-action': 'true', 'aria-label': __alloT('stem.stewardship.back_to_hub_8', '← Back to hub'),
                style: { padding: '10px 18px', borderRadius: 10, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg, ' + scenario.color + ' 0%, ' + scenario.color + 'cc 100%)', color: '#fff', fontWeight: 800, fontSize: 13 } }, __alloT('stem.stewardship.back_to_hub_8', '← Back to hub'))
            )
          )); // close inner maxWidth + outer dark shell
        }
        return null;
      }

      // Compute state snapshots for each campaign
      var snapshots = CAMPAIGNS.map(function(c) {
        return { campaign: c, state: readCampaignState(labToolData, c) };
      });
      var completedCount = snapshots.filter(function(s) { return s.state.status === 'complete'; }).length;
      var inProgressCount = snapshots.filter(function(s) { return s.state.status === 'inProgress'; }).length;
      var topTierCount = snapshots.filter(function(s) { return s.state.status === 'complete' && isTopTier(s.state.outcome); }).length;
      // Mastery tiers now count both Maine campaigns AND non-Maine scenarios
      var totalCompleteForTier = completedCount + (Object.keys(safeScenarioStates).filter(function(id) {
        var st = safeScenarioStates[id];
        return st && typeof st === 'object' && !Array.isArray(st) && st.phase === 'debrief' && st.outcome;
      }).length);
      var totalTopTierForTier = topTierCount + (Object.keys(safeScenarioStates).filter(function(id) {
        var st = safeScenarioStates[id];
        return st && typeof st === 'object' && !Array.isArray(st) && st.phase === 'debrief' && st.outcome && isScenarioTopTier(st.outcome);
      }).length);
      var earnedTiers = STEWARDSHIP_TIERS.filter(function(tier) {
        if (tier.requireTopTier) return totalTopTierForTier >= tier.minComplete;
        return totalCompleteForTier >= tier.minComplete;
      });

      function launchCampaign(c) {
        // Pre-set the host tool's tab or mode so the user lands in the right place
        setLabToolData(function(prev) {
          var safePrev = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var rawExisting = safePrev[c.toolDataKey];
          var existing = (rawExisting && typeof rawExisting === 'object' && !Array.isArray(rawExisting)) ? rawExisting : {};
          var fieldPatch = Object.assign({}, existing);
          fieldPatch[c.tabField] = c.tabValue;
          var hubPrev = (safePrev.stewardshipHub && typeof safePrev.stewardshipHub === 'object' && !Array.isArray(safePrev.stewardshipHub)) ? safePrev.stewardshipHub : {};
          var patch = {};
          patch[c.toolDataKey] = fieldPatch;
          patch.stewardshipHub = Object.assign({}, hubPrev, { launchedAny: true });
          return Object.assign({}, safePrev, patch);
        });
        if (addToast) addToast(t('stem.stewardship.launching_campaign_toast', 'Launching {label}...').replace('{label}', c.label), 'info');
        if (announceToSR) announceToSR(t('stem.stewardship.opening_campaign_sr', 'Opening {label}').replace('{label}', c.label));
        // Navigate into the host tool
        if (launchTimerRef.current) clearTimeout(launchTimerRef.current);
        launchTimerRef.current = setTimeout(function() {
          launchTimerRef.current = null;
          setStemLabTool(c.hostTool);
        }, 50);
      }

      // If the user is comparing two campaigns, render that
      if (hub.comparing && typeof hub.comparing === 'object' && !Array.isArray(hub.comparing)) {
        return stewardshipSubview(renderComparison());
      }

      // If the user is viewing a campaign report, render that instead of the main hub
      if (typeof hub.viewingReport === 'string' && hub.viewingReport) {
        var reportNode = renderCampaignReport(hub.viewingReport);
        if (reportNode) return stewardshipSubview(reportNode);
      }

      // If the user is playing a self-contained scenario, render that
      if (typeof hub.playingScenario === 'string' && hub.playingScenario) {
        var scenarioNode = renderScenarioPlay(hub.playingScenario);
        if (scenarioNode) return stewardshipSubview(scenarioNode);
      }

      // Compute scenario snapshots (self-contained scenarios from SCENARIOS_LIBRARY)
      var scenarioSnaps = SCENARIOS_LIBRARY.map(function(sc) {
        return { scenario: sc, state: readScenarioState(hub, sc) };
      });
      var scenarioCompleted = scenarioSnaps.filter(function(s) { return s.state.status === 'complete'; }).length;
      var scenarioTopTier = scenarioSnaps.filter(function(s) { return s.state.status === 'complete' && isScenarioTopTier(s.state.outcome); }).length;

      // Combined counts (Maine campaigns + scenarios) for mastery tier display
      var totalComplete = completedCount + scenarioCompleted;
      var totalTopTier = topTierCount + scenarioTopTier;
      var totalAvailable = CAMPAIGNS.length + SCENARIOS_LIBRARY.length;

      // Tutorial: auto-show on first visit (no tutorialSeen flag AND no launchedAny),
      // OR show when the user explicitly relaunches the tour (tutorialStep is a number).
      var firstTimeUser = !hub.tutorialSeen && !hub.launchedAny && completedCount === 0 && inProgressCount === 0;
      if (hub.tutorialStep !== null && hub.tutorialStep !== undefined) {
        return stewardshipSubview(renderTutorial());
      }
      if (firstTimeUser) {
        // Auto-show tutorial on very first visit
        return stewardshipSubview(renderTutorial());
      }

      var scenarioInProgress = scenarioSnaps.filter(function(s) { return s.state.status === 'inProgress'; }).length;
      var totalInProgress = inProgressCount + scenarioInProgress;
      var recommendedSnap = snapshots.filter(function(s) { return s.state.status === 'inProgress'; })[0]
        || snapshots.filter(function(s) { return s.campaign.id === 'conserve'; })[0]
        || snapshots[0];
      var recommendedCampaign = recommendedSnap && recommendedSnap.campaign;
      var recommendedStatus = recommendedSnap && recommendedSnap.state ? recommendedSnap.state.status : 'notStarted';
      var currentTier = earnedTiers.length > 0 ? earnedTiers[earnedTiers.length - 1].label : __alloT('stem.stewardship.not_yet_earned', 'Not yet earned');

      function missionMetric(label, value) {
        return h('div', { className: 'stewardship-metric', role: 'listitem' },
          h('span', { className: 'stewardship-metric-label' }, label),
          h('strong', { className: 'stewardship-metric-value' }, value));
      }

      // Bespoke Ecological Watershed & Compass SVG Emblem
      function renderStewardshipEmblem() {
        var hcE = isContrast;
        return h('svg', {
          width: 48, height: 48, viewBox: '0 0 48 48', role: 'img',
          'aria-label': __alloT('stem.stewardship.emblem_alt', 'Environmental Stewardship ecological compass emblem'),
          style: { flexShrink: 0, display: 'block' }
        },
          !hcE && h('defs', null,
            h('radialGradient', { id: 'stew-emb-sky', cx: '50%', cy: '28%', r: '72%' },
              h('stop', { offset: '0%', stopColor: '#1e3a2f' }),
              h('stop', { offset: '55%', stopColor: '#0c211b' }),
              h('stop', { offset: '100%', stopColor: '#040b0e' })
            ),
            h('linearGradient', { id: 'stew-emb-mtn', x1: '0', y1: '0', x2: '0', y2: '1' },
              h('stop', { offset: '0%', stopColor: '#22c55e' }),
              h('stop', { offset: '100%', stopColor: '#14532d' })
            ),
            h('radialGradient', { id: 'stew-emb-sun', cx: '50%', cy: '50%', r: '50%' },
              h('stop', { offset: '0%', stopColor: '#fef08a', stopOpacity: 0.72 }),
              h('stop', { offset: '100%', stopColor: '#fbbf24', stopOpacity: 0 })
            )
          ),
          h('rect', { x: 2, y: 2, width: 44, height: 44, rx: 12, fill: hcE ? '#000000' : 'url(#stew-emb-sky)', stroke: hcE ? '#ffff00' : '#86efac', strokeWidth: 1.6 }),
          h('circle', { cx: 24, cy: 24, r: 17.5, fill: 'none', stroke: hcE ? '#ffff00' : '#86efac', strokeWidth: 1.1, strokeDasharray: '3 3', opacity: 0.72, className: hcE ? undefined : 'stew-orbit-cw' }),
          // Cardinal compass ticks
          [[24,5,24,8],[24,40,24,43],[5,24,8,24],[40,24,43,24]].map(function(tk, ti) {
            return h('line', { key: 'ct-' + ti, x1: tk[0], y1: tk[1], x2: tk[2], y2: tk[3], stroke: hcE ? '#ffff00' : '#bbf7d0', strokeWidth: 1.3, strokeLinecap: 'round' });
          }),
          // Sunlit dawn orb + atmospheric halo
          !hcE && h('circle', { className: 'stew-svg-fx stew-beacon-pulse', cx: 24, cy: 13.5, r: 8, fill: 'url(#stew-emb-sun)' }),
          h('circle', { cx: 24, cy: 13.5, r: 3.2, fill: '#fbbf24', stroke: '#fef9c3', strokeWidth: 0.7 }),
          // Layered sunlit watershed ridge + specular peak crest
          h('path', { d: 'M10 31 L18 19 L25 26 L31 17 L38 31 Z', fill: hcE ? '#000000' : 'url(#stew-emb-mtn)', stroke: hcE ? '#ffff00' : '#86efac', strokeWidth: 1.2, strokeLinejoin: 'round' }),
          !hcE && h('path', { className: 'stew-svg-fx', d: 'M18 19 L21.5 22.5 M31 17 L34 22.5', fill: 'none', stroke: '#dcfce7', strokeWidth: 1.1, strokeLinecap: 'round', opacity: 0.65 }),
          // Dual-pass shimmering watershed river wave + flowing current glint
          !hcE && h('path', { className: 'stew-svg-fx stew-aura-breathe', d: 'M11 35 Q17.5 31 24 35 T37 35', fill: 'none', stroke: '#38bdf8', strokeWidth: 5, strokeOpacity: 0.25, strokeLinecap: 'round' }),
          h('path', { d: 'M11 35 Q17.5 31 24 35 T37 35', fill: 'none', stroke: hcE ? '#ffff00' : '#38bdf8', strokeWidth: 2.2, strokeLinecap: 'round' }),
          !hcE && h('path', { className: 'stew-svg-fx stew-flow-dash', d: 'M11 35 Q17.5 31 24 35 T37 35', fill: 'none', stroke: '#e0f2fe', strokeWidth: 1.1, strokeDasharray: '4 6', strokeOpacity: 0.78, strokeLinecap: 'round' })
        );
      }

      // 5-Family Ecological Constellation Matrix SVG (Maine Anchors <-> Cross-Region Cases)
      var pairedFamilies = getPairedFamilies(snapshots, scenarioSnaps);
      var FAMILY_ORDER = ['fire', 'conservation', 'outbreak', 'watershed', 'climate'];
      var validFamilyFilter = (hub.familyFilter === 'all' || FAMILY_ORDER.indexOf(hub.familyFilter) >= 0) ? hub.familyFilter : 'all';
      var bioregionSystemData = computeStewardshipSystemIndex({
        snapshots: snapshots,
        scenarioSnaps: scenarioSnaps,
        activeFamily: validFamilyFilter
      });

      function renderFamilyConstellationSvg() {
        var W = 680, H = 166;
        var colW = W / 5;
        var hcC = isContrast;
        return h('svg', {
          'data-stewardship-constellation-svg': 'true',
          viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img',
          'aria-label': __alloT('stem.stewardship.constellation_aria', 'Five stewardship mechanic families linking Maine anchor campaigns with ten cross-region scenarios'),
          style: { display: 'block', height: 'auto', borderRadius: 12 }
        },
          !hcC && h('defs', null,
            h('radialGradient', { id: 'stew-con-well', cx: '50%', cy: '38%', r: '66%' },
              h('stop', { offset: '0%', stopColor: '#10242c' }),
              h('stop', { offset: '62%', stopColor: '#091522' }),
              h('stop', { offset: '100%', stopColor: '#030812' })
            ),
            h('radialGradient', { id: 'stew-con-spec', cx: '34%', cy: '28%', r: '66%' },
              h('stop', { offset: '0%', stopColor: '#ffffff', stopOpacity: 0.32 }),
              h('stop', { offset: '100%', stopColor: '#ffffff', stopOpacity: 0 })
            )
          ),
          h('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 12, fill: hcC ? '#000000' : 'url(#stew-con-well)', stroke: hcC ? '#ffff00' : '#1e3a2f', strokeWidth: 1.3 }),
          // Horizontal biosphere horizon guide linking all 5 Maine anchor nodes
          h('line', { x1: 42, y1: 56, x2: W - 42, y2: 56, stroke: hcC ? 'rgba(255,255,0,0.35)' : 'rgba(134,239,172,0.22)', strokeWidth: 1.1, strokeDasharray: '5 4', className: hcC ? undefined : 'stew-flow-dash' }),
          FAMILY_ORDER.map(function(famId, i) {
            var meta = FAMILY_COLORS[famId] || { primary: '#15803d', accent: '#86efac', label: famId };
            var cx = colW * i + colW / 2;
            var anchorSnap = snapshots.find(function(s) { return CAMPAIGN_FAMILY[s.campaign.id] === famId; });
            var anchorDone = anchorSnap && anchorSnap.state.status === 'complete';
            var anchorActive = anchorSnap && anchorSnap.state.status === 'inProgress';
            var famScens = scenarioSnaps.filter(function(s) { return s.scenario.family === famId; });
            var isPaired = pairedFamilies.indexOf(famId) >= 0;
            var isFocused = validFamilyFilter === famId;
            var shortFam = famId === 'conservation' ? 'Wildlife' : famId === 'watershed' ? 'Watershed' : famId === 'outbreak' ? 'Public Health' : famId === 'climate' ? 'Climate' : 'Fire';
            var famDelay = (i * 0.45).toFixed(2) + 's';
            return h('g', { key: famId },
              // Subtle vertical family lane separator
              i > 0 && h('line', { x1: colW * i, y1: 12, x2: colW * i, y2: H - 12, stroke: hcC ? 'rgba(255,255,0,0.22)' : 'rgba(148,163,184,0.12)', strokeWidth: 0.8 }),
              isFocused ? h('rect', { x: colW * i + 6, y: 6, width: colW - 12, height: H - 12, rx: 10, fill: hcC ? 'rgba(255,255,0,0.08)' : 'rgba(134,239,172,0.10)', stroke: hcC ? '#ffff00' : '#86efac', strokeWidth: 1.3 }) : null,
              // Family heading
              h('text', { x: cx, y: 24, textAnchor: 'middle', fontSize: 11, fontWeight: 800, fill: hcC ? '#ffff00' : meta.accent }, shortFam.toUpperCase()),
              // Curved sustainability-flow conduit arcs from Maine Anchor (y=56) to Cross-Region nodes (y=114)
              famScens.map(function(scSnap, si) {
                var tx = cx + (si === 0 ? -28 : 28);
                var ctrlX = cx + (si === 0 ? -24 : 24);
                var scDone = scSnap.state.status === 'complete';
                var bothDone = anchorDone && scDone;
                var dPath = 'M ' + cx + ' 68 Q ' + ctrlX + ' 88 ' + tx + ' 103';
                var arcStroke = hcC ? '#ffff00' : (bothDone ? '#c084fc' : (scDone || anchorDone ? meta.accent : '#334155'));
                return h('g', { key: 'l' + si },
                  !hcC && (bothDone || scDone || anchorDone) && h('path', { className: 'stew-svg-fx stew-aura-breathe', d: dPath, fill: 'none', stroke: arcStroke, strokeWidth: 6, strokeOpacity: 0.18, strokeLinecap: 'round', style: { animationDelay: famDelay } }),
                  h('path', {
                    d: dPath, fill: 'none',
                    stroke: arcStroke,
                    strokeWidth: bothDone ? 2.4 : 1.5,
                    strokeDasharray: bothDone ? undefined : '4 3',
                    strokeLinecap: 'round',
                    className: (!hcC && !bothDone) ? 'stew-flow-dash' : undefined
                  }),
                  !hcC && bothDone && h('path', { className: 'stew-svg-fx stew-flow-dash', d: dPath, fill: 'none', stroke: '#f5d0fe', strokeWidth: 1.3, strokeDasharray: '4 8', strokeOpacity: 0.8, strokeLinecap: 'round' })
                );
              }),
              // Sculpted Maine Anchor node with pulsing completion beacon halo
              !hcC && (anchorDone || anchorActive) && h('circle', { className: 'stew-svg-fx stew-beacon-pulse', cx: cx, cy: 56, r: 20, fill: anchorDone ? '#4ade80' : '#fbbf24', opacity: 0.22, style: { animationDelay: famDelay } }),
              h('circle', {
                cx: cx, cy: 56, r: 14.5,
                fill: hcC ? '#000000' : (anchorDone ? '#14532d' : '#0f172a'),
                stroke: hcC ? '#ffff00' : (anchorDone ? '#86efac' : (anchorActive ? '#fbbf24' : '#475569')),
                strokeWidth: anchorDone || anchorActive ? 2.4 : 1.5
              }),
              !hcC && h('circle', { className: 'stew-svg-fx', cx: cx, cy: 56, r: 14.5, fill: 'url(#stew-con-spec)' }),
              h('text', { x: cx, y: 61, textAnchor: 'middle', fontSize: 13 }, anchorSnap ? anchorSnap.campaign.icon : '🌲'),
              // Sculpted Cross-Region scenario nodes
              famScens.map(function(scSnap, si) {
                var tx = cx + (si === 0 ? -28 : 28);
                var scDone = scSnap.state.status === 'complete';
                var scActive = scSnap.state.status === 'inProgress';
                return h('g', { key: 's' + si },
                  !hcC && (scDone || scActive) && h('circle', { className: 'stew-svg-fx stew-beacon-pulse', cx: tx, cy: 114, r: 16.5, fill: scDone ? '#c084fc' : '#fbbf24', opacity: 0.22, style: { animationDelay: ((i + si + 1) * 0.35).toFixed(2) + 's' } }),
                  h('circle', {
                    cx: tx, cy: 114, r: 12.2,
                    fill: hcC ? '#000000' : (scDone ? '#3b0764' : '#0f172a'),
                    stroke: hcC ? '#ffff00' : (scDone ? '#d8b4fe' : (scActive ? '#fbbf24' : '#475569')),
                    strokeWidth: scDone || scActive ? 2.2 : 1.4
                  }),
                  !hcC && h('circle', { className: 'stew-svg-fx', cx: tx, cy: 114, r: 12.2, fill: 'url(#stew-con-spec)' }),
                  h('text', { x: tx, y: 118, textAnchor: 'middle', fontSize: 11 }, scSnap.scenario.icon)
                );
              }),
              // Pairing status badge footer
              h('rect', { x: cx - 36, y: 136, width: 72, height: 18, rx: 9, fill: hcC ? '#000000' : (isPaired ? 'rgba(192,132,252,0.16)' : 'rgba(15,23,42,0.72)'), stroke: hcC ? '#ffff00' : (isPaired ? '#d8b4fe' : 'rgba(148,163,184,0.22)'), strokeWidth: 0.9 }),
              h('text', { x: cx, y: 148.5, textAnchor: 'middle', fontSize: 9.8, fontWeight: 700, fill: hcC ? '#ffff00' : (isPaired ? '#e9d5ff' : '#94a3b8') },
                isPaired ? '✓ ' + __alloT('stem.stewardship.paired_short', 'Paired') : (anchorDone ? __alloT('stem.stewardship.maine_done_short', 'Maine ✓') : __alloT('stem.stewardship.unpaired_short', '1+2 cases')))
            );
          })
        );
      }

      return h('main', { ref: stewardshipRootRef, 'data-stewardship-view': stewardshipView, 'data-stewardship-theme': stewardshipThemeName, className: 'stewardship-menu-shell', 'data-stewardship-mission': 'true',
        'data-stewardship-contrast': isContrast ? 'true' : undefined,
        'data-stewardship-reduce-motion': isReducedMotion ? 'true' : undefined,
        style: stewardshipStemPalette ? {
          '--allo-stem-surface': stewardshipStemPalette.canvasBg || '#0f172a',
          '--allo-stem-card': stewardshipStemPalette.panelBg || '#1e293b',
          '--allo-stem-accent': stewardshipStemPalette.accent || '#86efac'
        } : undefined,
        // Dark self-contained shell: this tool's color palette assumes a dark
        // navy background (greens like #86efac, slates like #94a3b8 / #cbd5e1
        // fail WCAG AA on white). Wrapping the panel in #0f172a guarantees the
        // designed contrast regardless of the parent page's background.
        role: 'region',
        'aria-label': __alloT('stem.stewardship.environmental_stewardship_campaigns_hu', 'Environmental Stewardship Campaigns hub')
      }, h('div', { className: 'stewardship-layout' },
        h('header', { className: 'stewardship-command' },
          h('div', { className: 'stewardship-command-top' },
            h('div', { className: 'stewardship-command-title' },
              (!ctx.embedded && ArrowLeft) ? (!(ctx && ctx.hostOwnsBack) ? (h('button', { type: 'button', className: 'stewardship-back', onClick: function() { setStemLabTool(null); }, 'aria-label': __alloT('stem.stewardship.back_4', 'Back') + ': ' + __alloT('stem.stewardship.steam_lab_destination', 'STEAM Lab') }, __alloT('stem.stewardship.back_4', 'Back'))) : null) : null,
              renderStewardshipEmblem(),
              h('div', { style: { minWidth: 0 } },
                h('div', { className: 'stewardship-hero-badge' }, __alloT('stem.stewardship.subject_badge', 'Environmental Science · Systems Stewardship Studio') + ' · ' + pairedFamilies.length + '/5 ' + __alloT('stem.stewardship.families_paired', 'Families Paired')),
                h('p', { className: 'stewardship-eyebrow' }, __alloT('stem.stewardship.mission_label', 'Systems stewardship mission')),
                h('h2', { tabIndex: -1, 'data-stewardship-heading': 'hub', className: 'stewardship-title' }, __alloT('stem.stewardship.environmental_stewardship_campaigns', 'Environmental Stewardship Campaigns')),
                h('p', { className: 'stewardship-subtitle' }, __alloT('stem.stewardship.mission_blurb', 'Compare how ecological feedback, community trust, time horizons, and local authority shape fifteen campaigns across eleven regions.')))),
            h('button', { type: 'button', className: 'stewardship-tour', 'data-stewardship-action': 'tour', onClick: startTutorial, 'aria-label': __alloT('stem.stewardship.take_the_tour', 'Take the tour') }, __alloT('stem.stewardship.take_the_tour', 'Take the tour'))),
          h('div', { className: 'stewardship-metrics', role: 'list', 'aria-label': __alloT('stem.stewardship.portfolio_progress', 'Stewardship portfolio progress') },
            missionMetric(__alloT('stem.stewardship.complete', 'Complete'), totalComplete + ' / ' + totalAvailable),
            missionMetric(__alloT('stem.stewardship.in_progress', 'In progress'), String(totalInProgress)),
            missionMetric(__alloT('stem.stewardship.top_tier_outcomes', 'Top-tier outcomes'), String(totalTopTier)),
            missionMetric(__alloT('stem.stewardship.stewardship_tier', 'Stewardship tier'), currentTier)),
          recommendedCampaign && h('div', { className: 'stewardship-actions' },
            h('button', { type: 'button', className: 'stewardship-primary', onClick: function() { launchCampaign(recommendedCampaign); } },
              recommendedStatus === 'inProgress' ? __alloT('stem.stewardship.continue_recommended', 'Continue recommended campaign') : __alloT('stem.stewardship.start_recommended', 'Start recommended campaign')),
            h('span', { className: 'stewardship-action-note' }, recommendedCampaign.icon + ' ' + recommendedCampaign.label + ' - ' + recommendedCampaign.mechanic))
        ),

        // ── Visual Centerpiece: Bioregional Relief Map + 5-Family Constellation Matrix ──
        h('section', { className: 'stewardship-constellation', 'aria-label': __alloT('stem.stewardship.constellation_section', 'Mechanic family pairing map') },
          h(StewardshipBioregionMapCanvas, {
            React: React,
            systemData: bioregionSystemData,
            activeFamily: validFamilyFilter,
            onSelectFamily: function(famId) { setHub({ familyFilter: famId }); },
            selectedRegionId: hub.selectedBioregion || 'steward',
            onSelectRegion: function(rid) { setHub({ selectedBioregion: rid }); },
            theme: isContrast ? 'contrast' : 'dark',
            isContrast: isContrast,
            isDark: true
          }),
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 8 } },
            h('div', { style: { minWidth: 0 } },
              h('div', { style: { fontSize: 12, fontWeight: 900, color: '#86efac', textTransform: 'uppercase', letterSpacing: '0.06em' } }, __alloT('stem.stewardship.constellation_title', '🌐 Cross-Region Mechanic Family Map')),
              h('div', { style: { fontSize: 12, color: 'var(--allo-stem-text-soft, #cbd5e1)' } }, __alloT('stem.stewardship.constellation_sub', 'Top ring: Maine Anchor simulation. Bottom pair: global case studies sharing the same ecological & social feedback rule.'))
            ),
            h('span', { style: { fontSize: 11, fontWeight: 800, color: '#d8b4fe', padding: '4px 10px', borderRadius: 999, background: 'rgba(168,85,247,0.16)', border: '1px solid rgba(168,85,247,0.45)' } },
              pairedFamilies.length + ' / 5 ' + __alloT('stem.stewardship.paired_unlocked', 'Pairings Unlocked'))
          ),
          renderFamilyConstellationSvg()
        ),

        // ══ STEWARDSHIP INQUIRY widget (H7b'') ══
        h('details', { className: 'stewardship-inquiry', 'data-stewardship-inquiry': 'true' },
          h('summary', null, __alloT('stem.stewardship.advanced_inquiry', 'Advanced inquiry: model a stewardship investment')),
          h('div', { className: 'stewardship-inquiry-body' },
            (function() {
          // Slider semantics: `ecologicalComplex` here represents INTERVENTION COMPLEXITY /
          // UNCERTAINTY (more variables to manage, more uncertain causal chains), NOT
          // biodiversity. Higher biodiversity generally INCREASES ecosystem resilience
          // (Tilman/Cardinale/Loreau/IPBES); higher project complexity / uncertainty
          // generally REDUCES the odds that any one campaign succeeds on its first plan.
          var rawIq = (hub.stewIQ && typeof hub.stewIQ === 'object' && !Array.isArray(hub.stewIQ)) ? hub.stewIQ : {};
          var iq = Object.assign({ investment: 50, timeHorizon: 10, communityBuyin: 5, hypothesis: '', stuckRevealed: false, understood: false, explanation: '', log: [] }, rawIq);
          // Resolve older saved field names without mutating the saved project.
          if (iq.interventionComplexity == null) iq.interventionComplexity = iq.ecologicalComplex != null ? iq.ecologicalComplex : 5;
          if (typeof iq.investment !== 'number' || !isFinite(iq.investment)) iq.investment = 50;
          if (typeof iq.timeHorizon !== 'number' || !isFinite(iq.timeHorizon)) iq.timeHorizon = 10;
          if (typeof iq.communityBuyin !== 'number' || !isFinite(iq.communityBuyin)) iq.communityBuyin = 5;
          if (typeof iq.interventionComplexity !== 'number' || !isFinite(iq.interventionComplexity)) iq.interventionComplexity = 5;
          if (typeof iq.hypothesis !== 'string') iq.hypothesis = '';
          if (typeof iq.explanation !== 'string') iq.explanation = '';
          if (!Array.isArray(iq.log)) iq.log = [];
          function setIQ(patch) { setHub({ stewIQ: Object.assign({}, iq, patch) }); }
          function setKey(k, v) { var p = {}; p[k] = v; setIQ(p); }
          // outcome heuristics
          var successOdds = (iq.investment / 100) * 0.3 + (Math.min(50, iq.timeHorizon) / 50) * 0.35 + (iq.communityBuyin / 10) * 0.25 - (iq.interventionComplexity / 10) * 0.15;
          var successUnbounded = successOdds + 0.2;
          successOdds = Math.max(0, Math.min(1, successUnbounded));
          var roi = (iq.timeHorizon * iq.communityBuyin * 0.05) - (iq.investment / 1000);
          var state = successOdds > 0.75 ? 'flourishing' : successOdds > 0.55 ? 'positive' : successOdds > 0.35 ? 'tenuous' : successOdds > 0.15 ? 'struggling' : 'failing';
          var sm = ({
            flourishing: { label: __alloT('stem.stewardship.flourishing', 'Flourishing'), color: '#4ade80', bg: '#0a2e1a', border: '#16a34a', desc: __alloT('stem.stewardship.high_investment_long_horizon_strong_co', 'High investment, long horizon, strong community — landscape recovers and self-sustains.') },
            positive: { label: __alloT('stem.stewardship.positive_trajectory', 'Positive trajectory'), color: '#22d3ee', bg: '#0a1f2e', border: '#0891b2', desc: __alloT('stem.stewardship.real_progress_visible_continued_effort', 'Real progress visible. Continued effort builds on early wins.') },
            tenuous: { label: __alloT('stem.stewardship.tenuous', 'Tenuous'), color: '#facc15', bg: '#2a2410', border: '#eab308', desc: __alloT('stem.stewardship.mixed_results_one_bad_season_or_fundin', 'Mixed results. One bad season or funding cut could reverse gains.') },
            struggling: { label: __alloT('stem.stewardship.struggling', 'Struggling'), color: '#fb923c', bg: '#2a1a0a', border: '#ea580c', desc: __alloT('stem.stewardship.low_investment_or_weak_community_engag', 'Low investment or weak community engagement. Effort visible but ecosystem still declining.') },
            failing: { label: __alloT('stem.stewardship.failing', 'Failing'), color: '#f87171', bg: '#2a0a0a', border: '#dc2626', desc: __alloT('stem.stewardship.too_little_too_late_or_wrong_approach_', 'Too little, too late, or wrong approach. Tipping point passed or imminent.') }
          })[state];
          return h('div', { style: { padding: 14, marginBottom: 16, borderRadius: 12, background: isContrast ? '#000000' : sm.bg, border: '1px solid ' + (isContrast ? '#ffff00' : sm.border), color: isContrast ? '#ffff00' : '#e8f0f5' } },
            h('h4', { style: { margin: '0 0 4px', fontSize: 13, fontWeight: 800, color: isContrast ? '#ffff00' : sm.color, textTransform: 'uppercase', letterSpacing: 1 } }, __alloT('stem.stewardship.stewardship_inquiry_predict_the_trajec', '🔬 Stewardship Inquiry — Explore the Trajectory')),
            h('p', { style: { margin: '0 0 8px', fontSize: 11, opacity: 0.85, lineHeight: 1.4 } }, __alloT('stem.stewardship.pick_a_hypothetical_project_setting_pr', 'Pick a project setting, then observe how investment, time, community, and intervention complexity affect the modeled trajectory. The result updates live; record a hypothesis or pattern. This slider is intervention complexity, not biodiversity; higher biodiversity generally increases resilience.')),
            h('div', { id: inquiryId + '-outcome', 'data-stewardship-inquiry-outcome': 'true', role: 'status', 'aria-atomic': 'true', style: { display: 'inline-block', padding: '4px 10px', borderRadius: '999rem', background: sm.color, color: '#000', fontSize: 11, fontWeight: 800, marginBottom: 6 } }, sm.label + ' · success odds ' + (successOdds * 100).toFixed(0) + '% · ROI proxy ' + roi.toFixed(2)),
            h('p', { style: { margin: '0 0 10px', fontSize: 11, opacity: 0.8 } }, sm.desc),
            (function() {
              var hcG = isContrast;
              var fillW = Math.max(0, Math.min(320, successOdds * 320));
              var tipX = 30 + fillW;
              // Keep strictly 3 <rect> children so forced-colors rect:nth-of-type(1..3) stays 100% intact.
              return h('svg', { 'data-stewardship-inquiry-chart': 'true', width: '100%', height: 132, viewBox: '0 0 380 132', role: 'img', 'aria-label': __alloT('stem.stewardship.trajectory_chart', 'Stewardship trajectory chart showing projected success odds and ROI proxy.'), 'aria-describedby': inquiryId + '-outcome', style: { background: hcG ? '#000000' : '#060c18', borderRadius: 10, marginBottom: 10, border: hcG ? '2px solid #ffff00' : '1px solid rgba(148,163,184,0.28)' } },
                !hcG && h('defs', null,
                  h('linearGradient', { id: 'stew-iq-bar', x1: '0', y1: '0', x2: '1', y2: '0' },
                    h('stop', { offset: '0%', stopColor: sm.color, stopOpacity: 0.65 }),
                    h('stop', { offset: '100%', stopColor: sm.color, stopOpacity: 0.96 })
                  ),
                  h('linearGradient', { id: 'stew-iq-sheen', x1: '0', y1: '0', x2: '1', y2: '0' },
                    h('stop', { offset: '0%', stopColor: '#ffffff', stopOpacity: 0 }),
                    h('stop', { offset: '50%', stopColor: '#ffffff', stopOpacity: 0.42 }),
                    h('stop', { offset: '100%', stopColor: '#ffffff', stopOpacity: 0 })
                  ),
                  fillW > 14 && h('clipPath', { id: 'stew-iq-fill-clip' },
                    h('path', { d: 'M 30 30 H ' + tipX.toFixed(1) + ' V 90 H 30 Z' })
                  )
                ),
                // Recessed studio well backdrop (uses <path>, preserving rect:nth-of-type(1..3))
                !hcG && h('path', { className: 'stew-svg-fx', d: 'M 8 4 H 372 Q 376 4 376 8 V 124 Q 376 128 372 128 H 8 Q 4 128 4 124 V 8 Q 4 4 8 4 Z', fill: '#0b1424', stroke: 'none' }),
                // rect #1: recessed gauge trough
                h('rect', { x: 30, y: 30, width: 320, height: 60, rx: 8, fill: hcG ? '#000000' : '#0f172a', stroke: hcG ? '#ffff00' : '#334155', strokeWidth: 1.4 }),
                // rect #2: luminous progress bar fill
                h('rect', { x: 30, y: 30, width: fillW.toFixed(1), height: 60, rx: 8, fill: hcG ? '#ffff00' : 'url(#stew-iq-bar)', opacity: hcG ? 0.85 : 0.88 }),
                // Clipped bar specular glint sweep (uses <path>, preserving rect:nth-of-type(1..3))
                !hcG && fillW > 14 && h('g', { clipPath: 'url(#stew-iq-fill-clip)' },
                  h('path', { className: 'stew-svg-fx stew-bar-sheen', d: 'M 30 30 H 92 L 74 90 H 12 Z', fill: 'url(#stew-iq-sheen)' })
                ),
                // Top specular glass highlight along active gauge fill
                !hcG && fillW > 14 && h('path', { className: 'stew-svg-fx', d: 'M 36 33 H ' + (30 + fillW - 6).toFixed(1), fill: 'none', stroke: '#ffffff', strokeOpacity: 0.34, strokeWidth: 3, strokeLinecap: 'round' }),
                // Precision threshold dividers + diamond markers (15%, 35%, 55%, 75%)
                [0.15, 0.35, 0.55, 0.75].map(function(th, ti) {
                  var tx = 30 + th * 320;
                  return h('g', { key: ti },
                    h('line', { x1: tx.toFixed(1), y1: 30, x2: tx.toFixed(1), y2: 90, stroke: hcG ? '#ffff00' : '#cbd5e1', strokeWidth: 1, strokeDasharray: '2 3', opacity: 0.55 }),
                    h('polygon', { points: tx.toFixed(1) + ',90 ' + (tx - 3).toFixed(1) + ',96 ' + (tx + 3).toFixed(1) + ',96', fill: hcG ? '#ffff00' : '#64748b' })
                  );
                }),
                // Luminous leading-edge indicator line + pulsing jewel impact-milestone beacon
                !hcG && fillW > 2 && h('line', { className: 'stew-svg-fx stew-aura-breathe', x1: tipX.toFixed(1), y1: 28, x2: tipX.toFixed(1), y2: 92, stroke: '#ffffff', strokeWidth: 2, strokeOpacity: 0.85, strokeLinecap: 'round' }),
                !hcG && fillW > 2 && h('circle', { className: 'stew-svg-fx stew-beacon-pulse', cx: tipX.toFixed(1), cy: 30, r: 7.5, fill: sm.color, opacity: 0.32 }),
                !hcG && fillW > 2 && h('circle', { className: 'stew-svg-fx', cx: tipX.toFixed(1), cy: 30, r: 4, fill: '#ffffff', stroke: sm.color, strokeWidth: 1.5 }),
                // rect #3: frosted center readout plaque
                h('rect', { x: 118, y: 44, width: 144, height: 32, rx: 8, fill: hcG ? '#000000' : 'rgba(6,12,24,0.92)', stroke: hcG ? '#ffff00' : sm.color, strokeWidth: 1.3 }),
                h('text', { x: 190, y: 65, fill: hcG ? '#ffff00' : '#ffffff', fontSize: 12.5, fontWeight: 800, textAnchor: 'middle' }, 'success ' + (successOdds * 100).toFixed(0) + '%'),
                h('text', { x: 30, y: 21, fill: hcG ? '#ffff00' : '#cbd5e1', fontSize: 10.5, fontWeight: 700 }, __alloT('stem.stewardship.axis_failing', '0% Failing')),
                h('text', { x: 350, y: 21, fill: hcG ? '#ffff00' : '#cbd5e1', fontSize: 10.5, fontWeight: 700, textAnchor: 'end' }, __alloT('stem.stewardship.axis_flourishing', '100% Flourishing')),
                h('text', { x: 190, y: 115, fill: hcG ? '#ffff00' : '#cbd5e1', fontSize: 11, fontWeight: 700, textAnchor: 'middle' }, 'ROI proxy: ' + roi.toFixed(2) + ' · ' + sm.label)
              );
            })(),
            h('div', { className: 'stewardship-preset-row', role: 'group', 'aria-label': __alloT('stem.stewardship.inquiry_presets', 'Starter inquiry profiles') },
              h('details', { 'data-stewardship-starter-profiles': 'true', style: { width: '100%' } },
                h('summary', { style: { cursor: 'pointer', fontSize: 11, fontWeight: 800, color: '#cbd5e1', listStylePosition: 'inside' } }, __alloT('stem.stewardship.try_profile', 'Starter profiles:') + ' (4)'),
                h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 8 } },
                  [
                    { label: __alloT('stem.stewardship.preset_community', 'Community-Led'), v: { investment: 40, timeHorizon: 25, communityBuyin: 9, interventionComplexity: 3 } },
                    { label: __alloT('stem.stewardship.preset_grant', 'Big Grant / Short Term'), v: { investment: 450, timeHorizon: 2, communityBuyin: 2, interventionComplexity: 7 } },
                    { label: __alloT('stem.stewardship.preset_balanced', 'Long-Term Balanced'), v: { investment: 120, timeHorizon: 30, communityBuyin: 8, interventionComplexity: 5 } },
                    { label: __alloT('stem.stewardship.preset_complex', 'High Uncertainty'), v: { investment: 80, timeHorizon: 8, communityBuyin: 4, interventionComplexity: 10 } }
                  ].map(function(pr, pi) {
                    return h('button', {
                      key: pi, type: 'button', className: 'stewardship-preset-chip',
                      onClick: function() { setIQ(pr.v); }
                    }, pr.label);
                  })
                )
              )
            ),
            h('details', { id: inquiryId + '-model', className: 'stewardship-model-explanation', 'data-stewardship-inquiry-model': 'true' },
              h('summary', null, __alloT('stem.stewardship.how_model_calculated', 'How this model is calculated')),
              h('div', { className: 'stewardship-model-body' },
                h('p', null, __alloT('stem.stewardship.model_weights_help', 'This classroom model uses chosen weights to explore tradeoffs. Its percentage is a teaching index, not a measured chance that a real project will succeed.')),
                h('table', { 'data-stewardship-model-contributions': 'true' },
                  h('caption', null, __alloT('stem.stewardship.model_contributions', 'Success model contributions')),
                  h('thead', null, h('tr', null, h('th', { scope: 'col' }, __alloT('stem.stewardship.model_factor', 'Factor')), h('th', { scope: 'col' }, __alloT('stem.stewardship.model_points', 'Percentage points')))),
                  h('tbody', null,
                    [
                      ['baseline', __alloT('stem.stewardship.model_starting_value', 'Starting value'), 20],
                      ['investment', __alloT('stem.stewardship.model_investment_weight', 'Investment ($K) × 0.3'), iq.investment * 0.3],
                      ['time', __alloT('stem.stewardship.model_time_weight', 'Years (up to 50) × 0.7'), Math.min(50, iq.timeHorizon) * 0.7],
                      ['community', __alloT('stem.stewardship.model_community_weight', 'Community buy-in × 2.5'), iq.communityBuyin * 2.5],
                      ['complexity', __alloT('stem.stewardship.model_complexity_weight', 'Intervention complexity × −1.5'), -iq.interventionComplexity * 1.5]
                    ].map(function(row) { return h('tr', { key: row[0], 'data-stewardship-model-factor': row[0] }, h('th', { scope: 'row' }, row[1]), h('td', null, (row[2] > 0 ? '+' : '') + row[2].toFixed(1))); }),
                    h('tr', { 'data-stewardship-model-total': 'true' }, h('th', { scope: 'row' }, __alloT('stem.stewardship.model_total_before_limits', 'Total before limits')), h('td', null, (successUnbounded * 100).toFixed(1))),
                    h('tr', { 'data-stewardship-model-displayed': 'true' }, h('th', { scope: 'row' }, __alloT('stem.stewardship.model_displayed', 'Displayed result (limited to 0–100%)')), h('td', null, (successOdds * 100).toFixed(0) + '%'))
                  )
                ),
                h('p', { 'data-stewardship-model-roi-formula': 'true' }, __alloT('stem.stewardship.roi_actual_formula', 'ROI proxy = (years × community buy-in × 0.05) − (investment in $K ÷ 1000).')),
                h('p', { 'data-stewardship-model-roi-values': 'true' }, iq.timeHorizon + ' × ' + iq.communityBuyin + ' × 0.05 − ' + iq.investment + ' ÷ 1000 = ' + roi.toFixed(2)),
                h('p', null, __alloT('stem.stewardship.roi_units_help', 'The ROI proxy is a unitless comparison score. Community and time raise it; investment lowers it slightly. These assumptions are part of the model and can be questioned.'))
              )
            ),
            h('div', { className: 'stewardship-inquiry-parameters', style: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px 12px', marginBottom: 10 } },
              h('label', { htmlFor: inquiryId + '-investment', style: { fontSize: 11 } },
                h('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: 2 } }, h('span', null, __alloT('stem.stewardship.investment_k', 'Investment ($K)')), h('span', { style: { color: sm.color, fontFamily: 'monospace', fontWeight: 700 } }, iq.investment)),
                h('input', { id: inquiryId + '-investment', 'data-stewardship-inquiry-param': 'investment', 'aria-valuetext': t('stem.stewardship.valuetext_thousand_dollars', '{value} thousand dollars').replace('{value}', String(iq.investment)), type: 'range', min: 1, max: 500, step: 1, value: iq.investment, onChange: function(e) { setKey('investment', parseInt(e.target.value, 10)); }, style: { width: '100%' } })
              ),
              h('label', { htmlFor: inquiryId + '-timeHorizon', style: { fontSize: 11 } },
                h('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: 2 } }, h('span', null, __alloT('stem.stewardship.time_horizon_yr', 'Time horizon (yr)')), h('span', { style: { color: sm.color, fontFamily: 'monospace', fontWeight: 700 } }, iq.timeHorizon)),
                h('input', { id: inquiryId + '-timeHorizon', 'data-stewardship-inquiry-param': 'timeHorizon', 'aria-valuetext': (iq.timeHorizon === 1 ? t('stem.stewardship.valuetext_year_one', '{value} year') : t('stem.stewardship.valuetext_years_many', '{value} years')).replace('{value}', String(iq.timeHorizon)), type: 'range', min: 1, max: 50, step: 1, value: iq.timeHorizon, onChange: function(e) { setKey('timeHorizon', parseInt(e.target.value, 10)); }, style: { width: '100%' } })
              ),
              h('label', { htmlFor: inquiryId + '-communityBuyin', style: { fontSize: 11 } },
                h('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: 2 } }, h('span', null, __alloT('stem.stewardship.community_buy_in', 'Community buy-in')), h('span', { style: { color: sm.color, fontFamily: 'monospace', fontWeight: 700 } }, iq.communityBuyin)),
                h('input', { id: inquiryId + '-communityBuyin', 'data-stewardship-inquiry-param': 'communityBuyin', 'aria-valuetext': t('stem.stewardship.valuetext_out_of_ten', '{value} out of 10').replace('{value}', String(iq.communityBuyin)), type: 'range', min: 0, max: 10, step: 1, value: iq.communityBuyin, onChange: function(e) { setKey('communityBuyin', parseInt(e.target.value, 10)); }, style: { width: '100%' } })
              ),
              h('label', { htmlFor: inquiryId + '-interventionComplexity', style: { fontSize: 11 } },
                h('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: 2 } }, h('span', null, __alloT('stem.stewardship.intervention_complexity_uncertainty', 'Intervention complexity / uncertainty')), h('span', { style: { color: sm.color, fontFamily: 'monospace', fontWeight: 700 } }, iq.interventionComplexity)),
                h('input', { id: inquiryId + '-interventionComplexity', 'data-stewardship-inquiry-param': 'interventionComplexity', 'aria-valuetext': t('stem.stewardship.valuetext_out_of_ten', '{value} out of 10').replace('{value}', String(iq.interventionComplexity)), type: 'range', min: 0, max: 10, step: 1, value: iq.interventionComplexity, onChange: function(e) { setKey('interventionComplexity', parseInt(e.target.value, 10)); }, style: { width: '100%' } })
              )
            ),
            h('div', { style: { display: 'flex', gap: 8, marginBottom: 10 } },
              h('button', { type: 'button', 'data-stewardship-inquiry-log-action': 'true', onClick: function() {
                var stamp = new Date().toISOString().slice(11, 19);
                setIQ({ log: iq.log.concat([{ t: stamp, inv: iq.investment, hor: iq.timeHorizon, comm: iq.communityBuyin, ic: iq.interventionComplexity, odds: (successOdds * 100).toFixed(0), state: sm.label }]) });
                if (announceToSR) announceToSR(__alloT('stem.stewardship.project_logged', 'Project recorded in the recent project log.'));
              }, style: { flex: 1, padding: 6, fontSize: 11, fontWeight: 700, borderRadius: 6, border: '1px solid ' + sm.border, background: sm.bg, color: sm.color, cursor: 'pointer' } }, __alloT('stem.stewardship.log_this_project', '📋 Log this project')),
              h('button', { type: 'button', 'data-stewardship-inquiry-reset': 'true', onClick: function() { setIQ({ investment: 50, timeHorizon: 10, communityBuyin: 5, interventionComplexity: 5 }); }, style: { padding: '6px 10px', fontSize: 11, borderRadius: 6, border: '1px solid #1e293b', background: '#0a0a1a', color: '#94a3b8', cursor: 'pointer' } }, __alloT('stem.stewardship.reset', 'Reset'))
            ),
            iq.log.length > 0 && h('div', null,
              h('h5', { id: inquiryId + '-log-title', style: { fontSize: 13, margin: '6px 0' } }, __alloT('stem.stewardship.recent_project_log', 'Recent project log')),
              h('p', { id: inquiryId + '-log-help', style: { fontSize: 12, margin: '0 0 6px' } }, 'Showing the latest ' + Math.min(5, iq.log.length) + ' of ' + iq.log.length + ' saved projects. Scroll to review the visible records.'),
              h('div', { 'data-stewardship-inquiry-log': 'true', role: 'region', tabIndex: 0, 'aria-labelledby': inquiryId + '-log-title', 'aria-describedby': inquiryId + '-log-help', style: { maxHeight: 160, overflow: 'auto', padding: 8, borderRadius: 6, background: '#0a0a1a', border: '1px solid #1e293b', marginBottom: 10, fontSize: 12, lineHeight: 1.6 } },
                h('ol', { role: 'list', style: { margin: 0, paddingLeft: 20 } }, iq.log.slice(-5).map(function(e, i) {
                  var row = (e && typeof e === 'object') ? e : {};
                  return h('li', { key: i, style: { padding: '6px 0' } }, (row.t || '') + ' — ' + (row.state || '') + '. Investment $' + (row.inv != null ? row.inv : '') + 'K; horizon ' + (row.hor != null ? row.hor : '') + ' years; community ' + (row.comm != null ? row.comm : '') + '/10; intervention complexity ' + (row.ic != null ? row.ic : (row.ec != null ? row.ec : '')) + '/10; modeled success ' + (row.odds != null ? row.odds : '') + '%.');
                }))
              )
            ),
            h('label', { htmlFor: inquiryId + '-hypothesis', style: { display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 } }, __alloT('stem.stewardship.hypothesis_input', 'Stewardship campaign hypothesis')),
            h('p', { id: inquiryId + '-hypothesis-help', style: { fontSize: 12, lineHeight: 1.6, margin: '0 0 6px' } }, __alloT('stem.stewardship.your_hypothesis_which_campaign_would_b', 'Your hypothesis (which campaign would benefit most from MORE community buy-in vs MORE investment?)')),
            h('textarea', { id: inquiryId + '-hypothesis', 'data-stewardship-inquiry-field': 'hypothesis', 'aria-describedby': inquiryId + '-hypothesis-help', value: iq.hypothesis, onChange: function(e) { setIQ({ hypothesis: e.target.value }); }, rows: 2, placeholder: __alloT('stem.stewardship.e_g_yellowstone_wolves_needed_50_years', 'e.g., Yellowstone wolves needed 50 years of community shift before reintroduction was politically possible — money alone wouldn\'t have worked...'), style: { width: '100%', padding: 6, borderRadius: 6, border: '1px solid ' + sm.border, background: '#0a0a1a', color: '#e8f0f5', fontSize: 11, marginBottom: 10, resize: 'vertical' } }),
            h('button', { type: 'button', 'data-stewardship-inquiry-questions-toggle': 'true', 'aria-expanded': !!iq.stuckRevealed, 'aria-controls': inquiryId + '-questions', onClick: function() { setIQ({ stuckRevealed: !iq.stuckRevealed }); }, style: { padding: '6px 10px', fontSize: 11, fontWeight: 700, borderRadius: 6, border: '1px solid #1e293b', background: '#0a0a1a', color: sm.color, cursor: 'pointer', marginBottom: 10 } }, iq.stuckRevealed ? __alloT('stem.stewardship.hide_open_questions', 'Hide open questions') : __alloT('stem.stewardship.i_m_stuck_show_open_questions', "🤔 I'm stuck — show open questions")),
            h('div', { id: inquiryId + '-questions', 'data-stewardship-inquiry-questions': 'true', hidden: !iq.stuckRevealed, style: { padding: 10, borderRadius: 6, background: '#0a0a1a', border: '1px dashed ' + sm.border, fontSize: 11, marginBottom: 10, lineHeight: 1.5 } },
              h('div', { style: { fontWeight: 700, color: sm.color, marginBottom: 4 } }, __alloT('stem.stewardship.open_questions_no_answer_key', 'Open questions (no answer key)')),
              h('ul', { style: { margin: 0, paddingLeft: 16 } },
                h('li', null, __alloT('stem.stewardship.watch_the_vocabulary_the_intervention_', 'Watch the vocabulary: the "intervention complexity" slider tracks how many uncertain, intervention-dependent variables you must manage — NOT biodiversity. Biodiversity-ecosystem-function research (Tilman, Cardinale, Loreau, IPBES) consistently links higher diversity to higher resilience. What real-world projects have high intervention complexity but ALSO high biodiversity outcomes?')),
                h('li', null, __alloT('stem.stewardship.time_horizon_community_buy_in_dominate', 'Time horizon × community buy-in dominates the ROI proxy. Is that realistic? When is it wrong?')),
                h('li', null, __alloT('stem.stewardship.a_500k_1_year_intervention_with_zero_c', 'A $500K, 1-year intervention with zero community buy-in — what trajectory? Why?')),
                h('li', null, __alloT('stem.stewardship.when_does_this_model_fail_badly_hint_d', 'When does this model fail badly? (Hint: discrete tipping points, irreversibility.)'))
              )
            ),
            h('label', { style: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, cursor: 'pointer', marginBottom: 6 } },
              h('input', { id: inquiryId + '-understood', 'data-stewardship-inquiry-understood': 'true', 'aria-controls': inquiryId + '-explanation-panel', type: 'checkbox', checked: iq.understood, onChange: function(e) { setIQ({ understood: e.target.checked }); } }),
              h('span', null, __alloT('stem.stewardship.i_can_explain_why_this_project_profile', 'I can explain why this project profile yields this stewardship trajectory.'))
            ),
            h('div', { id: inquiryId + '-explanation-panel', 'data-stewardship-inquiry-explanation': 'true', hidden: !iq.understood },
              h('label', { htmlFor: inquiryId + '-explanation', style: { display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 } }, __alloT('stem.stewardship.explanation_input', 'Stewardship campaign explanation')),
              h('textarea', { id: inquiryId + '-explanation', 'data-stewardship-inquiry-field': 'explanation', value: iq.explanation, onChange: function(e) { setIQ({ explanation: e.target.value }); }, rows: 2, placeholder: __alloT('stem.stewardship.explain_in_your_own_words', 'Explain in your own words...'), style: { width: '100%', padding: 6, borderRadius: 6, border: '1px solid ' + sm.border, background: '#0a0a1a', color: '#e8f0f5', fontSize: 11, marginBottom: 6, resize: 'vertical' } })),
            h('p', { style: { margin: 0, fontSize: 10, fontStyle: 'italic', opacity: 0.6 } }, __alloT('stem.stewardship.inquiry_widget_no_score_no_reveal_no_a', 'Inquiry widget — no score, no reveal, no answer dump. Linear scoring is pedagogical only; real stewardship has tipping points, lag effects, and qualitative shifts that don\'t fit a single index.'))
          );
            })()
          )
        ),

        // Aggregate progress strip
        h('dl', { 'data-stewardship-progress-summary': 'true',
          style: {
            padding: 14, borderRadius: 12, margin: '0 0 16px',
            background: 'linear-gradient(135deg, rgba(21,128,61,0.18) 0%, rgba(56,189,248,0.06) 100%)',
            borderTop: '1px solid rgba(134,239,172,0.4)', borderRight: '1px solid rgba(134,239,172,0.4)', borderBottom: '1px solid rgba(134,239,172,0.4)', borderLeft: '4px solid #16a34a',
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10
          }
        },
          h('div', null,
            h('dt', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, __alloT('stem.stewardship.campaigns_scenarios_complete', 'Campaigns + scenarios complete')),
            h('dd', { style: { margin: 0, fontSize: 26, fontWeight: 900, color: '#86efac' } }, totalComplete + ' / ' + totalAvailable)
          ),
          h('div', null,
            h('dt', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, __alloT('stem.stewardship.in_progress', 'In progress')),
            h('dd', { style: { margin: 0, fontSize: 26, fontWeight: 900, color: '#fbbf24' } }, totalInProgress)
          ),
          h('div', null,
            h('dt', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, __alloT('stem.stewardship.top_tier_outcomes', 'Top-tier outcomes')),
            h('dd', { style: { margin: 0, fontSize: 26, fontWeight: 900, color: '#a855f7' } }, totalTopTier + ' / ' + totalAvailable)
          ),
          h('div', null,
            h('dt', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, __alloT('stem.stewardship.stewardship_tier', 'Stewardship tier')),
            h('dd', { style: { margin: 0, fontSize: 16, fontWeight: 900, color: '#86efac' } }, earnedTiers.length > 0 ? earnedTiers[earnedTiers.length - 1].icon + ' ' + earnedTiers[earnedTiers.length - 1].label : '🌑 Not yet earned')
          )
        ),

        // Mastery tier track
        h('div', { style: { background: 'var(--allo-stem-canvas, #0f172a)', borderRadius: 12, padding: 14, marginBottom: 16, border: '1px solid var(--allo-stem-border, #1e293b)' } },
          h('div', { style: { fontSize: 12, color: 'var(--allo-stem-text-soft, #94a3b8)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 10 } }, __alloT('stem.stewardship.cross_campaign_mastery', 'Cross-campaign mastery')),
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 } },
            STEWARDSHIP_TIERS.map(function(tier) {
              var earned = tier.requireTopTier ? totalTopTierForTier >= tier.minComplete : totalCompleteForTier >= tier.minComplete;
              return h('div', {
                key: tier.id,
                style: {
                  background: isContrast ? '#000000' : (earned ? 'rgba(134,239,172,0.10)' : '#1e293b'),
                  border: '1px solid ' + (isContrast ? '#ffff00' : (earned ? '#86efac' : '#334155')),
                  borderRadius: 10, padding: 10, opacity: 1
                }
              },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 } },
                  h('span', { style: { fontSize: 20 } }, tier.icon),
                  h('strong', { style: { color: isContrast ? '#ffff00' : (earned ? '#86efac' : '#cbd5e1'), fontSize: 13 } }, tier.label)
                ),
                h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', lineHeight: 1.4 } }, __alloT('stem.stewardship.' + (tier.id) + '_desc', tier.desc)),
                earned ? h('div', { style: { fontSize: 11, color: isContrast ? '#ffff00' : '#86efac', marginTop: 4, fontWeight: 700 } }, __alloT('stem.stewardship.earned', '✓ Earned')) : null
              );
            })
          )
        ),

        // Cross-campaign synthesis (appears at 2+ completions)
        (function() {
          if (completedCount < 2) return null;
          var completedIds = snapshots.filter(function(s) { return s.state.status === 'complete'; }).map(function(s) { return s.campaign.id; });
          // Show patterns where at least 2 of the player's completed campaigns participate
          var applicable = SYNTHESIS_PATTERNS.filter(function(p) {
            var hits = p.campaigns.filter(function(cid) { return completedIds.indexOf(cid) >= 0; });
            return hits.length >= 2;
          });
          if (applicable.length === 0) return null;
          return h('div', {
            style: {
              marginBottom: 16, padding: 16, borderRadius: 12,
              background: 'linear-gradient(135deg, rgba(168,85,247,0.14) 0%, rgba(56,189,248,0.04) 100%)',
              borderTop: '1px solid rgba(168,85,247,0.4)', borderRight: '1px solid rgba(168,85,247,0.4)', borderBottom: '1px solid rgba(168,85,247,0.4)', borderLeft: '4px solid #a855f7'
            }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' } },
              h('span', { style: { fontSize: 24 } }, '🧠'),
              h('div', { style: { flex: 1, minWidth: 240 } },
                h('h3', { style: { margin: 0, color: '#c4b5fd', fontSize: 16, fontWeight: 800 } }, __alloT('stem.stewardship.cross_campaign_synthesis', 'Cross-Campaign Synthesis')),
                h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', marginTop: 2 } }, 'Patterns that show up across the campaigns you have completed (' + completedCount + ' / 5). These are the structural insights the five campaigns are designed to teach together.')
              ),
              h('button', { type: 'button', 'data-stewardship-action': 'compare', onClick: startComparison, 'aria-label': __alloT('stem.stewardship.compare_two_campaigns_2', '🔀 Compare two campaigns'),
                style: { background: 'rgba(168,85,247,0.18)', border: '1px solid #a855f7', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', color: '#e9d5ff', fontSize: 12, fontWeight: 700 } }, __alloT('stem.stewardship.compare_two_campaigns_2', '🔀 Compare two campaigns'))
            ),
            h('div', { style: { display: 'grid', gridTemplateColumns: '1fr', gap: 10 } },
              applicable.map(function(p) {
                var hitIds = p.campaigns.filter(function(cid) { return completedIds.indexOf(cid) >= 0; });
                var hitNames = hitIds.map(function(cid) {
                  var c = CAMPAIGNS.find(function(x) { return x.id === cid; });
                  return c ? c.icon + ' ' + c.label : cid;
                });
                return h('div', { key: p.id,
                  style: { padding: 12, borderRadius: 10, background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(168,85,247,0.2)' }
                },
                  h('div', { style: { fontSize: 13.5, fontWeight: 800, color: '#e9d5ff', marginBottom: 6 } }, p.title),
                  h('p', { style: { margin: '0 0 8px', color: 'var(--allo-stem-text, #e2e8f0)', fontSize: 12.5, lineHeight: 1.55 } }, p.insight),
                  h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', fontStyle: 'italic' } },
                    'Visible in your completed runs: ' + hitNames.join(' · ')
                  )
                );
              })
            )
          );
        })(),

        // ─────────── Family Pairing Insights ───────────
        // Surfaces only when student has completed Maine + cross-region in same family
        (function() {
          var paired = getPairedFamilies(snapshots, scenarioSnaps);
          if (paired.length === 0) return null;
          return h('div', {
            style: {
              marginBottom: 16, padding: 16, borderRadius: 12,
              background: 'linear-gradient(135deg, rgba(168,85,247,0.16) 0%, rgba(56,189,248,0.06) 100%)',
              borderTop: '1px solid rgba(168,85,247,0.5)', borderRight: '1px solid rgba(168,85,247,0.5)', borderBottom: '1px solid rgba(168,85,247,0.5)', borderLeft: '4px solid #a855f7'
            }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' } },
              h('span', { style: { fontSize: 28 } }, '🪶'),
              h('div', { style: { flex: 1, minWidth: 240 } },
                h('h3', { style: { margin: 0, color: '#c4b5fd', fontSize: 17, fontWeight: 900 } }, __alloT('stem.stewardship.cross_region_pairing_insights', 'Cross-Region Pairing Insights')),
                h('div', { style: { fontSize: 12, color: 'var(--allo-stem-text-soft, #94a3b8)', marginTop: 2 } }, 'Unlocked when you complete a Maine anchor AND a cross-region scenario in the same mechanic family. ' + paired.length + ' of 5 families unlocked.')
              )
            ),
            h('div', { style: { display: 'grid', gridTemplateColumns: '1fr', gap: 10 } },
              paired.map(function(famId) {
                var insight = FAMILY_PAIRING_INSIGHTS[famId];
                var famMeta = FAMILY_COLORS[famId] || {};
                return h('div', { key: famId,
                  style: { padding: 12, borderRadius: 10, background: 'rgba(15,23,42,0.7)', borderTop: '1px solid rgba(168,85,247,0.25)', borderRight: '1px solid rgba(168,85,247,0.25)', borderBottom: '1px solid rgba(168,85,247,0.25)', borderLeft: '3px solid ' + (famMeta.accent || '#a855f7') }
                },
                  h('div', { style: { fontSize: 11, color: famMeta.accent || '#a855f7', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 4 } }, (famMeta.label || famId) + ' · ' + (famMeta.mechanic || '')),
                  h('div', { style: { fontSize: 14, fontWeight: 800, color: '#e9d5ff', marginBottom: 6 } }, insight.title),
                  h('p', { style: { margin: 0, color: 'var(--allo-stem-text, #e2e8f0)', fontSize: 12.5, lineHeight: 1.65 } }, insight.text)
                );
              })
            )
          );
        })(),

        // ─────────── Maine anchor campaigns ───────────
        h('div', { style: { marginBottom: 8, padding: '8px 12px', borderRadius: 8, background: 'rgba(134,239,172,0.06)', borderLeft: '3px solid #86efac' } },
          h('div', { style: { fontSize: 12, fontWeight: 800, color: '#86efac', textTransform: 'uppercase', letterSpacing: 0.5 } }, __alloT('stem.stewardship.maine_anchor_campaigns', '🇺🇸 Maine anchor campaigns')),
          h('div', { style: { fontSize: 12, color: 'var(--allo-stem-text, #cbd5e1)', marginTop: 2, lineHeight: 1.5 } }, __alloT('stem.stewardship.five_deep_multi_period_simulations_gro', 'Five deep multi-period simulations grounded in documented Maine practice. Each is a 10–40 period campaign with periodic decisions, random events, and feedback rules. Use these as your deep case study for each mechanic, then try the same mechanic in another region below.'))
        ),

        // Campaign tiles
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 310px), 1fr))', gap: 12, marginBottom: 16 } },
          snapshots.map(function(snap) {
            var c = snap.campaign;
            var s = snap.state;
            var pct = (s.year && s.maxYears) ? Math.round((s.year / s.maxYears) * 100) : 0;
            var outcome = s.outcome;
            var campaignPeriod = campaignPeriodLabel(c);
            var campaignAction = s.status === 'inProgress' ? __alloT('stem.stewardship.continue_campaign_action', 'Continue →') : s.status === 'complete' ? __alloT('stem.stewardship.replay_campaign_action', 'Replay →') : __alloT('stem.stewardship.launch_campaign_action', 'Launch →');
            return h('div', {
              key: c.id, 'data-stewardship-campaign': c.id, className: 'stewardship-card-elevated',
              style: { background: 'var(--allo-stem-canvas, #0f172a)', borderRadius: 12, padding: 14, borderLeft: '4px solid ' + c.color, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                h('span', { style: { fontSize: 28 } }, c.icon),
                h('div', { style: { flex: 1 } },
                  h('div', { style: { fontWeight: 800, color: stewardshipAccent(c.color), fontSize: 15 } }, c.label),
                  h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, c.scale)
                ),
                h('span', { style: { background: statusColor(s.status) + '22', color: statusColor(s.status), border: '1px solid ' + statusColor(s.status) + '66', borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 700 } }, statusLabel(s.status))
              ),
              // Recommended starter badge for first-timers
              (completedCount === 0 && inProgressCount === 0 && c.id === 'conserve') ? h('div', {
                style: { background: 'rgba(134,239,172,0.15)', border: '1px solid #86efac', borderRadius: 6, padding: '4px 8px', fontSize: 11, color: '#86efac', fontWeight: 700, display: 'inline-block' }
              }, __alloT('stem.stewardship.recommended_starter', '🌱 Recommended starter')) : null,
              h('div', { style: { fontSize: 11, color: '#fbbf24', fontStyle: 'italic' } }, 'Mechanic: ' + c.mechanic),
              h('div', { style: { fontSize: 12.5, color: 'var(--allo-stem-text, #cbd5e1)', lineHeight: 1.5 } }, c.desc),

              // Progress / outcome section
              s.status === 'inProgress' ? h('div', { style: { background: 'var(--allo-stem-panel, #1e293b)', borderRadius: 8, padding: 8 } },
                h('div', { style: { fontSize: 11, color: '#fbbf24', marginBottom: 4, fontWeight: 700 } }, campaignPeriod + ' ' + s.year + ' ' + __alloT('stem.stewardship.of', 'of') + ' ' + s.maxYears + ' (' + pct + '%)' + (s.difficulty ? ' · ' + s.difficulty : '')),
                h('div', { style: { height: 6, background: '#334155', borderRadius: 3, overflow: 'hidden' } },
                  h('div', { style: { width: pct + '%', height: '100%', background: c.color, borderRadius: 3, transition: 'width 0.4s' } })
                )
              ) : null,
              s.status === 'complete' && outcome ? h('div', { style: { background: (outcome.color || '#86efac') + '15', borderRadius: 8, padding: 8, borderLeft: '3px solid ' + (outcome.color || '#86efac') } },
                h('div', { style: { fontSize: 12, fontWeight: 700, color: stewardshipAccent(outcome.color || '#86efac') } }, (outcome.icon || '🏆') + ' ' + (outcome.label || 'Complete')),
                isTopTier(outcome) ? h('div', { style: { fontSize: 10, color: '#d8b4fe', marginTop: 2, fontWeight: 700 } }, __alloT('stem.stewardship.top_tier_outcome', '🌟 Top-tier outcome')) : null
              ) : null,

              h('div', { style: { marginTop: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' } },
                h('button', { type: 'button',
                  onClick: function() { launchCampaign(c); }, 'data-stewardship-primary-action': 'true',
                  'aria-label': campaignAction + ': ' + c.label, 'data-stewardship-action': 'campaign:' + c.id,
                  style: {
                    flex: 1, minWidth: 100,
                    padding: '10px 16px', borderRadius: 10, border: 'none', cursor: 'pointer',
                    background: 'linear-gradient(135deg, ' + c.color + ' 0%, ' + c.color + 'cc 100%)',
                    color: '#fff', fontWeight: 800, fontSize: 13
                  }
                }, campaignAction),
                s.status === 'complete' ? h('button', { type: 'button',
                  'data-stewardship-action': 'report:' + c.id, onClick: function() { viewReport(c.id); },
                  'aria-label': __alloT('stem.stewardship.report', '🖨 Report') + ': ' + c.label,
                  title: __alloT('stem.stewardship.view_printable_campaign_report', 'View printable campaign report'),
                  style: {
                    padding: '10px 12px', borderRadius: 10, border: '1px solid ' + c.color + '88', cursor: 'pointer',
                    background: 'rgba(15,23,42,0.5)', color: stewardshipAccent(c.color), fontWeight: 700, fontSize: 12
                  }
                }, __alloT('stem.stewardship.report', '🖨 Report')) : null
              )
            );
          })
        ),

        // ─────────── Cross-region scenarios catalog ───────────
        h('div', { style: { marginBottom: 10, padding: '10px 12px', borderRadius: 10, background: 'rgba(168,85,247,0.08)', borderLeft: '4px solid #a855f7' } },
          h('div', { style: { fontSize: 12, fontWeight: 800, color: '#c4b5fd', textTransform: 'uppercase', letterSpacing: 0.5 } }, __alloT('stem.stewardship.cross_region_scenarios', '🌐 Cross-region scenarios')),
          h('div', { style: { fontSize: 12, color: 'var(--allo-stem-text, #cbd5e1)', marginTop: 2, lineHeight: 1.5 } }, __alloT('stem.stewardship.ten_self_contained_4_decision_scenario', 'Ten self-contained 4-decision scenarios from other parts of the world. Each takes 5–10 minutes and uses the same universal mechanic as the Maine anchor — different country, different cultures, different stakes. Every mechanic family has at least two cross-region scenarios so you can compare within the same mechanic across two regions, and compare those against the Maine anchor in a three-way analysis.'))
        ),

        // WAI-ARIA tablist filter by mechanic family
        (function() {
          var familyTabs = [{ id: 'all', label: __alloT('stem.stewardship.family_all', 'All families') + ' (' + scenarioSnaps.length + ')' }].concat(
            FAMILY_ORDER.map(function(famId) {
              var cnt = scenarioSnaps.filter(function(s) { return s.scenario.family === famId; }).length;
              return { id: famId, label: (FAMILY_COLORS[famId] ? FAMILY_COLORS[famId].label : famId) + ' (' + cnt + ')' };
            })
          );
          return h('div', {
            className: 'stewardship-family-tabs',
            role: 'tablist',
            'aria-label': __alloT('stem.stewardship.filter_by_family', 'Filter cross-region scenarios by mechanic family')
          },
            familyTabs.map(function(tab, tabIdx) {
              var active = validFamilyFilter === tab.id;
              return h('button', {
                key: tab.id, type: 'button', role: 'tab',
                id: 'stewardship-family-tab-' + tab.id,
                'aria-controls': 'stewardship-family-panel',
                'aria-selected': active ? 'true' : 'false',
                tabIndex: active ? 0 : -1,
                className: 'stewardship-family-tab',
                onKeyDown: function(e) {
                  if (e.ctrlKey || e.altKey || e.metaKey) return;
                  var nextIdx = -1;
                  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (tabIdx + 1) % familyTabs.length;
                  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (tabIdx + familyTabs.length - 1) % familyTabs.length;
                  else if (e.key === 'Home') nextIdx = 0;
                  else if (e.key === 'End') nextIdx = familyTabs.length - 1;
                  if (nextIdx < 0) return;
                  e.preventDefault();
                  var nextTab = familyTabs[nextIdx];
                  if (nextTab) setHub({ familyFilter: nextTab.id });
                  var tabEls = e.currentTarget.parentNode && e.currentTarget.parentNode.querySelectorAll('[role="tab"]');
                  if (tabEls && tabEls[nextIdx]) tabEls[nextIdx].focus();
                },
                onClick: function() { setHub({ familyFilter: tab.id }); }
              }, tab.label);
            })
          );
        })(),

        // Scenarios catalog grid
        h('div', { role: 'tabpanel', id: 'stewardship-family-panel', 'aria-labelledby': 'stewardship-family-tab-' + validFamilyFilter, style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 310px), 1fr))', gap: 12, marginBottom: 16 } },
          scenarioSnaps.filter(function(snap) { return validFamilyFilter === 'all' || snap.scenario.family === validFamilyFilter; }).map(function(snap) {
            var sc = snap.scenario;
            var state = snap.state;
            var scenarioAction = state.status === 'inProgress' ? __alloT('stem.stewardship.continue_scenario_action', 'Continue →') : state.status === 'complete' ? __alloT('stem.stewardship.review_scenario_action', 'Review →') : __alloT('stem.stewardship.begin_scenario_action', 'Begin →');
            var familyMeta = FAMILY_COLORS[sc.family] || { primary: '#86efac', mechanic: '' };
            var pct = (state.step && sc.decisions.length) ? Math.round((state.step / sc.decisions.length) * 100) : 0;
            return h('div', {
              key: sc.id, className: 'stewardship-card-elevated',
              style: { background: 'var(--allo-stem-canvas, #0f172a)', borderRadius: 12, padding: 14, borderLeft: '4px solid ' + sc.color, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                h('span', { style: { fontSize: 28 } }, sc.icon),
                h('div', { style: { flex: 1 } },
                  h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)', fontWeight: 700 } }, sc.regionFlag + ' ' + sc.region.split(' · ')[0]),
                  h('div', { style: { fontWeight: 800, color: stewardshipAccent(sc.color), fontSize: 15 } }, sc.label),
                  h('div', { style: { fontSize: 11, color: 'var(--allo-stem-text-soft, #94a3b8)' } }, sc.scale)
                ),
                h('span', { style: { background: statusColor(state.status) + '22', color: statusColor(state.status), border: '1px solid ' + statusColor(state.status) + '66', borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 700 } }, statusLabel(state.status))
              ),
              h('div', { style: { fontSize: 11, color: '#fbbf24', fontStyle: 'italic' } }, 'Mechanic: ' + (familyMeta.mechanic || '') + ' · same family as: ' + (CAMPAIGNS.find(function(c) { return CAMPAIGN_FAMILY[c.id] === sc.family; }) || {}).label),
              h('div', { style: { fontSize: 12.5, color: 'var(--allo-stem-text, #cbd5e1)', lineHeight: 1.5 } }, sc.shortDesc),

              // Progress / outcome
              state.status === 'inProgress' && state.phase === 'playing' ? h('div', { style: { background: 'var(--allo-stem-panel, #1e293b)', borderRadius: 8, padding: 8 } },
                h('div', { style: { fontSize: 11, color: '#fbbf24', marginBottom: 4, fontWeight: 700 } }, sc.yearLabel + ' ' + (state.step + 1) + ' of ' + sc.decisions.length + ' (' + pct + '%)'),
                h('div', { style: { height: 6, background: '#334155', borderRadius: 3, overflow: 'hidden' } },
                  h('div', { style: { width: pct + '%', height: '100%', background: sc.color, borderRadius: 3, transition: 'width 0.4s' } })
                )
              ) : null,
              state.status === 'complete' && state.outcome ? h('div', { style: { background: (state.outcome.color || '#86efac') + '15', borderRadius: 8, padding: 8, borderLeft: '3px solid ' + (state.outcome.color || '#86efac') } },
                h('div', { style: { fontSize: 12, fontWeight: 700, color: stewardshipAccent(state.outcome.color || '#86efac') } }, (state.outcome.icon || '🏆') + ' ' + state.outcome.label),
                isScenarioTopTier(state.outcome) ? h('div', { style: { fontSize: 10, color: '#d8b4fe', marginTop: 2, fontWeight: 700 } }, __alloT('stem.stewardship.top_tier_outcome_2', '🌟 Top-tier outcome')) : null
              ) : null,

              h('div', { style: { marginTop: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' } },
                h('button', { type: 'button',
                  'data-stewardship-action': 'scenario:' + sc.id, onClick: function() { openScenario(sc.id); }, 'data-stewardship-primary-action': 'true',
                  'aria-label': scenarioAction + ': ' + sc.label,
                  style: {
                    flex: 1, minWidth: 100,
                    padding: '10px 16px', borderRadius: 10, border: 'none', cursor: 'pointer',
                    background: 'linear-gradient(135deg, ' + sc.color + ' 0%, ' + sc.color + 'cc 100%)',
                    color: '#fff', fontWeight: 800, fontSize: 13
                  }
                }, scenarioAction),
                state.status === 'complete' ? h('button', { type: 'button',
                  'data-stewardship-action': 'replay:' + sc.id, onClick: function() { resetScenario(sc.id); openScenario(sc.id, true); },
                  'aria-label': __alloT('stem.stewardship.replay_scenario', 'Replay scenario') + ': ' + sc.label,
                  title: __alloT('stem.stewardship.reset_and_replay_this_scenario', 'Reset and replay this scenario'),
                  style: {
                    padding: '10px 12px', borderRadius: 10, border: '1px solid ' + sc.color + '88', cursor: 'pointer',
                    background: 'rgba(15,23,42,0.5)', color: stewardshipAccent(sc.color), fontWeight: 700, fontSize: 12
                  }
                }, '↻') : null
              )
            );
          })
        ),

        // Pedagogy framing for educators
        h('details', {
          style: { marginTop: 16, padding: '10px 14px', borderRadius: 12, background: 'var(--allo-stem-canvas, #0f172a)', border: '1px solid var(--allo-stem-border, #1e293b)' }
        },
          h('summary', { style: { fontSize: 12, fontWeight: 700, color: 'var(--allo-stem-text-soft, #94a3b8)', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: 0.5 } }, __alloT('stem.stewardship.notes_for_educators', '📝 Notes for educators')),
          h('div', { style: { marginTop: 10, fontSize: 13, lineHeight: 1.6, color: 'var(--allo-stem-text, #cbd5e1)' } },
            h('p', { style: { margin: '0 0 8px' } },
              __alloT('stem.stewardship.all_fifteen_campaigns_and_scenarios_sh', 'All fifteen campaigns and scenarios share the same structural pattern: setup or briefing, periodic decisions, feedback rules / consequences that tie entities together, debrief. A student who learns one knows how to play all fifteen.')
            ),
            h('p', { style: { margin: '0 0 8px' } },
              h('strong', { style: { color: '#fbbf24' } }, __alloT('stem.stewardship.what_differs_across_mechanic_families', 'What differs across mechanic families:')),
              __alloT('stem.stewardship.fire_return_intervals_across_habitats_', ' fire-return intervals across habitats (Mosaic + Yarralin + Karuk); trophic cascades between species (Conservation Manager + Yellowstone + Akagera); trust feedback in public health (Outbreak + Mumbai + Liberia); hydrological cascades through a watershed (Watershed Steward + Klamath + Murray–Darling); inter-sector policy dependence in climate planning (Pathways + Marshall Islands + Bangladesh).')
            ),
            h('p', { style: { margin: '0 0 8px' } },
              h('strong', { style: { color: '#fbbf24' } }, __alloT('stem.stewardship.why_pair_regions', 'Why pair regions:')),
              __alloT('stem.stewardship.the_maine_anchor_campaign_in_each_fami', ' the Maine anchor campaign in each family is the deep multi-period simulation grounded in documented Maine practice (Wabanaki seasonal cycles, Edwards/Veazie dam removals, central Maine watersheds, NECEC + heat-pump policy fights). The cross-region scenario in the same family teaches the SAME universal mechanic on radically different country, with cited Indigenous-led organisations and regionally-appropriate AI disclaimers. The pairing surfaces both what is universal and what is local.')
            ),
            h('p', { style: { margin: '0 0 8px' } },
              h('strong', { style: { color: '#fbbf24' } }, __alloT('stem.stewardship.discussion_prompts_after_a_maine_regio', 'Discussion prompts after a Maine+region pairing in the same family:')),
            ),
            h('ul', { style: { margin: '0 0 0 18px', padding: 0 } },
              h('li', null, __alloT('stem.stewardship.what_stewardship_principle_showed_up_i', 'What stewardship principle showed up in both regions? What was specific to local culture, climate, or history?')),
              h('li', null, __alloT('stem.stewardship.whose_voice_was_load_bearing_in_each_w', 'Whose voice was load-bearing in each? (Wabanaki / Karangpurru / Yurok / Marshallese / etc.) How does the AI disclaimer reflect that?')),
              h('li', null, __alloT('stem.stewardship.in_which_mechanic_family_is_the_underl', 'In which mechanic family is the underlying physics most identical across regions? Most different?')),
              h('li', null, __alloT('stem.stewardship.what_would_you_build_to_take_what_you_', 'What would you build to take what you learned in one region and apply it to the other?'))
            ),
            h('p', { style: { margin: '8px 0 0', color: 'var(--allo-stem-text-soft, #94a3b8)', fontStyle: 'italic' } },
              __alloT('stem.stewardship.maine_campaigns_are_10_40_period_simul', 'Maine campaigns are 10–40 period simulations with do-nothing baselines, trend charts, and AI Reading. Cross-region scenarios are 4-decision self-contained learning experiences (5–10 min each) with cited regional organisations and region-specific AI disclaimers. Both count toward the mastery tiers.')
            )
          )
        )
      )); // close inner maxWidth wrapper + outer dark shell
    }
  });

  // Helper used by questHooks — labToolData is the top-level toolData object
  function countCompletedFromTopLevel(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return 0;
    var count = 0;
    CAMPAIGNS.forEach(function(c) {
      var rawSlot = d[c.toolDataKey];
      var slot = (rawSlot && typeof rawSlot === 'object' && !Array.isArray(rawSlot)) ? rawSlot : {};
      var state = slot[c.stateField];
      if (state && typeof state === 'object' && !Array.isArray(state) && state.phase === 'debrief' && state[c.outcomeField]) count++;
    });
    // Also count completed self-contained scenarios
    var rawHubSlot = d.stewardshipHub;
    var hubSlot = (rawHubSlot && typeof rawHubSlot === 'object' && !Array.isArray(rawHubSlot)) ? rawHubSlot : {};
    var scenarioStates = (hubSlot.scenarioStates && typeof hubSlot.scenarioStates === 'object' && !Array.isArray(hubSlot.scenarioStates)) ? hubSlot.scenarioStates : {};
    Object.keys(scenarioStates).forEach(function(id) {
      var st = scenarioStates[id];
      if (st && typeof st === 'object' && !Array.isArray(st) && st.phase === 'debrief' && st.outcome) count++;
    });
    return count;
  }

})();
}
