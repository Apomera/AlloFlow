// AlloPedia — K–3 Visual Nonfiction Explorer Data & Printable Mini Fact Sheet Builder
// 40 curated Grade K–2 nonfiction articles across 5 visual categories (8 per category),
// each with 5 PebbleGo-style read-aloud tabs, interactive kid-friendly glossary words,
// hands-on classroom prompt, 1-click elementary citation, and zero-script printable Mini Fact Sheet.
// Zero AI, zero accounts, zero external network requests.
(function (root) {
  'use strict';

  var VERSION = 1;

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var CATEGORIES = [
    { id: 'animals', title: 'Animals', icon: '🦁', accent: 'emerald', subtitle: 'Discover wild creatures, habitats, and life cycles' },
    { id: 'maine', title: 'Maine & Local Places', icon: '🦞', accent: 'sky', subtitle: 'Explore Casco Bay, moose, lighthouses, and pine forests' },
    { id: 'science', title: 'Science & Weather', icon: '⛅', accent: 'amber', subtitle: 'See how clouds, magnets, seasons, and machines work' },
    { id: 'biographies', title: 'Inspiring People', icon: '🌟', accent: 'purple', subtitle: 'Meet scientists, leaders, and helpers from history' },
    { id: 'communities', title: 'Communities & Helpers', icon: '🏘️', accent: 'rose', subtitle: 'Learn how neighbors keep towns and cities running' }
  ];

  function makeArticle(def) {
    return {
      id: def.id,
      category: def.category,
      title: def.title,
      lexileBand: def.lexileBand || 'K–2',
      icon: def.icon,
      altText: def.altText,
      tabs: [
        { id: 'overview', label: def.tabLabels ? def.tabLabels[0] : 'Overview', text: def.tabs[0] },
        { id: 'place', label: def.tabLabels ? def.tabLabels[1] : 'Habitat', text: def.tabs[1] },
        { id: 'action', label: def.tabLabels ? def.tabLabels[2] : 'Food', text: def.tabs[2] },
        { id: 'timeline', label: def.tabLabels ? def.tabLabels[3] : 'Life Cycle', text: def.tabs[3] },
        { id: 'facts', label: def.tabLabels ? def.tabLabels[4] : 'Fun Facts', text: def.tabs[4] }
      ],
      glossary: def.glossary,
      handsOnActivity: def.handsOnActivity
    };
  }

  var ANIMAL_TABS = ['Body', 'Habitat', 'Food', 'Life Cycle', 'Fun Facts'];
  var PLACE_TABS = ['What It Is', 'Where It Is', 'How It Works', 'Through the Year', 'Fun Facts'];
  var SCIENCE_TABS = ['What It Is', 'Where We See It', 'How It Works', 'How It Changes', 'Fun Facts'];
  var BIO_TABS = ['Early Life', 'Big Work', 'Challenges', 'Legacy', 'Fun Facts'];
  var COMM_TABS = ['What They Do', 'Where They Work', 'Tools Used', 'How They Help', 'Fun Facts'];

  var ARTICLES = [
    // ==================== 1. ANIMALS (8) ====================
    makeArticle({
      id: 'sea-otter', category: 'animals', title: 'Sea Otter', lexileBand: 'K–1', icon: '🦦',
      altText: 'Illustration icon of a floating sea otter', tabLabels: ANIMAL_TABS,
      tabs: [
        'Sea otters are furry marine mammals. They have thick fur that traps warm air. Their webbed back feet work like flippers in cold water.',
        'Sea otters live along rocky ocean coasts in the northern Pacific. They rest in floating kelp forests. Kelp leaves act like green blankets.',
        'Sea otters dive to find sea urchins, clams, and crabs. They float on their backs and use a flat rock as a tool to crack open hard shells.',
        'A baby sea otter is called a pup. Pups float right on their mother’s chest while she grooms their fluffy fur. Pups learn to swim and dive within months.',
        'Sea otters sometimes hold paws while sleeping so waves do not drift them apart. They also have a small pouch of skin under each arm to hold favorite rocks.'
      ],
      glossary: [
        { word: 'mammal', definition: 'A warm-blooded animal with fur or hair that feeds milk to its babies.' },
        { word: 'kelp', definition: 'Tall brown seaweed that grows like an underwater forest.' },
        { word: 'webbed', definition: 'Toes joined by skin to help an animal swim faster.' }
      ],
      handsOnActivity: 'Draw a sea otter floating on its back and label its flippers, fur, and shell-cracking rock.'
    }),
    makeArticle({
      id: 'monarch-butterfly', category: 'animals', title: 'Monarch Butterfly', lexileBand: 'K–1', icon: '🦋',
      altText: 'Illustration icon of an orange and black monarch butterfly', tabLabels: ANIMAL_TABS,
      tabs: [
        'Monarch butterflies have bright orange wings with black lines and white dots. They are insects with six legs and two feelers called antennae.',
        'Monarchs live in sunny meadows, gardens, and fields across North America. Every autumn, millions fly south to warm mountain forests in Mexico.',
        'Monarch caterpillars eat only milkweed leaves. Adult butterflies sip sweet nectar from wildflowers using a curled tube like a tiny straw.',
        'A monarch starts as a tiny egg on a milkweed leaf. It hatches into a striped caterpillar, forms a green chrysalis, and emerges as a butterfly.',
        'Bright orange wings warn birds that monarchs taste bitter. Some monarchs fly more than 2,000 miles during their fall migration.'
      ],
      glossary: [
        { word: 'nectar', definition: 'Sweet liquid made inside flowers that butterflies and bees drink.' },
        { word: 'chrysalis', definition: 'The protective shell where a caterpillar transforms into a butterfly.' },
        { word: 'migration', definition: 'A long seasonal journey animals make to find warmth or food.' }
      ],
      handsOnActivity: 'Fold a paper square in half, draw half a monarch wing, and unfold to explore symmetry.'
    }),
    makeArticle({
      id: 'snowy-owl', category: 'animals', title: 'Snowy Owl', lexileBand: '1–2', icon: '🦉',
      altText: 'Illustration icon of a white snowy owl', tabLabels: ANIMAL_TABS,
      tabs: [
        'Snowy owls are large birds covered in thick white feathers. Feathers even grow down over their toes like warm winter boots. They have bright yellow eyes.',
        'Snowy owls live in the cold Arctic tundra. In winter, some fly south to open beaches and fields in Maine and northern states.',
        'Unlike many owls, snowy owls often hunt during daylight. They watch quietly from a low hill or fence post and swoop silently on mice and lemmings.',
        'A snowy owl nest is a shallow hollow scraped into snowy ground. Both parents guard the eggs and bring food until the owlets learn to fly.',
        'Snowy owls can turn their heads almost all the way around to spot movement. Soft fringed wing feathers let them fly almost without a sound.'
      ],
      glossary: [
        { word: 'tundra', definition: 'A cold, flat, treeless land near the North Pole.' },
        { word: 'owlet', definition: 'A baby owl.' },
        { word: 'prey', definition: 'An animal hunted by another animal for food.' }
      ],
      handsOnActivity: 'Compare how quiet a piece of paper sounds versus a soft cloth waved through the air.'
    }),
    makeArticle({
      id: 'green-sea-turtle', category: 'animals', title: 'Green Sea Turtle', lexileBand: 'K–1', icon: '🐢',
      altText: 'Illustration icon of a swimming green sea turtle', tabLabels: ANIMAL_TABS,
      tabs: [
        'Green sea turtles are ocean reptiles with smooth, heart-shaped shells. Their long front flippers work like paddles. They cannot pull their heads inside their shells.',
        'Green sea turtles swim in warm tropical and coastal oceans around the world. They rest near coral reefs and shallow seagrass meadows.',
        'Adult green sea turtles are herbivores. They graze on seagrass and ocean algae. Eating seagrass helps keep underwater meadows healthy for fish.',
        'Mother sea turtles crawl onto sandy beaches at night to lay eggs. Tiny hatchlings dig out weeks later and race toward the bright ocean waves.',
        'Green sea turtles get their name from the green color of their body fat from eating plants, not from their brown-olive shell. They can hold their breath for hours while resting.'
      ],
      glossary: [
        { word: 'reptile', definition: 'A cold-blooded animal with scales or a shell that breathes air.' },
        { word: 'herbivore', definition: 'An animal that eats mostly plants.' },
        { word: 'hatchling', definition: 'A baby animal that has just hatched from an egg.' }
      ],
      handsOnActivity: 'Trace your hand as a turtle flipper and write two ways people can keep beaches clean for hatchlings.'
    }),
    makeArticle({
      id: 'honeybee', category: 'animals', title: 'Honeybee', lexileBand: 'K–1', icon: '🐝',
      altText: 'Illustration icon of a yellow and black honeybee', tabLabels: ANIMAL_TABS,
      tabs: [
        'Honeybees are fuzzy striped insects with four clear wings and six legs. Tiny hairs on their back legs form baskets for carrying yellow pollen.',
        'Honeybees live together in a busy colony inside a hive. Inside the hive, worker bees build six-sided wax rooms called honeycombs.',
        'Worker bees collect sweet nectar and dusty pollen from flowers. Back at the hive, they fan nectar with their wings until it turns into thick honey.',
        'One queen bee lays tiny eggs inside wax cells. Each egg becomes a white larva, then a pupa, and finally an adult bee ready to help the hive.',
        'Honeybees do a figure-eight "waggle dance" to tell hive mates the exact direction and distance to good flowers. Bees help pollinate apples, blueberries, and pumpkins.'
      ],
      glossary: [
        { word: 'pollen', definition: 'Fine yellow powder from flowers that helps plants make seeds and fruit.' },
        { word: 'colony', definition: 'A large group of insects living and working together.' },
        { word: 'pollinate', definition: 'To carry pollen from one flower to another so fruit can grow.' }
      ],
      handsOnActivity: 'Draw three six-sided hexagons side by side to see how bees fit honeycomb cells with zero gaps.'
    }),
    makeArticle({
      id: 'red-fox', category: 'animals', title: 'Red Fox', lexileBand: 'K–1', icon: '🦊',
      altText: 'Illustration icon of a red fox with a bushy tail', tabLabels: ANIMAL_TABS,
      tabs: [
        'Red foxes have reddish-orange fur, black paws, pointed ears, and a white-tipped bushy tail. Their thick tail wraps around their nose like a blanket in winter.',
        'Red foxes live in forests, grassy meadows, parks, and neighborhood edges across Maine and North America. They raise babies inside underground dens.',
        'Red foxes are omnivores. They eat mice, beetles, worms, apples, and wild berries. Sharp hearing lets a fox hear a mouse moving beneath deep snow.',
        'Baby foxes are called kits and are born in spring. Both mother and father foxes bring food and teach kits how to leap and pounce.',
        'A red fox’s bushy tail is called a brush and helps it balance while running fast. Foxes can make more than 20 different barks and calls.'
      ],
      glossary: [
        { word: 'omnivore', definition: 'An animal that eats both plants and other animals.' },
        { word: 'den', definition: 'A cozy burrow or shelter where wild animals raise their young.' },
        { word: 'kit', definition: 'A baby fox.' }
      ],
      handsOnActivity: 'Cup your hands behind your ears like fox ears and notice how sounds in the room get clearer.'
    }),
    makeArticle({
      id: 'gray-wolf', category: 'animals', title: 'Gray Wolf', lexileBand: '1–2', icon: '🐺',
      altText: 'Illustration icon of a gray wolf', tabLabels: ANIMAL_TABS,
      tabs: [
        'Gray wolves are the largest wild members of the dog family. Their thick fur can be gray, white, tan, or black. Large paws act like snowshoes on deep snow.',
        'Wolves live in forests, mountains, and snowy plains in family groups called packs. A pack shares one home territory together.',
        'Wolves work as a team to hunt deer, elk, and small mammals. Teamwork lets packs share food with pups and older wolves.',
        'Wolf pups are born in spring inside a quiet den. The entire pack helps watch over, play with, and bring food to growing pups.',
        'Wolves howl to say hello to pack mates across miles of forest, not at the moon. Each wolf has its own unique howl voice.'
      ],
      glossary: [
        { word: 'pack', definition: 'A family group of wolves that lives and works together.' },
        { word: 'territory', definition: 'The area of land an animal family uses for living and finding food.' },
        { word: 'mammal', definition: 'A warm-blooded animal with fur that cares for its young with milk.' }
      ],
      handsOnActivity: 'Write or draw two ways teammates in your classroom help each other the way a wolf pack does.'
    }),
    makeArticle({
      id: 'emperor-penguin', category: 'animals', title: 'Emperor Penguin', lexileBand: '1–2', icon: '🐧',
      altText: 'Illustration icon of an emperor penguin', tabLabels: ANIMAL_TABS,
      tabs: [
        'Emperor penguins are the tallest penguins on Earth. They are birds that cannot fly in the air, but their stiff wings let them "fly" fast underwater.',
        'Emperor penguins live on the freezing sea ice of Antarctica. Hundreds huddle tightly together in icy winds and take turns standing on the warm inside.',
        'Emperor penguins dive deep into icy ocean water to catch fish, squid, and tiny shrimp called krill.',
        'After the mother lays one egg, the father balances the egg on top of his warm feet under a feathered fold for two winter months while she hunts at sea.',
        'Emperor penguins slide across snow on their bellies like sleds—called tobogganing—to save energy. Their black backs and white bellies camouflage them in the water.'
      ],
      glossary: [
        { word: 'Antarctica', definition: 'The icy continent at the South Pole.' },
        { word: 'krill', definition: 'Tiny shrimp-like sea creatures eaten by penguins and whales.' },
        { word: 'camouflage', definition: 'Colors or patterns that help an animal blend into its surroundings.' }
      ],
      handsOnActivity: 'Try walking five careful steps balancing a beanbag or paper ball on the top of your shoe like a penguin dad.'
    }),

    // ==================== 2. MAINE & LOCAL PLACES (8) ====================
    makeArticle({
      id: 'american-lobster', category: 'maine', title: 'American Lobster', lexileBand: 'K–1', icon: '🦞',
      altText: 'Illustration icon of a Maine lobster', tabLabels: ANIMAL_TABS,
      tabs: [
        'American lobsters are sea creatures with hard outer shells called exoskeletons. They have ten legs and two big front claws—one heavy crusher claw and one sharp pincher claw.',
        'Lobsters live on the cold, rocky seafloor along the coast of Maine and Casco Bay. They hide under ledges and rocks during the day.',
        'Lobsters walk along the ocean bottom at night searching for crabs, clams, mussels, and sea urchins. Long feelers help them smell food in dark water.',
        'To grow bigger, a lobster molts—it crawls out of its tight old shell and grows a brand-new larger shell. Female lobsters carry thousands of tiny eggs under their tails.',
        'Live lobsters in the ocean are usually dark greenish-brown to blend in with rocky seaweed, not bright red. Lobstermen in Maine measure every lobster and throw back young and egg-bearing females.'
      ],
      glossary: [
        { word: 'exoskeleton', definition: 'A hard shell on the outside of an animal’s body.' },
        { word: 'molt', definition: 'To shed an old tight shell so a new bigger one can grow.' },
        { word: 'Casco Bay', definition: 'The ocean bay next to Portland, Maine, filled with rocky islands.' }
      ],
      handsOnActivity: 'Compare your two hands doing different jobs—one gripping gently and one holding firmly—like a lobster’s two claws.'
    }),
    makeArticle({
      id: 'atlantic-puffin', category: 'maine', title: 'Atlantic Puffin', lexileBand: 'K–1', icon: '🐦',
      altText: 'Illustration icon of an Atlantic puffin seabird', tabLabels: ANIMAL_TABS,
      tabs: [
        'Atlantic puffins are small black-and-white seabirds with bright orange, yellow, and blue beaks in summer. People call them "sea parrots" or "clowns of the sea."',
        'In summer, puffins nest on rocky islands off the coast of Maine, like Eastern Egg Rock and Machias Seal Island. In winter, they float far out on the open Atlantic Ocean.',
        'Puffins dive deep underwater using their wings as paddles to catch small shiny fish like herring and sand lance.',
        'Puffin parents dig a cozy burrow between island boulders and raise one fluffy chick called a puffling. Both parents carry rows of tiny fish back to feed it.',
        'A puffin’s spiky tongue lets it hold more than ten small fish crosswise in its beak at once. Scientists in Maine helped restore puffin colonies after they had nearly vanished.'
      ],
      glossary: [
        { word: 'puffling', definition: 'A baby puffin chick.' },
        { word: 'burrow', definition: 'A tunnel or snug hiding spot between rocks or in soil.' },
        { word: 'colony', definition: 'A group of seabirds nesting together on an island.' }
      ],
      handsOnActivity: 'Draw a puffin’s colorful summer beak and write one way Maine scientists protect island seabirds.'
    }),
    makeArticle({
      id: 'maine-moose', category: 'maine', title: 'Maine Moose', lexileBand: 'K–1', icon: '🫎',
      altText: 'Illustration icon of a tall Maine moose', tabLabels: ANIMAL_TABS,
      tabs: [
        'Moose are the largest members of the deer family and Maine’s official state animal. They have very long legs, dark brown fur, and a hanging flap under the chin called a bell.',
        'Moose live in cool spruce forests, quiet ponds, and marshy wetlands in northern and western Maine.',
        'Moose are herbivores. In summer, they wade into ponds and dunk their heads underwater to munch water lilies. In winter, they chew willow and maple twigs.',
        'Baby moose are called calves and are born in late spring. Calves can stand up within their first hour and swim beside their mothers within days.',
        'Male moose grow wide, flat antlers every spring and drop them every winter—then grow a brand-new set the next year. Moose are strong swimmers that can cross wide Maine lakes.'
      ],
      glossary: [
        { word: 'antlers', definition: 'Bony branches that grow on a male moose’s head each spring and fall off in winter.' },
        { word: 'wetland', definition: 'Soggy land with shallow ponds and water plants where moose feed.' },
        { word: 'calf', definition: 'A baby moose.' }
      ],
      handsOnActivity: 'Measure 6 feet tall against a classroom wall to see how tall an adult moose stands at the shoulder.'
    }),
    makeArticle({
      id: 'portland-head-light', category: 'maine', title: 'Portland Head Light', lexileBand: '1–2', icon: '🗼',
      altText: 'Illustration icon of a white coastal lighthouse', tabLabels: PLACE_TABS,
      tabs: [
        'Portland Head Light is a tall white stone lighthouse with a red roof at the entrance to Portland Harbor. It is the oldest lighthouse in Maine.',
        'It stands on rocky cliffs in Cape Elizabeth right beside Casco Bay. Ships sailing toward Portland see its bright light for miles across the ocean.',
        'A powerful lamp shines through a special glass lens to flash a bright beam across dark water. On foggy days, a loud foghorn blasts a deep warning sound.',
        'In 1791, the lighthouse first burned whale oil lamps tended by lighthouse keepers every night. Today, an automatic electric beacon shines in snowstorms, fog, and sunny summers.',
        'George Washington signed the order to finish building Portland Head Light in 1790. Waves crash right against the dark granite rocks below its white tower.'
      ],
      glossary: [
        { word: 'harbor', definition: 'A sheltered part of the ocean where boats and ships anchor safely.' },
        { word: 'beacon', definition: 'A bright guiding light that warns ships away from rocks.' },
        { word: 'keeper', definition: 'A person whose job was tending and lighting a lighthouse every night.' }
      ],
      handsOnActivity: 'Shine a flashlight onto a piece of crumpled foil or a mirror to see how lighthouse lenses bounce bright light.'
    }),
    makeArticle({
      id: 'casco-bay-tides', category: 'maine', title: 'Casco Bay Tides', lexileBand: '1–2', icon: '🌊',
      altText: 'Illustration icon of ocean waves and tide pools', tabLabels: PLACE_TABS,
      tabs: [
        'Tides are the regular rising and falling of ocean water along the shore. In Portland and Casco Bay, the ocean moves up and down about nine feet twice every day.',
        'You can watch tides along Maine’s beaches, piers, working wharves, and rocky tide pools. Ferry boats carry commuters and students to islands across Casco Bay.',
        'The Moon’s gravity pulls gently on Earth’s oceans, making water bulge upward into high tide. About six hours later, the water pulls back into low tide.',
        'At high tide, seawater covers barnacles, seaweeds, and rocky pools. At low tide, kids can gently peek into tide pools to spot periwinkle snails, hermit crabs, and sea stars.',
        'Always remember "two highs and two lows" each day along the Maine coast. Never turn your back on incoming ocean waves while exploring rocky shores.'
      ],
      glossary: [
        { word: 'tide', definition: 'The daily rising and falling of ocean water caused by the Moon’s pull.' },
        { word: 'tide pool', definition: 'A small rocky puddle of seawater left behind at low tide.' },
        { word: 'gravity', definition: 'An invisible pulling force between Earth, the Moon, and objects.' }
      ],
      handsOnActivity: 'Draw a rocky shore at High Tide on the left side of a paper and Low Tide with tide pools on the right.'
    }),
    makeArticle({
      id: 'acadia-granite-coast', category: 'maine', title: 'Acadia Granite Coast', lexileBand: '1–2', icon: '⛰️',
      altText: 'Illustration icon of rocky granite mountains meeting the sea', tabLabels: PLACE_TABS,
      tabs: [
        'Acadia National Park is a place in Maine where pink granite mountains meet crashing blue ocean waves. It is the only national park in New England.',
        'Most of Acadia sits on Mount Desert Island on Maine’s coast. Visitors hike forest trails, ride bikes on stone carriage roads, and watch sunrise from Cadillac Mountain.',
        'Long ago, giant slow-moving rivers of ice called glaciers scraped across Maine. The glaciers carved smooth mountain tops, deep lakes, and rocky bays.',
        'In spring, wildflowers bloom between granite cracks. Summer brings boats and hikers, autumn turns maple leaves bright red, and winter blankets pines in quiet snow.',
        'For part of the year, the top of Cadillac Mountain is one of the very first places in the United States to see the morning sunrise. The Wabanaki people have cared for these coastal lands for thousands of years.'
      ],
      glossary: [
        { word: 'granite', definition: 'A very hard speckled rock formed deep underground.' },
        { word: 'glacier', definition: 'A giant, slow-moving sheet of ice that shapes valleys and hills.' },
        { word: 'Wabanaki', definition: 'The Indigenous nations of Maine and the Dawnland, meaning People of the Dawn.' }
      ],
      handsOnActivity: 'Look closely at a rock outside or in a class tray and sketch the speckles and colors you observe.'
    }),
    makeArticle({
      id: 'eastern-white-pine', category: 'maine', title: 'Eastern White Pine', lexileBand: 'K–1', icon: '🌲',
      altText: 'Illustration icon of a tall green pine tree', tabLabels: PLACE_TABS,
      tabs: [
        'The Eastern White Pine is a tall evergreen tree with soft green needles and long brown pinecones. Maine is nicknamed the Pine Tree State in its honor.',
        'White pines grow in forests, parks, and backyards all across Maine. They are some of the tallest trees in eastern North America.',
        'Because white pines are evergreen, they keep green needles all winter long. Sunlight, water, and air help their needles make food for the tree.',
        'Tiny winged seeds hide inside pinecone scales. Wind carries the seeds to sunny forest ground, where new baby pine seedlings sprout in spring.',
        'Count the soft needles in one bundle on an Eastern White Pine—there are always five, matching the five letters in W-H-I-T-E. Bald eagles and red squirrels love white pine branches.'
      ],
      glossary: [
        { word: 'evergreen', definition: 'A tree that keeps green needles or leaves all year round.' },
        { word: 'pinecone', definition: 'The woody cone that holds and protects a pine tree’s seeds.' },
        { word: 'seedling', definition: 'A young baby tree just starting to grow.' }
      ],
      handsOnActivity: 'Hold up five fingers to remember the five needles in a bundle of W-H-I-T-E pine.'
    }),
    makeArticle({
      id: 'maine-maple-syrup', category: 'maine', title: 'Maine Maple Syrup', lexileBand: 'K–1', icon: '🍁',
      altText: 'Illustration icon of a red maple leaf', tabLabels: PLACE_TABS,
      tabs: [
        'Maple syrup is a sweet golden treat made from the watery sap inside sugar maple trees. Maine makes more maple syrup than almost any other state.',
        'Sugar maples grow in woods called sugarbushes across Maine. Each March, families visit local sugarhouses to smell sweet steam rising into the cold air.',
        'Tree tappers drill a tiny spout into a maple trunk to collect clear, watery sap. Inside the sugarhouse, boiling the sap lets water evaporate until thick syrup remains.',
        'Sap only flows in early spring when nights freeze below 32 degrees and sunny days warm up above freezing. Once maple leaf buds open, sugaring season ends for the year.',
        'It takes about 40 gallons of watery maple sap to boil down into just one single gallon of maple syrup. Wabanaki peoples were the first to harvest and boil maple sap in North America.'
      ],
      glossary: [
        { word: 'sap', definition: 'Watery liquid that carries nutrients up and down inside a tree.' },
        { word: 'evaporate', definition: 'When liquid water warms up and turns into water vapor in the air.' },
        { word: 'sugarbush', definition: 'A forest grove of sugar maple trees tapped for sap.' }
      ],
      handsOnActivity: 'Act out the maple tree cycle: freeze tight like a cold night, then stretch tall as the warm sun gets sap flowing.'
    }),

    // ==================== 3. SCIENCE & WEATHER (8) ====================
    makeArticle({
      id: 'water-cycle', category: 'science', title: 'The Water Cycle', lexileBand: 'K–1', icon: '💧',
      altText: 'Illustration icon of a blue water droplet', tabLabels: SCIENCE_TABS,
      tabs: [
        'The water cycle is the nonstop path water takes around Earth. The exact same water keeps moving between oceans, sky, and land over and over.',
        'We see the water cycle whenever puddles dry up in sunshine, clouds float overhead, rain falls on playgrounds, and rivers flow to the sea.',
        'Heat from the Sun warms ocean and lake water until it evaporates into invisible vapor. High in the cool sky, vapor condenses into millions of tiny cloud drops.',
        'When cloud drops grow heavy, they fall as rain, snow, or hail—called precipitation. Water soaks into soil or flows through streams back into the ocean.',
        'The water in your drinking cup today has traveled around Earth for millions of years. Plants also release tiny puffs of water vapor from their leaves.'
      ],
      glossary: [
        { word: 'evaporation', definition: 'Liquid water warming into invisible gas that rises into the air.' },
        { word: 'condensation', definition: 'Water vapor cooling down to form tiny liquid cloud droplets.' },
        { word: 'precipitation', definition: 'Water falling from clouds as rain, snow, sleet, or hail.' }
      ],
      handsOnActivity: 'Draw a circle with four arrows labeled Sun/Evaporate, Cloud/Condense, Rain/Fall, and River/Collect.'
    }),
    makeArticle({
      id: 'clouds-and-rain', category: 'science', title: 'Clouds & Rain', lexileBand: 'K–1', icon: '☁️',
      altText: 'Illustration icon of a fluffy cloud', tabLabels: SCIENCE_TABS,
      tabs: [
        'Clouds are made of billions of tiny water droplets or ice crystals floating together in the sky. Even though they look like cotton balls, clouds are actually mist.',
        'Look outside any day to spot different cloud shapes. Puffy white cumulus clouds float on sunny days, while flat gray stratus clouds spread like blankets.',
        'Warm air rises from Earth’s surface and cools high up in the sky. Water vapor clings to tiny specks of dust to build a visible cloud.',
        'When droplets bump together inside a thick cloud, they grow bigger and heavier until gravity pulls them down as raindrops.',
        'High, wispy cirrus clouds are made entirely of tiny ice crystals even in July. Fog is simply a cloud resting right down on the ground.'
      ],
      glossary: [
        { word: 'cumulus', definition: 'Fluffy, cotton-like white clouds seen on fair weather days.' },
        { word: 'stratus', definition: 'Low, flat gray layers of cloud that often bring drizzle.' },
        { word: 'fog', definition: 'A cloud that forms close to the ground or over cool water.' }
      ],
      handsOnActivity: 'Look out a window for one minute and sketch the cloud shapes you see today.'
    }),
    makeArticle({
      id: 'snowflakes', category: 'science', title: 'Snowflakes', lexileBand: 'K–1', icon: '❄️',
      altText: 'Illustration icon of a six-sided snowflake', tabLabels: SCIENCE_TABS,
      tabs: [
        'A snowflake is a tiny ice crystal that grows inside a freezing winter cloud. Almost every single snowflake has six matching sides or arms.',
        'Snow falls whenever the air from the clouds all the way down to the ground stays at or below freezing, 32 degrees Fahrenheit.',
        'Water molecules lock together in six-sided patterns when they freeze onto a tiny grain of dust in the sky.',
        'As a crystal tumbles through warmer and colder layers of a cloud, each of its six arms grows matching branches, plates, or stars.',
        'Snow looks white even though clear ice is colorless because millions of tiny crystal faces bounce all colors of sunlight back to our eyes. Catch flakes on a dark mitten to spot their six points.'
      ],
      glossary: [
        { word: 'crystal', definition: 'A solid whose tiny building blocks line up in a neat repeating shape.' },
        { word: 'freezing', definition: '32 degrees Fahrenheit (0 degrees Celsius), when water turns into ice.' },
        { word: 'symmetry', definition: 'When parts of a shape match evenly around a center or line.' }
      ],
      handsOnActivity: 'Fold a coffee filter or circle of paper into sixths and snip small shapes to make a six-sided snowflake.'
    }),
    makeArticle({
      id: 'magnets', category: 'science', title: 'Magnets', lexileBand: 'K–1', icon: '🧲',
      altText: 'Illustration icon of a red horseshoe magnet', tabLabels: SCIENCE_TABS,
      tabs: [
        'A magnet is an object that creates an invisible pulling or pushing force called a magnetic field. Magnets stick strongly to metals containing iron or steel.',
        'Magnets are everywhere around us: holding artwork on refrigerators, closing cabinet doors, inside speakers, and guiding hikers’ compasses.',
        'Every magnet has two opposite ends called a North pole and a South pole. Opposite poles (North and South) pull together, or attract.',
        'Matching poles (North and North, or South and South) push away, or repel. Magnets do not stick to wood, plastic, glass, paper, or aluminum cans.',
        'Earth itself acts like one giant bar magnet with magnetic poles near the North and South Poles. That is why a compass needle points north.'
      ],
      glossary: [
        { word: 'attract', definition: 'To pull closer together.' },
        { word: 'repel', definition: 'To push away from each other.' },
        { word: 'pole', definition: 'One of the two ends of a magnet where its force is strongest.' }
      ],
      handsOnActivity: 'Predict whether five classroom items (paperclip, eraser, crayon, scissors, coin) will attract a magnet, then test.'
    }),
    makeArticle({
      id: 'volcanoes', category: 'science', title: 'Volcanoes', lexileBand: '1–2', icon: '🌋',
      altText: 'Illustration icon of a volcano', tabLabels: SCIENCE_TABS,
      tabs: [
        'A volcano is an opening in Earth’s rocky outer crust where hot melted rock, ash, and gas can rise to the surface.',
        'Many volcanoes sit near the edges of Earth’s giant moving crustal plates, especially in a loop around the Pacific Ocean called the Ring of Fire.',
        'Deep underground, melted rock is called magma. When magma pushes up and flows out onto the ground, scientists call it lava.',
        'As hot lava cools down, it hardens into brand-new solid rock. Over many eruptions, cooled lava builds tall cone mountains and even whole ocean islands like Hawaii.',
        'Some volcanoes erupt gently with slow glowing rivers of lava, while others stay asleep (dormant) for hundreds of years. Cooled volcanic ash creates rich soil for farms.'
      ],
      glossary: [
        { word: 'magma', definition: 'Hot melted rock beneath Earth’s surface.' },
        { word: 'lava', definition: 'Hot melted rock that has flowed out onto Earth’s surface.' },
        { word: 'crust', definition: 'The thin solid rocky outer layer of Earth.' }
      ],
      handsOnActivity: 'Draw a cut-away volcano showing magma deep underground and lava cooling into rock on the outside.'
    }),
    makeArticle({
      id: 'seasons-of-year', category: 'science', title: 'Seasons of the Year', lexileBand: 'K–1', icon: '🍂',
      altText: 'Illustration icon of autumn leaves', tabLabels: SCIENCE_TABS,
      tabs: [
        'Many places on Earth cycle through four seasons every year: spring, summer, autumn, and winter. Each season brings different daylight lengths and temperatures.',
        'In Maine, we see buds bloom in spring, long sunny beach days in summer, bright red and gold leaves in autumn, and snowy days in winter.',
        'Earth leans slightly on an invisible tilt as it travels around the Sun once every 365 days. Seasons happen because of this tilt, not because Earth gets closer to the Sun.',
        'When the Northern Hemisphere tilts toward the Sun, we get longer, warmer summer days. Six months later, when we tilt away, we get shorter, cooler winter days.',
        'When kids in Maine are building snowmen in January, kids in Australia and Brazil are swimming in summer sunshine because the two halves of Earth have opposite seasons.'
      ],
      glossary: [
        { word: 'orbit', definition: 'The curved path Earth takes as it travels all the way around the Sun.' },
        { word: 'tilt', definition: 'Earth’s gentle lean that causes sunlight to change through the year.' },
        { word: 'hemisphere', definition: 'Half of Earth, either the northern half or the southern half.' }
      ],
      handsOnActivity: 'Divide a sheet into four squares and draw the same tree in spring, summer, autumn, and winter.'
    }),
    makeArticle({
      id: 'sun-and-moon', category: 'science', title: 'Sun & Moon', lexileBand: 'K–1', icon: '🌙',
      altText: 'Illustration icon of a crescent moon', tabLabels: SCIENCE_TABS,
      tabs: [
        'The Sun is a giant ball of glowing hot gas—it is our closest star. The Moon is a rocky, crater-covered neighbor that orbits Earth.',
        'The Sun gives Earth light and warmth every day. We can spot the Moon shining in the night sky and sometimes even softly in the daytime sky.',
        'The Moon does not make its own light. It shines like a giant mirror reflecting bright sunlight back toward our eyes on Earth.',
        'As the Moon circles Earth about once every 29 days, we see different amounts of its sunlit side—called phases—from thin crescent to bright full moon.',
        'More than one million Earths could fit inside the giant Sun. Because the Moon has no wind or rain, astronauts’ boot prints from 1969 are still stamped in its dust.'
      ],
      glossary: [
        { word: 'star', definition: 'A giant glowing sphere of hot gas in space, like our Sun.' },
        { word: 'crater', definition: 'A bowl-shaped pit made when space rocks hit the Moon’s surface.' },
        { word: 'phase', definition: 'The changing sunlit shape of the Moon we see from Earth each month.' }
      ],
      handsOnActivity: 'Keep a 4-night Moon drawing strip showing whether the Moon looks thin, half-lit, or full.'
    }),
    makeArticle({
      id: 'simple-machines', category: 'science', title: 'Simple Machines', lexileBand: '1–2', icon: '⚙️',
      altText: 'Illustration icon of a mechanical gear', tabLabels: SCIENCE_TABS,
      tabs: [
        'Simple machines are everyday tools with few or no moving parts that make pushing, pulling, and lifting easier. There are six classic simple machines.',
        'You use simple machines all day: a playground seesaw is a lever, a wheelchair ramp is an inclined plane, a doorknob is a wheel and axle, and a flagpole rope uses a pulley.',
        'Simple machines help by changing the direction of your push or spreading the work over a longer distance so you need less force.',
        'Combine two or more simple machines together and you get a compound machine—like scissors (two levers plus sharp wedges) or a bicycle.',
        'Ancient builders used ramps and levers thousands of years ago to move giant stone blocks without engines or electricity.'
      ],
      glossary: [
        { word: 'lever', definition: 'A stiff bar that pivots on a support point to lift heavy loads.' },
        { word: 'inclined plane', definition: 'A slanted flat surface, like a ramp, that makes lifting easier.' },
        { word: 'pulley', definition: 'A grooved wheel with a rope that helps lift loads upward.' }
      ],
      handsOnActivity: 'Go on a 2-minute classroom scavenger hunt to spot one lever, one wheel, and one inclined plane.'
    }),

    // ==================== 4. INSPIRING PEOPLE (8) ====================
    makeArticle({
      id: 'katherine-johnson', category: 'biographies', title: 'Katherine Johnson', lexileBand: '1–2', icon: '🚀',
      altText: 'Illustration icon of a rocket honoring Katherine Johnson', tabLabels: BIO_TABS,
      tabs: [
        'Katherine Johnson was born in West Virginia in 1918. As a young girl, she loved counting everything—steps to school, plates on the table, and stars in the sky.',
        'She became a brilliant mathematician at NASA. She calculated the exact flight paths that sent astronauts safely into orbit around Earth and to the Moon.',
        'Early in her career, unfair laws separated Black mathematicians from other engineers. Katherine spoke up politely, asked smart questions, and earned a seat at top mission meetings.',
        'Before John Glenn flew around Earth in 1962, he asked Katherine Johnson to double-check the new electronic computer’s numbers by hand before launch.',
        'Katherine Johnson worked at NASA for 33 years and received the Presidential Medal of Freedom. Her story inspired the book and film Hidden Figures.'
      ],
      glossary: [
        { word: 'mathematician', definition: 'A person who studies and solves hard problems using numbers.' },
        { word: 'orbit', definition: 'The curved path a spacecraft follows around a planet or moon.' },
        { word: 'NASA', definition: 'The United States space agency that explores Earth and space.' }
      ],
      handsOnActivity: 'Count and record three patterns in your classroom (window panes, floor tiles, or books on a shelf) like young Katherine.'
    }),
    makeArticle({
      id: 'george-washington-carver', category: 'biographies', title: 'George Washington Carver', lexileBand: '1–2', icon: '🌱',
      altText: 'Illustration icon of a sprouting plant honoring George Washington Carver', tabLabels: BIO_TABS,
      tabs: [
        'George Washington Carver was born in Missouri in the 1860s. Neighbors called him the "Plant Doctor" because he rescued sick garden plants and sketched leaves.',
        'He became a famous agricultural scientist and teacher at Tuskegee Institute. He taught southern farmers how to keep soil rich by rotating crops like peanuts and sweet potatoes.',
        'Growing up, he had to walk miles to find schools that welcomed Black students, yet he kept studying until he earned a college science degree.',
        'Carver created hundreds of plant-based recipes, dyes, soaps, and inks so farmers could sell healthy soil-building crops and feed their families.',
        'He drove a horse-drawn "Jesup Wagon" classroom right out to rural farms so busy farmers could learn science hands-on. He refused to patent most ideas so everyone could share them.'
      ],
      glossary: [
        { word: 'crop rotation', definition: 'Planting different crops each season to put nutrients back into farm soil.' },
        { word: 'botanist', definition: 'A scientist who studies plants.' },
        { word: 'nutrients', definition: 'Healthy minerals in soil that help plants grow strong.' }
      ],
      handsOnActivity: 'List three everyday foods or items that come from plants, and sketch your favorite one.'
    }),
    makeArticle({
      id: 'rachel-carson', category: 'biographies', title: 'Rachel Carson', lexileBand: '1–2', icon: '🌊',
      altText: 'Illustration icon of ocean waves honoring Rachel Carson', tabLabels: BIO_TABS,
      tabs: [
        'Rachel Carson grew up exploring woods and streams in Pennsylvania and loved reading nature stories with her mother. She dreamed of being both a writer and a scientist.',
        'She became a marine biologist and spent summers exploring Maine’s rocky tide pools in Southport. She wrote clear, poetic books about ocean life and songbirds.',
        'In 1962, her book Silent Spring warned people that careless chemical sprays were harming birds, rivers, and insects. Big companies criticized her, but she stood by careful evidence.',
        'Rachel Carson’s work helped launch modern environmental protection laws and saved bald eagles and ospreys along the Maine coast.',
        'Maine’s Rachel Carson National Wildlife Refuge protects coastal salt marshes near Portland where migrating birds stop to rest.'
      ],
      glossary: [
        { word: 'marine biologist', definition: 'A scientist who studies ocean plants and animals.' },
        { word: 'wildlife refuge', definition: 'Protected land and water kept safe for wild animals and birds.' },
        { word: 'evidence', definition: 'Careful facts and observations gathered to check an idea.' }
      ],
      handsOnActivity: 'Write two descriptive sentences about a tiny living thing you noticed outside—just like a nature writer.'
    }),
    makeArticle({
      id: 'mae-jemison', category: 'biographies', title: 'Mae Jemison', lexileBand: 'K–1', icon: '✨',
      altText: 'Illustration icon of stars honoring Dr. Mae Jemison', tabLabels: BIO_TABS,
      tabs: [
        'Mae Jemison grew up in Chicago loving two very different things: science books about outer space and dance class.',
        'She became an engineer, a medical doctor who volunteered in West Africa, and an astronaut. In 1992, she became the first Black woman to travel into space.',
        'When a teacher once asked what she wanted to be, young Mae said "a scientist," and she never let anyone talk her out of big dreams.',
        'Aboard the Space Shuttle Endeavour, Dr. Jemison ran weightlessness science experiments and carried artwork celebrating children and dance into orbit.',
        'Dr. Jemison founded a science camp for kids so students can combine arts and sciences together. She reminds young people never to shrink their imagination.'
      ],
      glossary: [
        { word: 'astronaut', definition: 'A person trained to travel and work in outer space.' },
        { word: 'engineer', definition: 'A problem solver who designs and builds useful machines or structures.' },
        { word: 'weightlessness', definition: 'Floating freely in space where gravity feels turned off.' }
      ],
      handsOnActivity: 'Name two different hobbies you love (like drawing and soccer, or music and math) and invent one dream job that mixes both.'
    }),
    makeArticle({
      id: 'margaret-chase-smith', category: 'biographies', title: 'Margaret Chase Smith', lexileBand: '1–2', icon: '🏛️',
      altText: 'Illustration icon of a civic building honoring Margaret Chase Smith', tabLabels: BIO_TABS,
      tabs: [
        'Margaret Chase Smith was born in Skowhegan, Maine, in 1897. She worked as a teacher, telephone operator, and newspaper helper before entering public service.',
        'She served Maine in Congress and became the first woman in U.S. history elected to both the House of Representatives and the United States Senate.',
        'In 1950, when many leaders stayed silent out of fear, she gave a famous speech called the "Declaration of Conscience" standing up for fairness and free speech.',
        'She helped pass laws supporting equal pay, veterans, and education, and became the first woman placed in nomination for President at a major convention.',
        'Margaret Chase Smith wore a fresh red rose pinned to her jacket almost every day as a symbol of kindness and courage. Her library still welcomes Maine students in Skowhegan.'
      ],
      glossary: [
        { word: 'senator', definition: 'An elected leader who represents their state and helps write national laws.' },
        { word: 'conscience', definition: 'Your inner sense of what is fair, honest, and right.' },
        { word: 'civic service', definition: 'Working to help neighbors and improve your town, state, or country.' }
      ],
      handsOnActivity: 'Write one fair rule you would suggest to make your classroom or playground welcoming for everyone.'
    }),
    makeArticle({
      id: 'frederick-douglass', category: 'biographies', title: 'Frederick Douglass', lexileBand: '1–2', icon: '📖',
      altText: 'Illustration icon of an open book honoring Frederick Douglass', tabLabels: BIO_TABS,
      tabs: [
        'Frederick Douglass was born enslaved in Maryland around 1818. Even when laws forbade enslaved children from reading, he traded bread with neighborhood kids to learn every letter.',
        'After escaping to freedom, he became a powerful speaker, newspaper editor, and author who spoke across America—including right in Portland, Maine—to end slavery.',
        'Speaking out for freedom was dangerous, yet Douglass refused to give up. He believed reading and learning were the pathway to liberty.',
        'He advised President Abraham Lincoln during the Civil War and championed equal rights for both Black Americans and women throughout his life.',
        'Frederick Douglass was the most photographed American of the 1800s because he wanted portraits to show dignity and strength. Portland’s Abyssinian Meeting House hosted freedom speakers in his era.'
      ],
      glossary: [
        { word: 'abolitionist', definition: 'A person who worked to end slavery.' },
        { word: 'editor', definition: 'A person who leads and publishes a newspaper or book.' },
        { word: 'liberty', definition: 'Freedom to live, learn, and make choices safely.' }
      ],
      handsOnActivity: 'Share the title of one favorite book that taught you a new idea or word.'
    }),
    makeArticle({
      id: 'marie-curie', category: 'biographies', title: 'Marie Curie', lexileBand: '1–2', icon: '🔬',
      altText: 'Illustration icon of a microscope honoring Marie Curie', tabLabels: BIO_TABS,
      tabs: [
        'Marie Curie was born in Poland in 1867. She loved puzzles, math, and reading science books from her father’s shelf.',
        'She moved to Paris to study physics and chemistry. Together with her husband Pierre, she discovered two brand-new elements: polonium and radium.',
        'Women were not allowed to attend university in her hometown back then, and her early laboratory was a drafty shed—yet her careful measurements amazed scientists worldwide.',
        'She became the first woman to win a Nobel Prize—and the first person in history to win TWO Nobel Prizes in two different sciences (Physics and Chemistry).',
        'During World War I, Marie Curie equipped mobile X-ray vans called "Little Curies" and drove them herself to help doctors treat injured people.'
      ],
      glossary: [
        { word: 'element', definition: 'A pure building-block substance made of one kind of atom.' },
        { word: 'X-ray', definition: 'A special beam that lets doctors see pictures of bones inside the body.' },
        { word: 'laboratory', definition: 'A room with tools where scientists run careful experiments.' }
      ],
      handsOnActivity: 'Ask one "Why does that happen?" curiosity question about something in your classroom and write how you could test it.'
    }),
    makeArticle({
      id: 'jane-goodall', category: 'biographies', title: 'Jane Goodall', lexileBand: 'K–1', icon: '🌿',
      altText: 'Illustration icon of forest leaves honoring Jane Goodall', tabLabels: BIO_TABS,
      tabs: [
        'As a child in England, Jane Goodall loved watching earthworms, hens, and backyard birds. Her father gave her a stuffed chimpanzee toy she named Jubilee.',
        'At age 26, she traveled to Gombe forest in Tanzania, Africa, to watch wild chimpanzees patiently with binoculars and a notebook.',
        'At first, the chimpanzees ran away whenever she came near. Jane sat quietly every single day for months until they grew comfortable with her.',
        'She made a giant discovery: chimpanzees make and use tools—stripping twigs to fish for termites—and show kindness, playfulness, and family love.',
        'Jane Goodall started the Roots & Shoots youth program so kids in over 60 countries can plant trees and protect animals in their own neighborhoods.'
      ],
      glossary: [
        { word: 'observe', definition: 'To watch something carefully and write down what you notice.' },
        { word: 'habitat', definition: 'The natural home where a wild animal lives.' },
        { word: 'conservation', definition: 'Taking care of nature, wildlife, and clean water.' }
      ],
      handsOnActivity: 'Spend two quiet minutes observing one plant, pet, or view outside a window and draw two details you noticed.'
    }),

    // ==================== 5. COMMUNITIES & HELPERS (8) ====================
    makeArticle({
      id: 'firefighters', category: 'communities', title: 'Firefighters', lexileBand: 'K–1', icon: '🚒',
      altText: 'Illustration icon of a red fire engine', tabLabels: COMM_TABS,
      tabs: [
        'Firefighters protect people, homes, and forests from fires and emergencies. Many firefighters are also trained medical helpers who respond when someone gets hurt.',
        'Firefighters work at neighborhood fire stations—and in coastal cities like Portland, special fireboats protect islands and wooden piers too.',
        'Firefighters wear heat-resistant coats, helmets, heavy boots, and breathing masks. They use ladders, hoses, hydrants, and thermal cameras that see through smoke.',
        'When an alarm rings, firefighters slide or hurry to the truck in under a minute. They also visit schools to teach fire safety and test smoke alarms.',
        'Firefighters cook meals together and sleep at the firehouse during 24-hour shifts so someone is always awake and ready to help.'
      ],
      glossary: [
        { word: 'hydrant', definition: 'A street pipe connected to water lines where firefighters attach hoses.' },
        { word: 'emergency', definition: 'A sudden situation where people need fast help.' },
        { word: 'smoke alarm', definition: 'A ceiling sensor that beeps loudly if smoke is in the air.' }
      ],
      handsOnActivity: 'Practice knowing two safe ways out of your classroom and where your class meets during a fire drill.'
    }),
    makeArticle({
      id: 'librarians', category: 'communities', title: 'Librarians', lexileBand: 'K–1', icon: '📚',
      altText: 'Illustration icon of stacked library books', tabLabels: COMM_TABS,
      tabs: [
        'Librarians help kids, families, and neighbors find books, audiobooks, answers to big questions, and cozy places to read.',
        'Librarians work in elementary school libraries, public libraries like Portland Public Library, bookmobiles, and university libraries.',
        'They organize thousands of books by author or subject numbers, run story times, lend multilingual picture books, and help people use computers safely.',
        'When you feel stuck on a project or do not know what story to read next, a librarian asks about your interests and recommends great matches.',
        'Public libraries are free for everyone in the community—and many even lend board games, museum passes, and snowshoes alongside books.'
      ],
      glossary: [
        { word: 'catalog', definition: 'A searchable list of every book and item in a library.' },
        { word: 'nonfiction', definition: 'Books filled with true facts about real animals, places, and people.' },
        { word: 'borrow', definition: 'To take a library book home to enjoy and bring back for others.' }
      ],
      handsOnActivity: 'Write down one question you would love to ask your school or neighborhood librarian next visit.'
    }),
    makeArticle({
      id: 'postal-workers', category: 'communities', title: 'Postal Workers', lexileBand: 'K–1', icon: '✉️',
      altText: 'Illustration icon of a mailed letter', tabLabels: COMM_TABS,
      tabs: [
        'Postal workers collect, sort, and deliver letters, birthday cards, medicine, and packages to every home and business.',
        'Mail carriers walk neighborhood sidewalks, drive mail trucks, and even ride ferries to deliver mail to Maine’s coastal islands.',
        'They read street addresses and five-digit ZIP codes, carry weatherproof mail bags, and use handheld scanners to track packages.',
        'No matter if it is sunny, rainy, or snowy, postal workers connect families across towns and across oceans.',
        'The five-digit ZIP code at the bottom of an address helps sorting machines route a letter to the right city in seconds.'
      ],
      glossary: [
        { word: 'address', definition: 'The street number, town, state, and ZIP code showing where mail goes.' },
        { word: 'ZIP code', definition: 'Five numbers that identify a specific neighborhood post office.' },
        { word: 'route', definition: 'The planned daily path a mail carrier follows.' }
      ],
      handsOnActivity: 'Draw a pretend postcard to a friend or family member with a drawing on the front and a pretend stamp on the back.'
    }),
    makeArticle({
      id: 'marine-biologists', category: 'communities', title: 'Marine Biologists', lexileBand: '1–2', icon: '🐋',
      altText: 'Illustration icon of a whale studied by marine biologists', tabLabels: COMM_TABS,
      tabs: [
        'Marine biologists are scientists who study ocean animals, seaweeds, tides, and water health from tiny plankton up to giant whales.',
        'They work on research boats, in coastal laboratories like those on Portland’s waterfront, in aquariums, and along rocky beaches.',
        'Marine biologists use underwater cameras, water thermometers, microscopes, waterproof notebooks, and gentle nets to gather data.',
        'Their measurements help fishermen, towns, and families keep bays clean and make sure lobsters, fish, and seabirds thrive for future kids.',
        'Some marine biologists identify individual North Atlantic right whales and humpback whales by the unique white patterns on their tails.'
      ],
      glossary: [
        { word: 'plankton', definition: 'Microscopic ocean plants and animals that feed fish and whales.' },
        { word: 'data', definition: 'Measurements and facts scientists record during investigations.' },
        { word: 'waterfront', definition: 'The docks, piers, and shore right beside a harbor or bay.' }
      ],
      handsOnActivity: 'Design a tiny research checklist of three things you would measure if you took a boat onto Casco Bay.'
    }),
    makeArticle({
      id: 'teachers', category: 'communities', title: 'Teachers', lexileBand: 'K–1', icon: '🍎',
      altText: 'Illustration icon of an apple representing teachers', tabLabels: COMM_TABS,
      tabs: [
        'Teachers guide students as they learn to read, solve math puzzles, explore science, create art, and work kindly together.',
        'Teachers work in classrooms, music rooms, gyms, libraries, outdoor gardens, and adult education centers across every community.',
        'They use books, hands-on math blocks, maps, bilingual dictionaries, read-aloud stories, and encouraging feedback to help every learner grow.',
        'Good teachers notice how different students learn best—by listening, seeing pictures, building models, or practicing step by step.',
        'Teachers spend hours planning lessons before students arrive so classrooms feel welcoming, organized, and full of curiosity.'
      ],
      glossary: [
        { word: 'feedback', definition: 'Helpful tips that show what you did well and what to try next.' },
        { word: 'curiosity', definition: 'Wanting to ask questions and discover how things work.' },
        { word: 'bilingual', definition: 'Able to use and understand two languages.' }
      ],
      handsOnActivity: 'Draw a quick thank-you card naming one new skill you learned in school this year.'
    }),
    makeArticle({
      id: 'farmers', category: 'communities', title: 'Farmers', lexileBand: 'K–1', icon: '🚜',
      altText: 'Illustration icon of a farm tractor', tabLabels: COMM_TABS,
      tabs: [
        'Farmers grow fresh fruits, vegetables, grains, and care for animals that provide food for neighborhoods, grocery stores, and school cafeterias.',
        'In Maine, farmers grow wild blueberries, potatoes, crisp apples, sweet corn, and greenhouses full of winter greens.',
        'Farmers use tractors, soil testers, watering hoses, seed trays, and weather forecasts to plan every planting week.',
        'Healthy farming protects topsoil, saves rainwater, and welcomes pollinators like honeybees so crops grow strong every year.',
        'Many local farmers bring baskets of just-picked food straight to weekend farmers markets and school farm-to-table lunches.'
      ],
      glossary: [
        { word: 'harvest', definition: 'Gathering ripe fruits, vegetables, or grain when they are ready to eat.' },
        { word: 'greenhouse', definition: 'A clear warm building that lets farmers grow plants even in chilly months.' },
        { word: 'topsoil', definition: 'The rich dark upper layer of earth where plant roots grow.' }
      ],
      handsOnActivity: 'Name three fruits or vegetables on your lunch plate and guess whether they grow underground, on a vine, or on a tree.'
    }),
    makeArticle({
      id: 'bus-drivers', category: 'communities', title: 'Bus Drivers', lexileBand: 'K–1', icon: '🚌',
      altText: 'Illustration icon of a yellow school bus', tabLabels: COMM_TABS,
      tabs: [
        'Bus drivers transport students to school each morning and help neighbors travel safely to jobs, libraries, and doctors across town.',
        'School bus drivers know every street, hill, and bus stop in the neighborhood, while city bus drivers follow timed routes all day.',
        'They check mirrors, flashing warning lights, seat belts, wheelchair lifts, and brakes carefully before every single trip.',
        'Bus drivers greet kids with a friendly hello and keep everyone safe by watching traffic closely—and riders help by sitting calmly and using quiet voices.',
        'Yellow school buses are painted a special shade called National School Bus Glossy Yellow because human eyes spot it fastest in early morning light and fog.'
      ],
      glossary: [
        { word: 'transit', definition: 'Shared buses, ferries, and trains that carry people around a city.' },
        { word: 'schedule', definition: 'A timetable showing when a bus arrives at each stop.' },
        { word: 'passenger', definition: 'A person riding on a bus, train, or ferry.' }
      ],
      handsOnActivity: 'Practice one friendly greeting you can say to a bus driver, crossing guard, or school greeter tomorrow.'
    }),
    makeArticle({
      id: 'doctors-and-nurses', category: 'communities', title: 'Doctors & Nurses', lexileBand: 'K–1', icon: '🩺',
      altText: 'Illustration icon of a stethoscope', tabLabels: COMM_TABS,
      tabs: [
        'Doctors and nurses help people stay healthy, heal when they are sick or injured, and answer questions about how our bodies work.',
        'They work in school nurse offices, neighborhood clinics, community hospitals, and health vans.',
        'They use stethoscopes to listen to heartbeats and lungs, thermometers to check fevers, bandages, and gentle check-ups.',
        'School nurses help with scraped knees, ice packs, asthma inhalers, vision checks, and calming words when a student feels unwell.',
        'Washing hands with warm soap and water for 20 seconds—about the time it takes to hum the ABC song—is one of doctors’ favorite ways to stop germs.'
      ],
      glossary: [
        { word: 'stethoscope', definition: 'A listening tool that lets doctors and nurses hear heartbeats and breathing.' },
        { word: 'clinic', definition: 'A neighborhood health center where people visit doctors and nurses.' },
        { word: 'check-up', definition: 'A routine visit to make sure your body is growing strong and healthy.' }
      ],
      handsOnActivity: 'Place two fingers gently over your chest after jumping in place five times to feel how your heart speeds up.'
    })
  ];

  function listCategories() {
    return CATEGORIES.slice();
  }

  function listArticles(categoryId) {
    if (!categoryId || categoryId === 'all') return ARTICLES.slice();
    return ARTICLES.filter(function (a) { return a.category === categoryId; });
  }

  function getArticleById(id) {
    for (var i = 0; i < ARTICLES.length; i++) {
      if (ARTICLES[i].id === id) return ARTICLES[i];
    }
    return null;
  }

  function formatCitation(articleOrId, year) {
    var art = typeof articleOrId === 'object' ? articleOrId : getArticleById(articleOrId);
    if (!art) return '';
    var yr = year || new Date().getFullYear();
    return '"' + art.title + '." AlloPedia K-3 Explorer, AlloFlow Reading Library. Accessed ' + yr + '.';
  }

  var ZERO_SCRIPT_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";

  function buildMiniFactSheetHtml(articleId, opts) {
    var art = typeof articleId === 'object' ? articleId : getArticleById(articleId);
    if (!art) throw new Error('Unknown AlloPedia article: ' + articleId);
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var cat = CATEGORIES.filter(function (c) { return c.id === art.category; })[0] || { title: art.category };
    var cite = formatCitation(art, o.year);

    var sectionsHtml = art.tabs.map(function (t) {
      return '<div class="sec"><h2>' + escHtml(t.label) + '</h2><p>' + escHtml(t.text) + '</p></div>';
    }).join('\n');

    var glossHtml = art.glossary.map(function (g) {
      return '<li><strong>' + escHtml(g.word) + ':</strong> ' + escHtml(g.definition) + '</li>';
    }).join('');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(art.title) + ' — AlloPedia K-3 Mini Fact Sheet</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:14mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:16px auto;max-width:740px;line-height:1.55;font-size:15px}' +
      'h1{font-size:1.55rem;margin:0 0 4px}h2{font-size:1.05rem;margin:0 0 4px;color:#1e3a5f}.meta{font-size:.9rem;color:#334155;margin:0 0 12px}' +
      '.sec{border:1px solid #cbd5e1;border-radius:8px;padding:9px 12px;margin:8px 0;break-inside:avoid}.sec p{margin:0}' +
      '.box{border:1.5px solid #0f766e;background:#f0fdfa;border-radius:8px;padding:10px 12px;margin:12px 0;break-inside:avoid}' +
      '.draw{border:2px dashed #64748b;border-radius:8px;height:110px;margin:10px 0;padding:8px;font-size:.88rem;color:#475569;break-inside:avoid}' +
      '.cite{font-size:.85rem;color:#334155;border-top:1px solid #cbd5e1;padding-top:8px;margin-top:12px}ul{margin:4px 0 0;padding-left:20px}@media print{body{margin:0}}</style>\n' +
      '</head>\n<body>\n' +
      '<p class="meta"><strong>AlloPedia K-3 Explorer</strong> · ' + escHtml(cat.title) + ' · Reading Band: ' + escHtml(art.lexileBand) + '</p>\n' +
      '<h1>' + escHtml(art.title) + '</h1>\n' +
      '<p class="meta"><strong>Explorer Name:</strong> _______________________ &nbsp; <strong>Date:</strong> _____________</p>\n' +
      sectionsHtml + '\n' +
      '<div class="box"><h2>Words to Know</h2><ul>' + glossHtml + '</ul></div>\n' +
      '<div class="box"><h2>Try This Activity</h2><p style="margin:0">' + escHtml(art.handsOnActivity) + '</p></div>\n' +
      '<div class="draw">Draw or write your favorite fact about ' + escHtml(art.title) + ':</div>\n' +
      '<p class="cite"><strong>Citation:</strong> ' + escHtml(cite) + '</p>\n' +
      '</body>\n</html>\n';
  }

  var api = {
    VERSION: VERSION,
    CATEGORIES: CATEGORIES,
    ARTICLES: ARTICLES,
    listCategories: listCategories,
    listArticles: listArticles,
    getArticleById: getArticleById,
    formatCitation: formatCitation,
    buildMiniFactSheetHtml: buildMiniFactSheetHtml
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPediaK3 = api;
})(typeof window !== 'undefined' ? window : globalThis);
