// Generated exact-source bridge. Do not edit; run build.cjs.
// Source SHA-256: 19362a804e85fddad138c84d114d596cca6ce9c943db017cbd9c015207b533af
export const sourceSha256 = "19362a804e85fddad138c84d114d596cca6ce9c943db017cbd9c015207b533af";
export function createWatershedRuntime() {
const window = { StemLab: { findById: (items, id) => items.find(item => item.id === id) } };
const t = (key, fallback) => fallback == null ? key : fallback;
const addToast = null, announceToSR = null, awardStemXP = null;
const setTimeout = () => {}, checkWaterCycleChallenges = () => {};
let steward, d = {};
const setSteward = patch => { steward = Object.assign({}, steward, patch); };
const upd = (key, value) => { d[key] = value; };
// Original stem_lab/stem_tool_watercycle.js:1027
var MAINE_WATERSHED_COMPONENTS = [
    {
      id: 'headwaterStreams', name: 'Headwater Streams', icon: '🏔️', color: '#0ea5e9',
      defaultState: {quality: 62, connectivity: 78, support: 60}, targets: {quality: 78, connectivity: 80, support: 65},
      // Copy lives in wcWatershedCopy() so the English sits beside its key.
      // Empty object kept so `c.deepDive ?` still offers the deep-dive button.
      deepDive: {}
    },
    {
      id: 'riverMainstem', name: 'River Mainstem', icon: '🌊', color: '#1d4ed8',
      defaultState: {quality: 48, connectivity: 25, support: 65}, targets: {quality: 70, connectivity: 70, support: 70},
      // Copy lives in wcWatershedCopy() so the English sits beside its key.
      // Empty object kept so `c.deepDive ?` still offers the deep-dive button.
      deepDive: {}
    },
    {
      id: 'floodplainWetlands', name: 'Floodplain Wetlands', icon: '🪷', color: '#16a34a',
      defaultState: {quality: 55, connectivity: 60, support: 50}, targets: {quality: 75, connectivity: 70, support: 65},
      // Copy lives in wcWatershedCopy() so the English sits beside its key.
      // Empty object kept so `c.deepDive ?` still offers the deep-dive button.
      deepDive: {}
    },
    {
      id: 'forestBuffer', name: 'Forested Buffer Zones', icon: '🌲', color: '#15803d',
      defaultState: {quality: 58, connectivity: 50, support: 60}, targets: {quality: 75, connectivity: 70, support: 70},
      // Copy lives in wcWatershedCopy() so the English sits beside its key.
      // Empty object kept so `c.deepDive ?` still offers the deep-dive button.
      deepDive: {}
    },
    {
      id: 'agriculturalWatershed', name: 'Agricultural Watershed', icon: '🚜', color: '#a16207',
      defaultState: {quality: 45, connectivity: 55, support: 55}, targets: {quality: 65, connectivity: 60, support: 65},
      // Copy lives in wcWatershedCopy() so the English sits beside its key.
      // Empty object kept so `c.deepDive ?` still offers the deep-dive button.
      deepDive: {}
    },
    {
      id: 'suburbanEdges', name: 'Suburban Edges', icon: '🏘️', color: '#7c3aed',
      defaultState: {quality: 50, connectivity: 60, support: 50}, targets: {quality: 65, connectivity: 65, support: 65},
      // Copy lives in wcWatershedCopy() so the English sits beside its key.
      // Empty object kept so `c.deepDive ?` still offers the deep-dive button.
      deepDive: {}
    }
  ];

// Original stem_lab/stem_tool_watercycle.js:1077
function _wcTBox(tFn) {
    return { t: typeof tFn === 'function' ? tFn : function (k, fb) { return fb != null ? fb : k; } };
  }

// Original stem_lab/stem_tool_watercycle.js:1080
function wcWatershedCopy(tFn) {
    var t = _wcTBox(tFn).t;
    return {
      headwaterStreams: {
        role: t('stem.watercycle.ws_headwaterStreams_role', 'Cold-water indicator'),
        // Accuracy audit 2026-11-24, ported from stem_tool_fieldjourneys.js (which copied this text; same _v2 key where the
        // wording matches). Virginia DWR (dwr.virginia.gov/blog/cool-clear-water-is-key-for-the-brook-trouts-future): "Brook trout
        // prefer water temperatures below 65˚F." / "Temperatures of about 70 degrees are going to be stressful or fatal".
        // Old repeated "native brook trout" and "the cleanest water" superlative: cut.
        desc: t('stem.watercycle.ws_headwaterStreams_desc_v2', 'Small, shaded forest streams high in the watershed. Native brook trout live here because the water stays cold; water near 21°C (70°F) stresses them. Whatever happens here flows down to every reach below.'),
        deepDive: {
          // EPA ORD headwater dataset (catalog.data.gov "Headwater streams and catchments across the conterminous United States"):
          // "approximately 8.4 million kilometers of headwater streams – 77% of the total stream network". Old "60 to 80 percent in
          // a typical Maine watershed", the 7 mg/L trout rule and "every degree pushes their range": no source, cut.
          knowledge: t('stem.watercycle.ws_headwaterStreams_knowledge_v2', 'Headwater streams are the smallest channels, often fed by springs and shaded by forest. Across the lower 48 states, an EPA study counted about 77 percent of all stream length as headwater streams. Brook trout need this cold, clean, shaded water.'),
          // Maine IF&W (maine.gov/ifw, wild brook trout): "today Maine is home to 97% of the intact wild brook trout lake and pond
          // habitat in the eastern United States." Old "most successful protection came from easements and culverts": unsourced, cut.
          casework: t('stem.watercycle.ws_headwaterStreams_casework_v2', 'Wild brook trout have declined across much of their eastern range. Maine\'s fish and wildlife agency reports that Maine holds 97 percent of the intact wild brook trout lake and pond habitat in the eastern United States.'),
          // Old "2023 Maine Climate Action Plan" (the plan is Maine Won't Wait, 2020, updated 2024) and named-group claims: cut.
          // USGS (usgs.gov/special-topics/drought): drought "raises water temperatures, and stresses fish populations, particularly
          // cold-water species like trout."
          modernContext: t('stem.watercycle.ws_headwaterStreams_moderncontext_v2', 'Warmer, drier summers are a growing threat. The USGS notes that drought raises water temperatures and stresses cold-water fish like trout. Shade trees along the banks help keep the water cool.'),
        },
      },
      riverMainstem: {
        role: t('stem.watercycle.ws_riverMainstem_role', 'Migratory fish corridor'),
        // Old text had Veazie 2012 / Great Works 2013, the wrong way round. USFWS 2016-06 release (fws.gov/press-release/2016-06/
        // penobscot-river-restoration-project-celebrates-final-milestone-reconnects): "in June 2012, the Great Works Dam removal
        // began" ... "the removal of the Veazie Dam at the head of tide in 2013." NOAA (fisheries.noaa.gov/feature-story/finding-
        // next-sebasticook): "The restoration began in 1999, with the removal of the Edwards Dam on the Kennebec River in Augusta,
        // Maine." NRCM (nrcm.org): "On July 17, 2008 dam owner FPL Energy Maine Hydro breached the Fort Halifax Dam". NOAA salmon
        // spotlight: "More than 90 percent of Maine's rivers and streams are affected by dams". Eels dropped: American eels spawn
        // at sea and swim upriver to grow, so "up rivers to spawn" is wrong for them.
        desc: t('stem.watercycle.ws_riverMainstem_desc_v2', 'The big channel through the watershed. Sea-run fish such as Atlantic salmon, alewife, American shad and sturgeon once swam up rivers like this to spawn. Dams still block many of these runs in Maine. Removing dams reopened some rivers: Edwards Dam (Kennebec, 1999), Fort Halifax Dam (Sebasticook, 2008), Great Works Dam (Penobscot, 2012) and Veazie Dam (Penobscot, 2013).'),
        deepDive: {
          // Old per-species passage claims ("sturgeon need almost-complete connectivity") had no source: cut.
          knowledge: t('stem.watercycle.ws_riverMainstem_knowledge_v2', 'Anadromous fish are born in fresh water, grow up at sea, and return upriver to spawn. Atlantic salmon, alewife, blueback herring, American shad and sea lamprey are examples. A dam can block them from the cold, clean water upstream where they lay eggs.'),
          // USFWS 2016-06 release: "more than 1.7 million river herring have already passed above dams removed by the Penobscot
          // Project"; "significantly improving access to nearly 1,000 miles of Maine's largest river". NOAA finding-next-sebasticook
          // (2018): "more than 5 million sea-run fish returned, making this the largest alewife run in the United States." Old
          // "over 1000-fold" and "largest river-herring run on the East Coast": no source found, replaced.
          casework: t('stem.watercycle.ws_riverMainstem_casework_v2', 'The Penobscot River Restoration Project removed Great Works Dam (2012) and Veazie Dam (2013), improving fish access to nearly 1,000 miles of Maine\'s largest river. By 2016, more than 1.7 million river herring had passed above the removed dams. On the Sebasticook River, NOAA reported a year when more than 5 million sea-run fish returned, the largest alewife run in the United States.'),
          // NOAA salmon spotlight (fisheries.noaa.gov/species/atlantic-salmon-protected/spotlight): "The GOM DPS of anadromous Atlantic
          // salmon was initially listed as an endangered species in 2000."; "the average number of salmon returning to GOM rivers
          // annually is only around 1,200." The USFWS 2016 release lists the Penobscot Indian Nation among the Penobscot River
          // Restoration Trust members. Old "led the legal, political, and ecological work" and named dam campaigns: unsourced, cut.
          modernContext: t('stem.watercycle.ws_riverMainstem_moderncontext_v2', 'Atlantic salmon in Maine (the Gulf of Maine population) have been listed as endangered since 2000. NOAA reports that only about 1,200 adults return to these rivers in an average year. The Penobscot Indian Nation was one of the partners in the Penobscot project.'),
        },
      },
      floodplainWetlands: {
        role: t('stem.watercycle.ws_floodplainWetlands_role', 'Beaver-built flood storage'),
        // NPS "Shapers of a Continent" (nps.gov/gaar/learn/nature/shapers-of-a-continent.htm): beavers are "helping to control
        // flooding and erosion" and their wetlands are "homes for a large number of species, including insects, amphibians, fish,
        // birds, and mammals." DOI Nature-Based Solutions Roadmap: BDAs are "human built structures meant to mimic the design and
        // function of beaver dams".
        desc: t('stem.watercycle.ws_floodplainWetlands_desc_v2', 'Beaver ponds and the wet meadows around them. They slow floods and give homes to insects, amphibians, fish, birds and mammals. A Beaver Dam Analog (BDA) is a human-built copy of a beaver dam, used where beavers are missing.'),
        deepDive: {
          // Baker & Hill beaver chapter (aphis.usda.gov/sites/default/files/baker-and-hill-beaver-chapter.pdf): "Seton (1929)
          // estimated the beaver population at 60-400 million"; "beaver populations in the eastern United States were largely
          // extirpated by fur trappers before 1900." Old "up to 10 acres", firebreak and "under 100,000 by 1900": cut.
          knowledge: t('stem.watercycle.ws_floodplainWetlands_knowledge_v2', 'Beavers are ecosystem engineers: their dams turn a stream into ponds and wet meadows that hold water, slow floods and shelter many other animals. One early estimate (from 1929) put North America\'s beavers before European settlement at 60 to 400 million. Fur trapping wiped them out across much of the eastern United States before 1900.'),
          // Old "10 to 15 million today" and "Methow and Maine pilots ... return within 2 to 4 years": no source found, cut. Baker &
          // Hill: "beaver now occupy much of their former range in North America". Wyoming Game and Fish (wgfd.wyo.gov, BDAs): "like
          // a real beaver dam, analogs are temporary and can get breached if the water flows high and fast."
          casework: t('stem.watercycle.ws_floodplainWetlands_casework_v2', 'Beavers have come back to much of their old range. Where they are missing, restoration crews sometimes build Beaver Dam Analogs from posts and woven branches. Like real beaver dams, these are temporary and can wash out in high water.'),
          // Old "Wabanaki communities have led some of the strongest beaver-protection advocacy" and "planners increasingly cite":
          // cut. Minnesota legislative beaver fence and pipe flow device sheet (lrl.mn.gov, SF3444): a pond leveler pipe "maintains
          // a steady flow of water" through a beaver dam.
          modernContext: t('stem.watercycle.ws_floodplainWetlands_moderncontext_v2', 'Beaver ponds can flood roads and fields, so people and beavers sometimes clash. Flow devices that keep a pond from rising too high are one non-lethal way to live with beavers.'),
        },
      },
      forestBuffer: {
        role: t('stem.watercycle.ws_forestBuffer_role', 'Riparian shade and filter'),
        // Penn State Extension (extension.psu.edu/the-role-of-trees-and-forests-in-healthy-watersheds): "Riparian forest buffers
        // filter sediment from streams during storm events", "shade and modify stream temperatures". Old "A 50-foot intact buffer
        // is the single most cost-effective stream protection": no source for the width or the cost ranking, cut.
        desc: t('stem.watercycle.ws_forestBuffer_desc_v2', 'The strip of trees and shrubs along stream banks. Shade keeps the water cool, roots hold the banks in place, many stream animals feed on what falls from the trees, and the plants catch soil washing off the land in storms.'),
        deepDive: {
          // Penn State (extension.psu.edu/riparian-buffers-pennsylvanias-best-solution-for-protecting-its-waters): "Allowing trees
          // and shrubs to create a forest buffer along a stream is the most impactful solution." Old "pioneering research by Allan
          // ... 30-foot ... 100-foot": no citation found, cut.
          knowledge: t('stem.watercycle.ws_forestBuffer_knowledge_v2', 'A forested buffer does several jobs at once. Shade keeps water cool for trout and young salmon. Roots hold the banks. Leaves and insects that fall in feed the stream. The plants slow runoff and catch soil, nitrogen and phosphorus before they reach the water. Penn State Extension calls a forest buffer along a stream the most effective fix for protecting it.'),
          // The old text had the distances reversed ("75 feet around great ponds and 250 feet around rivers"). 38 M.R.S. §435
          // (mainelegislature.org/legis/statutes/38/title38sec435.html): shoreland areas are those "within 250 feet of the normal
          // high-water line of any great pond, river or saltwater body" ... "or within 75 feet of the high-water line of a stream."
          // "Enforcement is uneven", "land trusts more effective" and the MCHT/ASF replanting claims: unsourced, cut.
          casework: t('stem.watercycle.ws_forestBuffer_casework_v2', 'Maine\'s Mandatory Shoreland Zoning Act makes towns regulate land use within 250 feet of great ponds, rivers and tidal waters, and within 75 feet of many streams. Cutting trees and building close to the water are limited inside that zone.'),
          // Old "fragmented", "strongest protections from voluntary agreements" and "IIJA has lifted buffer-restoration funding": cut.
          // Penn State Extension: buffers "provide stability to the bank (wood root systems)".
          modernContext: t('stem.watercycle.ws_forestBuffer_moderncontext_v2', 'Tree roots help hold stream banks together during high water, so a buffer protects land and roads beside the stream too.'),
        },
      },
      agriculturalWatershed: {
        role: t('stem.watercycle.ws_agriculturalWatershed_role', 'Nutrient + sediment source'),
        // Old "The dominant land use in central Maine watersheds" is wrong: Maine is mostly forest (USDA Forest Service FIA,
        // fs.usda.gov/nrs/pubs/ru/ru_fs366.pdf: 89% forest). Old "BMPs can cut runoff by 50-80%": no source, cut. EPA
        // (epa.gov/nps/nonpoint-source-agriculture): farmers can "plant cover crops to uptake residual nutrients"; "A fenced stream
        // crossing restricts livestock access"; "maintain vegetated buffer strips around fields and streams to intercept runoff".
        desc: t('stem.watercycle.ws_agriculturalWatershed_desc_v2', 'Dairy farms, hay fields, row crops and blueberry fields. Rain can wash soil, fertilizer and manure from fields into streams. Best Management Practices (BMPs) such as cover crops, fencing cows away from streams and grassy buffer strips keep more of it on the farm.'),
        deepDive: {
          // Old "Documented BMP implementations cut watershed nutrient export by 50 to 80 percent": no source, cut.
          knowledge: t('stem.watercycle.ws_agriculturalWatershed_knowledge_v2', 'Farm runoff can carry three kinds of pollution: soil from bare or tilled ground, nutrients (nitrogen and phosphorus) from manure and fertilizer, and germs from animal waste. Best Management Practices include cover crops, fencing livestock out of streams, covered manure storage and planted buffer strips.'),
          // USDA NASS 2022 Census of Agriculture, Maine profile (nass.usda.gov/Publications/AgCensus/2022/Online_Resources/
          // County_Profiles/Maine/cp99023.pdf): 7,036 farms and 1,225,046 acres of land in farms. Old "roughly 7,500 farms covering
          // about 1.3 million acres" was the 2017 count; the Sebasticook / St. John success claims were unsourced: cut.
          casework: t('stem.watercycle.ws_agriculturalWatershed_casework_v2', 'The 2022 Census of Agriculture counted about 7,000 farms in Maine on about 1.2 million acres. Most of Maine is forest, so farms are one part of a mostly wooded landscape. Local Soil and Water Conservation Districts and the USDA Natural Resources Conservation Service help farmers plan and pay for BMPs.'),
          // Maine LD 1911 (2022, P.L. 2021 ch. 641; lldc.mainelegislature.org/Open/LDs/130/130-LD-1911.pdf): prohibits "the
          // application or spreading on any land in the State of sludge". Old "post-2022" timing and consolidation claim: cut.
          modernContext: t('stem.watercycle.ws_agriculturalWatershed_moderncontext_v2', 'Some Maine farm fields were polluted with PFAS ("forever chemicals") from sewage sludge spread as fertilizer years ago. In 2022, Maine passed a law banning the spreading of sludge on land.'),
        },
      },
      suburbanEdges: {
        role: t('stem.watercycle.ws_suburbanEdges_role', 'Stormwater + impervious surface'),
        // Maine DEP (maine.gov/dep/water/lakes/algalbloom.html): nutrients wash in "where water washes over lawns, farm fields,
        // roads, driveways, and construction sites." EPA (epa.gov/green-infrastructure): green infrastructure helps "to help
        // reduce and treat stormwater where it falls." Old "the modern eutrophication inputs" overstated one cause: reworded.
        desc: t('stem.watercycle.ws_suburbanEdges_desc_v2', 'Neighborhoods, roads and parking lots. Rain runs off roofs and pavement instead of soaking in, and it carries soil, lawn fertilizer, pet waste and other pollution to streams. Rain gardens and other green stormwater fixes help treat rain where it falls.'),
        deepDive: {
          // Center for Watershed Protection, Impacts of Impervious Cover on Aquatic Systems (2003; EPA-hosted copy at
          // www3.epa.gov/region1/npdes/rda/ar/), as summarized in a California review: "non-impacted when IC was less than 10%, b)
          // impacted when IC was between 10 and 25%, and c) degraded waterways when IC exceeded 25%". Old "more than any other
          // variable" and "most native fish populations are gone": overstated, cut.
          knowledge: t('stem.watercycle.ws_suburbanEdges_knowledge_v2', 'Impervious surfaces (roads, roofs, parking lots, driveways) do not let rain soak in. Many studies find streams start to show harm when roughly 10 percent of the land around them is paved or roofed, and are badly degraded above about 25 percent. The exact tipping point differs from place to place.'),
          // Maine DEP impervious cover TMDL, Capisic Brook appendix (www1.maine.gov/dep/water/monitoring/tmdl/2012/
          // Appendix_6_Capisic_Brook.pdf): the watershed "has an impervious surface area of 31%". Portland Press Herald: "an urban
          // impaired stream that does not meet minimum standards of the Clean Water Act". "Stroudwater" and "offset 50 to 80
          // percent": unsourced, cut.
          casework: t('stem.watercycle.ws_suburbanEdges_casework_v2', 'Capisic Brook in Portland is an urban stream that does not meet Maine\'s water quality standards. Maine DEP measured about 31 percent of its watershed as paved or roofed. Rain gardens, swales, porous pavement and detention basins are common fixes listed in Maine\'s stormwater manual.'),
          // Old "IIJA has dramatically increased capital" and "biggest challenge": unsourced, cut. Maine DEP posts each MS4 town's
          // Stormwater Management Plan.
          modernContext: t('stem.watercycle.ws_suburbanEdges_moderncontext_v2', 'Much stormwater work happens town by town. Maine\'s more urban towns hold a municipal stormwater (MS4) permit and file a stormwater management plan with the state.'),
        },
      },
    };
  }

// Original stem_lab/stem_tool_watercycle.js:1218
function localizeWatershedComponents(t) {
    var copy = wcWatershedCopy(t);
    return MAINE_WATERSHED_COMPONENTS.map(function (component) {
      var localized = copy[component.id];
      if (!localized) return component;
      var merged = Object.assign({}, component, localized);
      if (component.deepDive || localized.deepDive) {
        merged.deepDive = Object.assign({}, component.deepDive, localized.deepDive);
      }
      return merged;
    });
  }

// Original stem_lab/stem_tool_watercycle.js:1231
var STEWARD_TECHNIQUES = [
    { id: 'bufferPlant', name: 'Riparian buffer planting', icon: '🌲', hours: 5, effects: { quality: 8, connectivity: 4 }, appliesTo: ['forestBuffer', 'headwaterStreams'] },
    { id: 'beaverDamAnalog', name: 'Beaver Dam Analog', icon: '🦫', hours: 6, effects: { quality: 11, connectivity: 6 }, appliesTo: ['floodplainWetlands'] },
    { id: 'damRemoval', name: 'Dam removal', icon: '🪨', hours: 15, effects: { connectivity: 28, quality: 8, support: -12 }, appliesTo: ['riverMainstem'] },
    { id: 'fishPassage', name: 'Fish passage installation', icon: '🐟', hours: 10, effects: { connectivity: 14, quality: 2 }, appliesTo: ['riverMainstem'] },
    { id: 'bmpOutreach', name: 'BMP outreach', icon: '🤝', hours: 4, effects: { quality: 7, support: 4 }, appliesTo: ['agriculturalWatershed'] },
    { id: 'easement', name: 'Conservation easement', icon: '📜', hours: 12, effects: { quality: 15, connectivity: 12, support: 3 }, appliesTo: 'any' },
    { id: 'stormwater', name: 'Stormwater retrofit', icon: '🌧️', hours: 8, effects: { quality: 13, connectivity: 3 }, appliesTo: ['suburbanEdges'] },
    { id: 'citizenScience', name: 'Citizen science monitoring', icon: '🔬', hours: 3, effects: { quality: 2, support: 7 }, appliesTo: 'any' },
    { id: 'publicEd', name: 'Public education + River Days', icon: '📣', hours: 3, effects: { support: 9 }, appliesTo: 'any' },
    { id: 'rest', name: 'Hold steady', icon: '🍃', hours: 0, effects: {}, appliesTo: 'any' }
  ];

// Original stem_lab/stem_tool_watercycle.js:1244
var STEWARD_EVENTS = [
    { id: 'majorFlood', icon: '🌊', apply: function(comps) { comps.forEach(function(c) { if (c.id === 'forestBuffer' && c.quality < 65) c.quality = Math.max(0, c.quality - 7); if (c.id === 'floodplainWetlands') c.quality = Math.min(100, c.quality + 3); }); } },
    { id: 'drought', icon: '☀️', apply: function(comps) { comps.forEach(function(c) { if (c.id === 'headwaterStreams') c.quality = Math.max(0, c.quality - 8); if (c.id === 'riverMainstem') c.quality = Math.max(0, c.quality - 4); }); } },
    { id: 'sewageRelease', icon: '⚠️', apply: function(comps) { comps.forEach(function(c) { if (c.id === 'riverMainstem' || c.id === 'suburbanEdges') c.quality = Math.max(0, c.quality - 10); }); } },
    { id: 'algalBloom', icon: '🟢', apply: function(comps) { comps.forEach(function(c) { c.support = Math.min(100, c.support + 5); if (c.id === 'agriculturalWatershed') c.quality = Math.max(0, c.quality - 5); }); } },
    { id: 'volunteerSurge', icon: '🙌', apply: function(comps) { comps.forEach(function(c) { c.support = Math.min(100, c.support + 7); c.quality = Math.min(100, c.quality + 2); }); } },
    { id: 'farmSold', icon: '🚜', apply: function(comps) { comps.forEach(function(c) { if (c.id === 'agriculturalWatershed') c.quality = Math.max(0, c.quality - 6); if (c.id === 'suburbanEdges') c.quality = Math.max(0, c.quality - 3); }); } },
    { id: 'salmonReturn', icon: '🐟', apply: function(comps, state) { if (state.connectivityBoosts >= 1) comps.forEach(function(c) { c.support = Math.min(100, c.support + 10); }); else comps.forEach(function(c) { c.support = Math.min(100, c.support + 4); }); } },
    { id: 'beaverExpand', icon: '🦫', apply: function(comps) { comps.forEach(function(c) { if (c.id === 'floodplainWetlands') { c.quality = Math.min(100, c.quality + 9); c.connectivity = Math.min(100, c.connectivity + 5); } }); } },
    { id: 'fundingBump', icon: '💵', apply: function(comps, state) { state.fundingBonusNextYear = (state.fundingBonusNextYear || 0) + 5; } },
    { id: 'erosionEvent', icon: '🏞️', apply: function(comps) { comps.forEach(function(c) { if (c.id === 'forestBuffer') c.support = Math.min(100, c.support + 8); }); } }
  ];

// Original stem_lab/stem_tool_watercycle.js:1262
var _wcById = function(arr, id) { return window.StemLab && window.StemLab.findById ? window.StemLab.findById(arr, id) : null; };

// Original stem_lab/stem_tool_watercycle.js:1263
var STEWARD_FEEDBACK_RULES = [
    { id: 'bufferFeedsHeadwaters', when: function(s) { var c = _wcById(s, 'forestBuffer'); return !!c && c.quality > 70; }, apply: function(s) { var h = _wcById(s, 'headwaterStreams'); if (h) h.quality = Math.min(100, h.quality + 4); }, },
    { id: 'beaverHelpsFloodplain', when: function(s) { var c = _wcById(s, 'floodplainWetlands'); return !!c && c.quality > 60; }, apply: function(s) { var m = _wcById(s, 'riverMainstem'); if (m) { m.quality = Math.min(100, m.quality + 3); m.connectivity = Math.min(100, m.connectivity + 2); } }, },
    { id: 'agCleansUp', when: function(s) { var c = _wcById(s, 'agriculturalWatershed'); return !!c && c.quality > 60; }, apply: function(s) { var m = _wcById(s, 'riverMainstem'); if (m) m.quality = Math.min(100, m.quality + 4); }, },
    { id: 'runRestoration', when: function(s) { var m = _wcById(s, 'riverMainstem'); var b = _wcById(s, 'forestBuffer'); return !!m && !!b && m.connectivity > 60 && b.quality > 60; }, apply: function(s) { s.forEach(function(c) { c.support = Math.min(100, c.support + 2); }); }, }
  ];

// Original stem_lab/stem_tool_watercycle.js:1333
var STEWARD_CASCADE_HINTS = [
    { id: 'bufferFeedsHeadwaters', comp: 'forestBuffer', field: 'quality', threshold: 70,
      
      },
    { id: 'beaverHelpsFloodplain', comp: 'floodplainWetlands', field: 'quality', threshold: 60,
      
      },
    { id: 'agCleansUp', comp: 'agriculturalWatershed', field: 'quality', threshold: 60,
      
      },
    { id: 'runRestoration', comp: 'riverMainstem', field: 'connectivity', threshold: 60,
      
      }
  ];

// Original stem_lab/stem_tool_watercycle.js:1348
var STEWARD_DIFFICULTIES = {
    volunteer:   { id: 'volunteer',   hoursPerYear: 24, eventSkip: 0.3, severity: 0.8, },
    coordinator: { id: 'coordinator', hoursPerYear: 18, eventSkip: 0,   severity: 1.0, },
    director:    { id: 'director',    hoursPerYear: 14, eventSkip: 0,   severity: 1.4, }
  };

// Original stem_lab/stem_tool_watercycle.js:1357
function wcStewardCopy(tFn) {
    var t = _wcTBox(tFn).t;
    return {
      ev: {
        majorFlood_name: t('stem.watercycle.sw_ev_majorFlood_name', 'Major flood'),
        // Accuracy audit 2026-11-24: event sentences checked against each apply() by running it (tests/watercycle_watershed_
        // facts_2026_11_24.test.js). USGS 100-year flood page: "The recurrence interval is based on the probability that the
        // given event will be equaled or exceeded in any given year". Model: buffers under 65 lose quality, wetlands gain.
        majorFlood_desc: t('stem.watercycle.sw_ev_majorFlood_desc_v2', 'A 10-year flood (a flood this big has about a 1-in-10 chance each year) scoured stream banks and washed soil downstream. Weak forest buffers (under 65 quality in this game) lost ground, while floodplain wetlands soaked up water.'),
        drought_name: t('stem.watercycle.sw_ev_drought_name', 'Drought year'),
        // USGS drought page: drought "reduces streamflows, raises water temperatures, and stresses fish populations, particularly
        // cold-water species like trout." Model: headwaters and mainstem quality drop.
        drought_desc: t('stem.watercycle.sw_ev_drought_desc_v2', 'Low summer flows warmed the streams and left less water to dilute pollution. Cold-water fish like brook trout were stressed, so headwater and mainstem quality dropped.'),
        sewageRelease_name: t('stem.watercycle.sw_ev_sewageRelease_name', 'Sewage discharge'),
        // EPA CSO page (epa.gov/npdes/combined-sewer-overflows-csos): "When that happens, untreated stormwater and wastewater flows
        // into nearby waterbodies." Model: mainstem AND suburban quality drop (the old text named only the mainstem).
        sewageRelease_desc: t('stem.watercycle.sw_ev_sewageRelease_desc_v2', 'A heavy storm sent more water into the sewer pipes than they could hold, and untreated wastewater overflowed into the river. Mainstem and town-stream quality drop.'),
        algalBloom_name: t('stem.watercycle.sw_ev_algalBloom_name', 'Cyanobacteria bloom'),
        // Maine DEP algal blooms: "High levels of nutrients such as phosphorus and nitrogen are often necessary for HAB formation".
        // Model: farm quality drops and support rises everywhere; the support rise is a game rule, labelled as one.
        algalBloom_desc: t('stem.watercycle.sw_ev_algalBloom_desc_v2', 'Phosphorus and nitrogen washed off fields, lawns and roads fed a cyanobacteria (blue-green algae) bloom, and swim beaches closed. Farm-area quality drops. In this game, the closures also make people more willing to support watershed work.'),
        volunteerSurge_name: t('stem.watercycle.sw_ev_volunteerSurge_name', 'Volunteer surge'),
        volunteerSurge_desc: t('stem.watercycle.sw_ev_volunteerSurge_desc', 'A successful River Day brought 200+ volunteers. Citizen monitoring + cleanup boost across the board.'),
        farmSold_name: t('stem.watercycle.sw_ev_farmSold_name', 'Farm sold for development'),
        // Model: farm quality and suburban quality both drop; not a full reset of earlier gains (old "BMP gains on that land reset").
        farmSold_desc: t('stem.watercycle.sw_ev_farmSold_desc_v2', 'A family dairy farm was sold to a housing developer. Some of the farm\'s runoff protections are lost, and the new roofs and roads add runoff downstream.'),
        salmonReturn_name: t('stem.watercycle.sw_ev_salmonReturn_name_v2', 'Sea-run fish return'),
        // NOAA salmon spotlight: the GOM DPS "was initially listed as an endangered species in 2000"; "the average number of salmon
        // returning to GOM rivers annually is only around 1,200." _v3, not Field Journeys' _v2: the bigger support rise needs
        // connectivityBoosts >= 1, which dam removal AND fish passage both add (applyStewardTech), so both are named.
        salmonReturn_desc: t('stem.watercycle.sw_ev_salmonReturn_desc_v3', 'Alewives and a few Atlantic salmon were counted coming up the river. Alewives can return by the millions, but Maine\'s Atlantic salmon are endangered, with only about 1,200 adults returning in an average year, so each one is news. In this game, support rises more if you already removed a dam or built fish passage.'),
        beaverExpand_name: t('stem.watercycle.sw_ev_beaverExpand_name', 'Beaver complex expands'),
        beaverExpand_desc: t('stem.watercycle.sw_ev_beaverExpand_desc', 'Beavers expanded their territory and built three new dam complexes in the floodplain.'),
        fundingBump_name: t('stem.watercycle.sw_ev_fundingBump_name', 'EPA / FEMA grant'),
        fundingBump_desc: t('stem.watercycle.sw_ev_fundingBump_desc', 'A federal grant lands. Stewardship hours next year will be +5.'),
        erosionEvent_name: t('stem.watercycle.sw_ev_erosionEvent_name', 'Major bank erosion'),
        erosionEvent_desc: t('stem.watercycle.sw_ev_erosionEvent_desc', 'A bend in the river undercut a road shoulder. Public attention focuses on streambank stabilization.'),
      },
      tech: {
        bufferPlant_desc: t('stem.watercycle.sw_tech_bufferPlant_desc', 'Plant native trees and shrubs along stream banks. Slow buildup that pays off in shade, bank stability, and nutrient filtering for decades.'),
        beaverDamAnalog_desc: t('stem.watercycle.sw_tech_beaverDamAnalog_desc', 'Build a low-cost wood-and-stone structure that mimics beaver dam function. Encourages real beaver recolonization. Restores wet meadow conditions.'),
        damRemoval_desc: t('stem.watercycle.sw_tech_damRemoval_desc', 'Remove or breach a barrier dam. Huge connectivity gain. Politically expensive: some landowners and recreational users will be upset.'),
        fishPassage_desc: t('stem.watercycle.sw_tech_fishPassage_desc', 'Build a fish ladder or nature-like bypass around a barrier. Cheaper than dam removal and politically easier, but less effective for some species.'),
        bmpOutreach_desc: t('stem.watercycle.sw_tech_bmpOutreach_desc', 'Work with farmers on Best Management Practices: cover crops, livestock fencing, manure storage, buffer easements. Real Maine programs.'),
        // Accuracy audit 2026-11-24: "the single highest-impact" was an unsourced real-world ranking; in the game it is the biggest
        // watershed-wide action (STEWARD_TECHNIQUES easement).
        easement_desc: t('stem.watercycle.sw_tech_easement_desc_v2', 'Pay a landowner to protect a stream-side or upland parcel for good. In this game it is the biggest and most expensive watershed-wide action.'),
        stormwater_desc: t('stem.watercycle.sw_tech_stormwater_desc', 'Install rain gardens, swales, permeable pavement, or detention basins in developed areas. Slows and filters stormwater pulses.'),
        citizenScience_desc: t('stem.watercycle.sw_tech_citizenScience_desc', 'Train volunteer water-quality monitors. Slow but builds long-term community support and detects problems early.'),
        publicEd_desc: t('stem.watercycle.sw_tech_publicEd_desc', 'Watershed festivals, school programs, paddle events. Build community ownership of the watershed.'),
        rest_desc: t('stem.watercycle.sw_tech_rest_desc', 'No active intervention this year. Some natural recovery; some drift.'),
      },
      fb: {
        bufferFeedsHeadwaters_msg: t('stem.watercycle.sw_fb_bufferFeedsHeadwaters_msg', 'Healthy forest buffers cooled and cleaned headwater streams.'),
        // Plainer words; "attenuated" replaced. Rule: wetlands over 60 raise mainstem quality.
        beaverHelpsFloodplain_msg: t('stem.watercycle.sw_fb_beaverHelpsFloodplain_msg_v2', 'Beaver wetlands slowed flood water and let soil settle out, so the mainstem got cleaner.'),
        agCleansUp_msg: t('stem.watercycle.sw_fb_agCleansUp_msg', 'Lower agricultural runoff cleaned up the river mainstem.'),
        // "documented" implied real survey data, but this is the game's own rule (support rises in every component).
        runRestoration_msg: t('stem.watercycle.sw_fb_runRestoration_msg_v2', 'A connected, shaded mainstem lets sea-run fish (fish that grow up in the ocean and swim upriver to spawn) reach good habitat. In this game, that raises support everywhere.'),
      },
      hint: {
        // Old hint said cold water "flowed downhill into the headwaters"; headwaters are the TOP of the watershed.
        bufferFeedsHeadwaters_fired: t('stem.watercycle.sw_hint_bufferFeedsHeadwaters_fired_v2', 'Your forest buffers crossed 70 quality. Trees along the headwater streams shade and filter them, so headwater quality rises too.'),
        beaverHelpsFloodplain_fired: t('stem.watercycle.sw_hint_beaverHelpsFloodplain_fired', 'Your floodplain wetlands crossed 60% — beaver-built storage slowed the flood pulses and let sediment settle, improving mainstem water quality downstream.'),
        agCleansUp_fired: t('stem.watercycle.sw_hint_agCleansUp_fired', 'Farm runoff dropped enough (agricultural quality over 60) that the mainstem cleaned up on its own — less nitrogen, phosphorus, and sediment reaching the river.'),
        runRestoration_fired: t('stem.watercycle.sw_hint_runRestoration_fired_v2', 'A connected, shaded mainstem (connectivity over 60, with buffers over 60 quality) lets sea-run fish reach good habitat. In this game, support rose in every part of the watershed.'),
        // Near-hints show for values within 8 under the threshold (stewardYearDebrief) and the rule needs MORE than the
        // threshold, so one action is not always enough (buffer at 62 + 8 = 70; farms at 52 or 53 + 7 stay at or under 60).
        // They now state each action's step size; tests pin it to STEWARD_TECHNIQUES.
        bufferFeedsHeadwaters_near: t('stem.watercycle.sw_hint_bufferFeedsHeadwaters_near_v2', 'Forest-buffer quality is at {v}. Each riparian buffer planting adds 8. Get it past 70 and it will cool and clean the headwaters every year after.'),
        beaverHelpsFloodplain_near: t('stem.watercycle.sw_hint_beaverHelpsFloodplain_near', 'Floodplain wetlands sit at {v}. A single Beaver Dam Analog would push past 60 and start cleaning the mainstem for you.'),
        agCleansUp_near: t('stem.watercycle.sw_hint_agCleansUp_near_v2', 'Agricultural quality is {v}. BMP outreach is cheap (4 hours) and adds 7 each time. Get it past 60 and the mainstem cleans up through the runoff feedback.'),
        runRestoration_near: t('stem.watercycle.sw_hint_runRestoration_near', 'Mainstem connectivity is {v}. Cross 60 with buffers already healthy and you unlock fish returns plus a support boost watershed-wide.'),
      },
      diff: {
        volunteer_label: t('stem.watercycle.sw_diff_volunteer_label', 'New Volunteer'),
        coordinator_label: t('stem.watercycle.sw_diff_coordinator_label', 'Watershed Coordinator'),
        director_label: t('stem.watercycle.sw_diff_director_label', 'Watershed Director'),
        volunteer_desc: t('stem.watercycle.sw_diff_volunteer_desc', '24 hours / year, gentler events. For first runs.'),
        coordinator_desc: t('stem.watercycle.sw_diff_coordinator_desc', '18 hours / year, standard events. Default.'),
        director_desc: t('stem.watercycle.sw_diff_director_desc', '14 hours / year, harsher events. Real constraint.'),
      },
    };
  }

// Original stem_lab/stem_tool_watercycle.js:1446
function applyStewardCopy(t) {
    // The load-time seed below runs before `var _wcT` has been assigned (var
    // hoists the declaration, not the value), and callers may reasonably pass
    // nothing. Fall back to the reviewed English rather than throwing.
    if (typeof t !== 'function') t = function (key, fallback) { return fallback == null ? key : fallback; };
    var copy = wcStewardCopy(t);
    STEWARD_EVENTS.forEach(function (item) {
      if (copy.ev[item.id + '_name'] != null) item.name = copy.ev[item.id + '_name'];
      if (copy.ev[item.id + '_desc'] != null) item.desc = copy.ev[item.id + '_desc'];
    });
    STEWARD_TECHNIQUES.forEach(function (item) {
      if (copy.tech[item.id + '_desc'] != null) item.desc = copy.tech[item.id + '_desc'];
    });
    STEWARD_FEEDBACK_RULES.forEach(function (rule) {
      if (copy.fb[rule.id + '_msg'] != null) rule.msg = copy.fb[rule.id + '_msg'];
    });
    STEWARD_CASCADE_HINTS.forEach(function (hint) {
      if (copy.hint[hint.id + '_fired'] != null) hint.fired = copy.hint[hint.id + '_fired'];
      if (copy.hint[hint.id + '_near'] != null) hint.near = copy.hint[hint.id + '_near'];
    });
    Object.keys(STEWARD_DIFFICULTIES).forEach(function (key) {
      var d = STEWARD_DIFFICULTIES[key];
      if (copy.diff[d.id + '_label'] != null) d.label = copy.diff[d.id + '_label'];
      if (copy.diff[d.id + '_desc'] != null) d.desc = copy.diff[d.id + '_desc'];
    });
  }

// Original stem_lab/stem_tool_watercycle.js:1477
function defaultStewardState() {
    var diff = STEWARD_DIFFICULTIES.coordinator;
    return {
      phase: 'setup',
      year: 1,
      maxYears: 10,
      difficulty: diff.id,
      hoursPerYear: diff.hoursPerYear,
      hoursLeft: diff.hoursPerYear,
      components: MAINE_WATERSHED_COMPONENTS.map(function(c) { return Object.assign({ id: c.id }, c.defaultState); }),
      yearActions: [],
      yearStart: null,
      decisionPreview: null,
      yearLog: [],
      lastEvent: null,
      cascadesFiredThisYear: [],
      finalOutcome: null,
      connectivityBoosts: 0,
      fundingBonusNextYear: 0,
      deepDiveComponent: null,
      firstTipDismissed: false,
      seed: 'steward-' + (new Date()).getFullYear() + (new Date()).getMonth() + (new Date()).getDate() + '-' + Math.floor(Math.random() * 9999)
    };
  }

// Original stem_lab/stem_tool_watercycle.js:1507
var _wcT = function (key, fallback) { return fallback == null ? key : fallback; };

// Original stem_lab/stem_tool_watercycle.js:1508
var _wcLocalizedCache = null;

// Original stem_lab/stem_tool_watercycle.js:1509
var _wcLocalizedFor = null;

// Original stem_lab/stem_tool_watercycle.js:1511
function watershedComponents() {
    // ctx.t is rebuilt every render, so identity comparison rebuilds the cache
    // exactly once per render rather than once per lookup.
    if (_wcLocalizedCache && _wcLocalizedFor === _wcT) return _wcLocalizedCache;
    _wcLocalizedFor = _wcT;
    _wcLocalizedCache = localizeWatershedComponents(_wcT);
    return _wcLocalizedCache;
  }

// Original stem_lab/stem_tool_watercycle.js:1788
function getWatershedComponent(id) {
    var list = watershedComponents();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

// Original stem_lab/stem_tool_watercycle.js:1794
function stewardRng(seed, year, purpose) {
    var s = (seed || 'default') + ':' + year + ':' + purpose;
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return function() {
      h |= 0; h = (h + 0x6D2B79F5) | 0;
      var t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

// Original stem_lab/stem_tool_watercycle.js:3355
function stewardClamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// Original stem_lab/stem_tool_watercycle.js:8991
function startStewardCampaign(opts) {
            opts = opts || {};
            var fresh = defaultStewardState();
            var diffId = opts.difficulty || steward.difficulty || 'coordinator';
            var diff = STEWARD_DIFFICULTIES[diffId] || STEWARD_DIFFICULTIES.coordinator;
            fresh.phase = 'year';
            fresh.difficulty = diff.id;
            fresh.hoursPerYear = diff.hoursPerYear;
            fresh.hoursLeft = diff.hoursPerYear;
            fresh.yearStart = fresh.components.map(function(c) { return Object.assign({}, c); });
            if (opts.seed) fresh.seed = opts.seed;
            setSteward(fresh);
            if (addToast) addToast('💧 Watershed Steward begins. Year 1 of 10 on ' + diff.label + '.', 'success');
            awardStemXP && awardStemXP('steward_start', 10, 'Watershed campaign begins');
            if (typeof announceToSR === 'function') announceToSR('Watershed Steward started on ' + diff.label + '. Year 1 of 10. ' + diff.hoursPerYear + ' hours.');
          }

// Original stem_lab/stem_tool_watercycle.js:9009
function applyStewardTech(techId, componentId, previewOnly) {
            var tech = STEWARD_TECHNIQUES.find(function(techItem) { return techItem.id === techId; });
            if (!tech) return;
            var reason = steward.phase !== 'year' ? t('stem.watercycle.steward_decision_begin_year', 'Begin a campaign year to use this action.') : steward.hoursLeft < tech.hours ? t('stem.watercycle.steward_decision_insufficient', 'Not enough stewardship hours left.') : '';
            if (tech.appliesTo !== 'any' && componentId && tech.appliesTo.indexOf(componentId) < 0) {
              reason = tech.name + ' does not apply to that component.';
            }
            if (tech.appliesTo !== 'any' && (!componentId || !steward.components.some(function(c) { return c.id === componentId; }))) reason = t('stem.watercycle.steward_decision_choose_component', 'Choose an eligible watershed component.');
            var newComps = steward.components.map(function(c) {
              if (componentId && c.id !== componentId && tech.appliesTo !== 'any') return c;
              if (!componentId && tech.appliesTo !== 'any') return c;
              var nc = Object.assign({}, c);
              if (tech.effects.quality) nc.quality = stewardClamp(nc.quality + tech.effects.quality, 0, 100);
              if (tech.effects.connectivity) nc.connectivity = stewardClamp(nc.connectivity + tech.effects.connectivity, 0, 100);
              if (tech.effects.support !== undefined) nc.support = stewardClamp(nc.support + tech.effects.support, 0, 100);
              return nc;
            });
            var targetName = componentId ? (getWatershedComponent(componentId) ? getWatershedComponent(componentId).name : componentId) : 'Watershed-wide';
            var before = steward.components.map(function(c) { return Object.assign({}, c); });
            var decision = { tech: tech, target: targetName, before: before, after: newComps, hoursAfter: steward.hoursLeft - tech.hours, canApply: !reason, reason: reason };
            if (previewOnly) return decision;
            if (reason) { if (addToast) addToast(reason, 'warn'); return; }
            var actionLog = { tech: tech.name, techId: techId, target: targetName, targetId: componentId || null, hours: tech.hours, before: before, after: newComps.map(function(c) { return Object.assign({}, c); }) };
            var patch = { components: newComps, hoursLeft: decision.hoursAfter, yearActions: steward.yearActions.concat([actionLog]), decisionPreview: null };
            if (!steward.yearStart && !steward.yearActions.length) patch.yearStart = before;
            if (techId === 'damRemoval' || techId === 'fishPassage') patch.connectivityBoosts = (steward.connectivityBoosts || 0) + 1;
            setSteward(patch);
            if (typeof announceToSR === 'function') announceToSR(tech.name + ' applied. ' + (steward.hoursLeft - tech.hours) + ' hours left.');
          }

// Original stem_lab/stem_tool_watercycle.js:9039
function endStewardYear() {
            var pre = steward.components.map(function(c) { return Object.assign({}, c); });

            // Natural drift: components with high quality slowly grow, low quality slowly decay
            var drifted = steward.components.map(function(c) {
              var nc = Object.assign({}, c);
              if (nc.quality > 70) nc.quality = stewardClamp(nc.quality + 1, 0, 100);
              else if (nc.quality < 35) nc.quality = stewardClamp(nc.quality - 2, 0, 100);
              nc.support = stewardClamp(nc.support + (nc.support < 50 ? 1 : -1), 0, 100);
              return nc;
            });
            var annualStages = [{ id: 'actions', label: t('stem.watercycle.steward_decision_after_actions', 'After your actions'), components: pre }, { id: 'drift', label: t('stem.watercycle.steward_decision_routine', 'Routine yearly change'), components: drifted.map(function(c) { return Object.assign({}, c); }) }];

            // Seeded event
            var diff = STEWARD_DIFFICULTIES[steward.difficulty || 'coordinator'];
            var skipRng = stewardRng(steward.seed, steward.year, 'skip');
            var pickRng = stewardRng(steward.seed, steward.year, 'pick');
            var ev;
            if (skipRng() < (diff.eventSkip || 0)) {
              ev = { id: 'quietYear', name: t('stem.watercycle.a_quiet_year', 'A Quiet Year'), icon: '🌤️', desc: t('stem.watercycle.no_major_event_routine_fieldwork_stead', 'No major event. Routine fieldwork, steady progress.'), apply: function() {} };
            } else {
              ev = STEWARD_EVENTS[Math.floor(pickRng() * STEWARD_EVENTS.length)];
            }
            var eventState = { fundingBonusNextYear: steward.fundingBonusNextYear || 0, connectivityBoosts: steward.connectivityBoosts || 0 };
            ev.apply(drifted, eventState);
            annualStages.push({ id: 'event', label: ev.name || t('stem.watercycle.steward_decision_event', 'Yearly event'), components: drifted.map(function(c) { return Object.assign({}, c); }) });
            // Severity scaling
            var sev = diff.severity || 1;
            if (sev !== 1) {
              for (var di = 0; di < drifted.length; di++) {
                var sp = drifted[di]; var pr = pre[di];
                sp.quality = stewardClamp(pr.quality + (sp.quality - pr.quality) * sev, 0, 100);
                sp.connectivity = stewardClamp(pr.connectivity + (sp.connectivity - pr.connectivity) * sev, 0, 100);
                sp.support = stewardClamp(pr.support + (sp.support - pr.support) * sev, 0, 100);
              }
            }

            annualStages.push({ id: 'difficulty', label: t('stem.watercycle.steward_decision_difficulty', 'Difficulty adjustment'), components: drifted.map(function(c) { return Object.assign({}, c); }) });

            // Cascade rules
            var fired = [];
            STEWARD_FEEDBACK_RULES.forEach(function(rule) {
              if (rule.when(drifted)) { rule.apply(drifted); fired.push({ id: rule.id, msg: rule.msg }); }
            });
            annualStages.push({ id: 'cascade', label: t('stem.watercycle.steward_decision_connected', 'Connected watershed effects'), components: drifted.map(function(c) { return Object.assign({}, c); }) });

            var snap = {
              year: steward.year, eventId: ev.id, event: ev.name, eventIcon: ev.icon, eventDesc: ev.desc,
              pre: pre, post: drifted.map(function(c) { return Object.assign({}, c); }),
              yearStart: steward.yearStart ? steward.yearStart.map(function(c) { return Object.assign({}, c); }) : null,
              stages: annualStages,
              actions: steward.yearActions.slice(), cascades: fired
            };

            setSteward({
              phase: 'review',
              decisionPreview: null,
              components: drifted,
              lastEvent: ev,
              cascadesFiredThisYear: fired,
              yearLog: steward.yearLog.concat([snap]),
              fundingBonusNextYear: eventState.fundingBonusNextYear || 0
            });
            if (typeof announceToSR === 'function') announceToSR('Year ' + steward.year + ' complete. Event: ' + ev.name + '.');
          }

// Original stem_lab/stem_tool_watercycle.js:9105
function advanceFromStewardReview() {
            if (steward.year >= steward.maxYears) {
              // Final outcome
              var avgQ = Math.round(steward.components.reduce(function(a, c) { return a + c.quality; }, 0) / steward.components.length);
              var componentsAt75 = steward.components.filter(function(c) { return c.quality >= 75; }).length;
              var connectivityBoosts = steward.connectivityBoosts || 0;
              var outcome;
              if (componentsAt75 >= 4 && connectivityBoosts >= 1 && avgQ >= 70) outcome = { tier: 'recovery', label: t('stem.watercycle.watershed_recovery', 'Watershed Recovery'), color: '#16a34a', icon: '🏆', desc: t('stem.watercycle.the_watershed_is_healing_across_the_bo', 'The watershed is healing across the board. Headwaters are cold and clean. The mainstem carries fish again. Beaver wetlands are doing the floodplain work. This is what watershed-scale recovery looks like when timing and community come together.') };
              else if (componentsAt75 >= 3 && avgQ >= 62) outcome = { tier: 'recovering', label: t('stem.watercycle.recovering_watershed', 'Recovering Watershed'), color: '#22c55e', icon: '🌊', desc: t('stem.watercycle.most_components_are_improving_a_few_st', 'Most components are improving. A few still need work. The trajectory is good and the community is engaged.') };
              else if (componentsAt75 >= 2 || avgQ >= 55) outcome = { tier: 'mixed', label: t('stem.watercycle.mixed_recovery', 'Mixed Recovery'), color: '#f59e0b', icon: '🍃', desc: t('stem.watercycle.some_wins_some_gaps_real_watershed_wor', 'Some wins, some gaps. Real watershed work is rarely uniform; some pieces improved while others stalled.') };
              else outcome = { tier: 'slipping', label: t('stem.watercycle.slipping_watershed', 'Slipping Watershed'), color: '#ef4444', icon: '⚠️', desc: t('stem.watercycle.average_quality_is_low_and_few_compone', 'Average quality is low and few components reached recovery thresholds. This is how watersheds degrade quietly when stewardship cannot keep up with pressures.') };
              var success = (outcome.tier === 'recovery' || outcome.tier === 'recovering');
              var nextState = Object.assign({}, d, { campaignSuccess: success });
              setSteward({ phase: 'debrief', finalOutcome: outcome, componentsAt75: componentsAt75 });
              upd('campaignSuccess', success);
              if (typeof announceToSR === 'function') announceToSR('Campaign complete. Final outcome: ' + outcome.label + '. ' + outcome.desc);
              awardStemXP && awardStemXP('steward_complete', 50, outcome.label);
              setTimeout(function() { checkWaterCycleChallenges(nextState); }, 50);
            } else {
              setSteward({
                phase: 'year', year: steward.year + 1,
                hoursLeft: steward.hoursPerYear + (steward.fundingBonusNextYear || 0),
                fundingBonusNextYear: 0,
                yearActions: [], lastEvent: null, decisionPreview: null,
                yearStart: steward.components.map(function(c) { return Object.assign({}, c); })
              });
              if (typeof announceToSR === 'function') announceToSR('Year ' + (steward.year + 1) + ' begins.');
            }
          }
applyStewardCopy(t);
const copy = value => JSON.parse(JSON.stringify(value));
return {
  components: copy(watershedComponents()), techniques: copy(STEWARD_TECHNIQUES), difficulties: copy(STEWARD_DIFFICULTIES),
  start: opts => { steward = defaultStewardState(); startStewardCampaign(opts); return copy(steward); },
  apply: (state, tech, target) => { steward = copy(state); applyStewardTech(tech, target); return copy(steward); },
  endYear: state => { steward = copy(state); endStewardYear(); return copy(steward); },
  continue: state => { steward = copy(state); advanceFromStewardReview(); return copy(steward); }
};
}
