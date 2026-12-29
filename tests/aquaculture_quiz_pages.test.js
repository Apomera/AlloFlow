// After a wrong answer the lab says "Look for the answer on this page". So every page a question points to must hold the answer.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createLab } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
let H;
beforeAll(async () => { H = await lab.mount('home'); });
afterAll(() => lab.unmount());

// Labs are left out: a learner finds the answer there by doing, not by reading.
const LABS = ['closuredesk', 'rightofway', 'musseldeep'];
// Words of the question → words the page needs.
const NEEDS = {
  'What does "LPA"': /Limited Purpose Aquaculture/i, 'What is aquaculture?': /aquaculture (is|means)|farming (in|of) (the )?(water|fish|sea)|(growing|raising|farming)[^.]{0,40}(fish|shellfish|water)/i,
  'need no added feed': /(no|without|don.t need|zero)[^.]{0,25}(feed|fed)|filter[- ]feed|unfed/i, 'What is biofouling': /fouling/i, 'What is "spat"': /spat\b/i, 'what is a dropper': /dropper/i, 'shellfish midden': /midden|shell heap/i,
  'NOT one of the Wabanaki': /Penobscot, Passamaquoddy, Maliseet/, 'About how long do blue mussels': /mussel[\s\S]{0,400}(18|12|24|15)[^.]{0,20}(mo|month)|mussel[\s\S]{0,300}(1-2|1 to 2|1.5|2) ?year/i, 'carrying capacity': /carrying capacity: the most stock/i,
  'hold on to a rope': /byss/i, 'eyespots and a foot': /eyed|eyespot|settle|setting/i, 'Why is "cultch"': /cultch/i, 'remote setting': /remote[- ]set/i, 'What does a FLUPSY': /FLUPSY/, 'triploid': /triploid/i, 'wild-set seed and hatchery': /wild-set seed/i,
  'sugar kelp season': /(fall|autumn|october|november|winter)[\s\S]{0,400}(spring|april|may)|(spring|april|may)[\s\S]{0,400}(fall|autumn|october|november)/i, 'spat fall': /called a spat fall/i, 'toward 15': /toward 15°C, growth slows, the blades wear away/i,
  'Damariscotta River good': /salt level is steady/i, 'low pH matter': /pH[\s\S]{0,200}shell/i, 'warming in 2004': /99%/, 'phytoplankton bloom': /tiny drifting algae is called a bloom/i, 'green crabs': /green crab/i, 'heat wave': /oxygen/i, 'remove nitrogen': /nitrogen/i,
  'low-carbon foods': /feed/i, 'Black sea bass': /black sea bass/i, 'same total ammonia': /ammonia[\s\S]{0,400}pH|pH[\s\S]{0,400}ammonia/i, 'because of red tide': /reopen|closure|closed/i, 'Does cooking make': /cook/i, 'depuration': /depurat/i,
  'You harvested there yesterday': /(hold|set|keep)[^.]{0,60}(apart|aside|separate|back|it|product)|do not sell/i, 'shellfish tag': /\btags?\b/i, 'control Vibrio': /vibrio[\s\S]{0,400}(ice|cool|chill|cold|temperature|°)/i, 'not eat raw oysters': /liver|immune/i, 'Sea squirts': /(air[- ]?dry|desiccat|drying|dry out|out of the water|air exposure)/i,
  'Conditionally Approved': /conditional[\s\S]{0,200}(rain|open|clos|when|except|event)/i, 'moving oysters to another': /(permit|permission|approval)[^.]{0,160}(mov|transfer)|(mov|transfer)[^.]{0,160}(permit|permission|approval)/i, 'red cone-shaped': /red[\s\S]{0,60}right|starboard/i, 'keep a green buoy': /green/i, 'MAYDAY on Channel': /hear a MAYDAY[^.]*listen/i,
  'dead engine': /pan-?pan/i, 'wear a PFD': /cold (water|shock)/i, 'fall into cold water': /cold shock|breath|gasp/i, 'other boat is not turning': /stand-on|hold[^.]{0,60}course|collision/i, 'Fog rolls in': /fog|visibility/i, 'set an anchor': /scope|anchor/i,
  'How many high tides': /two high tides/i, 'largest size for a standard': /100 acres/i, 'take part in an LPA': /(notif|told|comment)/i, 'speak at a public hearing': /public|testif|speak/i, 'abutter or riparian': /abutter|riparian/i,
  'year one': /year (1|one)|first (harvest|sale|year)|18-24|18 to 24/i, 'selling oysters straight': /more work/i, 'Which step belongs to a standard': /hearing/i, '2025 farm harvest': /24\.3|\$24/i, 'recent salmon harvest': /few (producers|companies|growers)/i,
  'Working Waterfront Access': /Working Waterfront Access|access protection/i, 'example of IMTA': /salmon[\s\S]{0,200}(kelp|mussel)/i, 'NERACOOS': /NERACOOS/i, 'like Atlantic Sea Farms': /Atlantic Sea Farms/i, 'hatchery technician': /hatchery tech/i,
  'Penobscot River Restoration': /two dams|removed (two|2)|dams/i, 'soft-shell clams': /clam committees? set local rules/i, 'tribally led': /triba/i, 'Whole Oceans': /Whole Oceans/i, 'right whales': /right whale|entangle/i, "world's farmed seafood": /Asia|China/i
};

describe('Quiz questions and their pages', () => {
  it('has a rule for every question, so a new question cannot slip through', () => {
    H.quizQuestions.forEach((item) => expect(Object.keys(NEEDS).filter((key) => item.q.includes(key)), item.q).toHaveLength(1));
    expect(Object.keys(NEEDS)).toHaveLength(H.quizQuestions.length);
  });
  it('finds the answer on every page it sends the learner to', () => {
    const gaps = [];
    H.quizQuestions.forEach((item) => { const key = Object.keys(NEEDS).find((words) => item.q.includes(words)); item.pages.filter((id) => !LABS.includes(id)).forEach((id) => { if (!NEEDS[key].test(H.pageText(id))) gaps.push(item.q + ' → ' + id); }); });
    expect(gaps).toEqual([]);
  });
  it('sends the learner to a page they can read first, not straight into a lab', () => {
    H.quizQuestions.forEach((item) => expect(LABS, item.q).not.toContain(item.pages[0]));
  });
});
