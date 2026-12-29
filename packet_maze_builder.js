// Deterministic CBM-Maze 3-Minute Reading Comprehension Probe builder, self-contained adapter, and reopen reader.
// Plain UMD script for browser pages (window.AlloPacketMaze) and Node (module.exports).
// Zero network, zero storage, zero markup strings. Identical inputs always produce the exact same probe.
(function (root) {
  'use strict';

  var VERSION = 1;
  var DEFAULT_EVERY_N = 7;
  var MIN_EVERY_N = 5;
  var MAX_EVERY_N = 10;
  var DEFAULT_TIME_LIMIT_S = 180;
  var MAX_ITEMS = 120;
  var MIN_BLANKS_PER_MIN = 17;

  // Curated standalone distractor bank grouped by rough morphological/POS class and length band.
  // Used standalone and blended with word_sounds_wordlist_en when loaded in the browser.
  var CURATED_BANK = {
    ing: [
      'baking', 'jumping', 'singing', 'folding', 'packing', 'painting', 'sailing', 'barking',
      'cooking', 'drifting', 'floating', 'knotting', 'melting', 'mowing', 'peeling', 'rowing',
      'skating', 'smiling', 'spinning', 'tapping', 'waving', 'yawning', 'clapping', 'cheering',
      'digging', 'hopping', 'jogging', 'napping', 'ringing', 'shouting', 'whistling', 'sweeping',
      // Added 2026-11-29 so every answer length has wrong choices with the same number of letters.
      'moving', 'living', 'making', 'taking', 'rising', 'riding', 'coming', 'saving',
      'eating', 'adding', 'trying', 'buying', 'flying', 'fixing', 'drying', 'sewing',
      'hiding', 'paying', 'giving', 'waking', 'racing', 'diving', 'mixing', 'hiking',
      'typing', 'tuning', 'raking', 'working', 'growing', 'turning', 'looking', 'finding',
      'drawing', 'cutting', 'sharing', 'testing', 'waiting', 'running', 'playing', 'walking',
      'reading', 'helping', 'fishing', 'resting', 'washing', 'falling', 'parking', 'talking',
      'pushing', 'holding', 'opening', 'showing', 'cooling', 'warming', 'driving', 'sitting',
      'dancing', 'hunting', 'picking', 'rolling', 'writing', 'building', 'learning', 'watching',
      'changing', 'training', 'studying', 'starting', 'planning', 'drinking', 'planting', 'swimming',
      'cleaning', 'printing', 'thinking', 'sleeping', 'catching', 'climbing', 'carrying', 'brushing',
      'throwing', 'standing', 'reaching', 'teaching', 'shopping', 'visiting', 'laughing', 'counting',
      'measuring', 'traveling', 'comparing', 'listening', 'designing', 'breathing', 'searching', 'gathering',
      'returning', 'repeating', 'following', 'recycling', 'answering', 'exploring', 'wondering', 'collecting',
      'protecting', 'connecting', 'describing', 'stretching', 'discussing', 'practicing', 'developing', 'organizing',
      'explaining', 'delivering', 'performing', 'discovering', 'remembering', 'celebrating', 'calculating', 'considering',
      'controlling', 'introducing', 'experiencing', 'constructing', 'representing', 'transporting', 'illustrating', 'understanding',
      'communicating', 'investigating',
    ],
    ed: [
      'baked', 'jumped', 'folded', 'packed', 'painted', 'sailed', 'barked', 'cooked',
      'drifted', 'floated', 'melted', 'peeled', 'rowed', 'skated', 'smiled', 'tapped',
      'waved', 'yawned', 'clapped', 'cheered', 'hopped', 'jogged', 'napped', 'shouted',
      'whistled', 'brushed', 'climbed', 'danced', 'mended', 'planted', 'splashed', 'zipped',
      // Added 2026-11-29 so every answer length has wrong choices with the same number of letters.
      'added', 'fixed', 'dried', 'moved', 'tried', 'asked', 'mixed', 'lived',
      'wiped', 'saved', 'typed', 'piled', 'liked', 'raced', 'hiked', 'named',
      'tuned', 'glued', 'tamed', 'faded', 'dined', 'hoped', 'joked', 'lined',
      'paved', 'raked', 'taped', 'called', 'stored', 'turned', 'helped', 'needed',
      'worked', 'filled', 'pulled', 'washed', 'heated', 'placed', 'pushed', 'closed',
      'showed', 'poured', 'played', 'tested', 'raised', 'shared', 'stayed', 'sorted',
      'opened', 'talked', 'looked', 'waited', 'passed', 'rolled', 'picked', 'loaded',
      'kicked', 'walked', 'landed', 'parked', 'mailed', 'rained', 'yelled', 'hugged',
      'learned', 'covered', 'pressed', 'changed', 'started', 'carried', 'printed', 'studied',
      'planned', 'trained', 'cleaned', 'dropped', 'noticed', 'watched', 'checked', 'pointed',
      'visited', 'stopped', 'wrapped', 'reached', 'counted', 'laughed', 'smelled', 'spilled',
      'finished', 'happened', 'repeated', 'designed', 'measured', 'expected', 'traveled', 'followed',
      'appeared', 'prepared', 'invented', 'returned', 'borrowed', 'gathered', 'answered', 'wondered',
      'listened', 'remained', 'received', 'connected', 'developed', 'protected', 'organized', 'stretched',
      'collected', 'described', 'predicted', 'separated', 'installed', 'scratched', 'sheltered', 'whispered',
      'delivered', 'explained', 'completed', 'discovered', 'remembered', 'celebrated', 'calculated', 'considered',
      'controlled', 'introduced', 'surrounded', 'registered', 'experienced', 'constructed', 'represented', 'transported',
      'illustrated', 'experimented', 'investigated', 'communicated',
    ],
    ly: [
      'loudly', 'brightly', 'softly', 'slowly', 'neatly', 'calmly', 'boldly', 'briefly',
      'cleanly', 'deeply', 'faintly', 'firmly', 'gently', 'gladly', 'kindly', 'lightly',
      'nearly', 'plainly', 'proudly', 'quickly', 'quietly', 'rarely', 'sharply', 'smoothly',
      'sweetly', 'warmly', 'widely', 'wildly', 'wisely', 'briskly', 'clearly', 'closely',
      // Added 2026-11-29 so every answer length has wrong choices with the same number of letters.
      'sadly', 'badly', 'oddly', 'newly', 'shyly', 'fully', 'truly', 'daily',
      'early', 'dimly', 'easily', 'simply', 'safely', 'mostly', 'mainly', 'barely',
      'evenly', 'fairly', 'freely', 'poorly', 'hardly', 'partly', 'highly', 'lately',
      'usually', 'finally', 'exactly', 'tightly', 'rapidly', 'roughly', 'greatly', 'heavily',
      'equally', 'freshly', 'happily', 'eagerly', 'slightly', 'actually', 'directly', 'strongly',
      'suddenly', 'properly', 'steadily', 'normally', 'entirely', 'recently', 'probably', 'secretly',
      'honestly', 'politely', 'carefully', 'gradually', 'extremely', 'regularly', 'perfectly', 'instantly',
      'typically', 'generally', 'naturally', 'correctly', 'patiently', 'seriously', 'similarly', 'obviously',
      'completely', 'especially', 'definitely', 'eventually', 'frequently', 'originally', 'personally', 'constantly',
      'cheerfully', 'peacefully', 'immediately', 'differently', 'effectively', 'comfortably', 'efficiently', 'dangerously',
      'particularly', 'occasionally', 'successfully', 'unexpectedly',
    ],
    pl: [
      'apples', 'baskets', 'buttons', 'candles', 'carrots', 'clocks', 'clouds', 'coins',
      'dishes', 'drums', 'feathers', 'fences', 'gloves', 'hammers', 'jackets', 'kettles',
      'ladders', 'lanterns', 'marbles', 'mittens', 'napkins', 'pebbles', 'pencils', 'pillows',
      'pockets', 'puddles', 'ribbons', 'sandals', 'shelves', 'shovels', 'spoons', 'tickets',
      'towels', 'wagons', 'windows', 'zippers', 'anchors', 'blankets', 'cabinets', 'helmets',
      // Added 2026-11-29 so every answer length has wrong choices with the same number of letters.
      'days', 'ways', 'bees', 'eggs', 'eyes', 'dogs', 'legs', 'cars',
      'ants', 'bats', 'arms', 'ears', 'maps', 'owls', 'bugs', 'cups',
      'fans', 'logs', 'beds', 'rows', 'bags', 'cows', 'kids', 'tops',
      'webs', 'pups', 'pets', 'dots', 'bins', 'pens', 'mats', 'cats',
      'hats', 'toes', 'toys', 'lids', 'pins', 'keys', 'jars', 'pigs',
      'hens', 'nets', 'rugs', 'pies', 'jets', 'vans', 'caps', 'ties',
      'tubs', 'runs', 'sits', 'digs', 'hops', 'naps', 'eats', 'cuts',
      'buys', 'hums', 'taps', 'years', 'parts', 'seeds', 'trees', 'cells',
      'bones', 'waves', 'birds', 'hands', 'tools', 'teams', 'steps', 'weeks',
      'homes', 'books', 'crops', 'rules', 'words', 'roots', 'towns', 'lines',
      'rocks', 'wings', 'farms', 'roads', 'notes', 'walls', 'games', 'sides',
      'holes', 'lakes', 'worms', 'boxes', 'parks', 'stars', 'ships', 'nests',
      'signs', 'pipes', 'boats', 'bikes', 'songs', 'doors', 'lamps', 'bells',
      'ropes', 'tents', 'kites', 'flags', 'ducks', 'frogs', 'goats', 'bears',
      'seals', 'crabs', 'moths', 'shoes', 'socks', 'boots', 'rings', 'barns',
      'caves', 'paths', 'gates', 'nails', 'wires', 'cards', 'pages', 'bowls',
      'forks', 'hills', 'ponds', 'jumps', 'swims', 'sings', 'claps', 'kicks',
      'draws', 'reads', 'bakes', 'folds', 'packs', 'rides', 'sails', 'walks',
      'melts', 'spins', 'wipes', 'plants', 'places', 'sounds', 'colors', 'months',
      'layers', 'cities', 'pieces', 'shapes', 'rivers', 'shells', 'wheels', 'trains',
      'trucks', 'phones', 'sticks', 'storms', 'fields', 'stones', 'nights', 'plates',
      'sheets', 'blocks', 'towers', 'oceans', 'tables', 'floors', 'chairs', 'horses',
      'tigers', 'whales', 'sharks', 'snails', 'snakes', 'eagles', 'shirts', 'animals',
      'workers', 'players', 'farmers', 'insects', 'flowers', 'schools', 'forests', 'signals',
      'muscles', 'streets', 'magnets', 'parents', 'seasons', 'friends', 'doctors', 'drivers',
      'letters', 'numbers', 'tunnels', 'gardens', 'minutes', 'streams', 'bubbles', 'turtles',
      'spiders', 'bridges', 'engines', 'bottles', 'fingers', 'islands', 'students', 'families',
      'machines', 'branches', 'pictures', 'problems', 'patterns', 'glaciers', 'teachers', 'stations',
      'speakers', 'messages', 'rainbows', 'balloons', 'bicycles', 'penguins', 'tomatoes', 'potatoes',
      'villages', 'vehicles', 'curtains', 'dolphins', 'giraffes', 'chickens', 'kitchens', 'engineers',
      'questions', 'customers', 'materials', 'buildings', 'creatures', 'medicines', 'batteries', 'airplanes',
      'squirrels', 'computers', 'neighbors', 'languages', 'mountains', 'volcanoes', 'triangles', 'sidewalks',
      'factories', 'countries', 'elephants', 'dinosaurs', 'musicians', 'birthdays', 'notebooks', 'backpacks',
      'hospitals', 'vegetables', 'scientists', 'classmates', 'passengers', 'volunteers', 'newspapers', 'sunflowers',
      'crocodiles', 'astronauts', 'directions', 'hurricanes', 'satellites', 'inventions', 'containers', 'telephones',
      'experiments', 'instruments', 'restaurants', 'earthquakes', 'playgrounds', 'flashlights', 'microscopes', 'ingredients',
      'helicopters', 'skateboards', 'firefighters', 'temperatures', 'grasshoppers', 'caterpillars', 'thermometers', 'competitions',
      'hummingbirds', 'strawberries', 'thunderstorms', 'neighborhoods', 'conversations', 'refrigerators',
    ],
    func: [
      'under', 'beside', 'during', 'before', 'without', 'around', 'behind', 'across',
      'between', 'beyond', 'inside', 'toward', 'unless', 'while', 'above', 'along',
      'among', 'below', 'since', 'until', 'about', 'after', 'through', 'against',
    ],
    base: [
      'apple', 'basket', 'blanket', 'bottle', 'branch', 'bridge', 'bucket', 'button',
      'cabin', 'camera', 'candle', 'carpet', 'carrot', 'castle', 'chair', 'chalk',
      'cherry', 'clock', 'closet', 'cloud', 'clover', 'collar', 'compass', 'cookie',
      'copper', 'cotton', 'crayon', 'curtain', 'cushion', 'desert', 'dinner', 'donkey',
      'drawer', 'drum', 'feather', 'fence', 'fiddle', 'flannel', 'flower', 'forest',
      'fountain', 'garden', 'garlic', 'glacier', 'glove', 'gravel', 'guitar', 'hammer',
      'harbor', 'helmet', 'honey', 'island', 'jacket', 'jungle', 'kettle', 'kitchen',
      'ladder', 'lantern', 'lemon', 'letter', 'lizard', 'locker', 'magnet', 'marble',
      'market', 'meadow', 'melon', 'mirror', 'mitten', 'monkey', 'muffin', 'napkin',
      'needle', 'noodle', 'orange', 'orchard', 'paddle', 'palace', 'pancake', 'parrot',
      'pebble', 'pencil', 'pepper', 'picnic', 'pillow', 'pirate', 'planet', 'pocket',
      'poster', 'potato', 'puddle', 'pumpkin', 'puppet', 'purple', 'puzzle', 'rabbit',
      'radish', 'raisin', 'ribbon', 'rocket', 'saddle', 'salmon', 'sandal', 'scooter',
      'shadow', 'shovel', 'silver', 'singer', 'skillet', 'slipper', 'soccer', 'socket',
      'sparrow', 'spider', 'sponge', 'spoon', 'squirrel', 'staple', 'statue', 'sweater',
      'teapot', 'thimble', 'ticket', 'timber', 'toaster', 'tomato', 'towel', 'tractor',
      'tunnel', 'turkey', 'turnip', 'turtle', 'umbrella', 'valley', 'velvet', 'violin',
      'waffle', 'wagon', 'walnut', 'washer', 'whistle', 'window', 'winter', 'zipper',
      'bright', 'bumpy', 'chilly', 'clever', 'cloudy', 'clumsy', 'crispy', 'curly',
      'dusty', 'empty', 'fluffy', 'foggy', 'frosty', 'gentle', 'glossy', 'golden',
      'grainy', 'hollow', 'humble', 'jolly', 'lively', 'muddy', 'narrow', 'noisy',
      'pebbly', 'plump', 'polish', 'prickly', 'quiet', 'rusty', 'salty', 'shiny',
      'silky', 'sleepy', 'smooth', 'snowy', 'speckled', 'spicy', 'square', 'starry',
      'sticky', 'stormy', 'striped', 'sturdy', 'sunny', 'velvety', 'windy', 'wooden',
      'bounce', 'borrow', 'bundle', 'carve', 'chuckle', 'clatter', 'collect', 'crumble',
      'doodle', 'drizzle', 'fasten', 'flutter', 'gather', 'giggle', 'glimmer', 'grumble',
      'huddle', 'juggle', 'kindle', 'linger', 'mumble', 'nibble', 'paddle', 'patter',
      'polishing', 'rattle', 'rumble', 'scramble', 'shimmer', 'shuffle', 'sketch', 'snuggle',
      'sparkle', 'splatter', 'sprinkle', 'stumble', 'tangle', 'tinker', 'tumble', 'twinkle',
      'wander', 'whisper', 'wiggle', 'wobble', 'wrinkle',
      // Added 2026-11-29 so every answer length has wrong choices with the same number of letters.
      'run', 'eat', 'sit', 'cut', 'dig', 'mix', 'fix', 'hop',
      'nap', 'hug', 'sip', 'tug', 'zip', 'mop', 'sew', 'buy',
      'pay', 'win', 'fly', 'cry', 'add', 'rub', 'tap', 'pat',
      'nod', 'hum', 'jog', 'fry', 'jump', 'swim', 'sing', 'clap',
      'draw', 'read', 'wash', 'pull', 'push', 'bake', 'boil', 'chop',
      'fold', 'pack', 'pour', 'ride', 'sail', 'walk', 'wink', 'yawn',
      'dive', 'melt', 'race', 'skip', 'spin', 'toss', 'wipe', 'zoom',
      'learn', 'carry', 'start', 'reach', 'study', 'build', 'check', 'share',
      'sleep', 'catch', 'break', 'dance', 'climb', 'write', 'laugh', 'smile',
      'shout', 'throw', 'sweep', 'drink', 'stand', 'crawl', 'float', 'hatch',
    ],
    // Things you can point at, from 3 to 12 letters (added 2026-11-29). Part of the "base" pool, and the only
    // content words offered beside a small joining word such as "and" or "can".
    noun: [
      'sun', 'sky', 'sea', 'ice', 'air', 'mud', 'fog', 'bus',
      'car', 'van', 'jet', 'bed', 'box', 'bag', 'cup', 'hat',
      'map', 'key', 'pen', 'pan', 'jar', 'jug', 'mug', 'lid',
      'net', 'rug', 'mat', 'toy', 'pie', 'jam', 'egg', 'nut',
      'bun', 'tea', 'oil', 'ink', 'wax', 'tin', 'log', 'hay',
      'oak', 'ivy', 'web', 'den', 'hut', 'zoo', 'gym', 'lab',
      'dog', 'cat', 'pig', 'cow', 'hen', 'fox', 'owl', 'bee',
      'ant', 'bug', 'ape', 'paw', 'fur', 'fin', 'toe', 'arm',
      'leg', 'ear', 'eye', 'lip', 'jaw', 'cap', 'tie', 'bow',
      'pin', 'peg', 'tag', 'dot', 'gap', 'rim', 'tub', 'bin',
      'fan', 'kit', 'pad', 'cab', 'bay', 'pod', 'ray', 'dew',
      'pit', 'lap', 'job', 'boy', 'man', 'kid', 'son', 'dad',
      'mom', 'pal', 'vet', 'art', 'law', 'day', 'way', 'end',
      'top', 'lot', 'time', 'food', 'home', 'team', 'wind', 'fish',
      'rain', 'bird', 'tree', 'book', 'door', 'wall', 'road', 'park',
      'farm', 'lake', 'pond', 'hill', 'rock', 'sand', 'snow', 'star',
      'moon', 'boat', 'ship', 'bike', 'ball', 'game', 'song', 'desk',
      'lamp', 'bell', 'coin', 'rope', 'tent', 'kite', 'flag', 'nest',
      'seed', 'leaf', 'root', 'stem', 'corn', 'rice', 'milk', 'cake',
      'soup', 'salt', 'bean', 'pear', 'plum', 'lime', 'duck', 'frog',
      'goat', 'lamb', 'deer', 'bear', 'wolf', 'lion', 'seal', 'crab',
      'worm', 'moth', 'toad', 'hand', 'foot', 'nose', 'neck', 'knee',
      'chin', 'hair', 'bone', 'skin', 'coat', 'shoe', 'sock', 'boot',
      'belt', 'ring', 'yard', 'barn', 'cave', 'path', 'gate', 'roof',
      'tool', 'nail', 'wire', 'card', 'page', 'note', 'list', 'word',
      'line', 'edge', 'side', 'hole', 'pile', 'week', 'year', 'hour',
      'room', 'shop', 'town', 'city', 'mail', 'idea', 'plan', 'rule',
      'wave', 'heat', 'dust', 'wood', 'coal', 'gold', 'iron', 'wool',
      'silk', 'glue', 'soap', 'bath', 'sink', 'bowl', 'dish', 'fork',
      'lock', 'tape', 'tire', 'bulb', 'cart', 'sled', 'raft', 'pool',
      'club', 'crew', 'baby', 'girl', 'aunt', 'twin', 'chef', 'maze',
      'quiz', 'math', 'tune', 'body', 'soil', 'part', 'water', 'place',
      'light', 'plant', 'night', 'ocean', 'power', 'phone', 'paper', 'world',
      'brain', 'group', 'shape', 'money', 'store', 'space', 'train', 'class',
      'floor', 'storm', 'metal', 'truck', 'color', 'sound', 'house', 'earth',
      'river', 'beach', 'field', 'grass', 'stone', 'shell', 'plane', 'music',
      'story', 'movie', 'table', 'bread', 'fruit', 'juice', 'sugar', 'berry',
      'grape', 'peach', 'onion', 'pizza', 'salad', 'snack', 'lunch', 'sheep',
      'mouse', 'tiger', 'zebra', 'whale', 'shark', 'snail', 'snake', 'eagle',
      'goose', 'robin', 'puppy', 'bunny', 'camel', 'panda', 'otter', 'moose',
      'heart', 'mouth', 'tooth', 'thumb', 'elbow', 'wrist', 'ankle', 'shirt',
      'dress', 'scarf', 'watch', 'brush', 'broom', 'plate', 'glass', 'bench',
      'couch', 'shelf', 'stove', 'torch', 'candy', 'toast', 'crumb', 'canoe',
      'kayak', 'wheel', 'motor', 'robot', 'pedal', 'track', 'trail', 'coast',
      'cliff', 'creek', 'swamp', 'marsh', 'maple', 'daisy', 'tulip', 'acorn',
      'queen', 'nurse', 'pilot', 'coach', 'actor', 'baker', 'diver', 'clown',
      'child', 'uncle', 'month', 'piano', 'flute', 'banjo', 'tower', 'porch',
      'attic', 'igloo', 'hotel', 'block', 'brick', 'board', 'paint', 'chart',
      'graph', 'badge', 'medal', 'prize', 'score', 'people', 'ground', 'person',
      'energy', 'school', 'system', 'driver', 'animal', 'bottom', 'player', 'summer',
      'friend', 'screen', 'number', 'worker', 'moment', 'street', 'memory', 'signal',
      'parent', 'liquid', 'reason', 'future', 'mother', 'father', 'sister', 'doctor',
      'farmer', 'circle', 'corner', 'engine', 'bubble', 'marker', 'eraser', 'folder',
      'tablet', 'stream', 'beaver', 'pigeon', 'insect', 'kitten', 'banana', 'cheese',
      'butter', 'cereal', 'yogurt', 'surface', 'weather', 'problem', 'teacher', 'pattern',
      'battery', 'station', 'picture', 'bicycle', 'shelter', 'student', 'climate', 'machine',
      'balloon', 'rainbow', 'history', 'printer', 'sunrise', 'journey', 'village', 'country',
      'library', 'hallway', 'bedroom', 'dolphin', 'penguin', 'giraffe', 'gorilla', 'chicken',
      'lobster', 'seagull', 'popcorn', 'sunlight', 'computer', 'children', 'language', 'material',
      'pressure', 'airplane', 'schedule', 'mountain', 'question', 'medicine', 'exercise', 'notebook',
      'elephant', 'kangaroo', 'dinosaur', 'hospital', 'backpack', 'baseball', 'football', 'birthday',
      'calendar', 'sandwich', 'triangle', 'envelope', 'magazine', 'necklace', 'doorbell', 'campfire',
      'snowball', 'seashell', 'starfish', 'treasure', 'daughter', 'neighbor', 'direction', 'attention',
      'satellite', 'community', 'knowledge', 'chocolate', 'afternoon', 'vegetable', 'hurricane', 'earthworm',
      'structure', 'discovery', 'ecosystem', 'challenge', 'equipment', 'emergency', 'classmate', 'parachute',
      'passenger', 'breakfast', 'invention', 'container', 'volunteer', 'telephone', 'newspaper', 'sunflower',
      'pineapple', 'crocodile', 'spaceship', 'snowflake', 'classroom', 'fireplace', 'furniture', 'adventure',
      'rectangle', 'alligator', 'porcupine', 'jellyfish', 'astronaut', 'scientist', 'librarian', 'carpenter',
      'detective', 'atmosphere', 'difference', 'experience', 'microscope', 'earthquake', 'laboratory', 'background',
      'vocabulary', 'confidence', 'technology', 'ingredient', 'instrument', 'restaurant', 'playground', 'toothpaste',
      'experiment', 'flashlight', 'locomotive', 'salamander', 'greenhouse', 'generation', 'basketball', 'strawberry',
      'watermelon', 'skateboard', 'helicopter', 'motorcycle', 'lighthouse', 'toothbrush', 'woodpecker', 'rainforest',
      'wheelchair', 'trampoline', 'calculator', 'dictionary', 'electricity', 'information', 'temperature', 'competition',
      'environment', 'improvement', 'explanation', 'partnership', 'performance', 'firefighter', 'measurement', 'observation',
      'destination', 'grasshopper', 'caterpillar', 'thermometer', 'photography', 'celebration', 'imagination', 'wheelbarrow',
      'hummingbird', 'rattlesnake', 'construction', 'neighborhood', 'thunderstorm', 'conversation', 'refrigerator', 'kindergarten',
      'championship', 'encyclopedia', 'intersection', 'cheeseburger',
    ],
  };

  // Small joining words, and the job each one does in a sentence (extended 2026-11-29). The job decides which
  // wrong choices cannot fit: D points or counts (the, some), N stands for a name (they), P place or time word (with),
  // C joins ideas (and), X helping verb (can), A tells how or when (also), W question word (when), R direction
  // word (down). Two letters mean the word does both jobs.
  var FUNCTION_WORDS = {
    the: 'D', this: 'D', these: 'D', those: 'D', his: 'D', its: 'D', our: 'D', your: 'D',
    their: 'D', some: 'D', any: 'D', all: 'D', each: 'D', every: 'D', both: 'D', many: 'D',
    most: 'D', few: 'D', much: 'D', more: 'D', less: 'D', other: 'D', another: 'D', several: 'D',
    one: 'D', two: 'D', three: 'D', four: 'D', five: 'D', six: 'D', seven: 'D', eight: 'D',
    nine: 'D', ten: 'D', such: 'D', same: 'D', own: 'D', enough: 'D',
    that: 'DC',
    her: 'DN',
    they: 'N', them: 'N', you: 'N', she: 'N', him: 'N', others: 'N', someone: 'N', anyone: 'N',
    everyone: 'N', something: 'N', anything: 'N', nothing: 'N', itself: 'N', yourself: 'N', themselves: 'N',
    there: 'NA', here: 'NA',
    with: 'P', from: 'P', into: 'P', onto: 'P', upon: 'P', near: 'P', under: 'P', about: 'P',
    above: 'P', across: 'P', along: 'P', among: 'P', around: 'P', behind: 'P', below: 'P', beneath: 'P',
    beside: 'P', between: 'P', beyond: 'P', during: 'P', inside: 'P', outside: 'P', through: 'P', toward: 'P',
    within: 'P', without: 'P', against: 'P',
    for: 'PC', before: 'PC', after: 'PC', since: 'PC', until: 'PC',
    and: 'C', but: 'C', because: 'C', although: 'C', though: 'C', unless: 'C', than: 'C', whether: 'C',
    nor: 'C', neither: 'C',
    yet: 'CA', once: 'CA',
    are: 'X', was: 'X', were: 'X', been: 'X', can: 'X', may: 'X', will: 'X', must: 'X',
    could: 'X', would: 'X', should: 'X', might: 'X', cannot: 'X', shall: 'X', has: 'X', have: 'X',
    had: 'X', does: 'X', did: 'X',
    not: 'A', also: 'A', then: 'A', too: 'A', often: 'A', very: 'A', just: 'A', now: 'A',
    still: 'A', even: 'A', again: 'A', never: 'A', always: 'A', only: 'A', well: 'A', sometimes: 'A',
    together: 'A', soon: 'A', almost: 'A', already: 'A', ever: 'A', quite: 'A', rather: 'A', later: 'A',
    however: 'A', instead: 'A', perhaps: 'A', maybe: 'A',
    when: 'W', where: 'W', why: 'W', how: 'W', what: 'W', which: 'W', who: 'W', whose: 'W',
    while: 'W',
    over: 'R', off: 'R', out: 'R', down: 'R', back: 'R', away: 'R',
  };

  // Words offered as the wrong choices for a small joining word, by kind. "verb" holds verb forms that are never
  // a naming or describing word, so they cannot fit where a joining word goes.
  var FUNCTION_DISTRACTORS = {
    be: [
      'are', 'was', 'can', 'may', 'will', 'were', 'must', 'been', 'could', 'would',
      'might', 'should', 'cannot',
    ],
    have: ['has', 'had', 'did', 'have', 'does'],
    subj: ['she', 'they'],
    obj: ['him', 'them'],
    det: ['the', 'its', 'our', 'your', 'their', 'every', 'these', 'those'],
    prep: [
      'with', 'from', 'into', 'onto', 'upon', 'near', 'under', 'about', 'above', 'across',
      'along', 'among', 'around', 'behind', 'below', 'beneath', 'beside', 'between', 'beyond', 'during',
      'inside', 'outside', 'through', 'toward', 'within', 'without', 'against',
    ],
    verb: [
      'ran', 'sat', 'ate', 'got', 'met', 'won', 'fed', 'led', 'hid', 'dug',
      'went', 'came', 'said', 'gave', 'took', 'knew', 'kept', 'told', 'sent', 'grew',
      'flew', 'drew', 'wore', 'woke', 'sang', 'swam', 'rode', 'sold', 'paid', 'began',
      'broke', 'spoke', 'wrote', 'drove', 'threw', 'stood', 'heard', 'slept', 'swept', 'spent',
      'built', 'meant', 'shook', 'chose', 'froze', 'became', 'forgot', 'begins', 'brings', 'learns',
      'allows', 'enjoys', 'exists', 'agrees', 'taught', 'caught', 'bought', 'thought', 'brought', 'becomes',
      'happens', 'belongs', 'depends', 'arrives', 'decides', 'appears', 'follows', 'contains', 'includes', 'explains',
      'provides', 'requires', 'believes', 'prepares', 'remembers', 'describes', 'continues', 'discovers', 'considers',
    ],
  };

  // For each job, the kinds of word that cannot do that job. "noun" is the CURATED_BANK.noun list.
  var FUNCTION_ALLOWED = {
    D: ['be', 'have', 'subj', 'verb'],
    N: ['be', 'have', 'prep', 'verb'],
    P: ['subj', 'be', 'det', 'verb', 'noun'],
    C: ['be', 'det', 'obj', 'verb', 'noun'],
    X: ['det', 'prep', 'obj', 'subj', 'noun'],
    A: ['det', 'obj', 'verb', 'noun'],
    W: ['be', 'have', 'obj', 'verb', 'noun'],
    R: ['be', 'verb', 'noun'],
  };

  // Pointer words. A "det" wrong choice is offered only when the word after the blank is one of these.
  var POINTER_WORDS = Object.create(null);
  ['a', 'an', 'the', 'my', 'his', 'her', 'its', 'our', 'your', 'their', 'this', 'that', 'these', 'those']
    .forEach(function (w) { POINTER_WORDS[w] = true; });

  // Never offered as a wrong choice: plain words that fit almost any sentence (big, get), and noises.
  var NEVER_OFFERED = Object.create(null);
  [
    'new', 'old', 'big', 'bad', 'good', 'best', 'real', 'main', 'full', 'sure', 'nice', 'fine',
    'able', 'true', 'free', 'easy', 'hard', 'next', 'last', 'first', 'whole', 'great', 'little', 'small',
    'large', 'long', 'short', 'high', 'low', 'late', 'young', 'right', 'wrong', 'different', 'important', 'special',
    'certain', 'common', 'simple', 'single', 'entire', 'extra', 'get', 'let', 'put', 'say', 'see', 'use',
    'try', 'set', 'make', 'take', 'give', 'come', 'keep', 'look', 'want', 'need', 'like', 'know',
    'think', 'find', 'seem', 'feel', 'become', 'begin', 'mean', 'yes', 'hey', 'wow', 'bye', 'aha',
    'boo', 'bam', 'pah', 'goo', 'ish', 'los', 'com', 'ups', 'err', 'via', 'per', 'etc',
  ].forEach(function (w) { NEVER_OFFERED[w] = true; });

  // Maze passages, all original text (rewritten and extended 2026-11-28).
  // Replaces the whole STARTER_PASSAGES array in packet_maze_builder.js. See HANDOFF.md first:
  // these need MAX_ITEMS raised to 100 (and the 60 clamp in generateMaze raised to 120), or forms get cut at 50 blanks.
  // Comment per entry: words, blanks from generateMaze at everyN 7 with the raised cap, Flesch-Kincaid grade.
  var STARTER_PASSAGES = [
    // ---- Band 2-3 (Grades 2-3) ----
    // 400 words, 54 blanks, FK 3.1, replaces the old Form A text
    {
      id: 'g2_3_pond_helpers',
      bandKey: '2-3',
      form: 'A',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'The Busy Pond Behind the School',
      summary: 'Form A · Nonfiction passage about frogs, dragonflies, and seasonal pond life (~400 words).',
      everyN: 7,
      passage: [
        'Behind our school there is a small pond with tall green grass all around it. Every morning, we walk slowly on a wooden path to see the animals wake up.',
        'Tiny green frogs sit on wide lily pads. Bright blue dragonflies fly over the water and catch bugs in the air. Under the water, little fish swim fast between the rocks when a shadow passes.',
        'In the spring, the frogs lay eggs in the water. The eggs look like clear jelly with black dots inside. Soon the dots turn into tadpoles with long tails. Over many weeks, the tadpoles grow legs, and their tails get shorter. By summer, many of them hop out of the water as small frogs.',
        'Turtles live in the pond too. On warm days, they climb onto a log to sit in the sun. If we walk too close, they slide back into the water with a splash. So we stand still and talk in soft voices.',
        'Tall plants grow along the muddy edge of the pond. Small birds use them to build their nests. In early summer, baby ducks swim in a line behind their mother. They look for seeds and plants to eat.',
        'Dragonflies start life in the water too. The young ones crawl on the bottom and hunt for small bugs. When they are ready, they climb up a plant stem. Their skin splits open, and a dragonfly with shiny wings comes out. The wings dry in the sun before it can fly.',
        'In the fall, orange leaves drop on the pond and sink to the bottom. Many frogs rest in the soft mud at the bottom and sleep through the cold winter.',
        'We write about each change in our class books. We draw the frogs, birds, fish, and plants that we see. Our teacher brings a jar so we can look at pond water up close. We find tiny bugs that swim and wiggle. Then we pour the water back so the bugs can go home.',
        'We also count the animals we see each day. Some weeks we count many ducks, and some weeks we count none. We keep our lists on a big chart in the hall so other classes can see.',
        'The pond is a home for many living things, and they all share it. When spring comes back, the animals become busy again, and we are ready to watch.',
      ].join('\n\n'),
    },
    // 403 words, 53 blanks, FK 3.1, replaces the old Form B text
    {
      id: 'g2_3_garden_pollinators',
      bandKey: '2-3',
      form: 'B',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'How Backyard Pollinators Help Gardens Grow',
      summary: 'Form B · Nonfiction passage about bees, butterflies, and backyard vegetable gardens (~400 words).',
      everyN: 7,
      passage: [
        'Each spring, people plant bright flowers by their gardens to bring in good bugs. On sunny days, fuzzy bees buzz from flower to flower.',
        'A bee lands on a flower to drink a sweet juice from deep inside. While it drinks, yellow dust called pollen sticks to its legs and back. When the bee flies to the next plant, some of the dust rubs off. This helps the plant make fruit and seeds.',
        'A bee has a fuzzy body. The fuzz helps the dust stick to it. A bee can carry a lot of it.',
        'Bees do not keep all the sweet juice for themselves. Honey bees carry it back to their hive. There, they turn it into honey to feed the hive through the winter. One hive can hold many thousands of bees that all work together.',
        'Some bees live alone and not in a hive. They may make a small nest in the ground or in a hollow stem. These bees rarely sting, and they help gardens a lot.',
        'Butterflies and some small birds visit the flowers too. Pumpkin plants, apple trees, and berry bushes all need visits from bees to make fruit. Without these helpers, many gardens would grow much less food.',
        'Butterflies drink from flowers with a long, thin tongue. The tongue stays rolled up in a tight curl when they are not eating. Many butterflies like flat flowers where they can land and rest.',
        'Moths help plants too. Many moths fly at night and visit pale flowers that smell sweet. In the dark, they carry pollen from plant to plant. These flowers do not need bright colors, because the moths can follow the sweet smell.',
        'People can help in easy ways. They can set out a dish of water with a few stones in it for bees to land on. They can also plant flowers that bloom from spring until fall. They can leave a small part of the yard wild, with old leaves and soft dirt where bees can nest.',
        'Some classes plant a flower garden for bees at school. Kids dig small holes, set in the plants, and water them each week. Then they keep notes on how many bees and butterflies come to visit.',
        'When you watch bees at work in the sun, you can see how plants and animals help each other. If a bee comes near you, stand still and let it work.',
      ].join('\n\n'),
    },
    // 400 words, 52 blanks, FK 3.0, replaces the old Form C text
    {
      id: 'g2_3_school_library_map',
      bandKey: '2-3',
      form: 'C',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Finding Good Books in the School Library',
      summary: 'Form C · Nonfiction passage about library shelves, book guides, and reading corners (~400 words).',
      everyN: 7,
      passage: [
        'Once a week, our class walks down the hall to visit the sunny school library. Tall shelves hold picture books, fun stories, and books about animals.',
        'Each shelf has a sign that tells which kinds of books are stored there. Story books are put in order by the last name of the writer. That way, we can find the books we like fast. Books about space, trains, and the ocean sit together by the big window.',
        'Some books tell stories that are made up. Other books give facts about our world. These fact books are on their own shelves, and each one has a number on a small label. Books with the same number are about the same thing. Some children like long books with chapters, while others like comics or books full of bright photos.',
        'There is a shelf just for new readers. These books have big print and lots of pictures. Some older children like to read them to their younger brothers and sisters at home.',
        'If you want a book about bugs or baking, ask the librarian at the desk. One word typed into the computer shows where the book is. It also shows if someone else has the book now.',
        'Our teacher reads a story to us at the start of each visit. One week it is a funny book about a dog. The next week it is a true book about a whale or a big storm. We sit on the rug and listen, and then we talk about our best part.',
        'After we each pick two books, we take them to the front desk. We put a paper slip inside each book that shows the day it is due. We carry the books with care as we walk back to class. We bring them back on time so other children can read them too.',
        'We take good care of library books. We keep them away from food and drinks. We turn the pages slowly with clean hands. We use a bookmark and do not fold the corner of a page. If a book gets wet or torn, we tell an adult right away.',
        'Then we sit on soft pillows and read. It is the best quiet time of the week. Books can show us places we have never seen and teach us new things. Each week, we can choose something new to learn about.',
      ].join('\n\n'),
    },
    // 398 words, 52 blanks, FK 2.8, new form
    {
      id: 'g2_3_rain_snails',
      bandKey: '2-3',
      form: 'D',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Snails Come Out After the Rain',
      summary: 'Form D · Nonfiction passage about snails, shells, and how they move and eat (~400 words).',
      everyN: 7,
      passage: [
        'After a spring rain, we often find small brown snails on the sidewalk near our school. They come out because the ground is wet and cool, which helps them move.',
        'A snail carries its shell on its back all day. The shell is its home and keeps its soft body safe. When the sun gets hot, a land snail pulls inside and seals the opening with a thin dry layer.',
        'Snails are not insects. They belong to the same big group as clams and slugs. A slug is like a snail with no shell to carry. Scientists have found many different kinds of snails living on land, in ponds, and in the ocean.',
        'A baby snail hatches from a tiny round egg. It already has a thin shell when it comes out. As the snail grows, it adds a little more shell to the open end. That is why the shell turns round and round in a curl.',
        'A snail moves on one wide foot. The foot makes a shiny, slimy trail that helps it slide over rocks and sticks. The trail shows where the snail traveled. The slime also guards its soft foot, even on sharp sand. Snails move very slowly, but they can hide in their shells.',
        'Land snails have two pairs of feelers on their heads. The long pair has tiny eyes at the tips, and the short pair helps the snail smell its food.',
        'Snails eat leaves, moss, and old fruit on the ground. A snail has a mouth under its head. Inside is a rough tongue with many tiny teeth. The snail uses it to scrape off bits of leaf.',
        'Birds, frogs, and beetles like to eat snails, so snails hide under logs in the day. In the cold winter, many snails dig into the soil or hide under leaves. They close up their shells and rest until spring.',
        'Our class once kept two snails in a tank for a week. We gave them wet paper, fresh lettuce, and bits of clean eggshell, which snails nibble to keep their shells strong. We watched them climb the glass and saw the bottom of the foot. Then we put them back where we found them.',
        'When you find a snail, look closely but leave it where it is, because its soft body is easy to hurt. If you do touch one, wash your hands after.',
      ].join('\n\n'),
    },
    // 405 words, 54 blanks, FK 2.7, new form
    {
      id: 'g2_3_bean_sprouts',
      bandKey: '2-3',
      form: 'E',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Watching a Bean Seed Grow',
      summary: 'Form E · Nonfiction passage about how a bean seed sprouts into a plant (~400 words).',
      everyN: 7,
      passage: [
        'Our class planted bean seeds in clear cups so we could watch them grow. We set the cups on a sunny shelf by the window.',
        'Before we planted, we soaked the beans in water for one night. The next day they were bigger, and their coats were wrinkled. We pushed each bean against the side of a cup so we could see it.',
        'A bean seed has a hard coat on the outside. Inside the coat, a tiny plant waits with a small store of food. When the seed gets wet, the coat turns soft and starts to split.',
        'Seeds need water, air, and warmth to start growing. They do not need light at first, because the food inside the seed gives them a start.',
        'We tried a test with two cups. One cup got a little water every day, and the other cup stayed dry. The beans in the dry cup did not grow at all. That showed us that seeds need water to start growing.',
        'In the wet cup, a thin root comes out first. It pushes down into the soil, where it holds the plant in place and takes in water. Next, a pale stem bends up and lifts the seed toward the light.',
        'Soon the two halves of the seed open, and a pair of small leaves comes out between them. The seed halves feed the young plant until its new leaves can make food.',
        'Green leaves make food for the plant from sunlight, air, and water. That is why our plants lean toward the window.',
        'As the plant gets bigger, the roots spread out and grow tiny hairs. The hairs help the roots take in more water. We can see them pressed against the clear sides of the cup.',
        'Later, the plant may grow small flowers that are white, pink, or purple. After the flowers fade, long green pods grow in their place. Inside each pod are new bean seeds that can be planted again.',
        'Gardeners often save dry beans from their best plants. They keep the seeds in a cool, dry place until the next spring. Then the seeds are ready to be planted, and new bean plants can grow.',
        'Each morning, we measure the stems with a ruler and draw what we see. By the end of the month, some plants are taller than the cups. Soon we will take them home and plant them in the ground.',
      ].join('\n\n'),
    },
    // 397 words, 53 blanks, FK 2.8, new form
    {
      id: 'g2_3_crossing_guard',
      bandKey: '2-3',
      form: 'F',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'The Crossing Guard on the Corner',
      summary: 'Form F · Nonfiction passage about how a crossing guard helps students cross the street (~400 words).',
      everyN: 7,
      passage: [
        'Every school morning, a crossing guard stands at the busy corner by our playground. The guard wears a bright vest so drivers can see it from far away.',
        'Before school starts, the guard gets to the corner early. The guard looks up and down the street and checks that the path is clear. Then the guard waits for the first children to come.',
        'The guard holds a red sign on a long pole. When it is time to cross, the guard steps into the street. The guard lifts the sign up high. Cars and trucks must stop and wait.',
        'Children wait on the curb until the guard waves them across. They walk, not run, and stay inside the white lines. Small children hold hands with a parent or an older child.',
        'Crossing guards learn rules before they start the job. They learn where to stand so drivers can see them. They learn how to hold the sign and how to signal with their hands.',
        'Drivers have rules to follow too, and in many places they must slow down near a school. When they see the red sign, they stop and wait. They do not go until every child is safe on the other side.',
        'On rainy days, the guard wears a long coat and stays at the corner. On snowy days, the guard makes sure the path is not too slippery.',
        'The guard also watches for bikes and buses. If a driver does not stop, the guard blows a loud whistle. Children who ride bikes get off and walk them across the street.',
        'The guard teaches children how to be safe on their own. Stop at the curb and look both ways. Listen for cars before you step into the street. Always cross at the corner, where drivers expect to see you.',
        'A crossing guard has a big job. Mornings can be loud and busy, with cars, buses, and people all around. The guard stays calm and watches the whole street. Because of the guard, kids and drivers know just what to do.',
        'Many guards get to know the children by name. They say good morning and smile at each child. Some classes make cards to thank their guard for all of that help.',
        'At the end of the day, the guard comes back to help everyone get home safely. Many families wave and say thank you.',
      ].join('\n\n'),
    },
    // 398 words, 53 blanks, FK 3.1, new form
    {
      id: 'g2_3_morning_bakery',
      bandKey: '2-3',
      form: 'G',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'How Bread Is Made at the Bakery',
      summary: 'Form G · Nonfiction passage about how bakers mix, shape, and bake bread (~400 words).',
      everyN: 7,
      passage: [
        'Long before the sun comes up, bakers start work in the warm kitchen of a small bakery. They want fresh bread ready when the doors open. Some people line up outside before it is time.',
        'First, a baker mixes flour, water, salt, and yeast in a big bowl. Yeast is tiny and alive. It eats a little sugar and makes bubbles of gas.',
        'Next, the baker presses and folds the dough on a wide table. This makes the dough soft and stretchy. Then the dough rests in a warm spot. The bubbles make it puff up.',
        'The bubbles get trapped in the stretchy dough, like air in a balloon. When the bread bakes, the heat makes the bubbles grow even bigger before the dough sets. That is why a slice of bread is full of tiny holes.',
        'The baker cuts the dough into pieces and shapes each piece into a loaf. A quick cut on top gives the bread room to grow in the oven.',
        'Bakers make many kinds of bread. Some loaves are long and thin with a crunchy crust. Others are round and soft, and some have seeds on top. Each kind needs its own mix and its own time in the oven.',
        'Bakers use a few simple tools. They use a scale to weigh the flour so each batch comes out the same. They use a flat wooden paddle to slide the loaves in and out of the oven.',
        'The loaves bake in a hot oven until the crust turns golden brown. The baker sets a timer so the bread does not burn. Soon the air outside the bakery smells wonderful.',
        'Some bakers make bread with whole grain flour. This flour is brown and has more of the seed in it. It makes bread that is darker and a little heavier.',
        'Bread is not the only thing at the bakery. Bakers also make rolls, muffins, and sweet buns. Some bakeries make cakes for birthdays and other special days.',
        'Baking bread takes care and practice. A new baker learns by watching and helping. After many tries, the baker can tell by touch when the dough is ready.',
        'When the bread comes out, it cools on metal racks. Then the baker puts it in paper bags for the first people in line. Later, the bakers clean the kitchen and get ready to start again the next morning.',
      ].join('\n\n'),
    },
    // 399 words, 53 blanks, FK 2.9, new form
    {
      id: 'g2_3_falling_snow',
      bandKey: '2-3',
      form: 'H',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'How Snowflakes Form and Fall',
      summary: 'Form H · Nonfiction passage about snowflakes, wet and dry snow, and snow as a blanket (~400 words).',
      everyN: 7,
      passage: [
        'On a cold winter day, gray clouds can fill the sky with soft white snow. Each flake falls slowly and lands without a sound.',
        'A snowflake starts high in a cloud as a tiny bit of dust. Water in the cold air freezes onto the dust and makes a small piece of ice. As it falls, more water freezes onto it, and it grows arms.',
        'Snow only falls when the air is cold enough. If the air near the ground is warm, the flakes melt as they fall and turn into rain. Sometimes they melt and then freeze again into tiny balls of ice.',
        'Most snowflakes have six sides or six arms, because of the way water freezes into ice. Two flakes almost never look just the same, because each one takes its own path through the cloud.',
        'Snowflakes come in many shapes. Some look like flat stars with lacy arms. Others look like thin needles or tiny tubes. The shape depends on how cold and wet the air is inside the cloud.',
        'Snow looks white, but each piece of ice is clear like glass. Light bounces off all the tiny sides of the flakes. That makes the snow look white.',
        'Snow can be wet or dry. Wet snow is heavy and good for making snowmen. Dry snow is light and blows across the road like dust.',
        'A thick layer of snow covers the ground and holds in some warmth. It keeps the soil from getting too cold, so plant roots and sleeping animals stay safe.',
        'Animals get ready for snow in many ways. Some birds fly to warmer places. Some foxes grow thick white fur. Mice make tunnels under the snow, where it is not as cold or windy.',
        'Snow can also help people. In many places, snow on the mountains melts slowly in the spring. That water fills rivers and lakes, and people use it for drinking and for farms.',
        'Weather watchers measure snow after a storm. They set a flat board on the old snow and use a ruler to check how deep the new snow is.',
        'On a snowy day, you can catch snowflakes on a dark cloth. Look at them up close with a hand lens before they melt.',
        'When the sun comes back, the snow begins to melt, and the water soaks into the ground to help new plants grow in the spring.',
      ].join('\n\n'),
    },
    // 400 words, 53 blanks, FK 3.0, new form
    {
      id: 'g2_3_lunch_bins',
      bandKey: '2-3',
      form: 'I',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Where Our Lunch Trash Goes',
      summary: 'Form I · Nonfiction passage about sorting lunch waste into recycling, compost, and trash (~400 words).',
      everyN: 7,
      passage: [
        'After lunch, our class sorts what is left on our trays into three bins by the door. Each bin has its own color.',
        'A helper stands by the bins to answer questions. Pictures on each bin show what belongs inside.',
        'The blue bin is for cans, bottles, and paper. A truck takes these things to a big building where machines sort them. Paper is soaked, cleaned, and pressed into new sheets.',
        'Old bottles can be melted and made into new bottles or other things. Old cans can be turned into new cans. When we use old things to make new ones, we take less from the earth.',
        'The green bin is for food scraps like apple cores and bread crusts. The scraps go to a compost pile. Over time, they break down into dark, rich soil for gardens.',
        'The pile needs air and a little water to work. Worms and tiny living things that are too small to see help break down the food. After a few months, the scraps turn into soil that smells like the forest floor.',
        'Paper can be made into new paper several times, but not forever. Each time it is made into new paper, the tiny strands get shorter. Clean paper is best, so we keep it away from wet food.',
        'Our class took a trip to see where the blue bin trucks go. Big belts carried cans and bottles past workers and machines. A strong magnet pulled some of the cans out of the pile. It was loud, but it was fun to watch.',
        'The gray bin is for trash that cannot be used again. That trash goes to a landfill, where it is buried in the ground. It can stay there for a very long time.',
        'Some things do not belong in any of the bins. Old batteries need to go to a special place, because they can harm the soil. We give them to our teacher to take there.',
        'Our class wants the gray bin to stay almost empty. So we bring lunch in boxes we can wash, and we use both sides of our paper. We take only the food we will eat. If we have an extra apple, we share it instead of throwing it away.',
        'Each week, two helpers weigh the gray bin and write the number on a chart. When the number goes down, the whole class cheers.',
      ].join('\n\n'),
    },
    // 401 words, 53 blanks, FK 3.1, new form
    {
      id: 'g2_3_fire_station',
      bandKey: '2-3',
      form: 'J',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'A Day at the Fire Station',
      summary: 'Form J · Nonfiction passage about how firefighters get ready and help their town (~400 words).',
      everyN: 7,
      passage: [
        'A fire station is a big building where firefighters work while they wait for a call for help. In many towns, they also eat and sleep there. Their day starts early.',
        'First, the new team says hello to the team that worked all night. They talk about what happened in the night. Then each person gets a job for the day.',
        'The team checks the big fire truck from front to back. They make sure the lights work and the tires are full of air. They look at each hose to see that it has no holes. They also test the tools that help them open doors and lift heavy things.',
        'Next, they check their own gear. Each firefighter has a thick coat, heavy pants, tall boots, and a hard hat. This gear keeps them safe from heat and flames. They also carry tanks of air so they can breathe in smoke. They hang their gear by the truck so they can put it on fast.',
        'They practice a lot, too, climbing long ladders and carrying heavy hoses across the yard. They spray water at a target to get better at aiming.',
        'The team spends many hours at the station. There is a kitchen where they cook big meals together. There are beds for when they work through the night. Everyone helps clean the floors, wash the dishes, and wash the truck.',
        'When a call comes in, a loud bell rings through the whole building. Everyone stops what they are doing right away. They pull on their boots, coats, and hats fast. Then they climb into the truck, and the big doors of the station open.',
        'Not every call is about a fire, since firefighters also help people who are sick or hurt. They help after car crashes and big storms. Sometimes they even help a pet that is stuck.',
        'Firefighters also visit schools to teach children how to stay safe. They show kids how to crawl low under smoke. They tell families to test the smoke alarm in their home. They ask each family to pick a place outside where everyone can meet.',
        'At the end of a long day, a new team comes in to take their place. The old team tells them what happened and passes on any news. Then they go home to rest. Day and night, there is always someone at the station ready to help.',
      ].join('\n\n'),
    },
    // 401 words, 54 blanks, FK 2.7, new form
    {
      id: 'g2_3_penguin_eggs',
      bandKey: '2-3',
      form: 'K',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Keeping Penguin Eggs Warm',
      summary: 'Form K · Nonfiction passage about how penguin parents care for eggs and chicks (~400 words).',
      everyN: 7,
      passage: [
        'Penguins are birds that cannot fly, but they are very good at taking care of their eggs. Both parents work hard. They keep each egg safe and warm.',
        'Some penguins live where it is cold and windy for much of the year. Snow and ice cover the ground, so there are no soft plants or grass. An egg must stay warm, or the chick inside will not grow.',
        'Some kinds of penguins build a nest on the ground. They pick up small stones and pile them into a ring. The stones keep the egg up off the wet ground. Sometimes a bird takes a stone from a nest next door, so the parents watch.',
        'The parents take turns sitting on the egg. One parent stays at the nest while the other goes to the sea to catch fish. After some days, they switch places. The parent who comes back is full and ready to sit.',
        'The biggest penguins do not make a nest at all. The mother lays one egg as the long, dark winter begins. Then the father rolls the egg up on top of his feet. He covers it with a warm fold of skin.',
        'The father stands with the egg on his feet for many weeks, and he does not eat during this time. To stay warm, the fathers huddle close together in a big group. They take turns standing in the middle, where it is warmest.',
        'While he waits, the mother is out at sea catching fish and growing strong. She comes back around the time the egg hatches. She finds her family by calling, because each bird has its own voice.',
        'When a chick hatches, it is covered in soft gray down. The down keeps it warm, but it is not good for swimming. The parents feed the chick with food they carry back from the sea. The chick stays close to a parent so it does not get too cold.',
        'As the chick grows, it gets very hungry. Both parents go fishing to bring back enough food. The chicks wait together in a big group while the parents are gone.',
        'After a few months, the down falls off, and smooth new feathers grow in. Now the young penguin can swim in the cold sea. It dives under the waves and catches its own fish. One day, it may care for an egg of its own.',
      ].join('\n\n'),
    },
    // 401 words, 53 blanks, FK 3.0, new form
    {
      id: 'g2_3_class_soup',
      bandKey: '2-3',
      form: 'L',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Making Vegetable Soup Together',
      summary: 'Form L · Nonfiction passage about a class cooking a vegetable soup (~400 words).',
      everyN: 7,
      passage: [
        'One cold morning, our class decided to make a big pot of vegetable soup together. Each of us brought one thing from home to share. We could not wait to start.',
        'We put all the food on a long table. There were orange carrots, green beans, red tomatoes, and white potatoes. Someone brought a big onion, and someone else brought celery and corn. We talked about all the bright colors.',
        'First, we washed our hands with soap and warm water. Then we washed the food in a big bowl. We rubbed the dirt off the potatoes and carrots with our fingers. We dried everything with clean towels.',
        'Our teacher did all the cutting with a sharp knife. We watched from a safe spot and helped in other ways. Some of us snapped the ends off the green beans. Others pulled the green leaves off the corn and looked at the yellow seeds inside.',
        'Next, we read the steps for the soup out loud. We used cups to measure the water and poured it into a big pot. Our teacher turned on the hot plate and set the pot on top. We waited for the water to bubble.',
        'When the water was hot, our teacher added the potatoes and carrots first. They are hard, so they take the longest to cook. Then the beans, corn, celery, and onion went in. The tomatoes went in last, and they turned the water a pretty red.',
        'The soup needed to cook for a long time. While we waited, we drew each vegetable and wrote what it looked like. The whole room began to smell warm and good. Even the class next door asked what we were making.',
        'Our teacher stirred the pot with a long spoon. She checked a carrot to see if it was soft. Then she added a little salt and some herbs. We each took a turn to smell the steam from a safe distance.',
        'When the soup was ready at last, our teacher let it cool and poured it into small cups. We sat in a circle and ate it with crackers. Some of us tried foods we had never had before.',
        'After we ate, we washed the cups and spoons and wiped the tables. We wrote the steps on a big card so we could make the soup again. Cooking together was fun, and we all enjoyed sharing the soup.',
      ].join('\n\n'),
    },
    // 393 words, 51 blanks, FK 3.2, new form
    {
      id: 'g2_3_letter_trip',
      bandKey: '2-3',
      form: 'M',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'How a Letter Travels',
      summary: 'Form M · Nonfiction passage about how mail gets from one home to another (~390 words).',
      everyN: 7,
      passage: [
        'When you mail a letter to a friend, it goes on a long trip before it gets to the right house. Many people help it along the way. Each one has a job.',
        'First, you write your letter and fold it. Then you put it in an envelope. On the front, you write the name of your friend and where they live. You can also write your own address on the envelope. Then the letter can come back to you if it cannot get to your friend.',
        'Next, you stick a stamp in the top corner. The stamp shows that you paid to send the letter. Then you drop the letter into a mailbox or give it to the mail carrier.',
        'Later that day, a mail truck picks up the letters from the mailbox. The truck takes them to a big building where mail is sorted. This place is full of busy people and large machines. It is open all day and all night.',
        'The machines move the letters along fast belts. A camera scans the address on each one. Then the machine sends the letter into the right bin. It can sort many thousands of letters in an hour.',
        'If your friend lives nearby, the letter may stay in your town. If your friend lives far away, the letter rides in a truck or a plane. It may go all night to get to a sorting building near where your friend lives.',
        'At that building, the letters are sorted again into smaller groups. Each group is for one street or one part of town. The letters are put in the same order as the stops on the route.',
        'In the morning, the mail carrier loads the letters into a bag or a small truck. The carrier goes from house to house, even when it rains. At each stop, the carrier delivers the right mail.',
        'When your friend opens the mailbox, there is your letter. Your friend can see your name and know who sent it. If your friend writes back, the letter will make the same trip the other way.',
        'Many letters get there in just a few days, even when they go a long way. It takes many workers to move all that mail. When you get a letter, think about all the people and machines that helped it reach you.',
      ].join('\n\n'),
    },
    // 394 words, 52 blanks, FK 2.9, new form
    {
      id: 'g2_3_squirrel_nuts',
      bandKey: '2-3',
      form: 'N',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Squirrels Get Ready for Winter',
      summary: 'Form N · Nonfiction passage about how squirrels gather and store food (~390 words).',
      everyN: 7,
      passage: [
        'In the fall, squirrels are some of the busiest animals in the park. They run up and down the trees all day long. They are getting ready for the cold winter.',
        'Food will be hard to find when snow covers the ground. So squirrels spend the fall gathering as much food as they can. They look for nuts, seeds, and pine cones. They pick up acorns that fall from tall oak trees.',
        'A squirrel has strong front teeth that never stop growing. It uses them to crack open hard shells and get to the food inside. Chewing on nuts keeps its teeth from getting too long.',
        'Many squirrels do not keep all their food in one place. Instead, they dig lots of small holes in the ground. A squirrel drops a nut into a hole and pats the dirt down on top. Then it runs off to bury the next one in a new spot. It may bury hundreds of nuts this way.',
        'Scientists have seen some squirrels pretend to bury a nut, but they keep the nut in their mouths. This may trick other animals that are watching. Then the squirrel hides the nut somewhere else.',
        'When winter comes, the squirrel goes back to find its food. It uses its good nose to smell the nuts under the snow. It also seems to remember where many of its holes are.',
        'A squirrel does not find every nut it buries. Some nuts stay in the ground all winter. In the spring, a few of them start to grow. Over many years, a lost acorn can become a tall new oak tree.',
        'Squirrels also get their homes ready for the cold. Many squirrels build a round nest high in a tree. They use sticks, leaves, and moss to make it thick and soft. Some squirrels live in a hole in an old tree trunk instead.',
        'Their bodies change too. A squirrel grows a thicker coat of fur in the fall. Its tail is big and fluffy, and it can wrap the tail around its body to stay warm.',
        'Tree squirrels do not sleep all winter. On very cold days, they stay curled up in their warm nests. On sunny days, they come out to dig up a snack. Thanks to all their hard work in the fall, they have food to eat until spring returns.',
      ].join('\n\n'),
    },
    // 398 words, 52 blanks, FK 2.7, new form
    {
      id: 'g2_3_moon_shapes',
      bandKey: '2-3',
      form: 'O',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Why the Moon Changes Shape',
      summary: 'Form O · Nonfiction passage about the phases of the moon (~400 words).',
      everyN: 7,
      passage: [
        'If you look at the moon every night for a month, you will notice that its shape seems to change. Sometimes it is a big round circle. Other times it is a thin curve.',
        'The moon does not really change its shape. It is always a round ball made of rock. What really changes is how much of the bright part we can see from our home on the earth.',
        'The moon does not make any light of its own. It shines because sunlight lands on it and bounces off. Half of the moon always faces the sun, so that half is always bright. The other half faces away from the sun, so it is dark.',
        'The moon moves around the earth in a big circle. It takes about a month to go all the way around. As it travels, we see the bright half from different angles.',
        'Sometimes the moon is between the earth and the sun. Then the bright half faces away from us, and we see only the dark half. On those nights, it looks like there is no moon at all. People call this a new moon.',
        'A few nights later, we can see a thin edge of the bright side. It looks like a thin curved line of light in the sky. Each evening after that, the bright part gets a little bigger.',
        'After about one week, we see half of the moon lit up. It looks like a circle cut right down the middle. The bright part keeps growing for another week. People call these changing shapes the phases of the moon.',
        'Then comes the full moon. Now the earth is between the moon and the sun, so we see the whole bright half. The full moon looks like a big round circle. On a clear night, it can brighten the ground outside.',
        'After the full moon, the bright part starts to shrink. Night by night, it gets smaller until we see only a thin curve again. Then the moon seems to disappear, and the whole pattern starts over.',
        'You can keep a moon chart at home. Each night, draw the shape you see in a small square on your paper. Sometimes you can even see the moon in the daytime sky. After a month, your chart will show how the moon seems to grow and shrink as it travels around us.',
      ].join('\n\n'),
    },
    // 401 words, 54 blanks, FK 2.8, new form
    {
      id: 'g2_3_dairy_milk',
      bandKey: '2-3',
      form: 'P',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'From the Farm to Your Cup',
      summary: 'Form P · Nonfiction passage about how milk gets from a dairy farm to the store (~400 words).',
      everyN: 7,
      passage: [
        'Most of the milk we drink comes from cows that live on dairy farms. It takes many steps and many helpers to bring that milk to your cup. Let us follow the milk from the barn to the store.',
        'A cow can only make milk after she has a calf. The calf drinks some of the milk at first. The farmer then milks the cow so people can have milk too.',
        'Cows need lots of good food to make milk. They eat grass, hay, and corn, and they chew for many hours each day. They also drink a lot of clean water. Farmers keep the barn clean and dry so the cows stay healthy and calm.',
        'Many farms milk their cows in the morning and again in the evening. The cows walk into a special room where each one stands in its own spot. After a worker cleans each cow, a machine with soft cups fits onto the cow and gently pulls out the milk.',
        'The fresh milk flows through clean pipes into a big metal tank. The tank keeps the milk very cold. Cold milk stays fresh longer, because germs cannot grow as fast.',
        'Every day or two, a truck with a shiny tank comes to the farm. The driver checks the milk before pumping it into the truck. Then the truck drives to a large building where milk is made ready to sell.',
        'At this building, workers test the milk to make sure it is clean and safe. Next, the milk is heated for a short time to kill most germs. After that, it is cooled again right away.',
        'Not all of the milk goes into cartons. Some of it is made into cheese, butter, yogurt, or ice cream. All of these foods start with milk from a cow.',
        'Machines pour the milk into jugs and cartons and close the tops. Each one gets a date that tells how long the milk will stay fresh. Cold trucks then carry the milk to stores all over town.',
        'At the store, workers put the milk on cold shelves right away. When your family buys it, you should put it in the fridge at home. That keeps it fresh and good to drink.',
        'When you pour a glass of milk, think about the long trip it took. Cows and farmers helped it get to you. Drivers and many other workers helped too.',
      ].join('\n\n'),
    },
    // 399 words, 54 blanks, FK 3.0, new form
    {
      id: 'g2_3_ant_teams',
      bandKey: '2-3',
      form: 'Q',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Ants Work as a Team',
      summary: 'Form Q · Nonfiction passage about how ants share jobs in a colony (~400 words).',
      everyN: 7,
      passage: [
        'Ants are small, but they get big jobs done. They do this by working together as a team. A large group of ants that lives together is called a colony.',
        'Most ants build their home under the ground. They dig long tunnels and small rooms. Some rooms are used to keep food, and others hold eggs and baby ants. Other kinds of ants make their homes inside old logs or under heavy rocks.',
        'Most colonies have at least one queen. The queen is often the biggest ant in the nest, and her main job is to lay eggs. She does not tell the other ants what to do. Each ant does its work by sensing what the nest needs.',
        'Most of the ants in a colony are workers. Some workers take care of the eggs and the young ants. Some dig new tunnels and carry dirt outside. Others keep the nest clean and carry away anything that does not belong.',
        'In many kinds of ants, young workers stay inside the nest at first. They feed the baby ants and keep them safe. As they grow older, they move on to jobs outside, such as looking for food.',
        'When an ant finds food, it hurries home and leaves a smell on the ground along the way. The other ants follow the smell back to the food. Soon there is a long line of ants going back and forth.',
        'Ants are very strong for their size. One ant can carry a crumb that is much heavier than itself. When a piece of food is too big, a few ants carry it together.',
        'Ants cannot talk the way people do, so they touch each other with their feelers. They also use smells to share news. A smell can tell other ants where to find food or warn them of danger.',
        'Some ants have the job of guarding the nest. They stand near the door and keep out ants from other nests. If something comes too close, they quickly alert the rest of the colony.',
        'Ants help the land around them too. Their tunnels let air and water reach deep into the soil. They also clean up bits of old food and dead bugs, which helps keep the ground healthy for plants.',
        'If you see a line of ants, stop and watch for a while. You might see a whole team at work.',
      ].join('\n\n'),
    },
    // 400 words, 54 blanks, FK 2.8, new form
    {
      id: 'g2_3_healthy_teeth',
      bandKey: '2-3',
      form: 'R',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Taking Care of Our Teeth',
      summary: 'Form R · Nonfiction passage about how teeth grow and how to keep them healthy (~400 words).',
      everyN: 7,
      passage: [
        'Our teeth help us bite, chew, and talk. That is why it is important to take good care of them. Teeth start to grow even before we are born.',
        'A new baby has no teeth that you can see, because the first teeth are hidden under the gums. When a child is several months old, the first small teeth begin to poke through. By the time a child is about three, a full set of first teeth has come in.',
        'These first teeth do not stay for good. Under each one, a bigger tooth is growing. In the early school years, the new tooth starts to push on the first tooth. The first tooth gets loose and falls out, and the new tooth fills the space.',
        'These new teeth are meant to last for the rest of our lives. As children grow older, extra teeth also come in at the back of the mouth.',
        'Different teeth have different jobs. The flat, sharp teeth in the front cut and bite our food. The pointed teeth next to them help tear food apart, and the wide teeth in the back crush and grind it.',
        'Each tooth has a hard, shiny outside layer. This layer is the hardest part of the whole body. Still, it can be hurt if we do not keep our teeth clean.',
        'Tiny germs live in every mouth. When bits of food stay on our teeth, the germs feed on them and make something that can wear away the hard outside layer. Over time, this can make a small hole in a tooth.',
        'Brushing is one of the best ways to stop this. We should brush our teeth in the morning and again before bed. A soft brush and a small dab of toothpaste work well. Be sure to brush every tooth, front and back.',
        'Floss is a thin string. It helps clean the spaces where a brush cannot reach. A parent can help younger children learn how to use it.',
        'Water is a great drink for healthy teeth. Sticky treats can stay on teeth for a long time. After you eat one, a drink of water helps wash it off your teeth.',
        'Visiting the dentist is part of caring for teeth too. The dentist counts and checks each tooth and cleans them until they shine. With good care, your teeth can stay strong and healthy for many years.',
      ].join('\n\n'),
    },
    // 403 words, 54 blanks, FK 3.0, new form
    {
      id: 'g2_3_bike_ride',
      bandKey: '2-3',
      form: 'S',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Learning to Ride a Bike Safely',
      summary: 'Form S · Nonfiction passage about learning to ride a bike and staying safe (~400 words).',
      everyN: 7,
      passage: [
        'Riding a bike is a fun way to play outside. It is also a way to get from place to place. Learning to ride takes time, and staying safe is part of learning.',
        'Before every ride, put on a helmet. A helmet should sit flat on top of your head and cover your forehead. The strap goes under your chin and should be buckled snug. It keeps your head safe if you fall.',
        'It also helps to wear bright clothes and shoes that cover your toes. Bright colors help other people see you. Keep your laces tied so they do not get caught in the chain.',
        'Many children start on a small bike that has no pedals. They sit on the seat and push along the ground with their feet. Soon they can lift their feet and glide for a while. This teaches them how to stay up without tipping over.',
        'When it is time to use pedals, start on a flat, smooth place with no cars, like a quiet park path. A parent can hold the back of the seat and walk beside you. Push down on one pedal to get going. Then keep pushing and look straight ahead, not down at the ground.',
        'You need to know how to stop, not just how to go. Some bikes have brakes on the handles that you squeeze with your hands. On other ones, you stop by pushing the pedals backward. Try stopping slowly many times until it feels easy.',
        'Most new riders fall sometimes. If you tip over, take a deep breath, check that you are not hurt, and try again. Each try helps your body learn to ride a little better.',
        'Before you ride, look over your bike with a parent. Squeeze the tires to make sure they are full of air. Test the brakes to be sure they work. Make sure the seat is not too high or too low. Ask for help if something looks loose or broken.',
        'When you ride near a street, always go with a parent or an older friend. Stop before each street you cross, and check for cars in every direction. Ride in a straight line so others can tell where you are going.',
        'Go slowly at first. Be kind and patient with yourself as you learn. If you keep trying and follow these safe habits, you will soon be riding with a big smile.',
      ].join('\n\n'),
    },
    // 405 words, 53 blanks, FK 3.2, new form
    {
      id: 'g2_3_rainbows',
      bandKey: '2-3',
      form: 'T',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Where Rainbows Come From',
      summary: 'Form T · Nonfiction passage about how sunlight and raindrops make a rainbow (~400 words).',
      everyN: 7,
      passage: [
        'A rainbow is a bright band of colors in the sky. You can sometimes see one after it rains. Rainbows are made when sunlight shines through tiny drops of water.',
        'Sunlight looks white or yellow to our eyes. But it is made of many colors all mixed up. We cannot see each color on its own until something splits the light apart.',
        'Raindrops can do just that. When sunlight goes into a raindrop, the light bends a little. Each color bends its own way, so the colors spread out. The light then bounces off the back of the drop and comes back out.',
        'Lots and lots of raindrops do this at the same time. Each drop sends one color of light straight to your eyes. All of those drops make the large curved shape of a rainbow.',
        'The colors in a rainbow are always in the same order. Red is on the outside of the curve. Then come orange, yellow, green, and blue. Purple is on the inside of the curve.',
        'To see a rainbow, the sun must be behind you, and the rain must be in front of you. That is why rainbows often show up in the morning or late in the day, when the sun is low in the sky. Near noon the sun is often too high, so rainbows are hard to see.',
        'Sometimes you might see two rainbows at once. The second rainbow is not as bright, and it sits above the first one. Its colors are switched, so red is on the inside.',
        'A rainbow is not something solid that you can touch. If you walk toward it, it seems to move away. That is because each person sees light from their own set of drops.',
        'From the ground, a rainbow looks like half of a circle. But from high up in a plane, people can sometimes see a whole round rainbow. It looks like a bright, round ring of colors.',
        'You can make your own rainbow on a sunny day. Stand with your back to the sun and use a hose or a spray bottle to make a fine mist of water. Look into the mist, and you may see a small rainbow of your own.',
        'Rainbows show us that sunlight holds many hidden colors. When the sun comes out after a rain shower, turn your back toward the sun and search the sky. You might see one.',
      ].join('\n\n'),
    },
    // 400 words, 54 blanks, FK 2.8, new form
    {
      id: 'g2_3_spider_webs',
      bandKey: '2-3',
      form: 'U',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'How Spiders Spin Webs',
      summary: 'Form U · Nonfiction passage about how spiders make and use their webs (~400 words).',
      everyN: 7,
      passage: [
        'Many spiders spin webs out of thin threads called silk. A web is a clever trap that helps a spider catch its food.',
        'Spiders are not insects. Insects have six legs, but a spider has eight legs. Spiders eat flies, moths, and other small insects. That means fewer pests in our homes.',
        'A spider makes silk inside its body. The silk comes out of tiny openings near the back end of the spider. It starts out runny, but it turns into a thread as the spider pulls it out.',
        'Silk is very thin, but it is very strong for its size. Some of its threads are dry and smooth. Other threads are covered with tiny sticky drops, so insects get caught on them.',
        'Many spiders build a round web. First, the spider lets out a long thread for the wind to carry. When the end sticks to a branch, the spider has a bridge. Next, it adds lines that reach out from the center, like the spokes on a bike wheel. Last, it walks around and around, adding a sticky line in a circle.',
        'Why does a spider not get stuck in its own web? It walks on the dry threads and stays off the sticky ones. It also has special claws on its feet that help it hold on.',
        'A spider waits in its web or hides nearby with one leg on a thread. When an insect lands in the web, the threads shake. The spider feels the shaking and knows just where to go. Then it wraps the insect in silk so it cannot get away.',
        'Wind, rain, and large insects often break webs. Some spiders eat their old web and then spin a new one, so the silk is not wasted. Many build a fresh web every evening.',
        'Not every spider hunts with a web. Some spiders run fast and jump on their food. These hunters still use silk to line a nest or to keep their eggs safe.',
        'Baby spiders use silk to travel. A tiny spider climbs up high and lets out a long thread. The breeze lifts the thread, and the little spider floats away to a new home.',
        'On a cool morning, look for webs in the grass or along a fence. Drops of water may shine on the threads. If you find a spider at work, stand still and watch it build.',
      ].join('\n\n'),
    },
    // 402 words, 55 blanks, FK 3.0, new form
    {
      id: 'g2_3_chicks_hatch',
      bandKey: '2-3',
      form: 'V',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'How a Chick Hatches',
      summary: 'Form V · Nonfiction passage about how a chick grows inside an egg and hatches (~400 words).',
      everyN: 7,
      passage: [
        'A baby chicken is called a chick. It grows inside an egg for about three weeks before it is ready to hatch.',
        'A mother hen lays her eggs in a soft nest of straw. Then she sits on them, and her warm body keeps the eggs cozy day and night. The hen also gently turns the eggs with her beak. She rolls them a little many times each day. This helps the chick grow the right way inside the shell.',
        'Inside the egg, the chick begins very small. It gets its food from the yellow part of the egg, which is called the yolk. Day by day, the chick grows larger and the yolk gets smaller. Soon the chick has a beak, wings, legs, and tiny feathers.',
        'A chick needs air, even inside the egg. The shell has many tiny holes that are too small to see. Fresh air passes through these openings.',
        'Near the end of the three weeks, the chick fills almost the whole egg. There is a small pocket of air at the wide end. The chick pokes its beak into this pocket and takes its very first breath. It may even start to peep, and the mother hen answers with soft clucks.',
        'Now the chick is ready to hatch. It has a small, hard point at the tip of its beak. The chick taps this point against the shell again and again until it makes a tiny crack. Then it rests for a while, because hatching is hard work.',
        'Next, the chick slowly turns inside the egg and keeps tapping. It cracks a line all the way around the shell. Then it pushes with its legs until the shell breaks open. Hatching can take many hours, and sometimes it takes a whole day.',
        'When the chick first comes out, it is wet and tired. Its feathers stick to it, so it rests under the warm hen until they dry. In a few hours, the chick is soft and fluffy. A new chick does not need to eat right away. Just before hatching, it took the last of the yolk into its body, and this food can last a day or more.',
        'Before long, the chick can walk and run on its own. It pecks at the ground for seeds and insects, and it stays close to its mother. In a few months, it will become a grown chicken.',
      ].join('\n\n'),
    },
    // 399 words, 52 blanks, FK 2.9, new form
    {
      id: 'g2_3_farmers_market',
      bandKey: '2-3',
      form: 'W',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'A Morning at the Farmers Market',
      summary: 'Form W · Nonfiction passage about how a farmers market works (~400 words).',
      everyN: 7,
      passage: [
        'A farmers market is a place where farmers sell the food they grow straight to the people who eat it. Many markets are outside in a park or a big lot. They are often open on one or two mornings each week. Some markets are open only in the warm months. Others are open all year.',
        'The farmers wake up very early on market day. Some of them pick fruit and vegetables the day before or that same morning. They pack the food into boxes and load the trucks. Then they drive to the market before the sun is up high.',
        'When they get there, each farmer sets up a spot. They put up tents to keep off the sun and rain. They set out tables and fill them with food. Many farmers write the prices on small signs so people can read them.',
        'Soon the shoppers start to come. They may see red apples, green beans, fresh corn, and bright carrots with the leafy tops still on. Some tables have eggs, honey, bread, or flowers.',
        'The food at a market changes with the seasons. In the spring, there may be peas and green leaves. In the summer, there are lots of berries, peppers, and sweet melons. In the fall, there are squash, apples, and big round pumpkins.',
        'Shoppers often bring their own bags or baskets. They pick out what they want and hand it to the farmer. The farmer may weigh the food on a scale to find the price. Then the shopper pays, and the money goes right to the farmer.',
        'A market is a good place to ask questions. People can ask how a plant was grown or how to cook a new food. Farmers like to talk about their work.',
        'Food from the market did not have to go very far. It was picked just a short time ago, so it is fresh. Buying food here also helps farmers earn the money they need to keep their farms.',
        'Around noon, the market starts to close. The farmers pack up the food that did not sell. They take down their tents and tables and load the trucks again.',
        'Then the farmers drive home to their fields. Before the next market day, they will water the plants, pull weeds, and pick more food. A farmers market brings farmers and shoppers together. Everyone gets to share good food.',
      ].join('\n\n'),
    },
    // 399 words, 54 blanks, FK 2.9, new form
    {
      id: 'g2_3_traveling_seeds',
      bandKey: '2-3',
      form: 'X',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'How Seeds Travel',
      summary: 'Form X · Nonfiction passage about how seeds move to new places (~400 words).',
      everyN: 7,
      passage: [
        'Plants cannot walk, but their seeds can travel. A seed is the small part of a plant that can grow into a new plant.',
        'Why do seeds need to travel? If every seed dropped under its parent plant, the young plants would be crowded together. They would have to share the same sunlight, water, and soil. When seeds move away, each new plant has more space to grow.',
        'The wind carries many seeds. A dandelion flower turns into a ball of fluffy seeds that look like tiny umbrellas. When the wind blows, the seeds float away and may land in a yard or a field.',
        'Maple trees make seeds with flat parts that look like wings. As these seeds fall, they spin around and around. The spinning slows their fall, so the wind can push them away from the tree.',
        'Water moves seeds too. Some plants grow beside rivers, lakes, or the ocean, and their seeds can float. A coconut is a large seed with a hard shell. It can drift on the ocean for a long time and then wash up on a faraway beach.',
        'Animals help seeds travel in several ways. Some seeds are covered with tiny hooks. When a dog or a deer brushes past the plant, the hooks catch on its fur. Later, the seeds drop off somewhere new. You may find them stuck to your socks after a walk.',
        'Birds and other animals eat berries and fruit. The seeds inside pass through their bodies and come out in their droppings. By then, the animal may be far from the plant where it ate.',
        'In the fall, a squirrel buries nuts in the ground to eat during the winter. It does not find all of them. In the spring, some of the forgotten nuts begin to grow into new trees.',
        'Some plants push out their own seeds. These seeds grow inside a case called a pod. When the pod dries, it bursts open, and the seeds shoot out a little way from the plant.',
        'Once a seed lands, it needs the right things to grow. It needs water, warmth, and good soil. Some seeds rest in the ground for a long time until the season is right.',
        'Next time you are outside, look closely at the plants. Try to guess how their seeds travel. Every plant has its own way to find a new home.',
      ].join('\n\n'),
    },
    // 400 words, 54 blanks, FK 2.7, new form
    {
      id: 'g2_3_bats_at_night',
      bandKey: '2-3',
      form: 'Y',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Bats Hunting at Night',
      summary: 'Form Y · Nonfiction passage about how bats find food in the dark (~400 words).',
      everyN: 7,
      passage: [
        'Bats are animals that fly at night to find their food. They are the only animals with fur that can truly fly.',
        'During the day, most bats rest. They hang upside down by their feet in caves, in hollow trees, or in old buildings. Many bats sleep together in large groups. When the sun goes down, they wake up and fly out to eat.',
        'Bats are not birds. A bird has feathers, but a bat has soft fur. Its wings are made of thin skin that stretches between long finger bones. Baby bats drink milk from their mothers, just like puppies and kittens.',
        'Many bats eat insects such as moths and beetles. A single bat can catch many insects in one night. This means fewer pests to bite us or harm our crops.',
        'How does a bat find a tiny insect in the dark? It uses sound. As it flies, the bat makes calls that are too high for people to hear.',
        'When a call hits something, the sound bounces back to the bat. This returning sound is called an echo. The bat has large ears that catch the echo. The echo tells the bat where the insect is, how far away it is, and which way it is moving.',
        'As the bat gets close to an insect, it makes its calls faster and faster. Then it grabs the insect with its mouth. It may also scoop it up with its wing or tail.',
        'Bats also use echoes to find their way. The sounds help them fly past trees, walls, and other bats without bumping into them. Some people believe bats cannot see, but that is not true. Bats use their eyes as well as their ears.',
        'Not all bats eat insects. Some bats eat fruit, and others drink a sweet juice from flowers. These bats often use their eyes and noses to find food. As they eat, they carry a yellow dust called pollen from flower to flower and drop seeds in new places, which helps new plants grow.',
        'In winter, there are not many insects to eat. Some bats fly to warmer places. Others find a safe spot and sleep for most of the cold months.',
        'Just before sunrise, the bats return home to rest. On a warm evening, look up at the sky. You may see a bat dip and turn as it hunts for its dinner.',
      ].join('\n\n'),
    },
    // 403 words, 53 blanks, FK 3.0, new form
    {
      id: 'g2_3_puddles_dry',
      bandKey: '2-3',
      form: 'Z',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Where Do Puddles Go?',
      summary: 'Form Z · Nonfiction passage about how puddles dry up in the sun and wind (~400 words).',
      everyN: 7,
      passage: [
        'After a big storm, puddles sit on the streets and all over the school grounds. A day or two later, most of those puddles are gone. Where did all that rain go?',
        'A puddle is a small pool of water that rests in a low spot on the ground. Rain flows down from higher places and fills these spots. Some puddles are deep enough to cover your boots. Others are so thin that you can barely see them.',
        'Some of the rain soaks down into the ground. Dirt and grass have tiny spaces where water can slip through. Hard ground like a street does not let much water in. That is why puddles on streets often stay longer than puddles on grass.',
        'Much of the water goes up into the air. The sun warms the puddle, and tiny bits of water float up from its top. These bits are much too small to see. When water changes into this kind of invisible gas, we say that it evaporates.',
        'Wind helps puddles dry faster. Moving air carries the damp air away. Then more water can float up. On a warm and windy day, a puddle might be gone in just a few hours.',
        'On a cold or cloudy day, puddles dry much more slowly. The air may already be damp, so it cannot hold much more. A puddle in the shade also stays longer than one in bright sun.',
        'Students can test this at school. In the morning, they draw a chalk line around the edge of a puddle. After lunch, they draw a second line around the new edge. The second line is smaller, because the puddle has shrunk. A wide, flat puddle often dries faster than a small, deep one.',
        'The water from a puddle does not just disappear. It drifts high into the sky, where the air is cold. Up there, the tiny bits join together and form clouds. When the drops in a cloud grow big and heavy, they fall back down as rain.',
        'Then fresh puddles fill the low spots again. The same water starts its trip once more, from the ground to the sky and back down. This trip never stops.',
        'So the next time you jump over a puddle, think about where it will go. Soon the sun and the wind will lift it up toward the clouds. Someday it might fall on your school grounds again.',
      ].join('\n\n'),
    },
    // 403 words, 54 blanks, FK 2.7, new form
    {
      id: 'g2_3_bird_nests',
      bandKey: '2-3',
      form: 'AA',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'How Birds Build Nests',
      summary: 'Form AA · Nonfiction passage about how birds build and use nests (~400 words).',
      everyN: 7,
      passage: [
        'In the spring, many birds get busy building nests. A nest is a safe home where birds lay their eggs and raise their chicks. Different kinds of birds build nests in different ways.',
        'Birds do not have hands, so they build with their beaks and their feet. A bird might fly back and forth many times in one morning. Each trip, it carries back a small twig or a few pieces of grass, and slowly the nest takes shape.',
        'Birds use all kinds of materials. Many birds weave twigs and dry grass into a round cup. Some add mud to hold the cup together, and it dries hard in the sunlight. Others line the inside with soft moss, feathers, or bits of fur. This soft lining helps keep the eggs warm.',
        'Not every nest is in the branches. Some birds dig a hole in an old tree trunk with their strong beaks. Others make nests on the ground, hidden in tall grass. A few build under roofs or on narrow ledges, where storms cannot reach the eggs.',
        'When the nest is ready, the mother bird lays her eggs in it. In many kinds of birds, a parent sits on the eggs to keep them warm, and sometimes the mother and father take turns. The eggs must stay warm for many days before they hatch.',
        'Most chicks are tiny when they first hatch. Many of them have no feathers yet, and their eyes are still shut. They open their mouths wide and wait for food. The parents fly off again and again to bring bugs and worms.',
        'The chicks grow quickly. Soon they have feathers, and they begin to flap their wings. When they are strong enough, they hop to the edge of the nest and learn to fly. After that, they no longer need the nest.',
        'Many small birds build a new nest every spring. Some large birds use the same nest year after year. They add fresh sticks each time, so their nest grows bigger and bigger.',
        'If you spot a nest, it is best to look from far away. Do not touch it or walk too close. The parents might get scared and stay away from their chicks.',
        'A nest might look like a messy pile of twigs, but it takes hard work to build. Birds make each one with care. That way, their chicks have a safe place to grow.',
      ].join('\n\n'),
    },
    // 401 words, 53 blanks, FK 2.9, new form
    {
      id: 'g2_3_class_fish',
      bandKey: '2-3',
      form: 'BB',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Caring for Our Class Fish',
      summary: 'Form BB · Nonfiction passage about a class taking care of a pet fish (~400 words).',
      everyN: 7,
      passage: [
        'Our classroom has a small pet fish that lives in a glass tank near the window. Students take turns caring for it. Each week, a different student gets the job of fish helper.',
        'A fish spends its whole life underwater. It cannot breathe the way people breathe. Instead, it has gills on both sides of its head. The gills take in air that is mixed into the water. That is why the water must always stay clean and fresh.',
        'Our tank has a small machine called a filter. The filter pulls water through a sponge, cleans it, and pushes it back out. It hums softly through the whole school day. Tiny bubbles float up near the top of the tank.',
        'The fish helper feeds the fish at the same time each morning. The helper drops in a few small flakes of food. A fish has a tiny stomach, so it only needs a little. If we give it too much, the extra flakes sink to the bottom and make the water cloudy and dirty.',
        'Once each week, our teacher helps us clean the tank. We scoop out some of the old water with a cup and pour it into a bucket. Then we add fresh water that is not too cold. Our teacher also adds special drops that make tap water safe for fish.',
        'Green slime sometimes grows on the inside of the glass. We scrub it off with a soft scraper that is only used for the tank. We never use soap, because soap can harm the fish.',
        'Fish like a calm and quiet home. We never tap on the glass or shout near the tank. We keep the tank out of bright sunlight, so the water does not get too warm. At night, we switch off the tank light so the fish can rest.',
        'We also watch our fish closely each day. A healthy fish swims around and eats its food quickly. If it hides a lot or stops eating, we tell our teacher.',
        'When school is closed for a long break, one family takes the fish home. They feed it and keep the tank clean. Then they bring it back when school starts again.',
        'Caring for a fish teaches us to be gentle and careful. Even a small pet needs our help each day. We are proud that our fish is healthy, and we love watching it swim.',
      ].join('\n\n'),
    },
    // 402 words, 54 blanks, FK 2.8, new form
    {
      id: 'g2_3_shadows',
      bandKey: '2-3',
      form: 'CC',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Shadows Change All Day',
      summary: 'Form CC · Nonfiction passage about how shadows change as the sun moves (~400 words).',
      everyN: 7,
      passage: [
        'On a sunny day, you can see your shadow stretched out on the ground. It follows you wherever you go. But your shadow does not stay the same all day long.',
        'A shadow is a dark shape that forms when something blocks the light. Light travels in straight lines. When your body is in the way, the sunlight cannot reach the ground behind you. That dark patch on the ground is your shadow.',
        'Your shadow always falls on the side away from the sun. If the sun is in front of you, your shadow stretches out behind you. If the sun is behind you, your shadow points ahead of you.',
        'Each day, the sun seems to move across the sky. But the sun is not really moving. Our world is slowly turning, so the sun seems to rise on one side of the sky and set on the other.',
        'In the early morning, the sun sits low in the sky. Its light comes in from the side, so shadows are long and thin. Your shadow might look like a tall giant stretched across the grass.',
        'As the hours pass, the sun climbs higher. Near the middle of the day, the sun is high above your head. Then your shadow is short, and it might be a small dark spot by your feet.',
        'In the late afternoon, the sun sinks low again. The shadows stretch long once more, but now they point the other way. Trees, poles, and houses all cast long shadows.',
        'Students can watch this at school. They can push a straight stick into the dirt on a sunny morning. Every hour, they mark the tip of its shadow with a stone. By the end of the day, the stones make a curved line that shows how the shadow moved.',
        'Long ago, people used shadows to tell time. They put a pointer in the middle of a flat, round plate. As the sun moved, the shadow of the pointer moved too. People could look at the shadow and know what part of the day it was.',
        'On a cloudy day, shadows are hard to see. The clouds block much of the sunlight, so the light is soft and spread out. Shadows look faint and fuzzy, or they disappear.',
        'The next time the sun is out, look down at your shadow. Check it again later. You will see how it has changed.',
      ].join('\n\n'),
    },
    // 402 words, 54 blanks, FK 2.7, new form
    {
      id: 'g2_3_caring_for_dog',
      bandKey: '2-3',
      form: 'DD',
      canonicalId: 'maze-reading-g2-3',
      gradeBand: 'Grades 2-3',
      title: 'Taking Care of a Dog',
      summary: 'Form DD · Nonfiction passage about what a dog needs to stay healthy and happy (~400 words).',
      everyN: 7,
      passage: [
        'A dog can be a wonderful friend, but it needs plenty of care. Dogs depend on their families. Their families must give them what they need every day.',
        'Every dog needs healthy food. Most dogs eat dog food from a bag or a can. This food has everything a dog needs to grow and stay strong. Some foods that people eat, like chocolate, can make dogs very sick. So it is best not to share your snacks with a dog.',
        'Dogs also need fresh water all through the day. Their water bowls should be kept clean and full. Dogs get thirsty when they run and play, and they drink even more on hot days.',
        'Dogs need to move their bodies each day. Most dogs love to go for walks, which let them stretch their legs, sniff new smells, and meet other dogs. Many dogs also like to run, chase balls, or play tug with rope toys.',
        'Dogs need time with their families too. A dog likes to be petted, talked to, and played with. If a dog is left alone too long, it may get bored or lonely. Some bored dogs chew on shoes or dig holes in the yard.',
        'Keeping a dog clean is part of the job. Many dogs need to be brushed so their fur stays smooth and does not get tangled. Some dogs need baths when they get muddy. Their nails need to be trimmed, and their teeth need care as well.',
        'A dog should visit an animal doctor, called a vet, to stay healthy. The vet checks the eyes, ears, teeth, and heart. The vet might give the dog shots that help keep it from getting sick. If a dog seems hurt or stops eating, the family should call the vet.',
        'Dogs also need to learn good manners. Families can teach dogs to sit, stay, and come when they are called. Kind words and small treats work much better than yelling. With time and practice, dogs learn what to do.',
        'At the end of a busy day, a dog needs a soft, quiet place to sleep. A bed or a blanket in a warm corner works well. Most dogs sleep many hours each day.',
        'Caring for a dog takes time and work every day. When dogs have food, water, exercise, and love, they can live happy lives. In return, they will be loyal friends for many years.',
      ].join('\n\n'),
    },
    // ---- Band 4-5 (Grades 4-5) ----
    // 438 words, 59 blanks, FK 4.7, replaces the old Form A text
    {
      id: 'g4_5_monarch_journey',
      bandKey: '4-5',
      form: 'A',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Monarch Butterflies Cross a Continent',
      summary: 'Form A · Nonfiction passage about monarch migration, milkweed, and navigation (~440 words).',
      everyN: 7,
      passage: [
        'Each fall, millions of orange monarch butterflies begin one of the longest trips any insect makes. A monarch weighs less than a paper clip, yet it can fly a great distance to reach forests far to the south.',
        'Monarchs are very good at finding their way. They can tell where the sun is in the sky and use it to keep flying south. Scientists think they may also sense the magnetic pull of the earth when clouds hide the sun.',
        'The trip south takes many weeks. On sunny days, monarchs ride on warm air that rises from the ground, the way a hawk does. They circle upward in the rising air, and then they glide a long way without much flapping. This helps them save the fat stored in their bodies.',
        'Along the way, flowers give them sweet food for energy. Milkweed plants matter most, because young monarch caterpillars eat only milkweed leaves. When people plant milkweed in gardens and parks, they give monarchs more places to lay their eggs.',
        'A monarch is easy to know by its wings. They are bright orange with black lines and small white dots along the edges. These bold colors send a warning to birds. Monarchs taste bad because of the milkweed they ate when they were young, so most birds learn to leave them alone.',
        'When the monarchs reach their winter home, they gather on the branches of tall trees. So many of them crowd together that the branches look orange instead of green. The air there is usually cool but not freezing, so they can rest and use very little of their stored fat. They stay there until spring arrives.',
        'No single butterfly makes the whole round trip. The ones that travel south in the fall live for many months. In spring, they begin to fly north and lay eggs on new milkweed along the way. Their young take over the trip, and each new group goes a little farther. It takes several groups to reach the fields where the trip began.',
        'This means the monarchs that fly south each fall have never made the trip before. Still, they find their way to the same mountain forests that were used by monarchs long before them. Scientists are still trying to learn exactly how they do it.',
        'To study the trip, scientists and helpers put tiny sticker tags on butterfly wings. People who find tagged monarchs report where they found them. This helps map the route. Families can also help by growing milkweed and other flowers in a sunny spot. Each small act helps these bright butterflies on their long journey.',
      ].join('\n\n'),
    },
    // 442 words, 59 blanks, FK 4.9, replaces the old Form B text
    {
      id: 'g4_5_beaver_wetlands',
      bandKey: '4-5',
      form: 'B',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Beavers Build Busy Wetland Homes',
      summary: 'Form B · Nonfiction passage about beaver dams, lodges, and wetland ecosystems (~440 words).',
      everyN: 7,
      passage: [
        'Along quiet forest streams, beavers turn rushing water into calm ponds. They use their strong front teeth, which never stop growing, to chew through branches and small trees. The front of each tooth is orange because it holds iron, which makes the tooth extra hard.',
        'A beaver family builds a dam across the stream with sticks, stones, and mud. Behind the dam, the water rises and spreads into a deep pond. In the middle of the pond, the beavers pile up sticks to make a home called a lodge. The doors to the lodge are under the water, which keeps most enemies out. Inside, the floor stays dry and much warmer than the icy air outside.',
        'Beavers are built for life in the water. Their wide, flat tails help them steer when they swim. Their back feet are webbed, much like the feet of a duck. Clear eyelids cover their eyes underwater, almost like swimming goggles. They can also close their ears and nostrils to keep water out.',
        'Beavers do most of their work at night. When they hear water rushing through a hole in the dam, they hurry to patch it with fresh mud and sticks. In the fall, they store branches in a pile under the water near the lodge. When ice covers the pond in winter, they swim out from the lodge and eat the bark from this underwater food pile.',
        'A beaver family is made up of a mother, a father, and their young. The young beavers stay with their parents for about two years. Then they leave to find a stream of their own and build a new dam. When a beaver senses danger, it slaps its tail hard on the water. The loud smack warns the rest of the family to dive.',
        'Beaver ponds help many other animals too. Tall birds wade along the edges to catch fish, and turtles rest in the sun on floating logs. Thick plants around the pond slow down muddy water and hold rain during storms.',
        'In dry seasons, the pond slowly lets water flow back into the stream and the soil. The wet ground around a beaver pond can even help slow a fire, because soggy green plants do not burn easily. Because of this, some people move beavers to places where streams have dried up.',
        'Sometimes beaver ponds flood roads or farm fields. People have found gentle ways to solve this problem, such as putting a long pipe through the dam to keep the water from rising too high. By building a safe home for their own young, beavers make a home for many other living things as well.',
      ].join('\n\n'),
    },
    // 436 words, 57 blanks, FK 5.3, replaces the old Form C text
    {
      id: 'g4_5_weather_balloons',
      bandKey: '4-5',
      form: 'C',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Weather Balloons Forecast Approaching Storms',
      summary: 'Form C · Nonfiction passage about weather balloons, wind layers, and daily forecasts (~440 words).',
      everyN: 7,
      passage: [
        'Twice a day at weather stations around the world, workers let go of giant white balloons. Each balloon carries a small box of instruments that weighs less than a loaf of bread.',
        'The balloon is made of thin rubber and filled with a gas that is lighter than air. It starts to rise as soon as a worker lets go. The stations all over the world send up their balloons at the same times each day. This gives forecasters a picture of the air over much of the world at the same moment.',
        'As the balloon rises, it goes higher than jet airplanes fly. The air up there is thin, so the balloon stretches wider and wider. The instruments in the box keep measuring the temperature of the air, the air pressure, and how damp the air is. A small radio sends the numbers back to computers on the ground.',
        'The air gets colder and colder as the balloon climbs. High up, it is often much colder than a cold winter day on the ground. The box must keep working in the cold, in the wind, and in thick wet clouds.',
        'Tracking how the balloon drifts to the side shows the wind. It tells how fast the wind is blowing and which way it is going. The wind high in the sky often blows in a different direction than the wind near the ground. Weather scientists, called meteorologists, use all of these numbers to tell when storms, snow, or big changes in temperature are coming. Satellites take pictures of clouds from above, but balloons measure the air at each height as they rise through it.',
        'Computers take in the numbers from every balloon, along with reports from ships, planes, and satellites. They use math to predict how the air will move over the next few days. Forecasters then study the results and decide what to tell the public.',
        'High above the ground, the balloon finally pops. A small parachute opens and carries the box gently back down. A label on the box explains what it is, in case someone finds it on the ground.',
        'Long ago, people could only look at the clouds and feel the wind near the ground to guess the weather. Now they can see what is going on high above them. This helps them warn towns when a big storm is coming. Then people have time to get ready.',
        'Each small box helps people plan ahead. Farmers, pilots, and families all depend on good forecasts. Every time a balloon floats up into the sky, it helps make those forecasts a little better.',
      ].join('\n\n'),
    },
    // 444 words, 59 blanks, FK 4.8, new form
    {
      id: 'g4_5_night_owls',
      bandKey: '4-5',
      form: 'D',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Owls Hunt in the Dark',
      summary: 'Form D · Nonfiction passage about owl eyes, ears, and silent feathers (~440 words).',
      everyN: 7,
      passage: [
        'When most birds go to sleep for the night, many owls wake up to hunt. Their bodies are well suited to finding food in the dark.',
        'An owl has large eyes that face forward, like human eyes. Big eyes collect more light, so the owl can see shapes even when the moon is dim. Because its eyes cannot move in their sockets, an owl turns its whole head to look around. It can rotate its head much farther than a person can.',
        'For many owls, hearing matters even more than sight. Some owls have one ear placed a little higher than the other. A sound reaches each ear at a slightly different moment, which helps the owl find the exact spot where a mouse is moving under leaves or snow. Its excellent hearing allows it to catch animals that it cannot even see.',
        'The round, flat face of many owls works like a dish that gathers sound. Stiff feathers around the face guide sounds toward the ears. The ears are hidden under feathers on the sides of the head. The feather tufts on top of some owls look like ears, but they are not ears at all.',
        'Owls also fly almost without a sound. The front edges of their wing feathers are soft and fringed, like the teeth of a comb. These soft edges break up rushing air, so prey cannot hear the owl coming.',
        'When an owl hears its prey, it swoops down with its feet out in front. Its sharp, curved claws, called talons, grab the prey and hold it tight. Many owls swallow small prey whole instead of tearing it into pieces.',
        'Owls come in many sizes. Some are no bigger than a sparrow, while others are big enough to catch a rabbit. During the day, most owls rest quietly on branches or in tree holes. Their brown and gray feathers blend in with the bark, so they are very difficult to notice.',
        'Young owls hatch covered in soft, fluffy feathers, and they cannot fly at first. Their parents deliver food to them every night. After several weeks, the young owls grow stronger feathers and begin to practice flying. Soon they learn to hunt on their own.',
        'After a meal, an owl coughs up a small pellet of fur and bones it could not digest. Scientists and students pull these pellets apart to learn what the owl has been eating. A pellet may hold the tiny skulls of mice and other small animals. In this way, pellets show how predators and prey are connected. Owls help farmers too, because they eat many mice and rats that would otherwise eat stored grain.',
      ].join('\n\n'),
    },
    // 441 words, 59 blanks, FK 5.2, new form
    {
      id: 'g4_5_island_volcanoes',
      bandKey: '4-5',
      form: 'E',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Volcanoes Build New Islands',
      summary: 'Form E · Nonfiction passage about undersea volcanoes, lava, and life on new islands (~440 words).',
      everyN: 7,
      passage: [
        'Far out in the ocean, some islands began as volcanoes on the dark sea floor. Over many thousands of years, they slowly grew until they rose above the waves.',
        'Deep below the crust, rock is so hot that part of it melts. This melted rock, called magma, is lighter than the solid rock around it, so it pushes upward. Once magma breaks through the sea floor, it is called lava. The cold water quickly hardens it into new rock. Under the water, lava often forms round lumps that look like pillows.',
        'Each eruption adds another layer, and the mountain grows taller. When the top finally reaches the surface, hot lava meets the air and hardens into black stone. Waves crash against it and grind some of the rock into dark sand. Some island volcanoes are very tall. Measured from the sea floor to the top, they would be taller than the highest mountain on land.',
        'Not all undersea volcanoes reach the top of the water. Many stay hidden far below the waves. Some rise above the water for a short time before waves wear them away.',
        'Some islands form over a hot spot, a place where heat from deep inside the earth rises in one area. The sea floor slowly slides over the hot spot like a moving belt. Over a very long time, a whole chain of islands can form in a row. The youngest island sits right above the hot spot, while the oldest ones are farthest away.',
        'At first, a new island has no soil and no plants. Wind and birds carry seeds from other places. Some seeds float across the sea and wash up on the shore, and tiny spiders and insects can be blown in on the wind. Tough living things called lichens grow on bare rock and help break it down. When they die, they mix with crumbled rock to make the first thin layer of soil.',
        'As an island gets older, the volcano may stop erupting once it moves away from the heat below. Rain and waves slowly wear the land down. Plants grow thicker on the slopes. Old lava breaks down into soil that is full of things plants need. That is why fruit and flowers can grow so well on many of these islands.',
        'Over time, the island becomes a home for ferns, trees, insects, and nesting seabirds. Scientists visit young islands to study how living things arrive and spread. Some of these islands are still growing today, as each new eruption adds a little more land to the ocean. Scientists carefully watch active volcanoes to learn when they might erupt again.',
      ].join('\n\n'),
    },
    // 436 words, 58 blanks, FK 5.1, new form
    {
      id: 'g4_5_fossil_clues',
      bandKey: '4-5',
      form: 'F',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Fossils Form From Ancient Life',
      summary: 'Form F · Nonfiction passage about how fossils form in layers of rock and what they show (~440 words).',
      everyN: 7,
      passage: [
        'Long ago, a fish died and sank to the muddy bottom of a quiet lake. Most living things leave nothing behind, but this fish became a fossil.',
        'Soft parts of a body rot away quickly. Hard parts, like bones, teeth, and shells, last much longer. If mud or sand covers them fast, they are protected from animals and weather.',
        'As more layers pile on top, the weight turns the lower layers into rock. Water moving through the ground carries tiny bits of minerals. Slowly, these minerals fill the spaces in the bones and turn them to stone.',
        'The kind of ground matters a great deal. Fossils are most often found in rock that formed from mud, sand, or tiny bits of shell that settled in water. They are almost never found in rock that was once hot and melted, because the heat would have destroyed any bones.',
        'Not every fossil is a bone or a shell. Some fossils are footprints left in soft mud that later hardened into rock. Others are the shapes of leaves pressed into stone, or tunnels that worms dug long ago. These show how living things moved and where they lived, even when no part of their body is left.',
        'Sometimes a small insect got stuck in sticky sap that dripped from a tree. Over millions of years, the sap hardened into amber, a clear, golden material that is hard like stone. The insect inside can look almost the same as it did on the day it was trapped.',
        'Some fossils are huge, like the leg bones of the biggest dinosaurs. Others are so small that you need a microscope to see them. Both kinds can tell us a lot about the plants and animals that lived long before people.',
        'Millions of years later, rivers and wind wear away the rock above. The fossil appears on the side of a cliff or a hill. Scientists dig it out carefully with small brushes and picks. They often wrap large bones in plaster, much like a cast on a broken arm, so the bones will not crack on the trip back to the lab. There, workers may spend many weeks cleaning away the last bits of rock.',
        'Fossils help us understand what life on our planet was like long ago. A shell found high on a mountain shows that the land was once under the sea. Layers deeper in the ground usually hold older fossils than layers near the top. Only a tiny share of all living things ever become fossils. That is why each one that people find is such a special clue.',
      ].join('\n\n'),
    },
    // 437 words, 59 blanks, FK 4.8, new form
    {
      id: 'g4_5_heart_pump',
      bandKey: '4-5',
      form: 'G',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How the Heart Moves Blood Through the Body',
      summary: 'Form G · Nonfiction passage about the heart, blood vessels, and exercise (~440 words).',
      everyN: 7,
      passage: [
        'Your heart is a strong muscle about the size of your fist. It beats all day and all night, even while you sleep.',
        'Your heart started beating long before you were born, and it will keep on beating for your whole life. It does not need you to tell it what to do. A special group of cells inside the heart sends out an electrical signal that tells it when to squeeze.',
        'Inside, the heart has four rooms called chambers. The two top chambers take in blood, and the two bottom chambers push it out. Small flaps called valves open and close to keep the blood moving in only one direction.',
        'Each beat squeezes blood out of the heart and into tubes called blood vessels. Some vessels carry blood away from the heart, and others carry it back. The smallest vessels are thinner than a single hair. Together they form a path that reaches every part of your body.',
        'Blood carries oxygen from your lungs to your muscles and brain. It also picks up waste that your body needs to get rid of. When the blood returns to the heart, it is pumped to the lungs to pick up fresh oxygen again.',
        'Blood is made of many different parts. Red blood cells carry the oxygen, and white blood cells help your body fight off germs. Tiny pieces in the blood stick together to stop the bleeding when you get a cut.',
        'You can feel your heart working by locating your pulse. Press two fingers gently on the inside of your wrist or on the side of your neck. Each small bump you feel is a push of blood from one heartbeat. If you count the bumps for a short time, you can tell how fast your heart is beating.',
        'When you run or play hard, your busy muscles need much more oxygen. Your heart beats faster to send them more blood, and you can feel it pounding in your chest. Over time, exercise makes the heart muscle stronger, so it can push more blood with each beat. That is why the heart of a fit person often beats more slowly while the person is resting.',
        'Doctors listen to the heart with a special tool that makes its sound much louder. A healthy heart makes a steady pattern of two quick sounds. These sounds come from the valves snapping shut as the blood moves along. Riding a bicycle, swimming, and dancing are all excellent ways to give your heart a healthy workout. Good food and plenty of sleep also help keep this hardworking muscle strong for many years.',
      ].join('\n\n'),
    },
    // 440 words, 59 blanks, FK 5.3, new form
    {
      id: 'g4_5_city_water',
      bandKey: '4-5',
      form: 'H',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Clean Water Reaches the Kitchen Sink',
      summary: 'Form H · Nonfiction passage about how a town cleans and pipes drinking water (~440 words).',
      everyN: 7,
      passage: [
        'When you turn on a faucet, clean water flows out almost instantly. Getting that water to your home takes a lot of careful work.',
        'Long ago, most people carried water home in buckets from a well or a stream, and many people around the world still do. That water is not always clean, and germs in it can make people sick. In many places today, pipes bring safe water right into homes, which helps keep people healthy.',
        'Most towns collect water from a river, a lake, or wells drilled deep underground. Rain and snow fill the rivers and lakes. Some water also soaks into the ground to fill the wells. Large pumps send the water to a treatment plant. There, workers remove dirt, germs, and anything else that could make people sick.',
        'First, the water sits in big tanks so heavy mud can sink to the bottom. Next, it flows through layers of sand and gravel that filter out smaller particles. Finally, a safe amount of chlorine is added to kill germs that are too tiny to see. Some plants also shine a special kind of light on the water to make germs harmless.',
        'Clean water is then pumped into tall towers or into tanks on hills. Because the water is high up, its weight pushes it through pipes under the streets and into every building. That is why water towers are often built on the highest ground in town.',
        'Workers test samples of the water many times each day. They check for germs, for how clear the water looks, and for the right amount of chlorine. If a pipe breaks, crews must find the leak and repair it quickly. They may have to dig up part of a street to reach the broken pipe.',
        'Some homes far from town have their own well. An electric pump pulls groundwater up and sends it into the house. People who use a well should have their water tested from time to time to make sure it is safe to drink.',
        'After you use water, it goes down the drain and into a different set of pipes. These sewer pipes carry the wastewater to another treatment plant, where it is cleaned again. Then the treated water is released back into a river or a lake. In this way, the same water can be used over and over.',
        'It takes many people working together to keep clean water flowing. Saving water at home, like turning off the tap while brushing your teeth, means less water has to be cleaned and pumped. Fixing a dripping faucet and taking shorter showers can help a lot too.',
      ].join('\n\n'),
    },
    // 441 words, 58 blanks, FK 5.2, new form
    {
      id: 'g4_5_traveling_sound',
      bandKey: '4-5',
      form: 'I',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Sound Travels to Your Ears',
      summary: 'Form I · Nonfiction passage about vibrations, sound waves, and how ears hear (~440 words).',
      everyN: 7,
      passage: [
        'Every sound you hear begins with something moving back and forth very quickly. A guitar string, a drum, and even your own voice all make sound this way.',
        'When something shakes, or vibrates, it pushes on the air around it. The air bumps into the air next to it, and the push travels outward in waves. These sound waves spread in every direction, like ripples on a pond.',
        'Fast vibrations make high sounds, like a whistle or the song of a small bird. Slow vibrations make low sounds, like the rumble of thunder or a big drum. On a guitar, a short, tight string shakes quickly and makes a high note. Hitting a drum harder makes bigger waves, and bigger waves sound louder.',
        'Musical instruments use vibrations in many different ways. A flute makes music when the air vibrates inside its long tube, and a piano makes music when small hammers strike its strings. Musicians change the pitch of a note by changing how quickly something vibrates.',
        'Sound can travel through air, water, and solid things, and it moves faster through water and wood than through air. That is why you can hear someone tapping on the far end of a long table if you press your ear to it. In space, there is no air, so sound cannot travel there. The deep calls of some whales can travel great distances through the ocean.',
        'When sound waves hit a hard wall or a cliff, they can bounce back. This bounce is called an echo. Hard, bare walls reflect sound, which is why an empty gym can seem so noisy. Soft materials like curtains, carpets, and cushions soak up sound waves, so a room filled with them feels quieter. Bats and dolphins make sounds and listen for the echoes to find food and keep from bumping into things.',
        'Animals hear sounds in different ways. Dogs can hear very high sounds that people cannot hear at all. Elephants make very low rumbles, and scientists think they may feel some of these sounds through their feet.',
        'The outside part of your ear is shaped like a cup to catch sound waves. When the waves reach you, they enter your ear and make a thin layer of skin called the eardrum vibrate. Tiny bones pass the shaking deeper into the ear. There, the shaking is turned into signals that travel along nerves to your brain.',
        'Loud sounds can hurt the small parts inside the ear. Wearing ear plugs at loud concerts and keeping music at a safe level helps protect your hearing for life. Healthy ears let you enjoy the sounds around you every day.',
      ].join('\n\n'),
    },
    // 444 words, 59 blanks, FK 5.3, new form
    {
      id: 'g4_5_honey_bees',
      bandKey: '4-5',
      form: 'J',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Bees Make Honey',
      summary: 'Form J · Nonfiction passage about how honeybees collect nectar and make honey (~440 words).',
      everyN: 7,
      passage: [
        'On a warm summer morning, honeybees leave their hive and fly off to find flowers. They are looking for a sweet liquid called nectar.',
        'A honeybee has a long tongue that works like a tiny straw. The bee pokes its tongue deep inside a flower and sips the nectar up. Then it stores the nectar in a special pouch inside its body. This pouch is separate from the stomach it uses for its own food.',
        'One bee may visit many flowers on a single trip. When its pouch is full, it flies straight back to the hive. A bee can remember the way home by watching the sun and the shapes of trees, hills, and buildings along the path.',
        'Inside the hive, younger bees are waiting for the nectar. The forager passes the nectar from its mouth to the mouth of a house bee. The house bee chews the nectar and adds juices from its own body that slowly change the sugar. Then it spreads the nectar into the small wax rooms of the honeycomb, which are called cells. Each cell has six flat sides, so the cells fit together with no wasted space.',
        'At first, the nectar is thin and watery. To thicken it, many bees stand together on the comb and beat their wings very fast. The moving air dries out the extra water, much like a fan drying wet paint. After a few days, the nectar has turned into thick, golden honey.',
        'When a cell is full of honey, the bees close it with a thin lid of wax. Worker bees make this wax inside their own bodies. Small flakes of wax form on their bellies, and the bees chew the flakes until they are soft enough to shape.',
        'Bees make honey so the colony will have food when no flowers are blooming. During the cold months, the bees huddle together in a tight ball and eat the honey they stored. Their shivering muscles help keep the center of the ball warm.',
        'Making honey takes a great deal of teamwork. A single worker bee makes only a tiny amount of honey in its entire lifetime. When a forager finds a good patch of flowers, it does a special dance in the hive that shows other bees which way to fly and how far to go.',
        'While bees gather nectar, they also carry pollen from one flower to the next. Pollen sticks to their fuzzy bodies, and it helps plants make fruits and seeds. Many of the apples, berries, and melons people eat grow because bees visited the flowers. Each jar of honey holds the careful work of thousands of busy bees.',
      ].join('\n\n'),
    },
    // 440 words, 59 blanks, FK 5.0, new form
    {
      id: 'g4_5_hurricanes',
      bandKey: '4-5',
      form: 'K',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Hurricanes Form',
      summary: 'Form K · Nonfiction passage about how hurricanes grow over warm oceans (~440 words).',
      everyN: 7,
      passage: [
        'A hurricane is a huge, spinning storm that begins over warm ocean water. These storms can cover a wide area and last for more than a week. In some places, the same kind of storm is called a typhoon or a cyclone.',
        'Every hurricane starts with heat from the sun. During the hottest months of the year, the sun heats the top layer of warm seas near the middle of the earth. Some of this warm water turns into an invisible gas called water vapor. The warm, damp air above the ocean begins to rise.',
        'As the air rises higher, it cools down. Cool air cannot hold as much water vapor, so the vapor turns into tiny drops of water that form tall clouds. When this happens, the vapor gives off heat. The heat warms the air around it, which makes the air rise even faster.',
        'Rising air leaves less air pressing down on the ocean below. More warm, damp air rushes in across the water to fill the space. Then that air rises too, and the cycle keeps going. As long as the ocean stays warm, the storm has plenty of fuel to keep growing.',
        'The spinning comes from the turning of the earth. As air flows toward the center of the storm, the earth\'s spin bends its path. Instead of moving straight in, the air begins to swirl around the center. Over time, the clouds form a giant circle that can be seen clearly from space.',
        'In the very middle of a strong hurricane is a calm area called the eye. Inside the eye, the winds are light and the sky may even be clear. Around the eye is a thick wall of clouds where the fastest winds blow, and long bands of rain curl outward from this wall.',
        'A hurricane needs warm water to stay strong. When it moves over cooler water or onto land, it loses its supply of warm, damp air. The winds slowly weaken, and the storm breaks apart. It may still bring heavy rain for a few days as it moves inland.',
        'Scientists watch hurricanes closely to help keep people safe. Satellites take pictures of the storms from high above. Special airplanes fly into the storms to measure the wind and air pressure. Computers use this information to predict where each storm will go.',
        'Because of these warnings, families near the coast have time to gather water, food, and flashlights and make a plan. If a strong storm is coming, they may leave and stay in a safer place until it passes. Learning how hurricanes work helps people prepare calmly and stay safe.',
      ].join('\n\n'),
    },
    // 434 words, 58 blanks, FK 4.9, new form
    {
      id: 'g4_5_plant_food',
      bandKey: '4-5',
      form: 'L',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Plants Make Their Own Food',
      summary: 'Form L · Nonfiction passage about how leaves use sunlight to make food (~430 words).',
      everyN: 7,
      passage: [
        'Animals must find food to eat, but green plants can make their own. They do it in their leaves, using sunlight, water, and air.',
        'Inside each leaf are tiny green parts that catch the light from the sun. These parts get their color from a substance called chlorophyll. Chlorophyll is very good at soaking up sunlight, and it is the reason most leaves look green to our eyes.',
        'A plant also needs water to make food. Its roots spread out under the ground and soak up water from the soil. The water travels up through thin tubes in the stem, much like juice moving up a straw. Then it flows out into every leaf. Without enough water, the leaves droop and the plant cannot make much food.',
        'The last thing a plant needs is a gas from the air called carbon dioxide. People and animals breathe out this gas all day long. On the underside of a leaf are tiny holes, far too small to see without a microscope. The holes open to let carbon dioxide in, and they close when the plant needs to save water.',
        'Once the leaf has sunlight, water, and carbon dioxide, it can get to work. The leaf uses the energy from sunlight to join the water and the gas together. The result is a kind of sugar that the plant uses as food. Scientists call this process photosynthesis, which means putting things together with light.',
        'As the leaf makes sugar, it also gives off oxygen. The oxygen floats out through the same tiny holes and into the air. People and animals need oxygen to breathe, so green plants help keep all of us alive.',
        'The plant uses some of its sugar right away for energy to grow taller and make new leaves. It stores the rest for later. Some plants store food in their roots, as carrots do. Others store it in fruits and seeds, which is why apples taste sweet and why beans are full of energy.',
        'Plants work hard to reach the sunlight they need. A plant on a windowsill will slowly lean toward the glass. Trees in a thick forest grow tall and spread their branches wide to catch as much light as they can.',
        'In the fall, many trees stop making food and begin to rest for the winter. The green chlorophyll in their leaves fades away. Then the yellow and orange colors that were hidden underneath can finally show. Almost every meal we eat began with a plant that turned sunlight into food. Even meat and milk come from animals that ate plants.',
      ].join('\n\n'),
    },
    // 441 words, 59 blanks, FK 4.9, new form
    {
      id: 'g4_5_sea_turtles',
      bandKey: '4-5',
      form: 'M',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'A Sea Turtle\'s First Journey',
      summary: 'Form M · Nonfiction passage about sea turtle hatchlings reaching the ocean (~440 words).',
      everyN: 7,
      passage: [
        'On a quiet summer night, a mother sea turtle crawls out of the waves and onto a sandy beach. She has come ashore to lay her eggs.',
        'Traveling across land is slow, difficult work for a sea turtle, because its flippers are made for swimming. The mother pulls herself up the beach until she reaches dry sand. Then she uses her back flippers like shovels to dig a deep hole. She lays many round, white eggs, each about the size of a small ball.',
        'When she is finished, the mother covers the eggs with sand and pats it down. She crawls back to the ocean and swims away. She will not return to care for her young. Instead, the warm sand will keep the eggs safe while they grow.',
        'The eggs rest in the sand for about two months. The sun heats the beach during the day, and the warmth helps the baby turtles grow inside their shells. The temperature of the sand even helps decide whether each baby will be a male or a female. Warmer nests tend to have more females.',
        'When the babies are ready, they break their shells with a small, sharp tip on the end of their noses, and this tip falls off soon after they hatch. The tiny turtles, called hatchlings, do not climb out right away. They wait together under the sand until the beach cools down, usually after dark.',
        'Then the hatchlings dig upward as a group and burst out onto the beach. Right away, they head for the water. They find it by looking for the brightest part of the sky. On a natural beach, the open ocean reflects the light of the moon and stars, so it glows more than the land behind them.',
        'Birds and crabs may be watching, so the hatchlings scramble as fast as their little flippers can go. Once they reach the waves, they swim hard for a day or more to get to deeper water. There many of them hide among floating seaweed.',
        'Bright lights from houses and streets can confuse hatchlings and lead them the wrong way. For this reason, many beach towns ask people to turn off outdoor lights during nesting season. Volunteers also mark nests and watch over them to keep them safe.',
        'Most sea turtles grow slowly and live for many years. When a female is fully grown, she will often swim back to the same area where she hatched. Then she will crawl onto the sand to lay eggs of her own. Scientists think turtles may use the magnetic field of the earth like a map to find their way back.',
      ].join('\n\n'),
    },
    // 444 words, 59 blanks, FK 5.3, new form
    {
      id: 'g4_5_magnets_compass',
      bandKey: '4-5',
      form: 'N',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'Magnets and the Compass',
      summary: 'Form N · Nonfiction passage about how magnets and compasses work (~440 words).',
      everyN: 7,
      passage: [
        'A magnet can pull on some kinds of metal without touching them. This push and pull that we cannot see is called magnetism, and it has helped people find their way for hundreds of years.',
        'Every magnet has two ends, called poles. One end is the north pole, and the other is the south pole. If you hold the north pole of one magnet near the south pole of another, they snap together. If you hold two north poles near each other, they push apart. Opposite poles attract, and matching poles repel.',
        'Magnets pull on things made of iron and steel, like nails and paper clips. They do not pull on wood, glass, or paper. Most other metals, such as copper and gold, are not pulled either.',
        'The space around a magnet where its pull can be felt is called its magnetic field. This field is invisible, but a simple experiment can reveal it. If you sprinkle tiny iron shavings across a paper above a magnet, the shavings arrange themselves in curved lines. The lines bunch together near the poles, where the pull is strongest.',
        'The whole earth acts like a giant magnet. Deep inside the earth is hot, melted metal that slowly flows. This moving metal gives the earth a magnetic field that stretches far out into space. Like a bar magnet, the earth has two magnetic poles, one near the top of the world and one near the bottom.',
        'A compass uses the earth\'s magnetic field to show direction. Inside a compass is a thin needle that is really a small magnet. The needle sits on a tiny point so it can spin freely. One end of the needle swings around until it points north.',
        'Long ago, people noticed that a certain kind of dark rock could pull on iron. They learned that a small piece of this rock, hung from a string, would always turn the same way. This idea led to the first compasses. Sailors used them to steer their ships on cloudy nights when the stars were hidden.',
        'You can make a simple compass at home with help from an adult. Rub a sewing needle along a magnet many times in the same direction, which turns the needle into a weak magnet. Then lay the needle on a small leaf floating in a bowl of water. Slowly the leaf will turn until the needle points north and south.',
        'Today, magnets are hidden in many things we use every day. They help speakers make sound and keep some doors shut. Electric motors inside fans and toys use magnets to spin. Many hikers still carry a compass to find their way.',
      ].join('\n\n'),
    },
    // 442 words, 59 blanks, FK 5.0, new form
    {
      id: 'g4_5_earthworms',
      bandKey: '4-5',
      form: 'O',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'Earthworms Under Our Feet',
      summary: 'Form O · Nonfiction passage about how earthworms improve soil (~440 words).',
      everyN: 7,
      passage: [
        'Under the grass in a park or a garden, earthworms are busy at work. These quiet animals help keep the soil healthy so that plants can grow.',
        'An earthworm has a long, soft body made of many small rings. It has no bones, no legs, and no eyes, but its skin can still sense light, and it quickly moves away from bright sunshine. An earthworm also breathes through its skin, which must stay damp for the worm to stay alive.',
        'To move, an earthworm squeezes the muscles in its body. First it stretches the front of its body forward, and then it pulls the back end along behind it. Tiny bristles on the underside of each ring grip the soil, so the worm does not slide backward.',
        'As an earthworm moves through the ground, it digs long tunnels. These tunnels make spaces in the soil where air and water can flow. Plant roots can grow more easily through loose soil full of tunnels. When it rains, the water soaks down through the tunnels instead of running off the top of the ground.',
        'Earthworms eat their way through the dirt. They swallow soil along with bits of dead leaves, old roots, and other plant matter. Their bodies break this food down as it passes through. What comes out the other end is called a casting. Castings are dark and crumbly, and they are full of nutrients that plants need to grow.',
        'At night, some earthworms come up to the surface, grab fallen leaves, and drag them down into their tunnels to eat later. In this way, worms help mix the top layer of soil with the soil below. Over many years, they can turn a hard patch of ground into rich, soft earth.',
        'Earthworms are an important food for many animals. Many birds pull worms out of the ground with their beaks. Moles, toads, and even some foxes eat worms too. Because of this, earthworms are a necessary part of the food web in both gardens and forests.',
        'After a heavy rain, you may see many earthworms on sidewalks and driveways. If you want to help one, you can gently lift it and place it on damp soil nearby. Wet hands are best for touching worms, because dry hands can harm their delicate skin.',
        'Many gardeners and farmers are happy to find earthworms in their soil. Some families even keep worms in a bin and feed them fruit peels and vegetable scraps. The worms turn the scraps into rich compost for the garden. These small creatures may be easy to overlook, but the plants above them depend on their hard work every day.',
      ].join('\n\n'),
    },
    // 442 words, 59 blanks, FK 5.2, new form
    {
      id: 'g4_5_space_station',
      bandKey: '4-5',
      form: 'P',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'Living Aboard a Space Station',
      summary: 'Form P · Nonfiction passage about how astronauts live and work in orbit (~440 words).',
      everyN: 7,
      passage: [
        'High above the earth, a large space station circles our planet with a small crew of astronauts on board. The station moves so fast that it goes all the way around the world many times each day.',
        'Inside the station, everything seems to float. Astronauts drift from room to room by pushing off the walls with their hands and feet. Pens, cups, and crumbs float away if no one holds on to them. To keep things in place, the crew uses straps, hooks, and small patches that stick together.',
        'Sleeping in space is a little strange. There is no up or down, so a bed is not much use. Each astronaut has a tiny room about the size of a closet, with a sleeping bag tied to the wall. The bag keeps the sleeper from drifting around and bumping into things during the night.',
        'Meals come in sealed bags and cans that are sent up from the ground. Some foods only need hot water, and others are ready to eat right away. Astronauts often eat soft flat bread instead of sliced bread, because crumbs could float into the machines. Salt and pepper come as liquids, so the tiny grains do not drift around the cabin.',
        'Water is very precious on the station, so almost none of it goes to waste. Special machines clean the water that the crew uses and turn it into fresh drinking water again. They even collect water from the damp air that astronauts breathe out. There is no shower, so the crew washes with wet cloths and soap that does not need to be rinsed off.',
        'Living without weight can make muscles and bones weaker over time. To stay healthy, astronauts exercise for about two hours every day. They run on a treadmill while straps hold them down. They also lift with machines that push back against their arms and legs. This hard work helps them stay strong for the trip home.',
        'Most of the day is spent doing science. Astronauts grow plants, study how flames burn, and test how the body changes in space. Sometimes they put on bulky space suits and go outside to fix parts of the station. These trips outside are called spacewalks, and they can last for many hours.',
        'Because the station moves so quickly, the crew sees the sun rise and set again and again in a single day. Big panels catch sunlight and turn it into the power the station needs. From the windows, astronauts can watch storms, oceans, and the glowing lights of cities at night. Many astronauts say this view is one of their favorite parts of the job.',
      ].join('\n\n'),
    },
    // 439 words, 57 blanks, FK 5.2, new form
    {
      id: 'g4_5_wolf_packs',
      bandKey: '4-5',
      form: 'Q',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'Life in a Wolf Pack',
      summary: 'Form Q · Nonfiction passage about how wolves live and hunt as a family group (~440 words).',
      everyN: 7,
      passage: [
        'Wolves are wild members of the dog family that live and travel together in family groups called packs. A pack is usually made up of two parents and their young from the last few years.',
        'The parents lead the pack and make many important choices. They decide where the family will travel and when it is time to hunt. The older pups help by watching the younger ones and carrying food back to them. When young wolves become adults, many of them leave to find partners and begin packs of their own.',
        'Each pack lives in its own large area of land, called a territory. The wolves walk along the edges of this land and leave their scent on trees, rocks, and logs. The smell tells other wolves that this place already belongs to another family. In this way, neighboring packs can usually stay apart.',
        'Wolves are famous for their howls. A wolf may howl to gather its family together after the members have separated. When the whole pack howls at once, the sound can carry a long distance across hills and forests. Howling also lets other packs know where the family is, so they can keep away.',
        'Wolves can also share messages in quieter ways. They wag their tails, flatten their ears, and change the way they hold their bodies. A wolf that carries its tail high is feeling bold. A wolf that crouches low and licks the face of an older wolf is showing respect.',
        'Hunting is difficult work, and wolves do it best as a team. They mostly hunt large animals such as deer, which are hard for one wolf to catch alone. The pack may follow a herd for a long time, searching for an animal that is old, weak, or sick. Wolves have powerful legs and can travel great distances without stopping to rest. Many hunts end without any food, so the pack must be patient.',
        'In the spring, the mother wolf gives birth to pups in a den. The den may be a hole in the ground, a small cave, or a space under the roots of a tree. The pups are born blind and stay close to their mother for the first several weeks. After that, every member of the family helps feed them and protect them.',
        'As the pups grow, they spend much of their time playing. They chase each other, wrestle, and pounce on sticks and insects. Playing helps the pups build strong muscles and practice the skills they will need as adults. Living in a pack gives every wolf a family that hunts, plays, and cares for one another.',
      ].join('\n\n'),
    },
    // 435 words, 58 blanks, FK 5.0, new form
    {
      id: 'g4_5_cacao_chocolate',
      bandKey: '4-5',
      form: 'R',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'From Cacao Bean to Chocolate',
      summary: 'Form R · Nonfiction passage about how chocolate is made from cacao beans (~440 words).',
      everyN: 7,
      passage: [
        'Every bar of chocolate begins as a seed inside the fruit of a cacao tree. Turning those seeds into a sweet treat takes many careful steps and the work of many people.',
        'Cacao trees grow only in hot, rainy places near the middle of the earth. They like to grow in the shade of taller trees, where the air stays warm and damp. Their tiny flowers sprout right from the trunk and the thick branches. Very small flies carry pollen from flower to flower, and only a few of the flowers ever turn into fruit.',
        'The fruit of the cacao tree is called a pod. A ripe pod is a little longer than an adult\'s hand, and it can be yellow, orange, red, or purple. Inside the pod are dozens of seeds, which people call cacao beans. Each bean is wrapped in a soft white pulp that tastes sweet and a little sour.',
        'Farmers cut the ripe pods from the trees with sharp knives and split them open. They scoop out the beans and the sticky pulp and pile them together. The piles are covered with large leaves and left alone for several days. During this time, the beans grow warm and begin to change. Their color darkens, and they start to develop the flavor that chocolate lovers enjoy.',
        'Next, the beans must be dried. Farmers spread them out on mats or wooden trays in the bright sun. They rake the beans often so that every side dries evenly. After a week or more, the dry beans are packed into sacks and sent to factories far away.',
        'At the factory, workers roast the beans in large ovens. Roasting brings out a rich smell and makes the thin shells easy to remove. Machines crack the beans and blow away the shells, leaving small pieces called nibs. The nibs taste bitter, not sweet at all.',
        'The nibs are then ground between heavy rollers. As they are crushed, the fat inside them melts, and the nibs turn into a thick brown paste. Chocolate makers mix this paste with sugar and sometimes with milk. Then large machines stir and smooth the mixture for many hours, until it feels silky on the tongue.',
        'The last step is all about heat. The chocolate is warmed and cooled slowly, again and again, in a careful pattern. This helps it harden with a shiny surface and a clean snap when it breaks. Finally, the warm chocolate is poured into molds and left to set. Every chocolate bar is the end of a long trip that began on a tree in a warm forest.',
      ].join('\n\n'),
    },
    // 439 words, 59 blanks, FK 5.2, new form
    {
      id: 'g4_5_lightning',
      bandKey: '4-5',
      form: 'S',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'Lightning and Thunderstorms',
      summary: 'Form S · Nonfiction passage about how lightning forms and how to stay safe (~440 words).',
      everyN: 7,
      passage: [
        'A thunderstorm can turn a sunny afternoon dark and noisy in a short time. Bright flashes of lightning and loud booms of thunder are two of the most exciting sights and sounds in nature.',
        'Thunderstorms grow inside tall, puffy clouds. On hot days, warm and wet air rises quickly from the ground. As it climbs higher, it cools, and the water in it forms tiny droplets and crystals of ice. Strong winds inside the cloud carry these pieces up and down very fast.',
        'As the droplets and crystals bump and rub against each other, they build up electric charges. This is a little like the static that your socks pick up when you shuffle across a rug. Over time, positive charges gather near the top of the cloud, and negative charges gather near the bottom. The ground below the storm can build up a charge, too.',
        'When the charges grow strong enough, a giant spark jumps between them. That spark is lightning. Some lightning stays inside one cloud or leaps from one cloud to another. Other bolts reach all the way down to the ground. A single flash lasts less than a second, but it carries a huge amount of energy.',
        'Lightning is extremely hot. For a moment, it heats the air around it to a temperature hotter than the surface of the sun. The heated air expands so suddenly that it makes a powerful wave of sound. That sound is thunder. Close by, thunder sounds like a sharp crack, but from far away it sounds like a low, long rumble.',
        'You usually see lightning before you hear thunder. This happens because light travels much faster than sound. If you count slowly from the flash until the thunder arrives, you can tell whether a storm is coming closer. The shorter the wait, the nearer the storm is to you. If the wait grows longer each time, the storm is moving away.',
        'Because lightning is so powerful, it is important to find shelter during a storm. If you can hear thunder, you are close enough to the storm for lightning to reach you. The best shelter is inside a sturdy building. A car or bus with a hard metal roof and closed windows also offers good protection.',
        'If you are outside, go indoors as soon as you hear thunder. Stay away from open fields, tall trees, and water such as pools and lakes. Even after the rain stops, it is wise to wait about half an hour after the last thunder before going back outside. With a little planning, you can stay safe and still enjoy a thunderstorm from indoors.',
      ].join('\n\n'),
    },
    // 439 words, 58 blanks, FK 5.0, new form
    {
      id: 'g4_5_desert_camels',
      bandKey: '4-5',
      form: 'T',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'Camels in the Desert',
      summary: 'Form T · Nonfiction passage about how camels survive in hot dry deserts (~440 words).',
      everyN: 7,
      passage: [
        'Camels are large animals that can survive in some of the hottest and driest places on the earth. Their bodies have many clever features for handling harsh sunlight, blowing sand, and long journeys without water.',
        'The most famous part of a camel is its hump. Many people think the hump is full of water, but it holds a store of fat. When food is hard to find, camels can use this fat for energy. If camels go a long time without eating, their humps may shrink and even droop to one side. After they eat well again, the humps grow firm.',
        'Camels can travel for many days without drinking, even in scorching heat. Their bodies are very good at saving water, and they lose very little of it. When thirsty camels reach water at last, they can drink a huge amount in just a few minutes. Then they can continue their long trip across the desert.',
        'Desert days are hot, but nights can be quite cold. Camels let their bodies grow warmer during the daytime, so they do not need to sweat much. At night, their bodies slowly cool down again. This helps camels keep water that other animals would lose as sweat. Thick fur on their backs also shields them from the strong rays of the sun.',
        'Sand covers much of the desert, and strong winds often lift it into the air. Camels have two rows of long eyelashes that protect their eyes. They also have a thin, clear third eyelid that slides across the eye to wipe sand away. During sandstorms, camels can close their nostrils tightly to keep the sand out.',
        'Walking on soft sand is hard work, but camel feet are made for it. Each foot has wide, leathery pads that spread out when the camel steps down. These pads keep camels from sinking deep into the loose sand. The tough pads also protect their feet from the burning ground.',
        'Few plants grow in the desert, and most of them are dry and prickly. Camels have thick, tough mouths that let them chew thorny plants that other animals avoid. They can also eat salty plants that would make many animals sick. Camels can even get some water from the green plants they eat.',
        'When camels want to rest, they kneel on the sand. Hard patches of skin on their knees and chests protect them from the heat below. For thousands of years, people in deserts have used camels to carry heavy loads and to travel. Some people call camels the ships of the desert, because they cross the sand the way ships cross the sea.',
      ].join('\n\n'),
    },
    // 433 words, 58 blanks, FK 5.2, new form
    {
      id: 'g4_5_how_eyes_see',
      bandKey: '4-5',
      form: 'U',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Your Eyes See',
      summary: 'Form U · Nonfiction passage about how the eye takes in light and the brain makes a picture (~430 words).',
      everyN: 7,
      passage: [
        'Your eyes let you see the world, but they do not work alone. The eyes gather light, and the brain changes that light into the pictures you see. Together they make a wonderful partnership.',
        'Everything you see either gives off light or reflects it. The sun and a flashlight make their own light. A pencil or a flower does not glow, so sunlight bounces off it instead. Some of that reflected light goes straight into your eyes.',
        'Light first passes through the cornea, which is the clear, curved cover on the front of the eye. Next it enters the pupil, the little black circle in the middle of your eye. The pupil is really an opening that lets light inside. Around it is the iris, the colorful part of the eye that may be brown, blue, green, or gray.',
        'The iris controls the size of the pupil. In bright sunlight, the pupil shrinks to a tiny dot to protect the eye from too much light. In a dark room, the pupil opens wide to let in as much light as possible.',
        'Behind the pupil is the lens, which is clear and shaped a little like a bean. The lens bends the light so that it forms a sharp picture on the back wall of the eye. This back wall is called the retina. Tiny muscles change the shape of the lens, so you can focus on objects that are near or far away.',
        'The retina is covered with millions of special cells that respond to light. Some of these cells work well in dim light but cannot detect colors. Other cells need brighter light, and they allow you to see every color of the rainbow.',
        'When light reaches these cells, they send signals along a thick bundle of nerves to the brain. The picture on the retina is actually upside down. The brain reads the signals, turns the picture right side up, and decides what you are looking at. All of this happens so quickly that you never notice it.',
        'Having two eyes is important too. Each eye sees the world from a slightly different place. The brain puts the two views together, and this helps you understand how far away things are.',
        'Your eyes need care to keep working properly. Blinking spreads tears across the eye to keep it wet and healthy. Never look directly at the sun, because its powerful light can damage the retina. If things look blurry, an eye doctor can carefully check your eyes and may give you glasses to help the lens make a clear picture again.',
      ].join('\n\n'),
    },
    // 444 words, 59 blanks, FK 5.2, new form
    {
      id: 'g4_5_rainforest_layers',
      bandKey: '4-5',
      form: 'V',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'The Layers of a Rainforest',
      summary: 'Form V · Nonfiction passage about the layers of a tropical rainforest and what lives in each (~440 words).',
      everyN: 7,
      passage: [
        'A tropical rainforest is a thick forest that grows in hot lands near the equator, the imaginary line around the middle of the earth. It rains there almost every day. The air stays warm and wet all year long.',
        'A rainforest is often split into four layers, much like the floors of a tall building. Each layer gets a different amount of sun and rain, so each one is home to its own plants and animals. From the top down, the layers are the emergent layer, the canopy, the understory, and the forest floor.',
        'The emergent layer is made of the very tallest trees. Their tops stick out high above the rest of the forest. These trees get lots of sun, but they also face strong winds and hard rain. Large eagles build nests in their high branches, and bright butterflies flutter around their leaves.',
        'Just below is the canopy, a thick roof of leaves and branches. The canopy catches most of the sun and rain before it can reach the ground. More animals live here than in any other layer. Monkeys swing from tree to tree, and noisy parrots eat fruit and seeds. Slow sloths hang upside down from the branches and chew on leaves.',
        'Under the canopy is the understory, where the air is shady and damp. Only a little sun gets through, so the plants here have very large, wide leaves to catch as much light as they can. Young trees grow slowly in this layer and wait for a gap to open above them. Tree frogs, snakes, and many kinds of insects make their homes here.',
        'The forest floor is the lowest and darkest layer, and so little sun reaches the ground that few plants can grow there. The floor is covered with dead leaves, twigs, and fruit that have dropped from above. Ants, beetles, and mushrooms break down this pile very quickly in the warm, wet air.',
        'Some large animals walk along the forest floor too. Anteaters use their long, sticky tongues to lick up ants. Wild pigs dig in the dirt for roots and seeds. These animals spread seeds as they roam.',
        'All four layers depend on one another, because the leaves that fall from above feed the soil below. The animals that eat fruit carry seeds to new spots where young plants can sprout. Even the rain that drips from layer to layer helps the plants beneath.',
        'Rainforests matter to the whole planet. They are home to a huge share of the plants and animals on earth. When people protect these forests, they help keep every layer safe for the living things that make their homes there.',
      ].join('\n\n'),
    },
    // 444 words, 59 blanks, FK 5.2, new form
    {
      id: 'g4_5_ice_floats',
      bandKey: '4-5',
      form: 'W',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'Why Ice Floats',
      summary: 'Form W · Nonfiction passage about why ice floats and why lakes freeze from the top (~440 words).',
      everyN: 7,
      passage: [
        'When you drop an ice cube into a glass of water, it bobs on the surface instead of sinking. This may not seem surprising, but it is quite strange. It also matters a great deal to living things.',
        'Most things get heavier for their size when they change from a liquid into a solid. For example, a lump of solid wax will sink in a pot of melted wax. Scientists say that the solid wax is denser than the melted wax. Something that is denser has more matter packed into the same amount of space.',
        'Water does not follow this rule. Water is made of tiny particles that are much too small to see. In liquid water, these particles slide around and stay close together. When water freezes, the particles lock into a neat pattern with small open spaces between them. These spaces make ice take up more room than the same water did before it froze.',
        'Because water expands, or spreads out, as it freezes, ice is less dense than liquid water. Anything that is less dense than water will float on it. That is why ice cubes float in a drink and why huge chunks of ice float in the cold ocean.',
        'Floating ice is a great help to lakes and ponds. In winter, cold air chills the water at the surface of a lake. At first, the cold water sinks and warmer water rises to take its place. But once the water gets close to freezing, it becomes lighter for its size and stays near the surface instead.',
        'Soon the surface layer freezes into solid ice. The ice forms a cover over the lake and keeps the cold air away from the water underneath. As a result, the deeper water stays liquid all winter. Fish, frogs, and other animals can rest safely in the cool water below the ice until spring.',
        'If ice sank, the story would be very different. Ice would pile up on the bottoms of lakes, and more would freeze above it. Over time, a lake could freeze almost all the way through, and many living things would have no place to spend the winter.',
        'The way water expands when it freezes can also cause problems. A full bottle of water may burst if it is left in a freezer. Water that seeps into cracks in rocks can freeze and push the rocks apart.',
        'So the next time you see an ice cube floating, remember that you are looking at something special. This simple fact about water helps protect life in lakes and ponds. It keeps them full of living things during the coldest months of the year.',
      ].join('\n\n'),
    },
    // 444 words, 59 blanks, FK 4.9, new form
    {
      id: 'g4_5_trains',
      bandKey: '4-5',
      form: 'X',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Trains Move People and Goods',
      summary: 'Form X · Nonfiction passage about how trains run on tracks and what they carry (~440 words).',
      everyN: 7,
      passage: [
        'A train is a long line of cars that rolls along a special path called a railroad track. Trains carry people from town to town. They also move heavy cargo, which means goods that are shipped from place to place.',
        'A railroad track is made of two long steel rails that stay the same distance apart. The rails rest on strong beams made of wood or concrete. These beams sit on a bed of crushed stone.',
        'Train wheels are made of steel, just like the rails. Each wheel has a raised edge on the inside called a flange. The flanges keep the wheels from sliding off the rails, even on curves. The wheels are also shaped a bit like cones, which helps the train turn smoothly when the track bends.',
        'Steel wheels rolling on smooth steel rails create very little friction, or rubbing. Because of this, a train can pull very heavy loads without using much energy. One train can haul as much cargo as many trucks, while burning less fuel.',
        'The engine at the front of a train is called a locomotive. Long ago, most locomotives burned coal to boil water and make steam, and the steam pushed parts that turned the wheels. Today, many locomotives burn diesel fuel to make electric power, and this power runs motors that turn the wheels. Other trains get electricity from wires that hang above the track.',
        'Passenger trains are built to carry people. In big cities, trains run in tunnels under the streets and help crowds of commuters travel to their jobs. Other trains race between cities at very high speeds. Riders can read, rest, or look out the window while the crew does the work.',
        'Freight trains carry cargo instead of people. Their cars may hold grain from farms, logs from forests, or new cars from factories. Some cars are large metal boxes called containers. Cranes lift the containers from ships and load them onto the train, and later the train delivers them far inland.',
        'To keep trains safe, the crew uses signals and switches. Signals are lights beside the track that tell the crew when to stop or go. A switch is a set of rails that can slide to the side to guide a train from one track onto another.',
        'A heavy train needs a long way to stop, so it cannot stop quickly for a person or a car on the track. That is why crossings have lights, bells, and gates that warn people to wait. Everyone should stay off the tracks and cross only at safe crossings. When people follow these rules, trains can carry people and cargo safely every day.',
      ].join('\n\n'),
    },
    // 437 words, 58 blanks, FK 5.2, new form
    {
      id: 'g4_5_octopus',
      bandKey: '4-5',
      form: 'Y',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'The Clever Octopus',
      summary: 'Form Y · Nonfiction passage about how octopuses hunt, hide and solve problems (~440 words).',
      everyN: 7,
      passage: [
        'An octopus is a soft sea animal with eight long arms and no bones at all. It lives in oceans around the world, from rocky shores to the deep sea. It is also one of the cleverest creatures in the water.',
        'Each arm of an octopus is covered with round suckers. The suckers can cling to stones and grab their food tightly. They can also taste and feel everything they touch. This animal can search through a crack in a rock simply by reaching in with one of its arms.',
        'Because it has no bones, an octopus can squeeze itself through the tightest spaces. The only hard part of its body is its beak, which is shaped like the beak of a parrot. If the beak fits through a hole, the rest of the animal can follow. This helps it slip into narrow cracks where it can rest and hide.',
        'This animal is also good at hiding in its surroundings. Its skin is filled with special cells that can change color in less than a second. It can also make its skin bumpy or smooth so that it looks exactly like a stone or a clump of seaweed.',
        'If a hungry fish swims nearby, an octopus has more tricks. It can shoot a cloud of dark ink into the water. While the enemy tries to see through the cloud, the octopus escapes. It pushes water out through a tube on its body, and this sends it shooting backward.',
        'These animals are strong hunters that often search for food at night. They eat crabs, shrimp, clams, and small fish. To get a clam out of its shell, a hungry octopus can pull the shell open. It can also drill a small hole with its beak.',
        'Scientists believe that octopuses are among the smartest animals without a backbone. In large tanks, some have learned to twist open the lids of jars to reach the food inside. Others have discovered ways to escape from their tanks. In the ocean, certain kinds carry empty shells with them and hide inside when danger comes near.',
        'Part of what makes this animal so clever is the way its body is built. Many of its nerve cells are in its arms instead of its head. This means each arm can sense things and act on its own, while the brain makes the important choices.',
        'There are other surprising facts about this animal too. It has three hearts that pump its blood, and its blood is blue instead of red. Scientists are still learning about these wonderful animals and the different ways they solve problems.',
      ].join('\n\n'),
    },
    // 439 words, 59 blanks, FK 5.1, new form
    {
      id: 'g4_5_maple_syrup',
      bandKey: '4-5',
      form: 'Z',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'From Tree Sap to Maple Syrup',
      summary: 'Form Z · Nonfiction passage about how maple syrup is made from tree sap (~440 words).',
      everyN: 7,
      passage: [
        'Maple syrup is a sweet, golden liquid that many people pour on warm breakfast foods. It begins as sap, a thin and watery juice that moves inside a maple tree. Turning sap into syrup takes patience and careful work.',
        'In summer, the green leaves of a maple tree use sunlight to make sugar. The tree sends some of this sugar down to its trunk and roots, where it is stored as starch for the winter. In late winter, the starch changes back into sugar and mixes with water inside the tree. This sweet water is the sap that farmers collect.',
        'Sap flows best during one short stretch of the year. The nights must still be cold enough to freeze, but the days must be warm and sunny. These shifts from cold to warm push the sap up and down inside the trunk. The season may last only a few weeks, so farmers must be prepared.',
        'To gather sap, a farmer drills a small hole into the trunk of the tree. The hole is about as wide as a pencil and fairly shallow. Next, the farmer places a short metal or plastic tube called a spout into the hole. On a bright morning, clear sap drips slowly from the spout.',
        'Long ago, farmers hung a metal bucket under each spout and emptied the buckets by hand. Some farms still do this. Larger farms often connect their trees with long plastic tubes that carry the sap downhill to one large storage tank.',
        'Fresh sap does not look or taste like syrup at all. It looks as clear as water and tastes only a little sweet. To turn it into syrup, farmers must boil most of that water away. It takes about forty buckets of sap to make a single bucket of syrup.',
        'The boiling happens in a small building called a sugar house. Inside, the sap flows into a wide, flat pan over a strong fire. Steam escapes through openings in the roof. As the water leaves, the sap becomes thicker, darker and much sweeter. Farmers measure it carefully, because syrup can burn if it boils too long.',
        'Finally, farmers strain the hot syrup through a cloth and pour it into clean glass bottles. Syrup made early in the season is often lighter in color with a gentle flavor. Syrup made later is darker with a stronger flavor.',
        'When the leaf buds open in spring, the flavor of the sap changes, so the season ends. Farmers remove the spouts, and the small holes slowly heal. A healthy maple tree can give sap for many years when people treat it with care.',
      ].join('\n\n'),
    },
    // 440 words, 59 blanks, FK 5.0, new form
    {
      id: 'g4_5_water_cycle',
      bandKey: '4-5',
      form: 'AA',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'The Never Ending Water Cycle',
      summary: 'Form AA · Nonfiction passage about how water moves between land, sea and sky (~440 words).',
      everyN: 7,
      passage: [
        'The water on our planet is always moving from land to sea to sky and back. This path is called the water cycle. It has no start and no end.',
        'The sun gives the water cycle its energy. When sunlight warms the ocean, some of the water at the top turns into a gas called water vapor, which is invisible. This change is called evaporation. The warm vapor rises and mixes with the air. Water also evaporates from lakes, ponds, puddles and even wet clothes that hang outside in the sun.',
        'Plants help move water as well. Their roots pull it from the soil, and it flows up through the stems to the leaves. Small openings in the leaves let some of it escape into the air as vapor. A large tree can give off a surprising amount of vapor on a hot summer day.',
        'High in the sky, the air is much colder. As the vapor cools, it turns back into tiny drops of liquid, and this change is called condensation. Huge numbers of these drops crowd close together and form clouds. You can see condensation on a cold glass when drops form on the outside.',
        'Inside a cloud, the small drops bump into each other and join, so they slowly grow larger and heavier. When the drops grow too heavy to float, they fall to the ground. Water that falls from clouds is called precipitation. It can come down as rain, snow, sleet or hail, based on how cold the air is.',
        'When rain reaches the ground, it can travel in different directions. Some flows downhill into streams and rivers, which carry it back to the ocean. Some soaks into the soil and slowly fills the spaces between rocks and sand deep underground. This hidden supply is called groundwater, and people often pump it up from wells.',
        'In very cold places, snow can stay frozen for a long time. It piles up on high mountains and slowly packs down into thick ice. In spring, some of this snow melts and runs down to rivers and lakes, which gives fresh water to towns and farms through the dry summer months.',
        'Ocean water is salty. However, the vapor that leaves the ocean is fresh, because the salt stays behind. This means the rain that falls from clouds is fresh water that plants, animals and people can use.',
        'The water cycle has been going on for a very long time. The water in your glass today may once have floated in a cloud or flowed in a river far away. The same water keeps moving around our planet again and again.',
      ].join('\n\n'),
    },
    // 441 words, 60 blanks, FK 5.0, new form
    {
      id: 'g4_5_bones',
      bandKey: '4-5',
      form: 'BB',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How Bones Grow and Heal',
      summary: 'Form BB · Nonfiction passage about how bones grow, stay strong and heal (~440 words).',
      everyN: 7,
      passage: [
        'Your bones may feel hard and still, but they are alive inside your body. Every day, they are busy working. They grow, repair damage and keep you strong.',
        'Bones give your body its shape and hold you up, much like the frame of a house. They also protect the soft parts inside you. Your skull covers your brain, and your ribs form a curved cage around your heart and lungs. Muscles pull on your bones to help you walk, run, jump and throw.',
        'A bone is not solid all the way through, even though its outside layer is smooth, hard and very strong. Inside, many bones have a lighter layer that looks a bit like a sponge, with many tiny spaces. This keeps bones strong without making them too heavy to carry.',
        'Inside many bones is a soft, thick part called marrow. Marrow has an important job, because it makes new blood cells for your body. Some of these cells carry oxygen, and others help your body fight germs. Your body needs fresh blood cells all the time, so the marrow is always working.',
        'Bones hold a great deal of a mineral called calcium. Calcium is what makes bones hard, while other parts help them bend a little without snapping. Your body gets this mineral from many foods and stores the extra calcium inside the bones.',
        'Young people grow taller because their bones grow longer. Near the ends of long bones, such as the ones in the arms and legs, there are areas called growth plates. New bone forms at these growth plates as children grow. When a person becomes an adult, the growth plates close and the bones stop getting longer.',
        'Babies are born with more bones than grown people have. As babies grow, some of their small bones slowly join together to form larger bones. The bones of the skull, for example, start out with soft gaps between them so the head has room to grow.',
        'Sometimes a bone cracks or breaks during a fall or an accident, even in healthy people. A doctor may place a hard cast around the arm or leg to keep the bone from moving. Inside the cast, the body starts to heal itself. First, it builds a soft, flexible bridge across the break, and over several weeks, this bridge slowly turns into hard, new bone.',
        'Bones become stronger when you use them. Moving your body by walking, running, dancing and climbing helps bones grow thick and healthy. Getting plenty of sleep also gives your body time to grow and repair. Caring for your bones now will help keep you strong for many years.',
      ].join('\n\n'),
    },
    // 443 words, 59 blanks, FK 4.8, new form
    {
      id: 'g4_5_leaf_colors',
      bandKey: '4-5',
      form: 'CC',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'Why Leaves Change Color',
      summary: 'Form CC · Nonfiction passage about why leaves change color in the fall (~440 words).',
      everyN: 7,
      passage: [
        'In many forests, the leaves turn bright yellow, orange and red each fall before they drop to the ground. This season is also called autumn. The change in color has a clear reason.',
        'All summer long, most leaves are green because they are full of a natural coloring called chlorophyll. Chlorophyll helps a leaf catch light from the sun, and the leaf uses the energy from that light, along with water and air, to make sugar. This sugar is food that the tree uses to grow and stay healthy.',
        'Leaves also hold other colorings, called pigments, that are hard to notice in summer. Yellow and orange pigments are inside the leaf the whole time. However, there is so much green that it covers up the other colors. The yellow and orange stay hidden, almost like a drawing that is covered by a sheet of green paper.',
        'As fall arrives, the days grow shorter and the nights grow cooler. With less light each day, the tree slowly stops making new chlorophyll. The old green coloring in the leaves breaks down and fades away. As the green goes away, the yellow and orange pigments that were there all along can be seen at last.',
        'Red and purple leaves happen in another way. In some kinds of trees, the leaves make a new red pigment in the fall. This happens most when the days are bright and sunny and the nights are cool but not freezing. Sugar trapped in the leaves helps form this red pigment. That is why some autumns have brighter reds than others.',
        'While the colors change, the tree is also getting ready for winter. A thin layer of special cells forms where each leaf stem meets the branch. This layer slowly cuts the leaf off from the rest of the tree. Soon, a gentle breeze can make the leaf fall.',
        'Once a leaf has fallen, it turns dry and crisp, and its colors fade to brown. The brown comes from things that stay in the leaf after the other pigments are gone. On the ground, fallen leaves decay, or break down, and return nutrients to the soil. Worms, beetles and tiny living things help with this useful work.',
        'Not every tree loses its leaves in the fall. Pine trees and many other trees with thin needles stay green all year, so they are called evergreens. Their needles have a waxy coating that helps them survive cold winter weather.',
        'In spring, the trees that dropped their leaves grow fresh green ones. All summer, the new leaves make food for the tree. By the next fall, they are ready to show their colors again.',
      ].join('\n\n'),
    },
    // 441 words, 58 blanks, FK 4.9, new form
    {
      id: 'g4_5_bicycle_gears',
      bandKey: '4-5',
      form: 'DD',
      canonicalId: 'maze-reading-g4-5',
      gradeBand: 'Grades 4-5',
      title: 'How a Bicycle Works',
      summary: 'Form DD · Nonfiction passage about how pedals, chains and gears move a bicycle (~440 words).',
      everyN: 7,
      passage: [
        'A bicycle is a simple machine that turns the push of your legs into smooth, fast motion. Its parts work together in a clever way. The pedals, the chain and the gears each have an important job to do.',
        'When you ride, your feet press down on the pedals. The pedals are attached to short metal arms called cranks. As you push, the cranks turn in a circle around a center point. This turning motion is where all the power of the bicycle begins.',
        'Next to the pedals is a round metal wheel with sharp teeth around its edge. This toothed wheel is called a gear. A chain wraps around the front gear and stretches back to a smaller gear on the rear wheel. The chain is made of many small links that fit neatly between the teeth.',
        'As the pedals turn the front gear, its teeth pull the chain along. The moving chain then pulls on the teeth of the rear gear. This makes the rear wheel spin, and the spinning wheel pushes the bicycle forward. On most bicycles, only the back wheel is driven by the chain.',
        'Many bicycles have several gears of different sizes on the rear wheel. A small lever on the handlebar lets the rider move the chain from one gear to another. Changing gears changes how hard you must push and how fast the wheel turns. Some bicycles also have more than one gear in the front.',
        'When the chain is on a large rear gear, pedaling feels easy. Each turn of the pedals moves the bicycle only a short distance, but your legs do not have to work as hard. This setting is helpful for climbing steep hills. Your feet may spin quickly while the bicycle rolls along slowly.',
        'When the chain is on a small rear gear, pedaling feels harder. Each turn of the pedals moves the bicycle much farther, so you can travel faster on flat roads. Riders often switch gears many times as the road changes.',
        'A bicycle also needs a way to slow down. When a rider squeezes the brake levers, rubber pads press against the wheel or a metal disk near its center. The rubbing creates friction, which is a force that slows things that slide against each other. Friction turns the moving energy into heat and brings the bicycle to a stop.',
        'Tires filled with air help the ride feel smooth over bumps. Riders keep the tires full and the chain clean and oiled so that every part moves easily. With a helmet on and a clean, working bicycle, a rider can travel safely and enjoy the ride.',
      ].join('\n\n'),
    },
    // ---- Band 6-8 (Grades 6-8) ----
    // 516 words, 69 blanks, FK 7.0, replaces the old Form A text
    {
      id: 'g6_8_tidal_clocks',
      bandKey: '6-8',
      form: 'A',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Living by the Rhythm of the Tides',
      summary: 'Form A · Nonfiction passage about ocean tides and intertidal survival (~520 words).',
      everyN: 7,
      passage: [
        'On many rocky coastlines, the sea slowly pulls back twice a day and uncovers shallow pools full of life. This steady rise and fall happens because the moon and the sun pull on the oceans as the planet turns.',
        'Animals in this zone between high and low water must survive two very different worlds in a single day. At high tide, waves wash over the rocks and bring fresh oxygen and tiny floating food. A few hours later, the same rocks sit in the hot sun while hungry shorebirds search the cracks for a meal.',
        'The timing of the tides changes from day to day. Because the moon circles the planet while the planet spins, low tide arrives a little less than an hour later from one day to the next. Twice a month, when the sun and moon line up, the tides become especially strong. During these spring tides, the water climbs higher and drops lower than usual. This uncovers creatures that are rarely seen.',
        'To survive these changes, coastal animals have developed clever adaptations. Barnacles glue their hard shells tightly to rocks and close them to hold in water. Sea anemones pull in their soft arms until they become small, round lumps on shaded walls. Sea stars use hundreds of tiny tube feet to grip slippery stone and pull open mussel shells.',
        'Living things in the tide zone tend to sort themselves into bands. Near the top of the rocks, where water reaches only briefly, tough snails and barnacles crowd together. Lower down, where the rocks stay wet much longer, seaweeds, mussels, and sea urchins can survive. This pattern is known as zonation, and it can be seen on rocky shores around the world.',
        'Researchers visit tide pools with waterproof clipboards to count the species they find. Repeating these counts year after year shows how the community of animals is changing. For example, warmer water can change which animals are able to live there.',
        'Tide pools also act as nurseries for young fish and crabs. The shallow water hides them from larger hunters in the open sea, and the rocks offer many small hiding places. When the tide returns, some of these young animals swim out to deeper water to grow. In this way, the narrow strip along the shore helps support life far beyond it.',
        'Visitors can enjoy tide pools without harming the animals that live there. Walking on bare rock instead of on seaweed protects creatures hiding underneath. Turning over a stone and then gently placing it back keeps hidden animals from drying out. Checking a tide chart before a visit also keeps people safe, since the water can return faster than expected.',
        'Life between the tides is hard, but it is also full of variety. Each animal and plant in this zone has found its own way to handle crashing waves, drying sun, and hungry visitors. By watching these small pools closely, students and scientists alike can learn how living things adapt to a world that changes every few hours. Even a short visit can reveal dozens of different living things.',
      ].join('\n\n'),
    },
    // 519 words, 70 blanks, FK 7.5, replaces the old Form B text
    {
      id: 'g6_8_cave_ecosystems',
      bandKey: '6-8',
      form: 'B',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Surviving Without Sunlight Inside Deep Caves',
      summary: 'Form B · Nonfiction passage about cave food webs and adaptations to darkness (~520 words).',
      everyN: 7,
      passage: [
        'Deep inside a limestone cave, far from any sunlight, no green plant can grow. Even so, the dark streams and damp walls are home to blind fish, pale crayfish, and small beetles.',
        'Because sunlight never reaches these rooms, cave food chains depend on food that comes from the surface. Rainstorms wash decaying leaves, twigs, and soil down through cracks into underground pools. Bats also carry nutrients into the cave. Each morning they return from hunting insects outside, and their droppings feed microscopic organisms on the cave floor.',
        'Tiny living things play a large role in this hidden world. Bacteria and fungi break down leaves and droppings into simple nutrients. Small worms and insects then eat these microbes, and in turn, larger animals such as crayfish and salamanders eat the worms. Every link in this short chain depends on the steady arrival of food from above.',
        'Over a very long time, animals that spend their whole lives in caves have adapted to their dark environment. Many have lost their color and their working eyes, which may save energy where there is nothing to see. Instead, they depend on long antennae and sensitive skin to feel tiny movements in the water. Scientists call these permanent cave residents troglobites.',
        'Some cave animals have also slowed their bodies down. They breathe slowly, move slowly, and can go a long time between meals. This careful use of energy makes sense in a place where food may arrive only after a big storm. A cave salamander can rest quietly in one spot for a very long time.',
        'The air and water in deep caves stay nearly the same temperature all year. Outside, the seasons swing from hot to cold, but underground the conditions barely change. This steady climate means cave animals do not have to survive freezing winters or summer heat. The air also stays damp, so delicate creatures rarely dry out. Because conditions are so steady, even a small change, such as polluted or warmer water seeping in from the surface, can upset their lives.',
        'Cave animals grow slowly and have few young, so their habitats take a long time to recover from pollution. Scientists add harmless dye to streams to learn which farms and roads drain into caves. Protecting clean groundwater keeps both cave wildlife and town drinking water safe.',
        'Explorers who study caves follow careful rules to protect them. They stay on marked paths, carry out all their trash, and avoid touching delicate rock formations. Dripping water slowly deposits minerals that form stalactites hanging from the ceiling and stalagmites rising from the floor. Even the oils from a single hand can leave stains on stone that took a very long time to form. Some caves also close to visitors during certain seasons so that resting bats are not disturbed.',
        'Caves show that life can thrive even in the darkest places. The creatures living there may appear unusual at first, with their pale bodies and missing eyes. Yet each feature helps them survive in a world without light. Learning about these creatures teaches us how closely the surface and the underground are connected.',
      ].join('\n\n'),
    },
    // 516 words, 69 blanks, FK 7.0, replaces the old Form C text
    {
      id: 'g6_8_bridge_trusses',
      bandKey: '6-8',
      form: 'C',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Why Triangular Trusses Keep Long Bridges Steady',
      summary: 'Form C · Nonfiction passage about forces, tension, and truss bridge shapes (~520 words).',
      everyN: 7,
      passage: [
        'When heavy trucks or trains cross a long bridge, invisible forces push and pull through every steel beam. Engineers must guide that weight safely down to strong concrete supports without letting the road sag or twist.',
        'A flat board bends easily when someone stands in the middle of it. The top of the board gets squeezed while the bottom gets stretched. Builders fix this by joining steel bars into a frame of triangles called a truss. A triangle keeps its shape under pressure, while a square can lean and fold into a slanted shape.',
        'In a truss bridge, each slanted bar shares part of the moving load with the bars around it. The top bars are mostly squeezed, while the bottom bars are mostly pulled. The open spaces between the bars also let wind pass through, so less wind pushes against the side of the bridge.',
        'Engineers have special names for these two kinds of force. A bar that is being squeezed is said to be under compression, while a bar that is being stretched is said to be under tension. Steel handles both kinds of force well, which helps explain why it became a popular material for large truss bridges.',
        'Different kinds of trusses arrange their triangles in different patterns. In some designs, upright bars and slanted bars take turns, while in others the slanted bars form a long row of zigzags. Each pattern spreads the forces a little differently. Engineers choose a pattern based on how long the bridge must be and how much weight it will carry.',
        'Engineers also have to plan for heat and cold. Steel grows slightly longer on hot summer days and shrinks again in winter, so many bridges have special joints that look like metal teeth fitting together. These expansion joints let the bridge stretch and shrink without cracking the road surface.',
        'Long ago, builders made truss bridges out of wood. Wooden bridges were easier to build in places without factories, but they could rot or catch fire. Later, iron and then steel allowed engineers to build much longer and stronger spans. Today, many old wooden truss bridges are protected as reminders of early engineering.',
        'Engineers check each design on a computer before construction begins. Before some new bridges open, inspectors place sensors on important parts. Then they drive loaded trucks across and measure small movements. Regular painting and cleaning keep rust from weakening the bridge for many years.',
        'Students can explore these ideas with simple materials. A model bridge built from craft sticks and glue can show how triangles add strength, because a model without triangles often bends or breaks first when weights are stacked in the middle. Testing different shapes in class lets students see the same forces that engineers study.',
        'Truss bridges show how a simple shape can solve a difficult problem. By joining straight bars into triangles, engineers turn thin pieces of metal into a structure that can hold enormous loads. When you cross a truss bridge, look up at the beams overhead. You will see strong triangles sharing the weight of every passing car.',
      ].join('\n\n'),
    },
    // 509 words, 68 blanks, FK 7.3, new form
    {
      id: 'g6_8_body_defenses',
      bandKey: '6-8',
      form: 'D',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How the Body Defends Itself Against Germs',
      summary: 'Form D · Nonfiction passage about skin, white blood cells, and immune memory (~510 words).',
      everyN: 7,
      passage: [
        'Every day, your body meets huge numbers of germs on doorknobs, phones, and even in the air you breathe. Most of them never make you sick, because your body has several layers of defense.',
        'The first layer is your skin, which works like a wall that germs cannot easily cross. The wet lining of your nose and throat traps germs in sticky mucus before they travel deeper. Tears and saliva also hold chemicals that break down many kinds of bacteria.',
        'When germs do get inside, white blood cells rush in to attack, and some of these cells surround the invaders and destroy them. Others produce proteins called antibodies, which stick to a germ and mark it to be destroyed. Each kind of antibody fits only one kind of germ, much like a key fits a single lock.',
        'Inflammation is another important response. When you scrape your knee, the injured area may turn red, warm, and swollen, because blood vessels widen to carry extra white blood cells to the damaged spot. The swelling usually fades once the germs have been cleared away.',
        'Your body can also fight germs by heating itself up a little, which is what happens when you have a fever. Many germs reproduce more slowly when the body is warmer than normal. A fever can make you feel tired and achy, but it is often a sign that your immune system is busy fighting germs.',
        'The most surprising part of this system is its memory. After your body fights off a certain germ, some white blood cells remember its shape for years. If the same germ returns, these cells recognize it and fight back so quickly that you may never feel sick.',
        'Vaccines use this memory on purpose. They show the immune system a harmless piece or a weakened form of a germ, so the body can prepare its defenses ahead of time. This protection is known as immunity. Because of vaccines, many serious diseases have become much less common.',
        'Healthy habits help every part of this defense system. Washing your hands with soap and water removes germs before they can reach your mouth, nose, or eyes. Nutritious food, regular exercise, and enough sleep all help white blood cells function properly. Covering a cough or sneeze with your elbow also helps keep your friends and classmates from getting sick.',
        'Scientists are still discovering new things about how this system works. They study how white blood cells send chemical signals to one another and decide when to attack. What they learn helps doctors develop better medicines for many kinds of illness. Some new treatments even train the immune system to find and destroy unhealthy cells that it would normally miss.',
        'Your immune system is working all the time, even when you feel perfectly fine. Every single day, it finds and removes countless invaders without you ever noticing. Its many layers cooperate like a team that guards a castle from every side. Taking good care of your body is one of the best ways to keep that team strong.',
      ].join('\n\n'),
    },
    // 511 words, 69 blanks, FK 7.0, new form
    {
      id: 'g6_8_moving_glaciers',
      bandKey: '6-8',
      form: 'E',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Glaciers Move and Shape the Land',
      summary: 'Form E · Nonfiction passage about how glaciers form, flow, and carve valleys (~510 words).',
      everyN: 7,
      passage: [
        'In the coldest mountain valleys, snow can pile up faster than it melts, even during summer. Year after year, the weight of new snow presses the older layers below into thick, solid ice.',
        'When this ice becomes heavy enough, it begins to move downhill as a glacier. The movement is usually far too slow to see while you watch. Still, the pressure at the bottom is so great that the ice bends and flows like very thick syrup.',
        'Glacier ice often appears blue rather than white. The heavy pressure squeezes out most of the air bubbles that were trapped in the snow. This dense ice absorbs red light and lets blue light travel deeper, so deep cracks and caves in a glacier can look a bright, clear blue.',
        'As a glacier slides forward, it picks up rocks and drags them along its base. These rocks scrape the ground like sandpaper, carving deep scratches into solid stone. Over thousands of years, a glacier can turn a narrow river valley into a wide valley shaped like the letter U.',
        'Glaciers carve other shapes as well. High on a mountain, moving ice can scoop out a rounded bowl called a cirque. When several glaciers wear away the same peak from different sides, they leave behind a sharp, pointed summit. Along some coastlines, glaciers dug valleys so deep that the ocean later flooded them, forming long, narrow inlets called fjords.',
        'When the climate warms and a glacier melts back, it leaves behind piles of rock and sand. Some of these piles form long hills, and others dam the water that becomes a lake.',
        'Occasionally a glacier transports an enormous boulder far from its original location. When the ice finally melts, the boulder is left stranded in a field or forest, where it may look completely out of place. Geologists call these rocks erratics. Because they do not match the stone around them, they help scientists trace the path the ice once followed.',
        'Scientists study glaciers in several different ways. They set stakes into the ice and return months later to measure how far the stakes have moved. Satellites take pictures from space that show how the edge of a glacier grows or shrinks over time. Some researchers drill deep into the ice to pull out long tubes of ice called cores. Tiny bubbles trapped inside these cores hold samples of air from long ago.',
        'Glaciers also matter to people who live far below them. In many mountain regions, water from melting glaciers feeds rivers during the dry summer months. Farmers and towns depend on this water for crops and drinking. Many glaciers around the world are shrinking noticeably every year, so these communities may someday need new ways to store water.',
        'Although glaciers move slowly, they are among the most powerful forces shaping the land. They have carved valleys, built hills, and created lakes across much of the world. Studying glaciers also reveals valuable information about earlier climates. Understanding how they work helps us learn about both the past and the future of our planet.',
      ].join('\n\n'),
    },
    // 517 words, 70 blanks, FK 7.2, new form
    {
      id: 'g6_8_solar_panels',
      bandKey: '6-8',
      form: 'F',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Solar Panels Turn Sunlight Into Electricity',
      summary: 'Form F · Nonfiction passage about solar cells, electric current, and storing energy (~520 words).',
      everyN: 7,
      passage: [
        'On a sunny afternoon, the dark panels on a rooftop are quietly making electricity. They do this without burning fuel, making noise, or using any moving parts.',
        'Each panel is made of many smaller units called solar cells. Most cells contain thin layers of silicon, a material made from a common mineral found in sand. When light strikes the silicon, it gives energy to tiny particles called electrons and knocks some of them loose.',
        'The layers inside the cell are arranged so that these free electrons can only move in one direction. Thin metal lines on the surface collect them and send them into a wire. This flow of electrons is an electric current that can run lights, phones, and refrigerators.',
        'Solar cells come in a few different types. Some cells are cut from a single large crystal of silicon and look very dark and even. Others are made from many small crystals melted together, which gives them a blue, spotted look. Both kinds work in the same basic way, though some types turn more of the sunlight into electricity.',
        'The current from a solar cell flows in only one direction, which is called direct current. However, most homes use alternating current, which switches direction many times each second. A device called an inverter changes the current from the panels into the kind that wall outlets provide. Without this step, many home machines could not use the solar power.',
        'Solar panels make the most power when they face the sun, so workers tilt them toward it. Clouds, dust, and shade from trees can all lower how much power a panel makes. On a clear day, a rooftop system can make more power than a family needs. Before putting up panels, many families carefully study how much shade their roof gets during the day.',
        'Because the sun sets every evening, some homes store extra energy in large batteries. At night, the house can then use that stored power to keep the lights on. Other homes send the extra power back to the electric grid for neighbors to use.',
        'Solar panels need very little care once they are put in place. Rain often washes away much of the dust, though panels in dry places may need gentle cleaning. Most panels keep working for many years, slowly losing a small amount of power each year. When they finally wear out, many of their materials can be recycled. The glass and metal frames are easy to reuse.',
        'Solar energy is used in many places besides rooftops. Large solar farms cover open fields with rows of panels that supply power to whole towns. Small panels run road signs and garden lights. Many spacecraft also carry solar panels, because sunlight in space is never blocked by clouds.',
        'The sun sends the earth far more energy than all people together use. Solar panels offer a quiet and clean way to capture part of that energy. As scientists keep improving solar cells, the cells are becoming cheaper and better at their job. One day, panels like these might help power your own home or school.',
      ].join('\n\n'),
    },
    // 516 words, 69 blanks, FK 7.2, new form
    {
      id: 'g6_8_teen_sleep',
      bandKey: '6-8',
      form: 'G',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Why Teenagers Need More Sleep',
      summary: 'Form G · Nonfiction passage about sleep timing, the body clock, and memory (~520 words).',
      everyN: 7,
      passage: [
        'Many teenagers find it hard to fall asleep early in the night, even when they feel tired. This is not simply a bad habit, because the body clock actually shifts during the teenage years.',
        'Your body clock is a system in the brain that tells you when to feel alert and when to feel sleepy. It responds strongly to light, especially in the morning and evening. In teenagers, the brain releases a sleep chemical later at night than it does in younger children. This daily pattern is known as a circadian rhythm, and the sleep chemical involved is a hormone called melatonin.',
        'Light plays a big role in setting the body clock. Bright morning sunlight tells the brain that the day has begun and helps a person feel awake. In the evening, dim light signals that it is time to rest. Screens on phones and tablets give off bright light that can keep the brain alert for longer.',
        'Experts suggest that most teens need between eight and ten hours of sleep. When school starts early, many students get much less than that. Over time, missing sleep can make it harder to focus, control emotions, and remember new information.',
        'Sleep happens in cycles that repeat several times each night. Each cycle includes light sleep, deep sleep, and a stage when the eyes move quickly beneath closed lids, which scientists call rapid eye movement sleep. Many dreams happen during this last stage. A full cycle lasts roughly an hour and a half, so a good night of sleep includes several of them.',
        'Sleep is not wasted time for the brain. During sleep, the brain sorts through the events of the day and strengthens important memories. This is one reason that sleeping well before a quiz can help more than staying up late to study.',
        'Sleep also helps the body grow and stay healthy. During deep sleep, the body releases a growth hormone that helps muscles and bones develop and repair themselves. Getting enough rest can also help the body fight off colds and other illnesses. Athletes often find that they perform better after a full night of sleep.',
        'Teenagers who do not get enough sleep during the week often try to get more rest by sleeping late on weekends, but this habit can shift the body clock even further. Then, waking up early on school mornings feels even harder. Keeping a consistent schedule every day of the week usually works better.',
        'Researchers who study adolescent sleep have discovered that tired students often have more difficulty with complicated tasks such as solving math problems or writing essays. Sleepiness can also slow reaction time, which matters in sports. Even a single night of poor sleep can affect concentration the following day.',
        'Simple habits can help, such as keeping a regular bedtime and turning off bright screens an hour before sleep. A cool, dark, quiet bedroom also makes it easier to fall asleep. Avoiding large meals and drinks with caffeine late in the day can help as well. With good habits, teenagers can give their growing brains the rest they need.',
      ].join('\n\n'),
    },
    // 511 words, 69 blanks, FK 7.2, new form
    {
      id: 'g6_8_first_farmers',
      bandKey: '6-8',
      form: 'H',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Early Farming Changed Human Life',
      summary: 'Form H · Nonfiction passage about the shift from gathering food to farming and villages (~510 words).',
      everyN: 7,
      passage: [
        'For most of human history, people migrated from place to place, following the seasons to find food. They hunted animals, caught fish, and gathered wild fruits, nuts, and seeds.',
        'More than ten thousand years ago, people in a few parts of the world began to plant seeds on purpose. They often saved seeds from the plants with the largest grains and planted them again. Over many generations, these plants slowly became domesticated crops like wheat, rice, and corn.',
        'Agriculture did not begin in a single location. In each region, people cultivated the wild plants that grew nearby. Some grew wheat, barley, and lentils, others grew rice and millet, and still others grew corn, beans, and squash. Each group chose crops that suited its own soil and climate.',
        'Taming animals was another vital step. Herders kept the calmest goats, sheep, and cattle for breeding, so over many generations the animals became gentler and more manageable. These herds gave people milk, wool, and leather, and some helped pull plows and carts. Families also learned to spin wool and flax into thread and weave it into cloth on simple looms.',
        'Early farmers had to learn many new skills. They needed to know when to plant, when to water, and when to harvest. Some observed the sun, the moon, and the stars to keep track of the seasons. Over time, they invented tools such as flint sickles for cutting grain and simple plows for turning soil.',
        'Farming allowed families to stay in one place for longer periods of time. They could store surplus grain in baskets, pits, and clay pots and consume it later in the year. Small villages grew into towns as more people settled near fertile farmland.',
        'Living in one place also changed how people built their homes. Instead of temporary shelters that could be carried from place to place, families built sturdy houses of mud brick, stone, or timber. Some villages grew to hold thousands of residents. With so many people living close together, communities developed new rules and new ways of dividing labor.',
        'Because farmers could produce more food than they needed, not everyone had to work in the fields. Some people became skilled potters, builders, traders, or leaders who organized large projects such as irrigation canals.',
        'Agriculture also transformed what people ate. Bread, porridge, and other grain foods became an essential part of daily meals. People learned to grind grain between flat stones and bake it into round loaves over open hearths. They also dried and preserved extra food so their families could eat during the months when nothing grew.',
        'Farming also brought serious new problems. A single bad harvest could cause hunger, and crowded villages helped infectious diseases spread. Even so, the shift to farming shaped the way most people live today.',
        'Today, archaeologists learn about the first farmers by carefully digging up ancient seeds, bones, and tools buried in the ground. Charred grains and broken pottery reveal early diets and cooking methods. Each new discovery teaches us more about how people first learned to grow their own food.',
      ].join('\n\n'),
    },
    // 514 words, 70 blanks, FK 7.2, new form
    {
      id: 'g6_8_measuring_quakes',
      bandKey: '6-8',
      form: 'I',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Scientists Measure Earthquakes',
      summary: 'Form I · Nonfiction passage about plates, seismic waves, and earthquake safety (~510 words).',
      everyN: 7,
      passage: [
        'The rocky outer layer of the planet is broken into giant pieces called plates. These plates move very slowly, about as fast as your fingernails grow.',
        'Where two plates meet, their edges often lock together instead of sliding smoothly. Pressure builds up over many years until the rock suddenly slips. This sudden movement releases energy that shakes the ground in an earthquake. A crack in the crust where rock slips is called a fault, and some faults stretch across very long distances.',
        'Most earthquakes happen along the edges of plates. Some regions sit right on top of these edges and feel shaking often. Other places, far from any plate edge, may go many years without feeling a single quake. Maps of where earthquakes happen show the outlines of the plates very clearly.',
        'The energy travels outward through the ground in waves. Scientists use instruments called seismometers to detect these waves, even when the shaking is too weak for people to feel. By comparing when the waves arrive at different stations, they can find where the earthquake started. Most earthquakes are far too small for anyone at the surface to notice.',
        'Seismic waves come in several different kinds. The fastest, called primary waves, compress and stretch the rock as they travel, much like a spring that is pushed and pulled. Secondary waves arrive later and shake the ground from side to side or up and down. Surface waves move the slowest and roll along the ground, and they often cause the most damage.',
        'The point underground where the rock first breaks is called the focus, and the spot on the surface directly above it is called the epicenter. News reports usually describe the epicenter, because that is often where the shaking is strongest. The size of an earthquake is described with a number called its magnitude. Each step up on the scale means far more energy, so a small change in the number is a big change in strength.',
        'After a large earthquake, smaller quakes often follow in the days and weeks that come next. These are called aftershocks. They occur as the rock surrounding the fracture adjusts to its new position. Aftershocks are usually weaker than the main quake, but they can still shake buildings that are already damaged.',
        'Engineers design buildings that can sway without falling apart. Some buildings rest on special pads, called base isolators, that reduce how much shaking reaches the rooms above. Others use flexible steel frames that bend instead of snapping. Older structures can be reinforced by adding braces and bolting them firmly to their foundations.',
        'Scientists cannot yet predict exactly when an earthquake will happen. Instead, towns prepare by building stronger homes and schools, practicing safety drills, and teaching people to drop, cover, and hold on.',
        'Families can also prepare at home by keeping water, flashlights, and first aid supplies in an accessible location. Heavy furniture can be anchored to walls so it does not topple during strong shaking. Understanding earthquakes helps people remain calm and prepared, even though no one knows when the next one will come.',
      ].join('\n\n'),
    },
    // 517 words, 70 blanks, FK 7.3, new form
    {
      id: 'g6_8_printing_press',
      bandKey: '6-8',
      form: 'J',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Printing Changed Reading',
      summary: 'Form J · Nonfiction passage about how the printing press spread books and ideas (~520 words).',
      everyN: 7,
      passage: [
        'For much of history, each book had to be copied by hand, one letter at a time. A single copy could take months to finish, so books were rare and very expensive.',
        'Long ago, skilled writers called scribes did most of this copying. They worked with ink and quill pens on parchment made from animal skin or on early paper. Errors crept in as one copy was made from another, so two versions of the same book did not always match. Only wealthy families, universities, and a few large libraries could afford to own many books.',
        'Printing with carved wooden blocks had already been used in some places for centuries. A worker would carve a whole page into a block, cover it with ink, and press paper on top. This method worked well for pictures and short texts. However, carving a new block for each page of a long book took a great deal of time.',
        'Nearly six hundred years ago, a new kind of printing press transformed how ideas spread across an entire continent. It used movable type, which meant small metal pieces that each held a single letter. Movable type had been invented earlier in other places, but this press made it practical on a large scale. Workers could arrange these letters into words and lines, print many copies of a page, and then take the letters apart to use again.',
        'The results were remarkable. A small team could now produce a great many pages in a single day. Books became faster to make and much cheaper to buy. Printers also began adding illustrations, page numbers, and title pages, which made long books easier to navigate. Printing shops opened in many towns, and within a few decades, millions of printed books existed.',
        'As books spread, more people had reasons to learn to read. Printed pamphlets, calendars, and news sheets reached ordinary families, not just scholars. Parents who could read were able to teach their children at home. Over several generations, schools multiplied, and reading gradually became a common skill instead of a rare one.',
        'Printing also changed how ideas traveled. A scientist could print a discovery and send copies to readers in distant cities. Those readers could check the work, test it, and print their own replies. Because the copies were nearly identical, people could discuss the exact same charts, maps, and numbers. This sharing helped scientific knowledge advance more rapidly.',
        'Language itself began to change as well. Printers wanted their books to sell in many regions, so they started to use more consistent spellings. Over many years, these choices helped shape the standard spelling and grammar that students learn today.',
        'Today, people can share ideas instantly with phones and computers, but this kind of change began with the printing press. It showed that when information becomes cheap and easy to copy, more people can learn, question, and create. Each new tool that spreads knowledge more widely repeats part of that earlier change. Every book on a library shelf is connected to the work of those early printers and their rows of tiny metal letters.',
      ].join('\n\n'),
    },
    // 509 words, 69 blanks, FK 7.5, new form
    {
      id: 'g6_8_ocean_currents',
      bandKey: '6-8',
      form: 'K',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Rivers in the Ocean',
      summary: 'Form K · Nonfiction passage about how ocean currents move heat around the planet (~510 words).',
      everyN: 7,
      passage: [
        'The ocean is never still, because huge streams of water flow through it like rivers without banks. These moving streams are called ocean currents, and they help shape weather around the world.',
        'Many currents near the surface are pushed along by steady winds. As wind blows across the water for days and weeks, it drags the top layer forward. The spinning of the planet bends these moving waters, so many large currents curve into giant loops. These loops, called gyres, turn slowly across entire ocean basins.',
        'The sun heats the ocean unevenly, because waters near the equator get strong sunlight all year and become warm. Waters near the poles get much less sunlight and stay cold. Surface currents carry warm water away from the equator and bring cooler water back toward it. In this way, the ocean acts like a giant heating and cooling system for the whole planet.',
        'Other currents flow far below the surface, where wind cannot reach. These deep currents are driven by differences in temperature and saltiness. Cold, salty water is heavier than warm, fresher water, so it sinks. Near the poles, seawater becomes very cold, and when sea ice forms, it leaves extra salt behind in the water below. This dense water sinks toward the ocean floor and slowly spreads out across the deep sea.',
        'Scientists sometimes describe this deep flow as a great conveyor belt. Water sinks in cold regions, travels along the bottom for great distances, and finally rises back toward the surface somewhere else. The journey is very slow, and a single parcel of water may take many hundreds of years to complete the loop.',
        'Currents have a strong effect on climate along coastlines. A warm current flowing past a coast can bring milder winters to nearby towns. A cold current can keep summers cool and help form thick coastal fog. Some cities that are equally far from the equator have very different weather because of the currents offshore.',
        'Currents also carry nutrients that ocean life needs. In some places, winds push surface water away from the shore, and cold water rises from below to replace it. This rising water brings minerals that feed tiny drifting plants. Those plants feed small animals, which then feed fish, seabirds, and whales. Many of the richest fishing areas on the planet sit where this upwelling happens.',
        'Scientists study currents with floating instruments that drift with the water and send data to satellites. Some floats sink deep, measure temperature and saltiness, and then rise again to report their findings. Satellites also measure the height and warmth of the sea surface from space. Together, these tools help researchers map where water moves and how fast it travels.',
        'Because currents move so much heat, changes in them can affect weather far away. Researchers study them carefully as ocean temperatures change over time. Learning how these hidden rivers work helps people predict storms, protect sea life, and plan for the future. Even the water at a quiet beach is part of a slow journey around the whole planet.',
      ].join('\n\n'),
    },
    // 515 words, 70 blanks, FK 7.1, new form
    {
      id: 'g6_8_brain_habits',
      bandKey: '6-8',
      form: 'L',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How the Brain Builds Habits',
      summary: 'Form L · Nonfiction passage about how habits form and how they can change (~520 words).',
      everyN: 7,
      passage: [
        'Every morning, many people brush their teeth without thinking about each step. This is a habit, an action the brain has repeated so often that it runs almost on its own.',
        'Habits save the brain a great deal of effort. When you first learn a new skill, such as tying your shoes, you must pay close attention to every movement. The planning regions of the brain work hard to coordinate each step. After enough practice, the action becomes smooth and automatic, and your mind is free to concentrate on other things.',
        'Scientists who study habits often describe a simple loop with three parts. First comes a cue, which is a signal that starts the behavior. Next comes the routine, which is the action itself. Finally comes a reward, a pleasant feeling or result that encourages the brain to repeat the loop. A ringing telephone is a cue, answering it is the routine, and hearing a friend speak is the reward.',
        'Deep inside the brain, a group of structures called the basal ganglia helps store these patterns. As a behavior repeats, connections between nerve cells grow stronger. Signals travel along these familiar paths more easily, a bit like a trail that becomes clearer each time someone walks on it. Over time, the cue alone can set off the whole routine.',
        'A brain chemical called dopamine plays a part as well. When a routine leads to a reward, the brain releases dopamine, which helps it remember what worked. After a while, the brain starts to expect the reward as soon as it notices the cue. That feeling of expectation is part of what makes a habit hard to resist.',
        'Habits can be helpful or harmful. Checking a planner every afternoon, stretching before practice, or reading before bed can make life smoother. Other habits, such as staying up late with a screen, can create difficulties over time. The brain does not decide which habits are beneficial, because it simply strengthens whatever loops are repeated.',
        'Changing a habit is possible, but it usually takes patience. One useful approach is to notice the cue that starts an unwanted routine. Once you know the cue, you can plan a different routine that leads to the same kind of reward. For example, a student who reaches for a phone when bored might instead take a short walk or doodle in a notebook.',
        'Building a new habit works best when the first step is small and easy. Linking the new action to something you already do, such as reading one page right after dinner, gives it a clear cue. Repeating it at the same time and place helps the brain connect the pieces. Missing a day now and then is normal and does not erase earlier progress.',
        'Habits show how flexible the human brain can be. The same process that lets people ride a bicycle without thinking can also help them build kind and useful routines. By understanding cues, routines, and rewards, students can learn to shape their own patterns. With steady practice, small choices made each day can grow into lasting change.',
      ].join('\n\n'),
    },
    // 507 words, 68 blanks, FK 7.1, new form
    {
      id: 'g6_8_tardigrades',
      bandKey: '6-8',
      form: 'M',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Tiny Survivors Called Tardigrades',
      summary: 'Form M · Nonfiction passage about how tardigrades survive extreme conditions (~510 words).',
      everyN: 7,
      passage: [
        'Tardigrades are tiny animals that are best seen under a microscope. They are famous for surviving conditions that would quickly harm almost any other living thing.',
        'Up close, a tardigrade looks a little like a chubby, slow bear with eight stubby legs. Each leg ends in tiny claws that help it grip moss and grains of sand. Because of this shape and their slow, clumsy walk, people often call them water bears. Most eat by piercing tiny plant cells and sucking out the juices inside, while some hunt other small animals. Scientists have described more than a thousand kinds.',
        'Tardigrades live almost everywhere on the planet. They have been found in damp moss, garden soil, ocean mud, hot springs, and the ice of high mountains. Some even live on roofs and in the cracks of old walls and sidewalks. Many live in the thin film of water that coats moss and lichens. To stay active, they need to be surrounded by at least a little moisture.',
        'When the water around them dries up, many tardigrades do an amazing trick. They pull in their legs and head, curl into a dry little ball called a tun, and lose almost all the water in their bodies. In this state, their activity drops to nearly nothing, and they can wait for a long time. When water returns, they slowly swell, uncurl, and start crawling again.',
        'Scientists have learned that tardigrades protect their cells in special ways while they dry out. Some produce unusual proteins that form a glassy gel inside their cells. This gel holds soft parts in place so they do not fall apart. Other proteins appear to help shield their genetic material from damage.',
        'In laboratory tests, dried tardigrades have survived cold far deeper than any winter on the planet and surprising heat for short periods. Some have survived strong radiation and crushing pressure. A few even survived a trip on the outside of a spacecraft, exposed to the emptiness of space, and later began moving again.',
        'Even so, tardigrades are not truly unbreakable. Most of these records come from animals that were already dried into tuns, not active ones. An active tardigrade can be harmed by heat or by drying that happens too quickly. They also need time to prepare their bodies before they can enter the tun state safely.',
        'Researchers hope that studying tardigrades will lead to useful ideas. If their protective proteins can be understood, they might someday help store medicines without keeping them cold. Similar methods might also protect crops during dry seasons. These ideas are still being studied, but they show how a tiny creature can lead to big questions.',
        'Students can sometimes find tardigrades themselves by soaking a clump of moss in water and looking at the water under a microscope. With patience, a small water bear may come lumbering into view. It is a reminder that remarkable life can hide in the most ordinary places. Any patch of moss on a wall might be home to one of these tiny survivors.',
      ].join('\n\n'),
    },
    // 520 words, 70 blanks, FK 7.5, new form
    {
      id: 'g6_8_fresh_water',
      bandKey: '6-8',
      form: 'N',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Turning Seawater into Drinking Water',
      summary: 'Form N · Nonfiction passage about fresh water shortages and desalination (~520 words).',
      everyN: 7,
      passage: [
        'Water covers most of the surface of our planet, yet only a small share of it is safe to drink. Almost all of it is salty ocean water. People cannot drink it or use it to grow crops without first cleaning it.',
        'Of the fresh water that does exist, much is frozen in glaciers and ice sheets near the poles and on high mountains. A large amount also lies hidden deep underground, soaked into soil and rock. Only a tiny portion flows in rivers and lakes where people can easily reach it. This small supply must serve farms, factories, towns, and wildlife all at the same time.',
        'In many regions, the demand for fresh water is growing faster than the supply. More people need water, cities grow, and farms need water for their fields and animals. Long droughts can shrink lakes and lower the water hidden underground. When too much water is pumped from wells, the ground above can even sink, and some wells run dry.',
        'One way that communities have responded is desalination, which means removing the salt from seawater. The idea sounds simple, but doing it for a whole city is difficult and costly. Today, many coastal cities and dry countries rely on large desalination plants for part of their drinking water.',
        'The oldest method copies the natural water cycle. Seawater is heated until it evaporates, leaving the salt behind. The vapor then cools and condenses into fresh liquid water that can be collected. Sailors long ago used small versions of this process to make drinking water while they were far out at sea.',
        'Most new plants use a different method called reverse osmosis. Powerful pumps push seawater hard against a thin sheet, called a membrane. Water can squeeze through this sheet, but most of the salt cannot pass and is left behind. The clean water is then tested and sent through pipes to homes, schools, and businesses.',
        'Desalination also has real drawbacks. Both methods require a great deal of energy, and this can make the water cost more than water from rivers or wells. The process also leaves behind very salty water called brine. If brine is released into the sea carelessly, it can harm fish and other creatures near the outlet pipe. Engineers are looking for better ways to spread it out or put it to good use.',
        'Scientists are working to make this process cleaner and cheaper. Some plants now get part of their power from solar panels or wind turbines instead of from burning fuel. Researchers are also testing new membranes that let water pass more easily while still blocking salt. Portable units carried by truck may help communities that lose clean water after a big storm.',
        'Removing salt is only one part of the answer, though. Fixing leaky pipes, cleaning used water for crops and parks, and saving water at home all help stretch the supply. Even simple choices, like turning off the water while brushing your teeth, make a difference when a whole community makes them. Protecting fresh water takes both new technology and everyday care from every household in a town.',
      ].join('\n\n'),
    },
    // 519 words, 68 blanks, FK 7.0, new form
    {
      id: 'g6_8_roller_coasters',
      bandKey: '6-8',
      form: 'O',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'The Science of Roller Coasters',
      summary: 'Form O · Nonfiction passage about how roller coasters use energy and gravity (~520 words).',
      everyN: 7,
      passage: [
        'A roller coaster may seem like pure fun, but every twist and drop depends on careful science. Engineers combine energy, gravity, and precise calculations to send riders racing along the track.',
        'Most traditional coasters do not have an engine on the train. Instead, a chain or cable slowly pulls the cars up a tall first hill, and as the train climbs, it gains stored energy because of its height. This stored energy is known as potential energy, and the higher the hill, the more of it the train holds.',
        'At the top, the chain lets go, and gravity pulls the train down. As the train plunges downward, its potential energy changes into the energy of motion, called kinetic energy. The train accelerates the farther it falls. At the bottom of the first drop, it is moving at its fastest.',
        'From that point on, the train coasts through the rest of the ride without any extra push. As it climbs the next hill, kinetic energy changes back into potential energy, and the train slows down before speeding up again on the way down. This constant trading of energy carries riders through the entire course.',
        'However, some energy is lost along the way. The wheels rub against the track, and the train pushes through the surrounding air as it moves. This friction and air resistance turn some motion into heat and sound. Because of this loss, each hill on a coaster must be lower than the first one, or the train would not have enough energy to reach the top.',
        'Loops are among the most exciting parts of many rides. Early loops were perfect circles, but they pressed riders too hard at the bottom. Modern loops are taller than they are wide, shaped more like an upside down teardrop. At the top of the loop, the speed of the train keeps riders pressed into their seats, so they stay in place even while upside down.',
        'Riders also experience strong forces whenever the train changes direction. At the bottom of a valley, riders are pressed firmly into their seats. At the top of a hill, they may feel as if they are floating for a moment. Designers carefully calculate these forces so that the experience remains exciting without becoming uncomfortable.',
        'Some newer coasters skip the slow climb entirely. They use powerful motors, magnets, or bursts of air pressure to launch the train forward at high speed in just a few seconds. The launch gives the train its energy all at once. These rides still depend on gravity once the train is moving.',
        'Safety is a major part of coaster design. Designers run computer tests to learn how every part of the track will push and pull on riders. Powerful brakes, often using magnets, slow the train smoothly at the end. Inspectors check the track, wheels, and restraints regularly to keep each ride in good condition.',
        'Roller coasters are a thrilling way to see physics in action. Every climb, drop, and loop demonstrates energy changing from one form to another. Riders who scream and cheer are feeling the science that carries them along.',
      ].join('\n\n'),
    },
    // 512 words, 67 blanks, FK 7.4, new form
    {
      id: 'g6_8_invasive_species',
      bandKey: '6-8',
      form: 'P',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'When New Species Take Over',
      summary: 'Form P · Nonfiction passage about how invasive species change ecosystems (~510 words).',
      everyN: 7,
      passage: [
        'When a plant or animal arrives in a place where it has never lived, it can spread quickly and crowd out native species. Scientists call these newcomers invasive species when they cause harm. They can change the whole ecosystem in their new home.',
        'Most living things stay in the regions where they first developed. Oceans, mountains, and deserts act as natural walls that keep them from moving very far. Over the last few hundred years, though, people have carried plants and animals past these walls. Some were brought on purpose as crops, pets, or garden flowers, while others traveled by accident, hidden where no one could see them.',
        'Ships are one common way that species travel. Large cargo ships take in seawater to stay balanced, and that water can hold tiny eggs and larvae. When the ship reaches a new port, it releases the water along with its hidden passengers. Seeds and insects can also hide in packing boxes, soil, or the mud on boots.',
        'Not every newcomer becomes a problem. Many cannot survive the new climate, and others fit in without causing much trouble. Trouble starts when one grows and spreads so fast that it upsets the balance of the ecosystem. Often this happens because it left its natural predators and diseases behind, so nothing controls its numbers.',
        'These newcomers can do harm in several ways. Some compete with native animals for the same food or nesting spots and slowly push them out. Others eat plants and animals that never learned to defend against them. Fast growing vines can climb over trees and block the sunlight that the trees need to make food.',
        'The damage can reach people too. Invasive weeds can choke farm fields and shrink the size of a harvest. Certain shellfish attach to water pipes in huge numbers and clog them, which is costly for towns to repair. Some insects bore into trees and, over time, can kill the trees across large areas.',
        'Because removing an invasive species is so difficult, scientists say that prevention works best. Inspectors check shipments for hidden insects and seeds at the border. Boaters are asked to clean, drain, and dry their boats before moving to a new lake. Hikers can brush off their boots so that they do not carry seeds along new trails.',
        'When an invasive species does take hold, communities work together to control it. Volunteers may gather on weekends to pull unwanted weeds from parks and riverbanks. In some cases, scientists study a natural enemy from the original home of the newcomer before deciding whether to release it. They test it closely first, because a poorly chosen helper could become a new problem of its own.',
        'Every ecosystem is a web of living things that has developed together over a very long time. Invasive species show how easily that web can be damaged. By learning which plants and animals belong near their homes, students can help spot newcomers early. Small choices, such as planting native flowers and never setting pets free in the wild, help keep local ecosystems healthy.',
      ].join('\n\n'),
    },
    // 516 words, 69 blanks, FK 7.1, new form
    {
      id: 'g6_8_3d_printing',
      bandKey: '6-8',
      form: 'Q',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Three Dimensional Printers Work',
      summary: 'Form Q · Nonfiction passage about how 3D printers build objects layer by layer (~520 words).',
      everyN: 7,
      passage: [
        'A three dimensional printer builds a solid object by stacking many thin layers of material on top of one another. Instead of putting ink on flat paper, it builds up a real object that people can hold, inspect, and use. This simple idea has changed how many things are made.',
        'Every printed object begins as a digital model stored on a computer. A designer can draw the model on the screen, or a scanner can measure a real thing and copy its shape. The model shows the length, thickness, and height of each part. Without this plan, the printer could not work.',
        'Next, another program slices the model into hundreds of thin layers. Each slice is like a single page in a thick book. The program turns every slice into directions that tell the printer exactly where to go. These directions also control how fast the printer works and how much plastic it uses.',
        'The most common kind of home printer uses a long strand of plastic wound on a spool. The plastic feeds into a heated nozzle, where it melts into a thin, soft line. The nozzle glides back and forth above a flat platform and traces the shape of the first layer. As soon as the plastic leaves the nozzle, it cools and hardens in place.',
        'When one layer is finished, the platform lowers slightly, or the nozzle rises. Then the printer traces the next layer directly over the last one. The warm plastic sticks to the cooler layer beneath, so the stack becomes one solid shape. A small toy might be finished in less than an hour, while a large one can take many hours.',
        'Some shapes are troublesome because a layer cannot float in empty air. If a model has an arm stretching sideways, the printer first builds thin supports beneath it. After printing, the user snaps off these supports and smooths the rough patches. Designers often turn a model on its side so that it needs fewer supports.',
        'Other printers use different materials and methods. One type shines a beam of light into a tank of liquid resin, which hardens wherever the light touches it. Large factory machines can even melt fine metal powder together with a strong laser. Some builders now use printers that squeeze out concrete to form the walls of houses.',
        'Because these printers build objects one layer at a time, they often waste less material than older methods. Many factories carve parts from large blocks and throw away the leftover scraps. A printer places material only where it is needed. This also allows engineers to create hollow parts and curved channels that would be difficult to make another way.',
        'Today, three dimensional printers appear in schools, libraries, hospitals, and workshops. Students print models to test their engineering ideas, and doctors use printed models to plan surgeries. Inventors can quickly print a sample and check it for flaws. Then they can print an improved version the next day. As these machines grow faster and cheaper, they give more people the power to turn their ideas into something real.',
      ].join('\n\n'),
    },
    // 515 words, 69 blanks, FK 7.0, new form
    {
      id: 'g6_8_salmon_runs',
      bandKey: '6-8',
      form: 'R',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'The Long Journey of Salmon',
      summary: 'Form R · Nonfiction passage about how salmon migrate from the ocean to their home streams (~520 words).',
      everyN: 7,
      passage: [
        'Most salmon begin life in cold freshwater streams, travel to the salty ocean, and later return to the stream where they hatched. It is a long trip, full of challenges. This remarkable migration is one of the most impressive journeys in nature.',
        'The cycle typically begins in autumn, when an adult female digs a shallow nest in the gravel of a streambed. She deposits her eggs in the nest, and a male fertilizes them. The female then covers the eggs with gravel to protect them from the current and from hungry fish. Cold, clear water flowing across the stones keeps the developing eggs supplied with oxygen.',
        'During the winter, the eggs hatch into tiny fish that still carry an attached yolk sac. The young salmon hide among the stones and absorb the yolk until it is gone. By spring they wriggle into the open water and begin hunting insects. They grow gradually in the stream, sometimes for more than a year.',
        'Eventually the young salmon are ready for a major transformation. Their bodies turn silver, and they become able to survive in salt water instead of fresh water. They swim downstream, often traveling at night to avoid predators. Near the mouth of the river, they pause in an estuary, where fresh and salt water mix, while their bodies adjust.',
        'In the ocean, salmon discover far more food than their home stream could ever provide. They feed on small fish, shrimp, and other ocean animals and grow much larger. Depending on the type of salmon, they may stay at sea for one year or several years. Some travel enormous distances across the open ocean.',
        'When they are mature, salmon begin the long journey back toward shore. Scientists think that they may use the magnetic field of the planet to find the right part of the coast. Once they reach the river, they rely on their powerful sense of smell. Every stream has its own mix of scents from soil and plants, and each salmon remembers the smell of its home.',
        'Swimming upstream is exhausting work. Salmon must battle strong currents, leap over boulders, and sometimes jump small waterfalls. Most kinds stop eating once they enter fresh water, so they live on the fat they stored in the ocean. Along the way, many also change color, and some develop hooked jaws or humped backs.',
        'Finally the salmon reach the gravel beds where they began, and the cycle starts again. After the eggs are laid, many kinds of salmon reach the end of their lives. Their bodies still play an important role. Bears, eagles, and insects feed on them, and the nutrients they carried from the ocean enrich the soil and help streamside trees grow.',
        'People help salmon by keeping rivers clean and cool and by planting trees along riverbanks for shade. Some dams now include fish ladders, which are a series of small pools that let salmon climb past. Protecting these migrations benefits not only the fish but also the many plants and animals that depend on them. Each returning salmon links the ocean and the forest.',
      ].join('\n\n'),
    },
    // 508 words, 67 blanks, FK 7.3, new form
    {
      id: 'g6_8_paper_making',
      bandKey: '6-8',
      form: 'S',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Paper Is Made',
      summary: 'Form S · Nonfiction passage about how paper is made from wood and recycled fibers (~510 words).',
      everyN: 7,
      passage: [
        'A sheet of paper may seem simple, but it is actually a thin mat of tiny plant fibers pressed tightly together. Most of these fibers come from trees, while many others come from paper that people have already used and thrown away. Turning either one into a smooth, flat sheet takes several careful steps.',
        'Wood is built from long, narrow fibers held together by a natural glue. To manufacture paper, workers must separate these fibers from one another. At a paper mill, logs first pass through a spinning drum that strips off the bark. Another machine then slices the logs into small, thin chips of wood.',
        'Next, the chips are transformed into pulp, a soggy mixture of loose fibers and water. In one method, the chips are cooked with water and chemicals inside a gigantic pressure tank. The cooking breaks down the natural glue and frees the fibers. In another method, powerful grinding machines tear the wood apart, which wastes less wood but makes weaker paper.',
        'Pulp straight from the tank is usually brown. For bright white paper, the mill washes the pulp and bleaches out the color. Workers may also add clay or other fine powders that smooth the surface and help ink stay crisp. Paper intended for cardboard boxes and shopping bags often skips this step and remains brown.',
        'The pulp is then diluted with so much water that it is almost entirely liquid. This watery blend is sprayed evenly onto a wide, moving screen. As the screen travels forward, water drains through the tiny holes, and the fibers settle into a tangled layer. Soon the fibers begin to bond to one another and form a weak, damp sheet.',
        'The damp sheet moves on to a series of heavy rollers that squeeze out more water. Then it travels over and under large, steam heated cylinders that dry it completely. The finished paper is wound onto enormous rolls that can weigh as much as several cars. Later, these rolls are trimmed into notebook pages, printer sheets, or newspaper.',
        'Recycled paper follows a similar path but begins in a recycling bin. Used paper is collected, sorted by category, and churned with water in a giant blender called a pulper. Screens remove staples, tape, and scraps of plastic. The mill then washes or floats away the old ink so the fibers are clean enough to reuse.',
        'Paper cannot be recycled forever, however. Each time paper is recycled, its fibers become shorter and weaker. After several trips through the mill, the fibers become too short to cling together properly. For this reason, mills usually blend recycled pulp with some fresh pulp from wood to keep the paper strong.',
        'Long before modern mills, people crafted paper by hand from cotton rags and plant stems. They pounded the fibers in water, scooped them onto a screen, and let the sheets dry in the open air. Today the process is much faster, but the fundamental idea is unchanged. Every sheet remains a network of fibers that has been soaked, spread, pressed, and dried.',
      ].join('\n\n'),
    },
    // 514 words, 68 blanks, FK 7.3, new form
    {
      id: 'g6_8_gps_satellites',
      bandKey: '6-8',
      form: 'T',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Satellites Find Your Location',
      summary: 'Form T · Nonfiction passage about how satellite navigation works (~510 words).',
      everyN: 7,
      passage: [
        'When a phone shows a moving dot on a map, it is listening to signals from satellites circling high above the planet. Those faint signals let the phone work out where it is. The process takes only a moment, and it happens again and again.',
        'Satellite navigation depends on a group of satellites that orbit the planet along well planned paths. They are spread out so that, from almost any location on the ground, several are above the horizon at once. Each one sends a steady radio signal toward the ground. The signal tells the exact time it was sent and where the satellite was then.',
        'To keep such exact time, every satellite carries special atomic clocks. These clocks are far more accurate than any ordinary watch. Timing matters because radio signals move at the speed of light. Even an error of a millionth of a second could place a receiver hundreds of steps away from its true location.',
        'The receiver in a phone or car does not send any signal back. Instead, it simply compares the time each signal was sent with the time it arrived. Because the signal moves at a known speed, that short delay shows how far away the satellite is. A longer delay means the satellite is farther away.',
        'Knowing the distance to one satellite is not enough. It only tells the receiver that it is somewhere on a giant imaginary sphere around that satellite. A second satellite makes another sphere, and the receiver must be somewhere on the circle where the two spheres meet. A third sphere narrows the choices to just two points, and usually only one of them is near the ground.',
        'The clock inside a phone is much less precise than the clocks in space. To fix this, the receiver listens to at least a fourth satellite. With this extra signal, it can figure out how far off its own clock is and correct the mistake. This way of finding a position from several distances is called trilateration.',
        'Satellite signals do not always reach the ground cleanly. Tall buildings can block or bounce the signals, which may make the dot on the map jump around. Signals cannot pass through thick rock, so a receiver often loses track inside tunnels and parking garages. To fill in these gaps, phones also estimate their location using nearby wireless networks and cell towers.',
        'Engineers must also deal with one strange effect. The clocks on the satellites tick at a slightly different rate than clocks on the ground because of their speed and height. Scientists predicted this long ago, and engineers set the satellite clocks to make up for it. Without this adjustment, location errors would grow larger every day.',
        'Today, satellite navigation guides drivers, pilots, ships, and hikers around the world. Farmers use it to steer tractors in straight rows, and rescue teams use it to find people who are lost. It even helps power companies keep exact time. Each time a map shows where you are, a quiet conversation between your device and faraway satellites is taking place.',
      ].join('\n\n'),
    },
    // 519 words, 70 blanks, FK 7.1, new form
    {
      id: 'g6_8_airplane_flight',
      bandKey: '6-8',
      form: 'U',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Airplanes Stay in the Air',
      summary: 'Form U · Nonfiction passage about how wings, engines and air keep a plane flying (~520 words).',
      everyN: 7,
      passage: [
        'A passenger airplane is very heavy, yet it can rise into the sky and stay there for hours. This is possible because the wings, the engines, and the surrounding air all work together. Each part performs an important job.',
        'Scientists explain flight by looking at four forces that act on an airplane all at once. Weight is the pull of gravity, which drags the airplane toward the ground, while lift is the upward force that supports it in the air. Thrust moves the airplane forward, and drag is the resistance of the atmosphere that slows its progress.',
        'Lift comes mostly from the wings. A wing is curved on top and tilted upward at its front edge. As the airplane moves forward, the wing redirects the flowing air downward, and in return the air pushes the wing upward. At the same moment, the air pressure above the wing drops below the pressure beneath it, which adds to the upward force.',
        'A wing generates enough lift only when air travels rapidly across its surface. That is why an airplane must accelerate along a lengthy runway before departing. The faster the airplane moves, the more lift its wings produce, and once lift becomes greater than the weight of the airplane, the wheels leave the ground.',
        'The engines provide the thrust that keeps air flowing across the wings. Many large airplanes use jet engines, which draw in air at the front, combine it with burning fuel, and release hot gases from the back. Smaller planes often use propellers, which are rotating blades that pull the airplane forward through the air. Either way, the engines push air backward so the airplane moves forward.',
        'Because drag opposes thrust, engineers try to make it as small as possible. A smooth, narrow body lets air slide past easily. The wheels fold into the airplane after takeoff to avoid catching the wind. Many airplanes travel at high altitudes, where the atmosphere is thinner and creates less drag.',
        'Pilots control the airplane by adjusting how air moves around it. Small hinged panels on the wings and tail can tilt up or down, and moving them changes the amount of lift on one section of the airplane. This lets the pilot turn, climb, or lower the nose to descend.',
        'Takeoff and landing need extra attention because the airplane moves slowly at these times. To produce enough lift at low speeds, pilots extend extra panels from the back of the wings. These panels make the wings larger and more curved. After takeoff, they retract so the plane can fly efficiently and use less fuel.',
        'Weather matters as well. Airplanes usually depart and land facing into the wind, because the moving air increases the flow across the wings. Strong gusts or rising warm air can make a journey feel bumpy, but modern airplanes are designed to handle these changes safely.',
        'Every flight depends on a careful balance among these four forces. When lift equals weight and thrust equals drag, an airplane cruises steadily through the sky. By studying how air behaves, engineers continue designing airplanes that are quieter, safer, and more efficient.',
      ].join('\n\n'),
    },
    // 513 words, 69 blanks, FK 7.1, new form
    {
      id: 'g6_8_fermentation',
      bandKey: '6-8',
      form: 'V',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Tiny Helpers in Bread and Cheese',
      summary: 'Form V · Nonfiction passage about how microbes ferment foods (~510 words).',
      everyN: 7,
      passage: [
        'Many everyday foods, such as bread, yogurt, and cheese, are made with help from living things too small to see. These tiny living things are called microbes. They change food in a slow, natural way called fermentation.',
        'Fermentation happens when microbes break down sugars to get the energy they need. As they feed, they give off gases and acids, and these new materials change the flavor, texture, and smell of what we eat. The two most important helpers are yeast, which is a tiny fungus, and certain kinds of bacteria.',
        'Bread offers a clear example of this process at work. When a baker mixes flour, water, and a small amount of yeast, the yeast begins feeding on sugars in the flour. As it feeds, it gives off bubbles of carbon dioxide gas, which the stretchy dough traps, so the dough rises and becomes soft and airy.',
        'Heat from the oven completes the process. The trapped gas grows larger, which makes the loaf swell even more, and the high heat finally kills the yeast. The tiny holes left behind give bread its light, spongy texture. Without yeast, the same dough would bake into a flat, heavy loaf.',
        'Making yogurt depends on bacteria instead of yeast. Workers carefully warm milk and add helpful bacteria that feed on the natural sugar inside it. As these bacteria multiply, they make an acid that gives yogurt its slightly sour taste. The acid also causes the milk to thicken, which turns a thin liquid into a smooth and creamy food.',
        'Cheese making begins in the same way but goes further. Bacteria sour the milk, and then a special ingredient is added that causes the milk to separate into soft, solid lumps and a watery liquid. Cheese makers press the soft lumps together, add salt, and shape them into blocks or wheels. Many cheeses are then stored in cool rooms for weeks or even years.',
        'During this resting time, the microbes keep working slowly inside the cheese. They break down the milk, which creates stronger flavors and changes the texture. Some cheeses even have harmless molds added on purpose, which produce the blue lines or soft white skins found on certain kinds.',
        'Fermentation also helps keep food from spoiling. The acids made by helpful microbes create a place where harmful ones have trouble growing. This is why people in many parts of the world have long stored vegetables, such as cabbage, by packing them in salt. The salt slows unwanted growth, while helpful bacteria gradually turn the vegetables pleasantly sour.',
        'People made these foods for thousands of years before anyone understood why the methods worked. Only after the invention of the microscope could scientists finally observe the tiny living things responsible. Today, food scientists carefully choose certain microbes to make foods that taste the same every time.',
        'Bread, yogurt, and cheese may seem like simple foods. Yet each one depends on microbes that are far too small to see. These living helpers have shaped human cooking for a very long time, and they remain important in kitchens around the world.',
      ].join('\n\n'),
    },
    // 519 words, 70 blanks, FK 7.2, new form
    {
      id: 'g6_8_river_canyons',
      bandKey: '6-8',
      form: 'W',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Rivers Carve Canyons',
      summary: 'Form W · Nonfiction passage about how rivers erode rock and shape land (~520 words).',
      everyN: 7,
      passage: [
        'Some of the deepest valleys on the planet were carved by flowing rivers. Over a very long time, moving water can cut through solid stone and create a steep, narrow valley called a canyon. From the top edge, the river below can look very small.',
        'The wearing away of stone and soil by water, wind, or ice is called erosion. Rivers are among the most powerful causes of erosion on land. Although water seems soft, a river carries sand, pebbles, and even large stones along its bed. As these pieces tumble downstream, they scrape against the bottom of the river and slowly grind it down.',
        'The speed of the water makes an enormous difference. A slow, gentle stream can only move fine mud and sand. A fast river, especially during a flood, can roll heavy boulders along the bottom. For this reason, much of the cutting in a canyon happens during a few powerful floods rather than on calm, ordinary days.',
        'Water can also wear away rock by slowly dissolving it. Some kinds of rock, such as limestone, dissolve when water containing a weak acid flows over them. Over time, this chemical action weakens the stone and makes it easier for the current to carry away. Together, scraping and dissolving allow a river to deepen its channel a tiny amount each year.',
        'Rivers usually cut the deepest canyons where the land itself is slowly rising. Forces deep inside the planet can gradually push a large area of land upward. As the ground rises, the river keeps flowing downhill and continues cutting into the stone beneath it. The higher the land climbs, the deeper the canyon becomes.',
        'A river cuts mostly downward, but the canyon also grows wider over time. Rain trickles down the walls and loosens small pieces of stone. In cold climates, water seeps into cracks, freezes, and expands, which slowly pries chunks of stone away from the cliffs. These fallen stones land in the river, which then carries them downstream.',
        'The walls of many canyons display layers of rock stacked one on top of another. Each layer formed during a different period in the past, often from sand or mud that settled and hardened. Hard layers resist erosion and form steep cliffs. Softer layers wear away more easily and create gentle slopes. Geologists, the scientists who study rocks, read these layers to learn about ancient environments.',
        'The material a river removes does not simply disappear. The water carries sand and mud far downstream, sometimes all the way to the sea. When the river finally slows down, it drops this load and builds new land at its mouth. In this way, the same river that cuts a canyon in one place helps create flat, fertile ground in another. Farmers often value this rich soil for growing crops.',
        'Canyons show that small forces can produce huge results when they act for a very long time. A river may deepen its canyon only a small amount in a single human lifetime. Yet across millions of years, that steady cutting can shape some of the most impressive landscapes on the planet.',
      ].join('\n\n'),
    },
    // 515 words, 68 blanks, FK 7.0, new form
    {
      id: 'g6_8_electric_motors',
      bandKey: '6-8',
      form: 'X',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Electric Motors Work',
      summary: 'Form X · Nonfiction passage about how magnets and electricity make motors spin (~520 words).',
      everyN: 7,
      passage: [
        'Electric motors are hidden inside many machines that people use every day, from ceiling fans to washing machines. Each one uses magnets and electricity to produce spinning motion. Although they come in many shapes and sizes, they share a few simple parts.',
        'To understand a motor, it helps to start with magnets. Every magnet has two ends, called the north pole and the south pole. When two magnets move closer, opposite poles pull toward each other, while matching poles push each other away. A motor uses these pushes and pulls to keep its central part turning.',
        'Electricity and magnets are closely linked. When an electric current, which is a flow of tiny charged particles, moves through a wire, it turns the wire into a weak magnet. If the wire is wound into a tight coil, this magnetic pull becomes much stronger. A coil like this is called an electromagnet, and it works only while current flows through it.',
        'A simple motor has two main parts. The outer part stays still and holds permanent magnets. The inner part, called the rotor, holds coils of wire and sits on a shaft, a metal rod free to spin. When current flows through the coils, the rotor becomes a magnet with its own north and south poles.',
        'The magnets on the outside then push and pull on the rotor, drawing its poles toward the opposite poles of the outer magnets, so it begins to turn. If nothing else happened, however, it would stall once its poles lined up with the magnets. The motor would twitch once and then stop.',
        'To prevent this, a motor must keep switching the direction of the current. In many simple motors, a split metal ring on the shaft does this job. Each time the rotor finishes half a turn, the ring reverses the current in the coils. The poles of the rotor switch, so the magnets push it onward instead of holding it still.',
        'This switching happens quickly, which keeps the rotor spinning smoothly. Sending more current through the coils makes the magnets pull harder and the motor turn faster. Engineers can make a motor more powerful by adding more coils or using stronger magnets. Large motors can drive heavy machines, while small ones can shake a phone.',
        'The same parts can also work in reverse. If something outside turns the shaft of a motor, the moving coils pass the magnets and produce a current. A machine used this way is called a generator. Many power plants use huge generators, turned by moving water, wind, or steam, to supply homes and schools.',
        'Some electric cars make clever use of this link. When the driver slows down, the spinning wheels turn the motor like a generator. This captures some of the energy of motion and stores it in the battery for later.',
        'From toothbrushes to trains, electric motors quietly power an enormous variety of machines. Each one relies on the same basic idea that moving current creates a magnetic pull. By understanding this link, engineers keep designing motors that are smaller, stronger, and more efficient.',
      ].join('\n\n'),
    },
    // 515 words, 70 blanks, FK 7.2, new form
    {
      id: 'g6_8_forest_fire',
      bandKey: '6-8',
      form: 'Y',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Fire and the Forest',
      summary: 'Form Y · Nonfiction passage about how some forests depend on fire to renew themselves (~520 words).',
      everyN: 7,
      passage: [
        'Most people think of fire as something that only ruins a forest. In many places, however, small fires are a natural part of forest life and help the woods stay healthy. Some forests even rely on fire to renew themselves.',
        'Long before people began to manage forests, lightning started wildfires in dry seasons, and in some regions, these fires returned every few years. They usually stayed close to the ground and burned slowly through fallen leaves, dry grass, and low shrubs. Because the fires were frequent, there was never enough dead material on the ground to feed a large blaze.',
        'Over thousands of years, many plant species in these forests developed ways to survive fire or even benefit from it. Some trees grow thick, rough bark that shields the living wood inside from intense heat. Others lose their lower branches as they grow tall, so that ground fires cannot climb into their leafy tops. Many grasses and shrubs keep their roots safe underground and send up fresh sprouts soon after a fire passes.',
        'Certain pine trees depend on fire in an even more surprising way. Their cones are sealed shut with a sticky, waxy substance called resin. The cones can hang on the branches for years without releasing their seeds. Only the heat of a fire melts the resin and allows the cones to open, so the seeds drop onto freshly cleared soil.',
        'That cleared ground gives young plants a good start. A low fire removes dense layers of dead leaves and shrubs that would block sunlight and crowd out seedlings. The ash left behind contains minerals and other nutrients, which are the materials that living things need to grow. With more light, space, and nutrients, new grasses, flowers, and trees can grow quickly.',
        'Animals also respond to these changes. Most escape minor fires by running, flying, or hiding in burrows underground. Within weeks, fresh green growth draws deer, rabbits, and insects that feed on tender new leaves. Woodpeckers search the trees for beetles, and some birds even prefer to nest in recently burned habitats.',
        'For many years, people tried to stop every forest fire as quickly as possible. Over time, scientists noticed an unexpected problem. Without regular small fires, dead branches, fallen trees, and dense brush piled up across the forest floor. When a wildfire finally started, all that extra fuel allowed it to grow far larger and hotter than before.',
        'Today, forest managers often use carefully planned fires to reduce this danger. Trained crews choose days with mild weather and gentle winds, and they watch the flames closely. These planned burns clear away extra fuel while protecting nearby homes and keeping people safe. They also help restore the natural pattern that many species depend on. Afterward, crews remain until the fire is fully out.',
        'Fire must always be treated with great care, especially near homes and towns. Still, scientists now understand that in many forests, small, regular fires are part of a healthy cycle. By learning how the land has always worked, people can help these forests renew themselves for many years ahead.',
      ].join('\n\n'),
    },
    // 514 words, 68 blanks, FK 7.2, new form
    {
      id: 'g6_8_weather_forecasts',
      bandKey: '6-8',
      form: 'Z',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Weather Forecasts Are Made',
      summary: 'Form Z · Nonfiction passage about how scientists collect data and predict the weather (~510 words).',
      everyN: 7,
      passage: [
        'A weather forecast is a careful prediction of what the air around us will do over the next few hours or days. To make one, scientists gather huge amounts of information and feed it into powerful computers. Many people and machines share this work.',
        'Forecasting begins with measurement. Thousands of weather stations on land record the temperature, the air pressure, and the amount of moisture in the air, which is called humidity. They also measure how fast the wind blows, which way it comes from, and how much rain or snow falls. Ships at sea and airplanes in flight send in similar reports.',
        'Weather also happens high above the ground. Each day, weather balloons are released from many sites around the world. As a balloon rises, a small box of instruments measures the air and radios the data back to the ground. When the balloon climbs high enough, it bursts, and the box drifts down on a small parachute.',
        'Satellites provide another view from far above the planet. Some stay over the same spot and take pictures of clouds every few minutes, so forecasters can watch storms grow and move. Others circle the planet from pole to pole and measure temperature and moisture at many levels. They help fill in gaps over oceans and deserts.',
        'Radar is a tool that shows where rain and snow are falling right now. A radar station sends out pulses of radio waves that bounce off raindrops, snowflakes, and hail. By timing how long the echoes take to return, the station can tell how far away the storm is. It can also show how heavy the rain is and which way it is moving.',
        'All of this information flows into very fast computers. The computers divide the air into a giant grid of boxes, stacked in layers. Using the laws of physics, they figure out how the air in each box will warm, cool, rise, sink, and move into the boxes around it. These calculations are called weather models.',
        'Even the best model is not perfect, because the atmosphere is extremely complicated. A tiny error in the starting measurements can grow larger as the model looks further into the future. To deal with this, forecasters run the same model many times with slightly different starting values. If most of the runs agree, the forecast is more certain. If they spread apart, it is less certain.',
        'This is where the chance of rain comes from. If rain falls in most of the model runs, forecasters report a high chance of rain. Human forecasters still play an important role. They compare different models and use their experience to decide which results make the most sense.',
        'Forecasts have improved greatly over the years. Today, a forecast for the next few days is usually quite accurate, while one for more than a week ahead is much less reliable. These predictions help farmers decide when to plant, help pilots plan safe routes, and warn towns about storms. Next time you check the weather, remember the many instruments and people that made the forecast possible.',
      ].join('\n\n'),
    },
    // 518 words, 69 blanks, FK 7.3, new form
    {
      id: 'g6_8_mapmaking',
      bandKey: '6-8',
      form: 'AA',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Maps Are Made',
      summary: 'Form AA · Nonfiction passage about how maps are made, from early surveys to satellite images (~520 words).',
      everyN: 7,
      passage: [
        'A map is a flat drawing that shows a place as if you were looking down on it from above. People have made maps for thousands of years to find their way and to share what they know about the land. Their methods have changed greatly over time.',
        'The earliest maps were simple sketches based on what travelers saw and remembered. They showed rivers, mountains, and paths, but the distances and shapes were only rough guesses. Some were scratched onto clay or painted on animal skins. Over time, sailors and traders added details from their trips, and maps slowly became more accurate.',
        'To make a truly accurate map, people needed to measure the land carefully. This work is called surveying. Early surveyors used chains of a fixed length to measure distances along the ground. In a method called triangulation, a surveyor measured one line with great care and then measured the angles from each end to a distant point. With geometry, the surveyor could find the other distances without walking them.',
        'By linking many triangles together, survey teams mapped whole countries, which sometimes took years. Mapmakers also faced a puzzle with no perfect answer. The world is round like a ball, but a paper map is flat. Every flat map of the whole world changes some sizes or shapes, so mapmakers choose the method that best fits what they want to show.',
        'In the last century, airplanes gave mapmakers a new view. Cameras under planes took overlapping photos of the ground as the plane flew back and forth in straight lines. By comparing two photos of the same area taken from slightly different spots, experts could measure the height of hills and valleys. This saved surveyors a great deal of time.',
        'Today, satellites circling high above the planet take pictures of nearly every part of the land. Some carry cameras that see colors the human eye cannot, which helps show healthy crops, forests, and water. Others bounce signals off the ground to measure its height, even through clouds. The pictures are updated often, so maps can show new roads and buildings soon after they appear.',
        'Satellites also help people find exact locations on the ground. A receiver picks up signals from several satellites and uses them to work out where it is. Surveyors use precise receivers to mark property boundaries, and similar receivers inside phones let people see their position on a digital map.',
        'Modern maps are stored on computers as layers of information. One layer may show roads, another may show rivers, and another may show where people live. Planners can turn layers on and off to answer questions, such as where to build a new school. Ordinary citizens can also add the names of local shops and trails.',
        'Even with this technology, mapmakers still check their work on the ground, because satellites can miss details hidden under trees or inside tunnels. Maps keep changing as cities grow and rivers shift. From clay sketches to satellite pictures, the goal has stayed the same. A good map helps people understand the world and find their way through it.',
      ].join('\n\n'),
    },
    // 516 words, 69 blanks, FK 7.0, new form
    {
      id: 'g6_8_camouflage',
      bandKey: '6-8',
      form: 'BB',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Hiding in Plain Sight',
      summary: 'Form BB · Nonfiction passage about how animals use camouflage (~520 words).',
      everyN: 7,
      passage: [
        'Camouflage is any way that an animal blends into its surroundings so that other animals have trouble seeing it. Predators use it to sneak up on prey, and prey use it to avoid being eaten. Camouflage comes in many surprising forms.',
        'The simplest kind of camouflage is matching the background. Many animals have colors that look like the places where they live. A desert lizard may be the same sandy brown as the ground, while a tree frog may be the same green as the leaves it rests on. When these animals stay still, they can be very hard to notice.',
        'Some animals change their colors with the seasons. Certain hares and foxes in cold northern regions grow white fur in winter, which blends in with the snow. When spring arrives, they shed the white fur and grow a brown coat that matches the bare ground and plants. This change is triggered mostly by the length of daylight.',
        'Other animals can change color in just a moment. Octopuses and cuttlefish have special cells in their skin filled with colored pigment. By stretching or squeezing these cells with tiny muscles, they can create new colors and patterns in less than a second. Some can even change the texture of their skin to look like rough rock or seaweed.',
        'Stripes and spots can also act as camouflage, even though they seem easy to see. Bold patterns break up the outline of the body, so its shape is harder to recognize. A spotted cat resting in the patchy shade of a forest can be surprisingly difficult to find. Scientists call this kind of pattern disruptive coloration.',
        'Many fish, birds, and other animals have dark backs and pale bellies. This pattern is called countershading. Sunlight from above brightens the back of an animal and leaves its belly in shadow, and the darker back and lighter belly balance out this effect. For a fish, the dark back also matches the deep water when seen from above, and the pale belly matches the bright surface when seen from below.',
        'Some animals do not hide against the background at all. Instead, they look like objects that predators ignore. Stick insects look like twigs, and some moths have wings that look like dead leaves. The leafy sea dragon, a relative of the seahorse, looks like a clump of floating seaweed.',
        'Camouflage works only when an animal behaves in the right way. Many hidden animals stay perfectly still, because movement catches the eye quickly. Some choose resting spots that match their colors, and a few even decorate themselves. Certain crabs attach bits of seaweed and sponge to their shells, so they look like part of the sea floor.',
        'Camouflage developed over many generations. Animals whose colors helped them hide were more likely to survive and pass those colors on to their young. People have learned from these ideas too, and wildlife photographers sometimes wear patterned clothing so that animals do not notice them. The next time you walk through a park or forest, look closely, because many animals may be watching you without being seen.',
      ].join('\n\n'),
    },
    // 519 words, 69 blanks, FK 7.1, new form
    {
      id: 'g6_8_muscles_bones',
      bandKey: '6-8',
      form: 'CC',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'How Muscles Move Bones',
      summary: 'Form CC · Nonfiction passage about how muscles, tendons and joints work together (~520 words).',
      everyN: 7,
      passage: [
        'Every time you walk, wave, or even blink, muscles are pulling on different parts of your body to make them move. They work together with bones, tendons, and joints in a carefully organized system. Understanding this system explains how simple pulls can create many different movements.',
        'The skeleton is the frame of bones that holds up the body, gives it shape, and protects important organs. Bones are hard and strong, but they cannot move by themselves. A bone moves only when something connected to it pulls. Places where two bones meet are called joints, and they allow the bones to bend, twist, or slide.',
        'Muscles are connected to bones by tough cords called tendons. Each tendon is made of tightly packed fibers that are strong but not stretchy, so when a muscle tightens, the tendon carries that pull directly to the bone. You can feel a large tendon at the back of your ankle, just above the heel.',
        'Each muscle is made of thousands of long, narrow cells called fibers, bundled together in groups. When the brain sends a message along the nerves, these fibers become shorter, and scientists call this shortening contraction. When many fibers shorten together, the whole muscle becomes shorter and thicker, and it pulls on the bone.',
        'Muscles can pull, but they cannot push, so most of the ones that move bones work in pairs. In the upper arm, the one on the front bends the elbow when it shortens, and the one on the back straightens the elbow again. While one partner in the pair is working, the other relaxes and becomes longer.',
        'Bones and joints act as levers, which are simple machines that turn around a fixed point. The joint is the turning point, and the muscle pulls on the bone at a spot close to that joint. Because of this design, a small shortening produces a much larger swing at the far end of the bone. This lets your hand travel quickly over a long distance.',
        'Different joints allow different kinds of movement. The elbow and knee are hinge joints, which bend back and forth in one direction. The shoulder and hip are ball and socket joints, where the rounded end of one bone fits into a cup in another. This lets the arm and leg swing in complete circles. Smooth, slippery tissue called cartilage covers the ends of the bones and helps them glide without rubbing.',
        'Even a simple action needs many muscles working together. When you pick up a cup, the ones in your fingers, wrist, arm, and shoulder all have to work at the right moment. Your brain controls this teamwork without you having to think about every separate step. With practice, activities such as riding a bicycle gradually become smoother and easier.',
        'Regular physical activity helps keep this whole system strong. When they are used often, muscles grow stronger, and the bones they pull on also become sturdier. Stretching helps joints move through their full range, and warming up before exercise helps protect tendons from injury. Caring for your body helps it keep moving well for a lifetime.',
      ].join('\n\n'),
    },
    // 512 words, 68 blanks, FK 7.1, new form
    {
      id: 'g6_8_composting',
      bandKey: '6-8',
      form: 'DD',
      canonicalId: 'maze-reading-g6-8',
      gradeBand: 'Grades 6-8',
      title: 'Turning Scraps into Soil',
      summary: 'Form DD · Nonfiction passage about how composting breaks down food and yard waste (~510 words).',
      everyN: 7,
      passage: [
        'Composting is a natural process that turns food scraps and yard waste into a dark, crumbly material that helps plants grow. Instead of throwing these leftovers away, people can let nature recycle them into something useful. The finished product is called compost.',
        'The real work of breaking down the scraps is done by tiny living things called decomposers. Bacteria and fungi are the most important ones, and most are far too small to see. They feed on dead plant material and slowly break it down into simpler substances. Larger helpers, such as worms and beetles, chew the scraps into smaller pieces, which makes the job easier.',
        'A healthy pile needs the right mix of ingredients, which gardeners often divide into greens and browns. Greens are moist things such as fruit and vegetable scraps and fresh grass clippings, and they provide nitrogen. Browns are dry things such as dead leaves, straw, and shredded paper, and they provide carbon. A good pile usually has more browns than greens.',
        'Decomposers also need water and air to survive. The pile should feel about as damp as a sponge that has been squeezed out. If it becomes too dry, the decomposers slow down, but if it becomes too wet, air cannot reach them. Turning the pile with a shovel or garden fork mixes in fresh air and spreads the moisture evenly.',
        'As the decomposers feed, they give off heat. The center of an active pile can become surprisingly warm, sometimes warm enough to produce steam on a cold morning. This heat speeds up the whole process and can destroy many weed seeds and harmful germs. When the food supply finally runs low, the pile gradually cools down again.',
        'Not everything belongs in a backyard pile. Meat, bones, dairy foods, and oily leftovers can attract unwanted animals and create strong odors, so they are usually left out. Many families keep a small container in the kitchen to collect scraps. They empty it into the outdoor bin every few days.',
        'Composting takes time and patience. Depending on the ingredients and how often the pile is turned, the process can take from a few months to a year or more. Finished compost looks like rich, dark soil and has a pleasant, earthy smell. By then, most of the original scraps can no longer be recognized.',
        'Gardeners mix compost into their soil because it adds nutrients that plants need to grow. It also helps sandy soil hold water and helps heavy clay soil drain better. In addition, it feeds the helpful creatures that live underground, which keeps the soil healthy. Some farms and cities spread it across large fields and parks.',
        'Composting also helps protect the environment. When food waste is buried in a landfill without much air, it breaks down slowly and releases methane, a gas that traps heat in the atmosphere. Composting with plenty of air produces much less of this gas. Many schools and towns now collect food scraps for composting. By turning leftovers into soil, people can reduce waste and help gardens grow at the same time.',
      ].join('\n\n'),
    },
    // ---- Band 9-12 (Grades 9-12) ----
    // 602 words, 81 blanks, FK 8.8, replaces the old Form A text
    {
      id: 'g9_12_urban_canopy',
      bandKey: '9-12',
      form: 'A',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Designing Cooler Cities With Urban Tree Canopies',
      summary: 'Form A · Nonfiction passage about urban heat islands and city trees (~600 words).',
      everyN: 7,
      passage: [
        'On summer afternoons, neighborhoods covered in dark asphalt and flat rooftops are often several degrees hotter than nearby parks. City planners call this the urban heat island effect. Asphalt and concrete absorb solar energy throughout the day. They release it gradually after sunset, so these districts remain warm long into the night. The extra heat strains power grids as residents run air conditioners, and it can threaten public health, especially for elderly residents and young children.',
        'Planting more trees is one of the most practical ways to cool crowded blocks. Wide, leafy branches block sunlight before it heats sidewalks and brick walls. At the same time, leaves release water vapor into the air through a process called transpiration, which cools the surrounding streets. On a hot afternoon, the shaded ground beneath a mature street tree can be dramatically cooler than exposed pavement only a few steps away.',
        'City trees also help manage heavy rain. Their roots loosen packed soil so that rainwater can soak into the ground instead of rushing into overloaded storm drains. As water filters through soil, it leaves behind sediment and oil before reaching streams and lakes. Leaves and bark catch some rainfall and release it slowly, giving the soil more time to absorb it. With less runoff, nearby roads flood less often.',
        'Urban trees provide additional benefits that are harder to measure. Their leaves trap dust and microscopic particles, which can improve air quality for pedestrians nearby. Shaded streets encourage residents to walk, cycle, and spend time outdoors, supporting both physical health and connections between neighbors. Birds, squirrels, and many insects find food and shelter among city branches. Many people say that green streets simply feel calmer.',
        'Before planting, planners need to identify where shade is missing. Many cities analyze aerial photographs and satellite images to map tree cover block by block. These maps often reveal that some neighborhoods have far more canopy than others, even within the same city. Some teams place small temperature sensors on poles or ask volunteers to carry sensors along planned routes, recording which streets stay hottest.',
        'Building an equitable canopy requires collaboration with residents. Planting the same tree everywhere rarely works. Experts choose native species that can survive dry summers and whose roots will not crack sidewalks or tangle with power lines. When neighbors help water young trees during their first few summers, far more of them survive. Residents can also point out corners where people wait in the sun with no shade at all.',
        'Space is another challenge. Narrow sidewalks, underground pipes, and overhead wires leave little room for large trees on many downtown streets. Designers sometimes widen planting areas, install special soil beneath the pavement, or place trees in medians and parking lots instead. These solutions give roots enough room to grow without damaging nearby pipes and pavement.',
        'Maintaining an urban forest is a long project. A young tree may need many years before its branches spread wide enough to shade an entire sidewalk. Because of this, planners plant replacements well before older trees decline. Crews prune dead limbs, monitor for pests, and replace trees lost to storms or disease. Over time, this steady care can turn a hot, gray street into a shaded place where people want to gather.',
        'As summers grow warmer in many regions, the value of urban trees is likely to increase. Each tree costs relatively little, yet together they can change how an entire neighborhood feels during the hottest days of the year. A carefully planned canopy shows that some of the most effective tools for cooling a modern city are also among the oldest.',
      ].join('\n\n'),
    },
    // 598 words, 81 blanks, FK 8.7, replaces the old Form B text
    {
      id: 'g9_12_kelp_forests',
      bandKey: '9-12',
      form: 'B',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'How Underwater Kelp Forests Buffer Coastal Storms',
      summary: 'Form B · Nonfiction passage about kelp forests, wave energy, and coastal protection (~600 words).',
      everyN: 7,
      passage: [
        'Just offshore along cool coastlines, giant kelp attaches to rocky reefs and grows from the sea floor almost to the surface. Small bulbs filled with gas along each blade keep the kelp floating even as strong waves pass over it. Although kelp looks like a tall plant, it is actually a type of large brown algae. Instead of roots, it holds on to rock with a tangled structure called a holdfast, and it takes in nutrients directly from the water around it.',
        'Marine scientists compare kelp beds to underwater forests because they shelter many kinds of fish, crabs, and young shellfish. The thick, swaying kelp can also slow some incoming waves before they reach beaches and harbors. This may help reduce erosion along the shore. Many coastal communities depend on these forests for fishing and tourism.',
        'Like a forest on land, a kelp bed has several layers, and each layer is home to a different group of animals. The tops of the kelp spread across the surface and form a floating canopy where seabirds rest and hunt. Below, the long stalks create shaded spaces where young fish hide from larger predators. Near the bottom, crabs, snails, and sea stars move among the holdfasts and rocks.',
        'Healthy kelp forests take in carbon dioxide as they grow. In good conditions, giant kelp is one of the fastest growing living things in the sea, especially when cold water carrying nutrients rises from the deep ocean. Such rapid growth requires clear water, because kelp depends on sunlight for photosynthesis. When storms or muddy runoff cloud the water, growth slows dramatically.',
        'This ecosystem stays balanced only when predators keep the number of grazing animals under control. When ocean heat waves weaken the kelp, or when predators such as sea otters and some sea stars become rare, sea urchins can eat whole areas down to bare rock. Scientists call these empty patches urchin barrens, and they can last for many years once they form. Without the kelp, many fish and invertebrates that depended on it move elsewhere or disappear.',
        'Researchers track the health of kelp forests in several ways. Divers swim along fixed lines on the reef and count kelp, urchins, and fish, allowing them to compare results from year to year. Scientists also study pictures taken from airplanes and satellites, because the floating canopy shows up clearly from above. Some groups leave cameras in one place to record changes through the seasons. Together, these records reveal when a forest begins to shrink.',
        'Engineers also want to understand how kelp affects waves. In laboratory tanks, researchers place flexible models of kelp in moving water and measure how much wave energy passes through. These experiments suggest that dense beds can soften smaller waves, although very large storm waves are harder to calm. Understanding this effect helps coastal planners decide how natural habitats fit into broader shoreline protection.',
        'Restoration groups now monitor reefs, remove extra urchins, and replant kelp in protected bays to help these forests recover. Some teams cultivate young kelp on ropes in tanks and then attach the ropes to rocks on the sea floor. Trained volunteers often participate in this careful work. Progress can be slow, but in restored areas fish and other animals often return once the kelp grows back.',
        'Kelp forests remind us that the ocean holds rich, living landscapes just beyond the waves. Protecting them helps the animals that live there, the people who fish nearby, and the shorelines they shelter. By studying and caring for these forests, coastal communities can help them stay healthy for many years to come.',
      ].join('\n\n'),
    },
    // 605 words, 82 blanks, FK 8.6, replaces the old Form C text
    {
      id: 'g9_12_dark_skies',
      bandKey: '9-12',
      form: 'C',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Rethinking Streetlights to Protect Nighttime Ecosystems',
      summary: 'Form C · Nonfiction passage about light pollution, night wildlife, and shielded lighting (~600 words).',
      everyN: 7,
      passage: [
        'For more than a century, electric streetlights have made evening travel easier and kept businesses open long after sunset. Yet many lights send glare sideways and upward, lighting up the night sky far beyond the streets they were meant to light. Above large cities, this wasted illumination creates a glow that can be seen from far away. Scientists call this problem light pollution.',
        'Biologists have found that this artificial glow upsets natural patterns that nocturnal animals evolved over millions of years of dark nights. Songbirds that migrate at night can be drawn off course by brightly lit buildings, wasting energy they need for the journey. Moths may struggle to find flowers under harsh white lights, and fireflies may struggle to find mates. Even insects that pollinate plants at night may visit fewer flowers near bright lamps.',
        'Sea turtles face a particular challenge. Hatchlings emerge from nests on sandy beaches, usually at night, and crawl toward the brightest horizon, which is normally the moonlit ocean. Artificial lights from nearby homes and roads can confuse them and lead them away from the water. As a result, many coastal communities ask residents to switch off or shield outdoor lights during nesting season.',
        'Poorly aimed lighting causes problems for people as well. Bright, unshielded bulbs can actually make it harder for drivers and pedestrians to see, because their eyes adjust to the glare while nearby shadows get darker. Light that shines upward also wastes electricity without making the ground any brighter. Excessive light at night may even disturb sleep, because the human body relies on darkness as a signal that it is time to rest.',
        'Light pollution also conceals the stars. In a truly dark location, an observer can see thousands of stars and the faint band of our own galaxy stretching across the sky. Near a large city, only a few of the brightest stars remain visible. This is one reason astronomers build major telescopes on remote mountains, far from urban lights.',
        'Fortunately, towns can keep crosswalks well lit while cutting stray light. Shielded fixtures aim light straight down where people need it. Timers and motion sensors can dim lamps when no one is nearby, which saves money and returns some darkness to people and wildlife. Several municipalities have adopted ordinances requiring shielded fixtures.',
        'Choosing the right color of light also matters. Many modern lamps use bulbs that save energy but produce a bluish white glow. Blue light scatters more easily in the atmosphere, so it brightens the sky more than warmer colors do. Some communities now select amber or warm white bulbs, which still allow drivers to see clearly while reducing the effect on wildlife.',
        'Some cities also dim the lights of tall buildings during the spring and autumn migration seasons. On those nights, office towers switch off decorative lighting and lower their window blinds. Researchers have found that fewer birds become confused or strike windows when buildings stay darker. Programs like these show that small changes help.',
        'Ordinary citizens can help measure the problem. In some programs, volunteers step outside on clear nights, locate a familiar constellation, and compare what they observe with simple charts. When thousands of participants share their results, scientists can map how sky brightness changes over time. Others use small light meters that provide a more precise reading.',
        'Unlike many kinds of pollution, light pollution can disappear almost at once. When a town replaces a glaring lamp with a shielded one, the stray light is gone as soon as the new lamp is turned on. Thoughtful lighting lets people stay safe after dark while giving animals and stargazers the night they need.',
      ].join('\n\n'),
    },
    // 605 words, 81 blanks, FK 8.4, new form
    {
      id: 'g9_12_feed_algorithms',
      bandKey: '9-12',
      form: 'D',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'How Social Media Feeds Decide What You See',
      summary: 'Form D · Nonfiction passage about recommendation systems, engagement signals, and filter bubbles (~600 words).',
      everyN: 7,
      passage: [
        'When you open a social media app, the posts at the top of your feed were not chosen at random. A computer program ranked thousands of possible posts and placed the ones it predicted you would like first. The ranking happens each time the app opens. As a result, two friends who follow the same accounts may still see very different feeds.',
        'These programs learn from what users actually do. Every time you pause on a video, tap a like button, or share a post, the system records a signal. Even a short pause can count. Over millions of interactions, it builds a detailed guess about which topics, creators, and styles will keep each person watching.',
        'To generate these predictions, the program evaluates many details at once. It notices how long you watch each video, what time of day you scroll, and which posts you skip. It may also consider what similar users enjoyed, assuming that people with comparable histories share comparable tastes. Each new action adjusts the ranking, so the feed continually evolves as you use it.',
        'Companies design feeds this way because attention is valuable to advertisers. The longer people stay in an app, the more advertisements they see. For this reason, a system built to hold attention can end up favoring content that stirs strong emotions, such as anger or surprise, even when it is less careful or accurate.',
        'Critics worry that personalized feeds can create filter bubbles, where people mostly see views that match their own. Researchers still debate how strong this effect is, but most agree that feeds shape what feels normal or important. A person who watches several videos on one subject may soon discover that their feed is dominated by that subject, even if their curiosity was only temporary.',
        'Feeds can also influence how people feel. Some users notice that they lose track of time while scrolling, because another post is always waiting. Others feel pressure when they compare their own lives with the polished, edited moments that friends share. Researchers are still studying these effects, and the results often depend on how and why a person uses an app.',
        'Engineers refine these systems through constant experimentation. A company might show one version of a feed to a small group of users and a slightly different version to another group. By comparing how long each group stays and how often they interact, the company learns which design keeps people engaged. Successful changes are then released to millions of users. Most users never notice these tests.',
        'Some companies have begun to give users more control. Many apps now allow people to mark posts they do not want to see, hide certain words, or switch to a feed that simply displays the newest posts first. Some also explain, in a brief note, why a particular post appeared. These features work best when people know they exist and take a moment to use them.',
        'Recommendation systems are not limited to social media. Streaming services suggest movies, online stores recommend products, and music apps build playlists using similar methods. In each case, the system studies past behavior to predict future choices. Recognizing this pattern can help people notice when a suggestion reflects the goals of a company rather than their own.',
        'Users still have choices. Following a wider range of sources, turning off autoplay, and checking claims before sharing can all reduce the influence of an algorithm on your thinking. Understanding how a feed works will not stop it from shaping what you see. It can, however, help you notice that pattern and make more deliberate choices about where your attention goes.',
      ].join('\n\n'),
    },
    // 601 words, 82 blanks, FK 8.6, new form
    {
      id: 'g9_12_coral_bleaching',
      bandKey: '9-12',
      form: 'E',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Why Warming Oceans Bleach Coral Reefs',
      summary: 'Form E · Nonfiction passage about coral and algae partnership, bleaching, and recovery (~600 words).',
      everyN: 7,
      passage: [
        'From above, a healthy coral reef looks like a colorful garden spread across the shallow sea floor. Each coral, however, is a group of tiny animals that are related to jellyfish. Each of these animals, called a polyp, has a soft body and a ring of tentacles for catching bits of food drifting through the water. The polyps build hard limestone skeletons beneath them. Layer upon layer, over many centuries, these skeletons gradually form the reef.',
        'Most corals that build reefs depend on tiny algae that live inside their bodies. The algae use sunlight to produce sugars, and they share much of this food with the coral, which in return provides shelter and other nutrients. The algae also give corals most of their bright color. This partnership explains why most reefs grow in clear, shallow water, where plenty of sunlight can reach them.',
        'When ocean temperatures stay unusually high for several weeks, the corals and algae stop working together. Stressed corals push out the algae, and their clear tissue then shows the white skeleton underneath, a change that scientists call bleaching. A bleached coral is not dead yet, but without its main food source, it begins to starve.',
        'If waters cool quickly enough, the algae can return and the coral may recover. Repeated heat waves, however, give reefs little time to heal. Full recovery can take many years. Scientists have recorded several bleaching events around the world in recent years.',
        'Heat is not the only danger. Pollution from farms and cities can carry extra nutrients into coastal waters, encouraging seaweed that grows over young corals and takes their space. Sediment washed from building sites can cloud the water and block the sunlight that the algae need. When several stresses combine, reefs become weaker and less able to withstand heat waves.',
        'Rising carbon dioxide brings another danger. As the ocean absorbs this gas from the atmosphere, seawater becomes slightly more acidic. This chemical change makes it harder for corals to build their limestone skeletons, so reefs may grow more slowly.',
        'Scientists watch for bleaching in several ways. Satellites measure the temperature of the sea surface each day, and when the water stays warm for too long, researchers send out warnings to people who care for reefs. Divers then visit the reefs to see how many corals have turned pale and how many recover in the months that follow. These records help scientists understand which reefs are most at risk.',
        'Reefs protect shores from strong waves, and although they cover only a small part of the sea floor, they are home to a large share of ocean species. Many coastal families depend on them for food and for jobs, and visitors come to swim and dive above them. When a reef loses its corals, fish and other animals lose the places where they feed and hide, and the reef itself can slowly break apart.',
        'People are working on many ways to help reefs survive. In underwater nurseries, teams grow small pieces of coral on frames until they are large enough to be planted back onto damaged reefs. Some researchers are searching for corals that tolerate heat better than others, hoping that these stronger corals can help reefs adapt. Local groups also limit runoff and careless boating, since healthier reefs recover more easily after heat waves.',
        'Each of these efforts matters, but the most important step is slowing the warming of the ocean itself, which means cutting the greenhouse gases that trap heat. With care from scientists, communities, and visitors, many reefs may still recover and keep their bright colors for years to come.',
      ].join('\n\n'),
    },
    // 603 words, 79 blanks, FK 9.0, new form
    {
      id: 'g9_12_supply_demand',
      bandKey: '9-12',
      form: 'F',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'How Supply and Demand Shape Prices',
      summary: 'Form F · Nonfiction passage about how prices respond to shortages, surpluses, and competition (~600 words).',
      everyN: 7,
      passage: [
        'Concert tickets for a popular artist cost far more than tickets for a new performer, while fruit usually becomes cheaper during its harvest season. These changes in price follow a basic economic principle called supply and demand. Understanding this idea helps explain why the cost of so many products rises and falls over time.',
        'Demand describes how much of a product people want to buy at a certain price. Supply describes how much of that product sellers are willing to offer. When many buyers compete for a limited supply, sellers can raise prices because some customers will still pay more. Economists often show these relationships with graphs, using one line for buyers and another for sellers.',
        'The opposite happens when supply is plentiful. During harvest season, farmers bring large amounts of fruit to market at the same time. To sell their entire harvest before it spoils, they often lower prices to attract additional customers. Consumers benefit from these lower prices, and farmers avoid wasting valuable produce.',
        'Somewhere between these two situations lies a price at which the quantity buyers want roughly matches the quantity sellers offer. Economists call this the equilibrium price. If a store sets its price too high, unsold goods pile up on the shelves, and the store often lowers the price so they will sell. If the price is too low, the product sells out quickly, leaving many shoppers without it and signaling that the price could go up.',
        'Many events can shift supply or demand. A long drought or an early frost can destroy crops, which reduces supply and pushes food prices higher. A new trend can suddenly raise demand for a certain kind of shoe or game. Even the price of a related product matters, because when one item becomes expensive, many shoppers switch to a cheaper item that does a similar job.',
        'Prices also send important signals across the economy. A rising price tells producers that people want more of something, encouraging them to make it. A falling price warns them that they may be producing too much. In this way, millions of separate choices by buyers and sellers help decide what gets made and where it is sent.',
        'Competition is another force that helps keep prices reasonable. When several businesses sell the same product, each has an incentive to lower its price or improve its quality to attract customers. If only one company sells something that people truly need, however, it may be able to charge much more. That is why many governments have rules meant to protect fair competition.',
        'Supply and demand apply to more than physical goods. Wages, for example, respond to the supply of workers and the demand for their skills. When employers struggle to find skilled workers in a particular field, they often offer higher pay to attract applicants. Over time, those higher wages may encourage more students to train for that occupation.',
        'Not every product responds to price changes in the same way. People continue buying necessities such as basic groceries and medicine even when prices rise, because they have few alternatives. In contrast, shoppers quickly reduce purchases of luxury items when those items become more expensive. Economists use the term elasticity to describe how strongly demand reacts to a change in price.',
        'Real markets are more complicated than this simple model. Government rules, advertising, and a lack of competition can all affect what people pay. Still, supply and demand explain a surprising number of everyday price changes. Learning to think in these terms can help you make wiser choices as a shopper, a worker, and perhaps someday a business owner.',
      ].join('\n\n'),
    },
    // 597 words, 81 blanks, FK 9.0, new form
    {
      id: 'g9_12_antibiotic_resistance',
      bandKey: '9-12',
      form: 'G',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'How Bacteria Become Resistant to Antibiotics',
      summary: 'Form G · Nonfiction passage about natural selection in bacteria and careful antibiotic use (~600 words).',
      everyN: 7,
      passage: [
        'Before antibiotics were discovered, a small cut or a common infection could become life threatening. Their discovery was one of the most important events in the history of medicine. The first of these drugs came from a common mold, and within a few decades doctors had many kinds to choose from. Today, however, their power is being weakened by a natural process.',
        'Bacteria are tiny organisms found almost everywhere, from soil and water to the inside of the human body. Most are harmless, and many are helpful, such as those that help people digest food. A small number, however, can cause illness when they enter a wound, the lungs, or another part of the body. Under good conditions, these cells can divide very quickly, turning a few bacteria into millions in a short time.',
        'Antibiotics work by attacking structures that bacteria need to survive, such as their cell walls. In any large group of bacteria, however, a few cells may carry random changes in their genes. Most of the time, these changes do not matter. Sometimes, one of these changes lets a cell survive a certain drug.',
        'When a patient takes an antibiotic, the drug kills most of the bacteria but may leave behind those few resistant cells. With less competition, the survivors multiply fast. This is an example of natural selection, because the drug favors the cells that carry a helpful change. Bacteria can also pass resistance genes directly to one another, which spreads the problem even faster.',
        'Overuse speeds up this process. Antibiotics do nothing against viruses, so taking them for a cold only gives bacteria more chances to adapt. A cold usually gets better on its own with rest and time. Not taking a medicine as directed can also give tougher bacteria a chance to recover.',
        'Doctors and nurses use several tools to slow the spread of resistant bacteria. Before choosing a drug, a lab may grow a sample of the bacteria and test which medicines can still stop them. Hospitals also rely on careful hand washing and clean equipment. These simple steps keep resistant germs from passing between patients. Vaccines help too, because preventing an infection means that no antibiotic is needed at all.',
        'Antibiotics can also affect the beneficial bacteria that live in the body. A strong treatment may kill many of these useful cells along with the harmful ones, which can upset digestion for a while. This is one more reason that doctors try to select the right drug and use it only for as long as necessary.',
        'Antibiotics are also used to treat sick animals on farms. When these medicines are given too often, resistant bacteria can develop in livestock and spread through soil, water, or food. Many countries now encourage farmers to use antibiotics mainly to treat illness and to rely more on clean conditions and vaccines. Healthy animals in clean barns need fewer medicines.',
        'Scientists are exploring several creative alternatives. Some study viruses that infect only bacteria, hoping to use them as targeted treatments. Others search soil samples, ocean sediments, and even insects for undiscovered chemicals that might kill dangerous microbes. Computer programs now help researchers screen thousands of possible molecules much faster than laboratory testing alone.',
        'Some infections are now very hard to treat. Health experts urge doctors to prescribe antibiotics only when needed and patients to follow directions with care. Researchers are also searching for new medicines, but making them takes many years. Everyone can help. By using antibiotics wisely today, people can help make sure that these valuable medicines will still work for future generations.',
      ].join('\n\n'),
    },
    // 600 words, 80 blanks, FK 8.6, new form
    {
      id: 'g9_12_wind_turbines',
      bandKey: '9-12',
      form: 'H',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'How Wind Turbines Generate Electricity',
      summary: 'Form H · Nonfiction passage about turbine design, generators, and placement (~600 words).',
      everyN: 7,
      passage: [
        'On open plains and along coastlines, rows of tall white turbines turn steadily in the breeze. Each one converts the energy of moving air into electricity for nearby homes and businesses. Wind itself comes from the sun, which heats some parts of the earth more than others. As warm air rises, cooler air rushes in to replace it, and this moving air is the wind we feel.',
        'The long blades of a turbine are shaped much like the curved wings of an airplane. As wind flows across a blade, the air pressure on one side becomes lower than on the other. This pressure difference creates a force called lift, which pushes each blade and rotates the central hub. Engineers test new blade designs in wind tunnels and with computer simulations before manufacturing them.',
        'The spinning hub is connected to a shaft inside a large housing at the top of the tower. In many turbines, gears increase the speed of the shaft, and a generator uses magnets and coils of wire to produce an electric current. Cables then transmit this electricity down the tower and into the grid.',
        'A turbine must also respond to changing conditions. An instrument on top of the housing measures wind speed and direction, and motors turn the whole top of the turbine to face into the wind. The blades can also twist a little to catch more or less wind. During a very strong storm, the turbine angles its blades out of the wind and stops spinning so that it is not damaged.',
        'Engineers place turbines where winds are strong and steady, which is often high above the ground or far offshore. Because taller towers reach faster and more consistent winds, modern turbines continue to increase in size. Before construction begins, teams often measure the wind at a site for a long time to be sure that the project is worth the cost.',
        'Many turbines are grouped together in large wind farms. On land, the space between turbines can still be used for farming or grazing animals. Offshore turbines stand on sturdy foundations anchored in the sea floor, where winds blow harder and no hills or buildings interrupt them. Construction at sea is more expensive, but offshore turbines can often generate more electricity.',
        'Engineers also study how turbines affect one another. A spinning turbine leaves behind a trail of slower, swirling air called a wake. If another turbine stands directly in that wake, it produces less power. Designers therefore calculate the spacing and arrangement of every turbine with care. Even small adjustments in spacing can noticeably improve the total output of the group.',
        'Like any machine, a wind turbine requires regular maintenance. Trained technicians climb ladders inside the tower to check gears, replace parts, and inspect the blades for cracks. Planners also study the migration routes of birds and bats, so they can position turbines in locations that cause less harm to wildlife.',
        'Because wind does not blow constantly, grid operators must balance supply and demand every moment. Weather forecasts help them predict how much electricity turbines will produce over the next several hours. When winds are strong, extra power can charge large batteries or reduce the need for other power plants. When winds fade, those other sources provide more of the power.',
        'Wind power produces no air pollution while operating, but its output varies with the weather. As a result, utilities often combine wind with solar power, batteries, and other sources to keep electricity reliable. As technology improves, wind is likely to play a growing role in how communities power their homes, schools, and businesses.',
      ].join('\n\n'),
    },
    // 601 words, 82 blanks, FK 8.9, new form
    {
      id: 'g9_12_persuasive_ads',
      bandKey: '9-12',
      form: 'I',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'How Advertisements Try to Persuade You',
      summary: 'Form I · Nonfiction passage about persuasive techniques in ads and how to evaluate them (~600 words).',
      everyN: 7,
      passage: [
        'People see many advertisements each day on screens, buses, and product packages. Each one is carefully designed to shape what people think, feel, and buy. Some of these messages are easy to spot, while others blend so smoothly into what we watch and read that we barely notice them.',
        'One common technique is an appeal to emotion. An advertisement might show friends laughing together or a family sharing a warm meal, suggesting that the product brings happiness or belonging. The product itself may barely appear, because the feeling is what the advertiser wants you to remember.',
        'Another approach relies on trusted voices. Advertisers pay athletes, celebrities, and online creators to recommend products, hoping fans will trust the brand too. Some ads borrow the look of science, using charts or experts in white coats to make claims seem more reliable.',
        'Many ads also suggest that everyone else is already using a product. Phrases claiming that millions of people have chosen it encourage viewers to do the same so they will not feel different from others. This approach is sometimes called the bandwagon technique. It works because most people want to belong to a group.',
        'Advertisers also create a sense of urgency. Messages saying that an offer ends soon or that a product is nearly sold out encourage people to buy quickly, before they have a chance to compare options or think carefully. Special prices that end at midnight work the same way, pushing people to decide in a hurry.',
        'Repetition is another powerful tool. A catchy song or a short slogan that plays again and again can stay in your memory for years, even if you never meant to learn it. When you later stand in a store, that familiar tune may make one product feel more trustworthy than another, simply because you recognize it. Many adults can still sing short advertising songs they first heard as children.',
        'Numbers can also be used in misleading ways. An advertisement might claim that most users preferred a product without saying how few people were asked or who paid for the study. Vague words such as natural or improved sound impressive but often have no precise definition.',
        'Visual design plays a role as well. Colors are chosen to suggest certain feelings. Still, the meaning of a color can differ from one culture to another. Photographs of food and products are often carefully styled and edited so that the item looks more appealing than it will in real life. Even the placement of products on store shelves follows careful planning, with some items placed at eye level, where shoppers notice them first.',
        'Online advertising adds new methods. Many websites and apps track what people search for, watch, and click, then use that information to show ads that match their interests. Ads may also appear inside videos or posts from creators, where they can be hard to tell apart from ordinary content. In many places, rules require these paid posts to be clearly labeled, so it helps to look for a small note that says the post is sponsored.',
        'Some advertising hides inside entertainment. Companies sometimes pay to have their products appear in movies, television shows, or video games, a strategy known as product placement. Because viewers are focused on the story, they may take in the message without realizing they have seen an advertisement.',
        'Knowing these techniques does not mean that every ad is dishonest. Many advertisements provide useful information about new products, prices, and services. However, thinking about who paid for an ad and what it does not mention can help you decide for yourself.',
      ].join('\n\n'),
    },
    // 598 words, 81 blanks, FK 8.7, new form
    {
      id: 'g9_12_microplastics',
      bandKey: '9-12',
      form: 'J',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'The Problem with Microplastics',
      summary: 'Form J · Nonfiction passage about how tiny plastic particles spread through water and food (~600 words).',
      everyN: 7,
      passage: [
        'Plastic is one of the most useful materials ever made, but it rarely disappears once it is thrown away. Instead, it slowly breaks into smaller and smaller pieces. Scientists use the term microplastics for fragments smaller than a grain of rice. Many of these particles are so tiny that they can only be seen with a microscope.',
        'Microplastics come from many different sources. Some are made small on purpose, such as the tiny beads once added to certain soaps and cleaners. Most, however, form when larger objects like bottles, bags, and fishing nets are worn down by sunlight, wind, and waves. Even routine activities release them, because clothing made from synthetic fabric sheds small fibers each time it is washed.',
        'Water is one of the main ways these particles travel. Rain washes fragments from streets and fields into storm drains, which empty into rivers and eventually into the ocean. Treatment plants catch many particles before wastewater returns to nature, but some still pass through. Ocean currents then carry the pieces across great distances, and researchers have found them on remote beaches, in deep sea mud, and even in polar ice.',
        'The wind can move microplastics too. The lightest fibers and fragments can rise into the air and drift for long distances before settling back to the ground. Scientists have collected them in rain and snow far from any city. This finding suggests that almost no place on the planet is truly free of plastic.',
        'Once microplastics reach the water, animals can mistake them for food. Small creatures called plankton, which float near the surface, sometimes swallow the particles. Fish, clams, and other animals then eat the plankton, and the plastic moves up the food chain. Seabirds and turtles may also swallow larger pieces directly. When an animal fills its stomach with plastic, it may have less room for the food it actually needs.',
        'People are part of this food chain as well. Researchers have detected microplastics in seafood, table salt, drinking water, and many other common products. Particles have also been found in the air inside homes, where fibers from carpets and clothing collect in dust. As a result, most people probably take in small amounts of plastic every day without noticing.',
        'Scientists are still studying what this means for human health. Some plastics contain added chemicals that help them stay soft, colorful, or resistant to heat. Researchers want to learn whether these chemicals can leave the particles once they are inside the body. Because careful studies take many years, experts are cautious about firm conclusions.',
        'Measuring microplastics is surprisingly difficult. The particles come in many shapes, sizes, and types, and the smallest ones are hard to separate from sand and soil. Laboratories must also keep their own tools clean, since a single fiber from a lab coat could spoil a sample. To solve these problems, scientists are developing shared methods so that results from different studies can be compared more fairly.',
        'Many communities are already working to reduce the amount of plastic that enters the environment. Some have limited single use items, while others have improved recycling programs and trash collection. Engineers are designing washing machine filters that trap fibers before they reach the drain. Volunteers also clean beaches and riverbanks, removing large pieces before they have a chance to break apart.',
        'Small choices matter too. Carrying a reusable bottle, choosing durable products, and disposing of trash properly all help keep plastic out of streams and oceans. Microplastics are a complex problem, but growing awareness has led scientists, businesses, and ordinary people to look for answers together.',
      ].join('\n\n'),
    },
    // 599 words, 80 blanks, FK 8.9, new form
    {
      id: 'g9_12_memory_forgetting',
      bandKey: '9-12',
      form: 'K',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Why We Remember and Forget',
      summary: 'Form K · Nonfiction passage about how memories form and fade (~600 words).',
      everyN: 7,
      passage: [
        'Every day, your brain takes in far more details than it could ever keep, so it must choose what to save. Scientists who study memory have learned that this process is not random. The way we notice, practice, and connect new facts strongly affects how long they last. Knowing these patterns can help students learn with less wasted effort.',
        'Memory begins with attention. If you are distracted while someone tells you a phone number, you may never encode it in the first place. Material that receives focused attention is more likely to move into what researchers call working memory. This system holds a small amount of material for a brief time, like a mental notepad that is easily erased. Most of what enters it fades within seconds unless we keep using it.',
        'To last longer, a memory must be strengthened and organized. Brain cells called neurons communicate through connections, and these connections become stronger when the same pattern of activity happens again and again. That is one reason repetition helps people learn a new song or a set of vocabulary words. Over time, the material can become part of long term memory, which can hold an enormous store of knowledge. A curved structure deep in the brain called the hippocampus helps with this step.',
        'Sleep plays a surprisingly important role in this process. While you rest, the brain seems to replay and sort the experiences of the day. Studies have found that people who sleep after learning something new often recall it better than those who stay awake. Staying up all night to study can therefore harm learning, even when it feels productive.',
        'Emotions also shape memory. People often recall thrilling, joyful, or startling events in vivid detail, sometimes for many years. A strong emotion signals to the brain that an experience matters, so it receives extra attention. However, a memory that feels very clear is not always accurate, and details can shift each time the event is recalled.',
        'Forgetting is a normal part of how memory works. Researchers have shown that people tend to forget much of what they learn within a few days unless they review it. Some memories fade because they are rarely used. Others become harder to reach because newer information competes with them, so the older memory is difficult to find among many similar ones.',
        'Although forgetting can be frustrating, it serves a useful purpose. Imagine a brain that held on to every detail, such as what you ate for lunch on every day of the past year. It would struggle to find the facts you truly need. Letting go of trivial details helps the mind focus on patterns and lessons that matter.',
        'Researchers have identified several strategies that make learning last. Spreading study sessions over several days works better than trying to learn everything in one long session. Testing yourself, rather than simply rereading notes, forces the brain to practice retrieving stored knowledge. Explaining an idea in your own words or connecting it to something you already know also creates more paths back to the memory.',
        'Memory changes across a lifetime. Young children absorb new vocabulary at a remarkable pace, while adults often draw on years of experience to understand new situations. Regular exercise, adequate rest, and continuing to learn new skills are all linked to a healthy memory at every age.',
        'Remembering and forgetting work together. One keeps what is useful, while the other clears away what is not needed. By understanding how they work together, students can choose study habits that help important knowledge stay with them for a long time.',
      ].join('\n\n'),
    },
    // 603 words, 81 blanks, FK 9.1, new form
    {
      id: 'g9_12_inflation',
      bandKey: '9-12',
      form: 'L',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'What Inflation Does to Money',
      summary: 'Form L · Nonfiction passage about how rising prices change what money can buy (~600 words).',
      everyN: 7,
      passage: [
        'Money today does not buy as much as the same amount did when your grandparents were young. The main reason is inflation, a gradual rise in the general level of prices. When prices climb across the economy, the value of each unit of currency shrinks. Economists track inflation closely because it affects the budget of nearly every household and firm.',
        'Inflation does not mean that every price rises at the same time or by the same amount. Some items, such as fuel or fresh vegetables, may jump suddenly, while others change slowly or even become cheaper. To measure the overall trend, government agencies track the prices of a group of common purchases, often called a basket, including food, rent, clothing, and transportation. Comparing the cost of this basket from year to year yields an index that shows how fast prices are rising.',
        'Economists describe several causes of inflation. Sometimes consumer demand grows faster than firms can produce goods, so buyers compete and push prices higher. At other times, the cost of making products rises, perhaps because of a poor harvest or a surge in energy prices. Firms then pass some of those higher costs on to customers. Expectations matter too, because if consumers believe prices will keep climbing, they may spend sooner and seek larger raises.',
        'The supply of money also plays a role. If the amount of currency in an economy grows much faster than the supply of goods and services, each unit of money tends to lose value. In most nations, a central bank is responsible for managing the money supply and keeping inflation low and steady.',
        'Many economists consider a small, steady amount of inflation normal and even healthy. They argue that it encourages households and firms to spend and invest rather than simply hoard cash, which helps the economy grow. Problems arise when inflation becomes high or unpredictable. Households may find that each paycheck covers fewer groceries, and firms may struggle to plan their budgets.',
        'Inflation affects people in different ways. Workers whose salaries rise as quickly as prices may hardly notice it. Retirees and others living on fixed incomes, however, can lose purchasing power over time, since their payments stay flat while costs increase. Cash kept in a drawer earns no interest, so inflation slowly reduces its value.',
        'Borrowers and lenders feel inflation as well. Someone who owes a fixed debt may find it easier to repay later, because wages and prices have risen. The lender, on the other hand, receives money that is worth less than it was when the loan began. That is why lenders usually charge interest rates that account for the inflation they expect.',
        'Central banks have tools to slow inflation when it rises too fast. The most common tool is raising interest rates, which makes borrowing more expensive. When loans cost more, consumers and firms tend to spend less, and slower spending can help slow price increases. However, raising rates too sharply can also slow hiring and economic growth, so officials must weigh these effects with care.',
        'Prices can also fall across an economy, a situation called deflation. Although cheaper goods might sound appealing, widespread falling prices can cause consumers to delay purchases while they wait for even lower costs. That delay can reduce sales, lead to job losses, and weaken the economy.',
        'Understanding inflation helps people make wiser choices about saving, spending, and borrowing. It explains why prices on a restaurant menu change over the years and why workers pay attention to raises. By watching how prices shift, households can better protect the value of the money they work hard to earn.',
      ].join('\n\n'),
    },
    // 602 words, 81 blanks, FK 8.7, new form
    {
      id: 'g9_12_gene_editing',
      bandKey: '9-12',
      form: 'M',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Editing the Code of Life',
      summary: 'Form M · Nonfiction passage about how scientists edit genes and the questions it raises (~600 words).',
      everyN: 7,
      passage: [
        'Inside almost every living cell is a set of instructions written in a chemical called DNA. These instructions, organized into units called genes, guide how an organism grows and functions. For many years, scientists could read parts of this code but had few precise ways to change it. Recent advances in gene editing have made such changes faster, cheaper, and more accurate than ever before.',
        'The code in DNA is written with just four chemical letters, arranged in long strings. A gene is a stretch of these letters that often carries the instructions for making one protein. Proteins do much of the work inside cells, from building tissues to speeding up chemical reactions. When a single letter in a gene is changed or missing, the protein it describes may not work properly.',
        'Modern editing tools work a bit like a word processor with a search function. Scientists design a short guide molecule that matches the exact sequence of letters they want to change. The guide leads a cutting protein to that spot, where it cuts the DNA. As the cell repairs the break, scientists can use that moment to turn off a gene, take out a piece, or add new letters.',
        'Many of these tools were adapted from defenses that bacteria use against viruses. Bacteria store small pieces of code from viruses and use them to identify and cut the same viruses if they attack again. By studying this natural system, researchers realized it could be programmed to target almost any sequence they chose. The idea quickly spread to laboratories around the world.',
        'Gene editing has many possible uses in medicine. Some inherited diseases are caused by a change in a single gene, and doctors hope that correcting it could treat or even cure the condition. Early treatments have focused on editing blood cells taken from a patient and then returning them to the body. Scientists are also looking for ways to help the body defend itself against certain sicknesses.',
        'Agriculture is another active area of research. Scientists are editing crops so that they resist disease, tolerate drought, or stay fresh longer after harvest. Because some of these changes resemble those that could occur through traditional breeding, several countries regulate these crops more like ordinary varieties. Livestock are being studied as well, to improve their health.',
        'Even with careful design, gene editing is not perfect. A tool can sometimes cut the wrong part of the DNA, causing changes that scientists did not intend. Scientists work to measure these mistakes and to build more precise tools. They also study how edited cells behave over many years, since some effects may take a long time to appear.',
        'The new tools also raise important questions that go beyond the lab. People disagree about which uses are acceptable, especially when changes could be passed down to future generations. Others ask how to make costly new treatments reach everybody who needs them. Scientists, doctors, lawmakers, and members of the public all take part in these discussions, and rules differ from one country to another.',
        'Clear public understanding of the science is important. Knowing what gene editing can and cannot do helps people compare the possible benefits with the possible risks. As the field develops, new findings may answer some questions while raising others.',
        'Gene editing has given scientists a powerful way to study and change the instructions of life. Whether it is used to grow sturdier crops or to treat rare diseases, its impact will depend on careful research and thoughtful decisions. Learning how it works prepares students to join the conversations that will shape its future.',
      ].join('\n\n'),
    },
    // 601 words, 80 blanks, FK 8.9, new form
    {
      id: 'g9_12_placebo_effect',
      bandKey: '9-12',
      form: 'N',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'The Power of Expectation',
      summary: 'Form N · Nonfiction passage about the placebo effect in medical research (~600 words).',
      everyN: 7,
      passage: [
        'Sometimes a patient feels better after swallowing a tablet that contains no active medicine whatsoever. This surprising result is called the placebo effect. A placebo is a treatment that looks real but has no ingredient that should change the body. Researchers have studied this effect for many years, and it has become an important part of how new medicines are tested.',
        'A placebo can take many forms. The most familiar is a sugar pill made to look exactly like a real tablet, but it can also be a saltwater injection or even a pretend procedure. What these treatments share is that they should not, by themselves, cause any improvement. Yet when people believe they are receiving help, some of them report feeling better, even though nothing in the treatment itself could have caused the change.',
        'Expectation seems to be a major reason for this response. When a person expects relief, the brain may change how it handles signals such as pain. Studies have shown that the brain can release its own natural pain relieving chemicals in these situations. The setting matters too, since a caring doctor, a peaceful room, and a clear explanation can all make a patient feel more hopeful.',
        'Small details can strengthen the effect. In some experiments, people rated larger pills or more frequent doses as more powerful. Patients sometimes responded more strongly to a treatment they believed was expensive. The color of a pill may also change how strong it seems to some people. These findings suggest that the mind pays close attention to clues about how strong a treatment should be.',
        'The placebo effect has clear limits. It mainly influences symptoms that people feel and report, such as pain, tiredness, or nausea. It does not shrink a tumor, repair a broken bone, or cure an infection. For this reason, a placebo is never a substitute for proven medical care.',
        'Expectation can also work in the opposite direction. When people are warned about possible side effects, some begin to notice those symptoms even if they received only a sugar pill. Scientists call this the nocebo effect, and it shows that worry, just like hope, can change how people feel.',
        'Because the placebo effect is real, it creates a challenge for medical research. If a new drug seems to help patients, scientists must find out whether the drug itself is working or whether patients simply expect to feel better. To answer this question, researchers often run what is called a controlled trial. One group receives the new treatment, while a comparison group receives a placebo.',
        'In the strongest studies, neither the patients nor the researchers know who is getting the real medicine until the trial ends. This design is known as a double blind study. It prevents hopes or expectations from secretly shaping the results. A new drug is considered effective only if it helps patients clearly more than the placebo does.',
        'Using placebos raises ethical questions as well. Doctors are expected to be honest with patients, so volunteers in a trial are told in advance that they might receive a placebo. Researchers also try not to use placebos when an effective treatment already exists and withholding it could cause harm. Interestingly, a few studies suggest that some people feel better even when they know they are taking a placebo.',
        'The placebo effect reminds us that the mind and body are closely connected. Expectations, trust, and the experience of being cared for can all influence how a person feels. By accounting for these powerful forces, scientists can test medicines fairly and help doctors choose treatments that truly work.',
      ].join('\n\n'),
    },
    // 605 words, 81 blanks, FK 8.6, new form
    {
      id: 'g9_12_soil_carbon',
      bandKey: '9-12',
      form: 'O',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Storing Carbon in Soil',
      summary: 'Form O · Nonfiction passage about how farming practices can store carbon in soil (~600 words).',
      everyN: 7,
      passage: [
        'When people imagine solutions to climate change, they often picture solar panels or electric vehicles, but agricultural soil can contribute too. Soil holds a large amount of carbon, much of it in the decomposing remains of plants and microscopic organisms. Scientists and farmers are studying how certain practices might increase this store. Their research could make farmland more fertile while also keeping some carbon out of the atmosphere.',
        'Carbon moves in a constant cycle between the atmosphere, living organisms, and the ground. Through photosynthesis, plants absorb carbon dioxide from the air and convert it into sugars and other building materials. Some of that carbon travels down into the roots, and some leaks into the surrounding soil. When leaves, stems, and roots die, worms, fungi, and bacteria break them down, and part of the carbon becomes a dark, rich material called organic matter.',
        'Organic matter does much more than store carbon. It acts like a sponge, helping soil retain moisture during droughts. It also binds loose particles into clusters, creating spaces for air and roots. Soil with plenty of organic matter usually supports more earthworms and microbes, and it often produces stronger crops.',
        'Some common farming methods have reduced the carbon in soil. Plowing breaks up the ground and exposes buried organic matter to oxygen, which accelerates its decay. Fields left bare between seasons are vulnerable to wind and rain, which can remove the richest top layer. Over many decades, some farmland has lost a large share of its original carbon.',
        'Farmers are now testing practices that may reverse this loss. One approach is to plant cover crops, such as clover or rye, after the main harvest. Instead of leaving the field bare, these plants keep growing through the cooler months. Their roots nourish soil organisms and deposit carbon below the surface, and their leaves protect the ground from erosion.',
        'Another approach is to disturb the soil as little as possible. In some systems, farmers plant seeds directly through the remains of the previous crop rather than plowing first. This technique keeps organic matter in place and protects the networks of fungi that weave through healthy soil. Rotating different crops from year to year can also improve soil structure and support more varied life underground.',
        'Grazing animals can play a role as well. When livestock are moved regularly from one pasture to another, the grass has time to recover and regrow deep roots. Manure from the animals also returns nutrients to the land. Planting trees along field edges or among crops can add even more carbon, since trees store it in their trunks and roots for many years.',
        'Measuring the results is a real challenge, because soil carbon changes slowly and can vary widely even within a single field. Scientists collect soil samples at different depths and compare them over several years to detect a trend. Climate, soil type, and weather all influence how much additional carbon a field can gain and how long it stays there.',
        'Researchers also point out that soil cannot hold carbon forever. A field may gain carbon for some years and then stop gaining. If the land is later plowed heavily again, much of that stored carbon can return to the air. For these reasons, many specialists see soil as one helpful tool rather than a complete solution to climate change.',
        'Even so, practices that build soil carbon often bring other benefits. Healthier soil can hold more water, resist damage from wind and rain, and grow better harvests. By paying close attention to the ground beneath their feet, farmers can care for their land while helping to build a cleaner world.',
      ].join('\n\n'),
    },
    // 601 words, 80 blanks, FK 9.0, new form
    {
      id: 'g9_12_checking_sources',
      bandKey: '9-12',
      form: 'P',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Checking What You Read Online',
      summary: 'Form P · Nonfiction passage about how to judge whether online information is reliable (~600 words).',
      everyN: 7,
      passage: [
        'Every day, people scroll past headlines, posts, and videos that claim to explain how the world works. Some of this information is careful and accurate, while some is mistaken, outdated, or designed to mislead. Because anyone can publish online, readers must do much of the work of deciding what to trust. Learning a few simple habits can help students sort reliable sources from weak ones.',
        'A useful first step is to ask who created the information. Good sources usually name their authors and explain their training. A report about medicine written by a trained researcher is usually more trustworthy than a post with no name and no background at all. If a page hides who wrote it or who pays for it, readers have good reason to be cautious.',
        'Next, readers can consider the purpose behind a message. Some pages aim to inform, while others mainly want to sell a product, win an argument, or attract as many clicks as possible. A headline designed to make readers angry or alarmed may be written to spread quickly rather than to explain clearly. Noticing that emotional pull gives readers a moment to slow down and think.',
        'Evidence is another important clue. Strong articles explain where their facts came from, often pointing to studies, official records, or interviews with experts. Weak ones may rely on vague claims that never name a single source. When a claim sounds surprising, careful readers look for the original source instead of trusting a summary of a summary.',
        'One of the most effective strategies is called lateral reading. Instead of studying one page from top to bottom, a reader opens new tabs. Then the reader searches for what others say about the author, the group behind the page, or the claim itself. Professional fact checkers rely on this method because a page cannot be trusted to describe itself honestly. In a few minutes, lateral reading often reveals whether a source has a solid reputation.',
        'Dates matter as well. A story that was accurate several years ago may no longer reflect current knowledge, especially in rapidly changing fields like science and technology. Old articles are sometimes shared again as if they were new, which can confuse readers about recent events. Checking when something was posted takes only a moment but can prevent a mistake. It is also wise to see whether other trusted sources report the same news.',
        'Images and videos deserve the same careful attention as written text. A real photograph can be paired with a false caption, or a short clip can be cut so that it leaves out important context. Digital tools now make it easier than ever to edit pictures or create convincing fake ones. Searching for an image to see where it first appeared can show whether it truly matches the story attached to it.',
        'Finally, good readers remain aware of their own reactions. People tend to accept information that matches what they already believe and to question information that challenges them. This tendency, known as confirmation bias, affects everyone, regardless of age or schooling. Pausing to ask whether a claim would seem convincing if it said the opposite is a simple way to stay fair and balanced.',
        'No single test can guarantee that a source is perfect, and even trustworthy publications sometimes make errors. Reliable sources, however, usually admit mistakes and publish corrections. Readers who regularly check the author, the purpose, and the evidence of what they read become more confident and independent. With practice, these checks take only a few minutes, and they help people use the great amount of online content wisely.',
      ].join('\n\n'),
    },
    // 604 words, 81 blanks, FK 9.0, new form
    {
      id: 'g9_12_groundwater',
      bandKey: '9-12',
      form: 'Q',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'The Water Beneath Our Feet',
      summary: 'Form Q · Nonfiction passage about how aquifers work and why they can run low (~600 words).',
      everyN: 7,
      passage: [
        'Beneath fields, forests, and city streets lies a hidden supply of fresh water that many communities depend on every day. This water is called groundwater, and it fills tiny spaces between grains of sand, gravel, and cracked rock. Although people rarely see it, groundwater supplies drinking water for millions of households and irrigates huge areas of farmland around the world.',
        'Groundwater begins as rain or melting snow. Some of that water runs off into streams, and some evaporates back into the air. The rest soaks slowly downward through the soil in a process called infiltration. It keeps sinking until it reaches a layer where every open space is already filled with water. The top of this saturated layer is known as the water table.',
        'An aquifer is a body of rock or sediment that holds enough groundwater to supply wells. Good aquifers are made of materials with many connected openings, such as coarse sand or gravel, which allow water to move through them. Layers of clay or solid rock, on the other hand, slow water down or block it almost completely. These tight layers can trap water beneath them, forming what scientists call a confined aquifer.',
        'Contrary to a common belief, most aquifers are not underground lakes or rivers. The water moves through tiny pores, often traveling only a short distance each day. A well gathers the water that seeps out of these pores. In some deep aquifers, the water has been stored for thousands of years. Because it moves so slowly, groundwater can take a very long time to refill once it has been removed.',
        'The natural process that refills an aquifer is called recharge. Recharge happens when rain and snowmelt soak into the ground in areas where the soil is open and permeable. Wetlands, meadows, and forests are especially good at allowing water to percolate downward. When these areas are paved over with roads and parking lots, less water reaches the aquifer below. Hydrologists estimate recharge by measuring rainfall, soil moisture, and seasonal changes in well levels.',
        'Problems arise when people pump water out faster than nature can replace it. Large farms in arid regions often rely on wells to irrigate crops during long dry seasons. Growing cities also draw heavily on groundwater for homes and businesses. Over time, heavy pumping can cause the water table to drop, forcing communities to drill deeper and more expensive wells. Some shallow wells have dried up completely.',
        'A falling water table can create other problems as well. Streams and springs that depend on groundwater may shrink or dry up, harming fish and aquatic plants that need a steady flow. In some places, the ground itself slowly sinks as emptied layers of clay compress, a change called subsidence. Near coastlines, heavy pumping can also allow salty seawater to seep into freshwater wells.',
        'Communities can take many steps to protect their aquifers. Farmers can use drip irrigation, which delivers water directly to plant roots and wastes far less. Cities can preserve open land in recharge areas and design parks that capture stormwater so it soaks into the soil. Some regions even send treated water or extra river water back underground during wet seasons to store it for drier times.',
        'Groundwater is easy to forget because it stays out of sight, yet it quietly supports farms, rivers, and households. Test wells help scientists track water levels and warn communities before shortages become serious. Because a single aquifer often stretches beneath several towns, neighbors gain by cooperating and sharing data. By using this hidden resource carefully, people can make sure that clean water remains available long into the future.',
      ].join('\n\n'),
    },
    // 603 words, 82 blanks, FK 8.9, new form
    {
      id: 'g9_12_public_transit',
      bandKey: '9-12',
      form: 'R',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Planning a City\'s Buses and Trains',
      summary: 'Form R · Nonfiction passage about how cities plan public transit (~600 words).',
      everyN: 7,
      passage: [
        'Every morning in a busy city, thousands of people need to reach schools, jobs, and stores without driving their own cars. Public transit systems, such as buses, subways, and light rail, move large crowds of riders efficiently. Planning these systems is a complex task that requires careful study of how people live and travel. A thoughtful plan can make an entire city easier to cross.',
        'Transit planners begin by gathering data. They study where people live, where they work, how long they commute, and which roads are most crowded. Surveys ask commuters about their trips, while automatic counters on buses record how many passengers board at each stop. Population maps help planners predict which districts will grow and which areas may need new service in the future. Some planners ride the routes to observe what riders face.',
        'One major decision involves the shape of the network. Some cities arrange routes like spokes on a wheel, with most lines meeting at a downtown hub. This design works well for trips into the center, but it can make travel between outer districts slow. Other cities build a grid of crossing routes, which lets riders transfer easily and reach many destinations without passing through the center.',
        'Planners must also balance coverage against frequency. Coverage means placing routes close to as many people as possible, even in quiet suburbs with few riders. Frequency means how often buses or trains arrive. With very frequent service, riders do not need a schedule. Because budgets are limited, adding service in one place often means reducing it somewhere else, so communities must decide which goal matters most.',
        'Different kinds of vehicles suit different needs. Buses are flexible and affordable, since they can use existing streets and change routes when neighborhoods grow. Trains carry far more riders and avoid traffic, but tracks and stations are costly and take years to build. Some cities create dedicated bus lanes, which give buses some of the speed of rail at a lower cost.',
        'The location of stops affects how useful a system feels. Stops placed too close together slow every trip, while stops placed too far apart force riders to walk long distances. Planners focus closely on safe sidewalks, crosswalks, and shelters, because nearly every transit trip begins and ends on foot. A station that is difficult to reach will attract few riders, even with fast trains.',
        'Designing transit that everyone can use is another essential goal. Modern vehicles often include ramps, low floors, and space for wheelchairs and strollers. Clear signs, audio announcements, and live arrival information help everyone, including visitors and people with disabilities, navigate the system confidently. Even modest details, such as benches and bright lighting, make waiting more comfortable. A design that works for riders with the greatest needs usually works better for all passengers.',
        'Transit planning also connects to larger community goals. Reliable service can reduce traffic congestion and lower air pollution when people ride instead of drive. Fewer cars on crowded streets can also make walking and cycling safer. Good transit can help students and workers reach jobs and classes that would otherwise be too far away. Many cities encourage new housing and shops near stations, creating neighborhoods where daily errands do not require a car.',
        'Because cities keep changing, transit plans are never truly finished. Planners regularly review ridership data, listen to public feedback, and adjust routes and schedules. Over the years, new lines may open while outdated ones shift or close. A carefully designed system reflects the needs of the people it serves. When it succeeds, buses and trains become an ordinary, dependable part of daily life.',
      ].join('\n\n'),
    },
    // 595 words, 80 blanks, FK 9.0, new form
    {
      id: 'g9_12_pollinator_decline',
      bandKey: '9-12',
      form: 'S',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Why Pollinators Are Declining',
      summary: 'Form S · Nonfiction passage about the causes and effects of pollinator decline (~600 words).',
      everyN: 7,
      passage: [
        'Bees, butterflies, moths, and other pollinators carry pollen from flower to flower as they search for food. This simple activity allows many plants to produce seeds and fruit. In return, the flowers give them sweet nectar and pollen to eat. Scientists estimate that a large share of flowering plants depend at least partly on animal pollinators. Many of the fruits, vegetables, and nuts that people eat also rely on these busy visitors.',
        'In recent decades, researchers have recorded troubling declines in many pollinator populations. Some wild bee species have become much harder to find, and beekeepers in several regions have reported unusually high losses of honeybee colonies. Butterflies and other insects have also decreased in many areas. Most scientists agree that several pressures work together to cause these changes.',
        'Loss of habitat is one of the most important factors. When meadows, grasslands, and hedges are replaced by buildings, roads, or large fields of a single crop, pollinators lose both food and nesting sites. Many wild bees nest in bare soil, hollow stems, or old wood, and they cannot survive where these places disappear. A field of one crop may bloom for only a few weeks, leaving insects hungry the rest of the season.',
        'Pesticides also play a role. Chemicals designed to kill crop pests can harm helpful insects that visit treated plants. Some pesticides do not kill bees outright but affect their ability to find flowers or return to their nests. Researchers continue to study how different chemicals, doses, and timing influence pollinator health, and many farmers now spray at times when bees are less active.',
        'Disease and parasites add further stress. Honeybee colonies can be weakened by tiny mites that feed on the bees and spread viruses through the hive. When managed bees are moved long distances, these illnesses can sometimes spread to wild populations. A colony that is already short of food is often less able to fight off infection. Beekeepers check their hives often and treat them when mites appear.',
        'Changes in climate create additional challenges. Warmer temperatures can shift the time when flowers bloom, while insects may emerge on their usual schedule. If the two no longer match, pollinators may find fewer flowers when they need them most, and plants may receive fewer visits. Some species are also gradually moving their ranges toward cooler areas, but not every species can move quickly enough.',
        'The effects of pollinator decline reach far beyond the insects themselves. Crops such as apples, almonds, and blueberries can produce smaller harvests when pollinators are scarce. Wild plants that set fewer seeds may become less common, which affects the birds and mammals that eat those seeds and fruit. Because ecosystems are connected, losing pollinators can affect entire food webs.',
        'People can help pollinators recover. Farmers can plant strips of wildflowers along field edges and reduce pesticide use. Cities and schools can replace some lawn with native flowering plants that bloom at different times of the year. Even a small garden or a few pots on a balcony can feed passing bees and butterflies. Leaving some bare ground and dead stems gives wild bees places to nest.',
        'Scientists and volunteers continue to count pollinators so they can track which efforts work best, and anyone can help by noting which insects visit a garden or park. This research shows that habitats rich in diverse flowers support healthier insect communities. Protecting pollinators is not only about saving insects, but also about keeping the plants and harvests that people depend on. Small actions, taken by many communities, can make a meaningful difference.',
      ].join('\n\n'),
    },
    // 602 words, 82 blanks, FK 8.7, new form
    {
      id: 'g9_12_gut_microbiome',
      bandKey: '9-12',
      form: 'T',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'The Microbes Inside Us',
      summary: 'Form T · Nonfiction passage about how gut microbes affect human health (~600 words).',
      everyN: 7,
      passage: [
        'Inside every person live trillions of tiny microbes, and most of them make their home in the large intestine. This busy community of bacteria, fungi, and other microscopic organisms is called the gut microbiome. For a long time, people thought of these microbes mainly as germs that cause sickness. Research now shows that many of them help keep the body working well in surprising ways.',
        'No two people carry exactly the same mix. Even members of one family can have quite different ones. The kinds of microbes in each person are shaped by many things, including where they live, what they eat, and which medicines they have taken. Babies begin to pick up microbes at birth, and the mix inside them changes quickly during the first few years of life. Later it becomes more stable, though it can still shift over time.',
        'One of the most important jobs of these living things is breaking down food. The human body cannot fully digest some kinds of fiber found in plants. When this fiber reaches the large intestine, bacteria ferment it and produce small molecules that nourish the cells lining the intestine. These molecules also help keep that lining strong, so that harmful substances cannot pass through it easily.',
        'Some bacteria in the gut also make vitamins. One of these vitamins helps the body stop bleeding after a small cut. While people get most of their vitamins from food, bacteria in the gut add a little more. In return, the body gives these bacteria a warm, steady home and a regular supply of food, so both sides gain something from the exchange.',
        'The microbiome also plays a large role in training the immune system, which protects the body from disease. Much of this defense system is found near the gut, where it meets microbes all day long. Helpful bacteria teach defense cells to distinguish between genuine threats and harmless substances. They also compete with harmful germs for space and food, which makes it harder for those germs to grow and spread.',
        'Scientists are also studying links between the gut and the brain. The two communicate through nerves, hormones, and chemical signals, and some microbes make chemicals that may affect these messages. This area of study is still young, and much remains uncertain, so scientists try not to promise too much. Even so, early findings suggest that the tiny living things in the gut may matter in ways no one expected.',
        'The delicate balance inside the gut can be disrupted. Antibiotics are powerful medicines that save lives by killing harmful bacteria, but they can also temporarily reduce helpful species. Illness, stress, and sudden changes in daily routine can shift the mix as well. Usually the community recovers on its own, yet repeated disruptions may leave it with fewer kinds of microbes than before.',
        'Researchers have found that diversity often signals a healthy microbiome. A gut that holds many different species tends to be more resilient, recovering more easily after a disturbance. Fruits, vegetables, beans, and whole grains contain the fiber that many helpful bacteria need. Some fermented foods also contain living microbes, but it is not yet clear how much they help.',
        'Studying the microbiome is challenging because the community is so enormous and constantly changing. New tools that read the genetic material of microbes have allowed scientists to identify kinds that could never be grown in a laboratory. As this work continues, doctors hope to use what they learn to prevent and treat a range of illnesses. For now, the discovery reminds us that each human body is home to a remarkable living world.',
      ].join('\n\n'),
    },
    // 602 words, 82 blanks, FK 8.8, new form
    {
      id: 'g9_12_noise_pollution',
      bandKey: '9-12',
      form: 'U',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'The Hidden Cost of Noise',
      summary: 'Form U · Nonfiction passage about how noise pollution affects people and wildlife (~600 words).',
      everyN: 7,
      passage: [
        'Noise is any unwanted sound, and in many towns and cities it rarely stops. Traffic, aircraft, construction machines, and loud music all add to what scientists call noise pollution. Unlike smoke or chemical waste, noise leaves no visible trace, so people often underestimate its effects. Researchers now treat steady noise as a real environmental problem, not just an annoyance.',
        'Sound travels as waves of pressure through air, water, and solid materials. Scientists measure its loudness in units called decibels. The scale does not rise in equal steps, so a small increase in decibels means a much larger increase in sound energy. Very loud sounds, even brief ones, can harm the delicate parts of the inner ear.',
        'Hearing loss is the most familiar effect of noise. Inside the ear, tiny sensory cells convert vibrations into signals that travel to the brain. When these cells are exposed to intense sound for long periods, they can become damaged, and in humans they do not grow back. This is why workers in loud factories often wear earplugs or earmuffs. Listening to music through headphones at high volume can also gradually reduce hearing.',
        'Noise affects more than hearing. Studies have linked constant traffic noise with poor sleep, higher stress, and difficulty concentrating. When a sudden sound interrupts sleep, the body may release stress hormones even if the person does not fully wake up. Over many years, repeated disruptions may contribute to fatigue and to problems with the heart and blood vessels. Students in classrooms near busy roads or airports may also find it harder to focus.',
        'Animals face similar challenges. Many species depend on sound to find mates, locate food, and warn one another about predators. Songbirds living near noisy roads sometimes sing at a higher pitch or at different times of day so that their calls can still be heard. Some animals simply avoid loud areas, which can leave useful habitat empty. Certain bats that hunt by listening for the faint movements of insects may struggle to find prey when traffic noise covers those sounds.',
        'The ocean is not silent either. Because sound travels farther and faster in water than in air, whales and dolphins use it to communicate across great distances. Ship engines and underwater building work add a steady hum to many busy waters. Scientists have observed that some whales change their calls or move away from areas with heavy ship traffic. Researchers continue to study how this added noise affects feeding, migration, and the raising of young.',
        'Fortunately, noise pollution can be reduced in many practical ways. Engineers design quieter engines, smoother road surfaces, and tires that produce less sound. Tall walls built along highways reflect or absorb sound before it reaches nearby homes. Inside buildings, thick windows, heavy curtains, and soft materials can make rooms far calmer. City planners can also place parks between roads and homes, although trees alone usually reduce noise only a little.',
        'Individuals can protect themselves as well. Keeping headphone volume moderate and taking regular breaks from loud places gives the ears time to recover. Wearing hearing protection at concerts or while using power tools is a simple and effective habit. Some communities set quiet hours at night, and many cities now measure noise levels and publish maps that show which areas are loudest.',
        'Silence is rare in the modern world, and most people would not want complete quiet anyway. The goal is not to remove all sound but to keep it at levels that let people and animals rest, communicate, and stay healthy. As awareness grows, quieter design is becoming an important part of planning healthy communities.',
      ].join('\n\n'),
    },
    // 603 words, 81 blanks, FK 9.0, new form
    {
      id: 'g9_12_procrastination',
      bandKey: '9-12',
      form: 'V',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Why We Put Things Off',
      summary: 'Form V · Nonfiction passage about the psychology of procrastination and what helps (~600 words).',
      everyN: 7,
      passage: [
        'Almost everyone has delayed an important task while doing something less useful instead. Psychologists call this habit procrastination, which means putting off a task even when waiting is likely to make things worse. Procrastination is not the same as resting or planning, because the person usually knows the delay is unhelpful. Research suggests that it has less to do with laziness than many people assume.',
        'One major explanation involves emotions. When a task feels boring, confusing, or stressful, the mind looks for a way to escape those unpleasant feelings. Opening a game or checking messages brings quick relief, so the brain learns to repeat that choice. The relief is short, however, and the unfinished task remains. Many researchers therefore describe it as a problem of managing moods rather than a problem of managing time.',
        'Another explanation involves how people think about the future. Rewards that arrive right away tend to feel stronger than rewards that arrive later, even when the later reward is larger. A student may know that studying tonight will lead to a better grade next week. Still, the grade feels distant, while the comfort of relaxing feels real right now. Some psychologists describe this as a conflict between the present self and the future self.',
        'Fear of failure can also play a role. People who hold very high standards sometimes delay starting because they worry that their work will not be good enough. By waiting, they can tell themselves that a weak result came from a lack of time, not a lack of ability. This protects their confidence for a while, yet it often produces the very outcome they wanted to avoid.',
        'Occasional delay is normal, but frequent delay can carry real costs. Studies have connected this habit with higher stress, poorer sleep, and lower performance in school and at work. Rushing to complete an assignment at the last moment leaves little time to check for mistakes or to ask for help. The guilt that follows can make the next task feel even more unpleasant, creating a cycle that keeps repeating.',
        'Fortunately, research has found several strategies that help. One of the most effective is dividing a large project into small, specific steps. Instead of planning to write an entire essay, a student might plan to write only the opening paragraph. A small step feels less threatening, and completing it often creates enough momentum to continue. Setting a timer for a short period of focused work can make starting feel even easier.',
        'Changing the surroundings can also reduce temptation. Placing a phone in another room or working in a quiet library removes easy sources of distraction. Some people decide in advance exactly when and where they will work. For example, they might plan to study at the kitchen table right after dinner. Researchers have found that such specific plans help turn good intentions into lasting habits.',
        'Perhaps surprisingly, being kind to oneself also helps. In one study, students who forgave themselves for delaying before an earlier exam tended to delay less before the next one. Harsh criticism of oneself only adds to the bad feelings that caused the delay. Treating a delay as an ordinary mistake, rather than proof of a personal flaw, makes it easier to begin again.',
        'Procrastination is a common human experience, not a sign that someone is lazy or careless. Understanding why it happens allows people to respond with practical tools instead of blame. By making tasks smaller, removing distractions, and showing themselves patience, most people can slowly spend less time delaying. Over time, they can make steady progress on the work that matters to them.',
      ].join('\n\n'),
    },
    // 603 words, 82 blanks, FK 8.7, new form
    {
      id: 'g9_12_volcanoes_climate',
      bandKey: '9-12',
      form: 'W',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'When Volcanoes Cool the Planet',
      summary: 'Form W · Nonfiction passage about how large eruptions affect global climate (~600 words).',
      everyN: 7,
      passage: [
        'The biggest volcanic eruptions can change the weather across the whole planet. When a powerful blast throws material high into the air, its effects may reach places thousands of miles away. Scientists study these events to learn how quickly the climate responds to sudden change.',
        'An eruption releases more than melted rock and ash. It also sends out huge amounts of gas, such as water vapor, carbon dioxide, and sulfur dioxide. Because ash is heavy, most of it falls to the ground within days or weeks. The gases behave differently, especially when a strong blast pushes them into the stratosphere, a calm layer of the atmosphere above most clouds and weather.',
        'The sulfur gas matters most for the climate, because in the stratosphere it combines with water to form tiny droplets of acid. These droplets are light enough to stay in the air for many months, often longer than a year. Since almost no rain falls at that height to wash them out, winds slowly spread them around the globe as a thin, nearly invisible haze.',
        'This haze reflects part of the incoming sunlight back into space, so less sunlight reaches the surface and the planet cools slightly. After a very large eruption, the average global temperature can drop for a year or two, usually by less than one degree. Even so, this small change can shift growing seasons and rainfall patterns in some regions.',
        'History offers striking examples. About two hundred years ago, a huge eruption in the tropics was followed by an unusually cold year in distant regions. In some farming areas, snow fell during the summer months and frost damaged crops. People at the time did not understand the cause, but scientists later linked the cold year to the volcanic haze.',
        'A major eruption near the end of the twentieth century allowed careful measurements. Satellites tracked the spreading cloud of droplets as it circled the globe, and instruments recorded a small but clear fall in world temperatures over the next two years. Climate researchers had predicted this cooling soon after the eruption. Their correct forecast helped show that their computer models were working well.',
        'Researchers can also study much older eruptions. Some volcanic sulfur settled on ice sheets near the poles, where it became trapped in layers of snow that slowly turned to ice. By drilling deep into the ice and testing each layer, they can find large eruptions that happened long before written records. Tree rings provide a similar record, because unusually narrow rings often mark cold years when trees grew slowly.',
        'It may seem strange that volcanoes can cool the planet, since they also release carbon dioxide, a gas that traps heat. The difference comes from timing and amount. Cooling from the droplets is strong but brief, and volcanoes release far less of this gas each year than human activities do. For this reason, volcanoes are not a major cause of the long warming trend that scientists observe today.',
        'Not every eruption changes the climate. Location matters, because blasts near the equator can spread droplets over both halves of the globe, while those far from the equator mainly affect one half. The type of eruption also matters. Gentle eruptions that pour out lava rarely push sulfur high enough to spread around the globe, so their effect on climate is smaller.',
        'Large eruptions show that the atmosphere connects every part of the world. A single event on one mountain can change sunlight, temperature, and rainfall in faraway places. By studying these natural events, scientists learn how the climate system responds to change. That knowledge helps them make better forecasts.',
      ].join('\n\n'),
    },
    // 602 words, 82 blanks, FK 8.9, new form
    {
      id: 'g9_12_timekeeping',
      bandKey: '9-12',
      form: 'X',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'How Humans Learned to Measure Time',
      summary: 'Form X · Nonfiction passage about the history and science of timekeeping (~600 words).',
      everyN: 7,
      passage: [
        'Long before clocks existed, people measured time by watching the sky. The rising and setting of the sun marked each day, and the changing shape of the moon marked a longer cycle of roughly a month. Farmers noticed that certain stars appeared at the same times each year, which helped them decide when to plant and harvest. These natural patterns formed the basis of every calendar that followed.',
        'Early societies also divided the day into smaller units. A sundial uses an upright rod or blade that casts a shadow on a marked surface. As the sun moves across the sky, the shadow gradually shifts from one mark to the next. Sundials worked well on clear days, but they were useless at night or under heavy clouds, and the length of their hours often changed with the seasons.',
        'To measure time without sunlight, inventors developed water clocks. In the simplest designs, water dripped steadily from one container into another, and marks on the side indicated how much time had passed. Later versions used floats, gears, and pointers to display the hour. Sand glasses operated on a similar principle. However, water clocks could lose accuracy when changes in temperature altered the flow.',
        'Mechanical clocks became common in towns several hundred years ago. Their essential part was a device called an escapement. It releases the energy of a falling weight or a wound spring in small, regular steps, producing the familiar ticking sound. Early mechanical clocks were large and often installed in towers, and many still gained or lost a noticeable amount of time each day.',
        'A major improvement came with the pendulum. Scientists observed that a swinging weight takes almost the same amount of time for each swing, provided the swings are fairly small. By connecting a pendulum to an escapement, clockmakers built far more accurate clocks. Errors that once amounted to many minutes each day shrank to well under a minute.',
        'Accurate time became especially important for navigation at sea. Sailors could determine how far north or south they were by measuring the height of the sun or stars, but finding how far east or west was much harder. The solution required comparing local time with the time at a known starting point. Because the planet rotates at a steady rate, each hour of difference matches a fixed share of the way around the globe. Eventually, clockmakers built sturdy instruments that remained accurate despite rolling ships and changing temperatures.',
        'Railways created another problem. Each town set its clocks by the local position of the sun, so noon in one city arrived a few minutes earlier or later than noon in the next. Train schedules became confusing. To solve this, many countries adopted standard time zones, in which every place within a large region shares the same official time.',
        'Today the most precise clocks do not rely on swinging weights or springs. Atomic clocks measure an extremely steady natural rhythm inside certain atoms, and atoms of the same kind always keep the same rhythm. The official length of a second is now defined using this rhythm. The best atomic clocks would drift by less than a second over many millions of years. Satellite navigation systems depend on such clocks, because tiny timing errors would produce large mistakes in location.',
        'From shadows on the ground to the rhythm of atoms, the history of timekeeping reflects a steady search for precision. Each improvement solved a practical problem, whether planting crops, guiding ships, or coordinating trains and satellites. The clock on a phone may seem ordinary, yet it represents thousands of years of careful observation and invention.',
      ].join('\n\n'),
    },
    // 603 words, 81 blanks, FK 9.0, new form
    {
      id: 'g9_12_loans_interest',
      bandKey: '9-12',
      form: 'Y',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'How Borrowing and Interest Work',
      summary: 'Form Y · Nonfiction passage about how loans, interest and credit work (~600 words).',
      everyN: 7,
      passage: [
        'Borrowing money is a common part of modern life, and people borrow to pay for education, purchase a home, or start a business. A loan is an agreement in which a lender provides funds that the borrower promises to repay over time. In exchange, the borrower pays an extra amount called interest. Understanding how interest works helps people compare loans and make informed decisions.',
        'Lenders charge interest for several reasons. By lending funds, they give up the chance to use it for other purposes during the loan. They also accept the risk that the borrower may not repay in full. In addition, inflation, which is a general rise in prices, may reduce the value of the returned funds. Interest repays the lender for all of these costs.',
        'The original amount borrowed is called the principal. Interest is described as an annual percentage of that principal, known as the interest rate. Higher rates make borrowing more expensive, and rates vary with market conditions, the type of loan, and the risk involved. The duration of the loan also matters, because interest is charged for each period that the debt remains unpaid. A longer loan may have smaller monthly payments, yet it often costs more in total.',
        'There are two basic ways to calculate interest. Simple interest is charged only on the original principal. Compound interest is charged on the principal and also on any interest that has already been added to the balance. Over time, compounding can cause a debt to grow much faster than many people expect when payments are small or missed. The same principle works in the opposite direction for savings, where compound interest helps money grow.',
        'Many loans, such as those for cars or homes, are repaid in regular installments. Each payment covers the interest that has built up since the previous payment, and the remainder reduces the principal. Early in the loan, a larger share of each payment goes toward interest. As the principal shrinks, less interest builds up, so a growing share of each payment reduces the debt itself. Lenders often provide a schedule that shows exactly how each payment will be divided.',
        'Loans are often divided into secured and unsecured types. A secured loan is backed by something valuable, called collateral, that the lender may claim if the borrower stops paying. A home loan, for instance, is secured by the home itself. An unsecured loan has no collateral, so the lender takes on more risk and often charges a higher interest rate in return.',
        'A credit card provides a form of revolving credit. Instead of receiving one fixed amount, the cardholder may keep borrowing up to a set limit. If the full balance is paid by the due date each month, many cards charge no interest on new purchases. When only part of the balance is paid, interest accumulates on the remaining amount, and credit card rates are often higher than those of other loans.',
        'Lenders want to estimate how likely a borrower is to repay. To evaluate this, they often review a credit history, a record of how a person has managed previous debts. Consistent, timely payments and modest balances strengthen this record. A strong history can help a borrower qualify for lower interest rates, while late payments can make future borrowing more expensive.',
        'Borrowing can help people achieve important goals, but it also creates obligations that may last for years. Understanding principal, interest rates, and compounding allows people to read loan terms closely and estimate the true cost of a debt. With this knowledge, borrowers can compare options and make choices that suit their own circumstances.',
      ].join('\n\n'),
    },
    // 596 words, 79 blanks, FK 8.9, new form
    {
      id: 'g9_12_swarm_decisions',
      bandKey: '9-12',
      form: 'Z',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'How a Swarm Chooses a Home',
      summary: 'Form Z · Nonfiction passage about how honeybee swarms make group decisions (~600 words).',
      everyN: 7,
      passage: [
        'Every spring, many honeybee colonies divide in two, and thousands of insects must agree on a new nesting location. This traveling group of bees is called a swarm. The process a swarm uses to select a new home is a remarkable example of collective decision making. No individual bee is in charge, yet the colony generally makes an excellent choice.',
        'A swarm forms when a colony becomes overcrowded. The original queen leaves with a large portion of the worker bees. The remaining workers stay in the old hive, where a young queen will soon emerge to lead them. The departing bees travel a short distance and gather in a dense cluster, often hanging from a tree branch. They may remain there for several hours or even several days while scouts search for a permanent home.',
        'The search is carried out by several hundred experienced bees called scouts. These scouts fly in many directions and carefully inspect hollow trees, openings in buildings, and other sheltered spaces. A suitable home must be large enough to store honey for the winter, dry, and protected from wind. It should also have a narrow entrance that the colony can defend against intruders.',
        'When a scout finds a promising site, she returns to the cluster and performs a waggle dance on the surface of the swarm. The angle of the dance shows the direction of the site, and the length of each waggle tells the watching bees how far away it is. A scout that discovered an excellent site dances with greater energy and repeats her performance far more often than one that found an ordinary location.',
        'This difference in enthusiasm is the central feature of the process. Other scouts observe the dancers, fly out to check the advertised sites, and then dance for the places they judge to be good. Because better sites receive longer and more frequent dances, they recruit extra supporters. Meanwhile, each scout gradually loses interest and eventually stops dancing, so support for weaker sites slowly fades away.',
        'Scouts also have a method for discouraging competition. A bee supporting one site will sometimes bump her head against a dancer promoting a rival site and produce a short buzzing sound. This behavior, known as a stop signal, makes the other dancer more likely to quit. Over time, these repeated interactions help the swarm narrow many choices to a single favorite.',
        'The final decision does not require every bee to agree. Instead, scouts sense how many other bees are present at the site they are inspecting. When the number of scouts at one cavity reaches a certain level, they return to the swarm and produce a high piping sound. Scientists call this threshold a quorum. The piping instructs the swarm to warm its flight muscles and prepare for departure.',
        'Soon the whole cluster rises into the air and flies toward the selected location. Only a small fraction of the bees have actually visited it. The scouts therefore guide the group by streaking rapidly through the cloud of flying bees in the correct direction. Once they arrive, the workers begin building wax comb and gathering food for their new home.',
        'Researchers have studied swarms by offering them artificial nest boxes of varying quality. In these experiments, swarms usually selected the best available box, even when it was not the first one discovered. Scientists value this method because it balances speed with accuracy. Some engineers and human committees have borrowed strategies from the bees. Their example shows that thoughtful sharing of information can help a large group reach a wise decision together.',
      ].join('\n\n'),
    },
    // 603 words, 82 blanks, FK 8.9, new form
    {
      id: 'g9_12_grid_batteries',
      bandKey: '9-12',
      form: 'AA',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'Storing Energy for the Power Grid',
      summary: 'Form AA · Nonfiction passage about how large batteries and other storage balance the grid (~600 words).',
      everyN: 7,
      passage: [
        'The electricity that powers homes and schools travels through a vast network of wires called the power grid. Keeping this grid operating is a demanding task. At every moment, the amount of electricity being made must closely match the amount being used. If supply and demand drift too far apart, equipment can be damaged and customers can lose power.',
        'For most of the last century, grid operators kept this balance by adjusting power plants. When demand rose in the evening, the plants burned more fuel or released more water through dams. Late at night, when demand dropped, they reduced their output. This approach works well when the power source can be easily controlled.',
        'Today, solar panels and wind turbines supply a growing share of electricity in many regions. These sources produce no smoke while operating, but their output depends on the weather. Solar panels generate the most power around midday and none at night. Wind can blow strongly for several hours and then weaken. As a result, sometimes these sources make more electricity than people need, and at other times they make too little.',
        'Energy storage helps solve this problem. A storage system absorbs surplus electricity when it is abundant and releases it later when it is scarce. In this way, storage serves as a reserve that sits between the power plants and the people using electricity. It lets the grid keep clean energy that might otherwise be wasted, and it lowers the need for plants that run only during the busiest hours.',
        'Large batteries have become one of the fastest growing kinds of grid storage. Many of these facilities contain long rows of shipping containers packed with thousands of battery cells. The cells are similar to the ones inside phones, but there are far more of them. Computers monitor each cell and decide when to charge it and when to send power out. Battery systems can respond in a fraction of a second, so they are especially useful for correcting sudden changes in supply or demand.',
        'Batteries are not the only choice. For many years, the largest form of energy storage in the world has used water. In this method, water is pumped uphill into a reservoir when electricity is cheap and plentiful. When more power is needed, the water flows back downhill through turbines that make electricity. Other methods store energy by compressing air in underground caverns, spinning heavy wheels at high speed, or heating large tanks of salt.',
        'Each kind of storage has strengths and limitations. Pumped water can hold huge amounts of energy for many hours, but it needs the right hills and plenty of water. Batteries can be installed almost anywhere, yet most of them run out of stored energy within a few hours. No storage method is perfectly efficient, so some energy is always lost as heat each time it is charged and used.',
        'Engineers are working to make storage cheaper, longer lasting, and safer. Some are testing batteries made from common materials such as iron, salt, and water, which could reduce the need for rare metals. Others are designing systems that can store energy for days or even weeks. Recycling programs aim to recover valuable materials from old batteries so they can be used again.',
        'As the grid depends more on sunlight and wind, storage will play an increasingly important part in keeping electricity flowing reliably. Planners must consider cost, safety, and environmental impact when choosing where to build new storage sites. By combining several types of storage with smarter controls, communities can build a power grid that is both dependable and cleaner for the future.',
      ].join('\n\n'),
    },
    // 601 words, 81 blanks, FK 8.9, new form
    {
      id: 'g9_12_language_change',
      bandKey: '9-12',
      form: 'BB',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'How Languages Change Over Time',
      summary: 'Form BB · Nonfiction passage about why words, sounds and grammar change (~600 words).',
      everyN: 7,
      passage: [
        'Every living language is slowly changing, even though its speakers rarely notice it happening. If you could hear residents of your community several centuries ago, you might struggle to comprehend them. Their pronunciation, vocabulary, and sentence patterns would all seem unfamiliar. Linguists, the scientists who study language, have long investigated how and why these changes occur.',
        'A highly noticeable type of change involves the meanings of words. Over time, a meaning can become wider or narrower. For example, the word deer once referred to almost any wild animal, but today it names only one particular kind. The word meat once meant food in general. In the opposite direction, some words with a narrow original meaning gradually expanded to cover a broader range.',
        'New words also enter a language constantly. Speakers borrow words from other languages when cultures trade, travel, or live near one another. They combine existing words to form compounds, shorten long words, or invent names for new inventions. Slang, the casual speech of a particular group, is another rich source of fresh terms. Older words sometimes gain new uses as well, as when the word mouse acquired an additional meaning for a small device that controls a pointer on a computer screen.',
        'Sounds change too, though usually more slowly and in a more regular way. A vowel is a sound such as the one in the middle of the word cat. A small shift in how one vowel is pronounced can spread through a community until it becomes the normal way of speaking. Sometimes an entire set of related sounds shifts over a few generations. Because spelling tends to stay fixed while pronunciation moves, many languages contain words that are no longer spelled the way they sound.',
        'Grammar, the system of rules for building words and sentences, changes as well. Some languages once used many distinct word endings to show who was doing an action and to whom. Over centuries, several of these languages lost most of their endings and began relying more on word order instead. Changes like these occur gradually, so each generation experiences only a small part of the process.',
        'Young children play a major role in language change. As they learn to speak, they deduce the rules of their language from the speech they hear around them. Occasionally, they form a rule that differs slightly from the one their parents use. If many children make the same adjustment, the new pattern can become standard within a few generations.',
        'Social factors also shape how language develops. People often adjust their speech to match that of friends, coworkers, or neighbors. A new expression may begin among a small group of speakers and then spread as others adopt it. Contact between communities that speak different languages can also produce new mixtures of vocabulary and grammar.',
        'Over very long periods, these small changes can add up to major differences. When groups of speakers become separated, their speech develops along separate paths. First they speak distinct dialects, which are regional or social varieties of the same language. Eventually, the dialects may become so distinct that they count as separate languages. Many modern languages are related because they descended from a common ancestor in this way.',
        'Linguists emphasize that language change is a normal and healthy process rather than a sign of decline. Every generation tends to believe that young people speak carelessly, yet earlier generations made the same complaint. Studying how language changes helps people appreciate that the words they use today carry a long and fascinating history. In time, their own speech will become part of that story too.',
      ].join('\n\n'),
    },
    // 598 words, 80 blanks, FK 8.8, new form
    {
      id: 'g9_12_allergies',
      bandKey: '9-12',
      form: 'CC',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'When the Immune System Overreacts',
      summary: 'Form CC · Nonfiction passage about how allergies develop and are treated (~600 words).',
      everyN: 7,
      passage: [
        'Your immune system is a group of cells and organs that defends your body against germs that cause illness. Most of the time it does this job well, quietly destroying harmful invaders before you even notice them. Sometimes, however, the immune system fights hard against something that is actually harmless. This mistaken response is called an allergy, and it is extremely common throughout the world.',
        'Anything that triggers an allergy is known as an allergen. Common allergens include pollen from trees and grasses, tiny creatures called dust mites, mold, certain foods, and small flakes of skin from pets. For most people, these substances are a normal part of daily life and cause no trouble. In a person with an allergy, the body treats them as if they were dangerous.',
        'An allergy usually develops in two stages. During the first stage, the body meets an allergen and makes a special kind of antibody, which is a protein built to recognize one particular substance. These antibodies attach themselves to certain cells that are filled with strong chemicals. At this point the person feels nothing unusual, but the body is now ready to respond.',
        'The second stage begins the next time the allergen enters the body. It sticks to the waiting antibodies, which signal the cells to release their chemicals. One of the most important of these chemicals is histamine. Histamine causes small blood vessels to widen and leak fluid, and it bothers nearby nerves. The results can include sneezing, a blocked nose, watery eyes, coughing, or an itchy rash on the skin.',
        'Most allergic reactions are mild, but a small number can be serious. A serious reaction can affect breathing and other parts of the body at the same time. People who have had such a reaction often carry a special medicine given by a doctor, and their friends and family can learn how to help. Quick treatment usually allows the person to recover fully.',
        'Scientists are still trying to learn why some people develop allergies while others do not. Genes play a role, since allergies often appear in several members of the same family. The surroundings in which a child grows up matter as well. Many researchers think that meeting a wide variety of tiny living things early in life may help teach the immune system which things are safe. Allergies have become more common in many places, and scientists are studying possible reasons for this change.',
        'Doctors have several ways to find out which allergies a person has. In a skin test, a tiny amount of a possible allergen is placed just under the surface of the skin. If a small red bump appears, the person may be allergic to that substance. Blood tests can also look for the antibodies linked to certain allergens. A careful record of when the problems happen can provide helpful clues as well.',
        'Treatment often begins with staying away from the allergen whenever possible. Medicines called antihistamines block the effects of histamine and can relieve sneezing and itching. Nose sprays can reduce swelling inside the nose. For some patients, doctors suggest a treatment that gives the body very small amounts of an allergen, then slowly larger ones. Over months or years, this can teach the immune system to react less strongly.',
        'Allergies can be uncomfortable, but most people learn to manage them well with good information and medical advice. Understanding how the immune system works helps explain why the body sometimes overreacts. As research continues, scientists hope to find even better ways to prevent allergies and to help people live comfortably with them.',
      ].join('\n\n'),
    },
    // 600 words, 81 blanks, FK 8.9, new form
    {
      id: 'g9_12_ocean_acidification',
      bandKey: '9-12',
      form: 'DD',
      canonicalId: 'maze-reading-g9-12',
      gradeBand: 'Grades 9-12',
      title: 'A More Acidic Ocean',
      summary: 'Form DD · Nonfiction passage about how absorbed carbon dioxide changes seawater and sea life (~600 words).',
      everyN: 7,
      passage: [
        'The ocean takes in a large share of the carbon dioxide that people add to the air. Carbon dioxide is a gas that forms when fuels such as coal, oil, and gas are burned. By soaking up some of this gas, the ocean slows the warming of the planet. However, there is a downside, because the extra gas is slowly changing the chemistry of seawater.',
        'When carbon dioxide dissolves in seawater, it reacts with the water to form a weak acid called carbonic acid. This acid releases tiny particles that make the water more acidic. Scientists measure how acidic a liquid is with a special scale. On this scale, lower numbers mean a liquid is more acidic, and higher numbers mean it is less acidic. The steady drop in this number for ocean water is called ocean acidification.',
        'The name can be a little misleading. Seawater is not turning into an acid like lemon juice or vinegar. It is still slightly basic, which is the opposite of acidic. It is only moving toward the acidic end. Even so, the change is significant, because the scale is built so that a small change in the number represents a large change in the chemistry of the water.',
        'Many sea animals build shells or hard skeletons from a mineral called calcium carbonate. Corals, oysters, clams, and some kinds of tiny floating creatures called plankton all depend on it. To make this mineral, they need carbonate, a substance naturally present in seawater. As the ocean takes in more carbon dioxide, some of that carbonate gets used up in chemical reactions, leaving less available for shells.',
        'For these animals, building and maintaining a shell becomes harder and requires more energy. Young oysters and clams are especially sensitive, because their first shells form within days of hatching. In laboratory experiments, some tiny shelled creatures grew more slowly or made thinner shells in more acidic water. Coral reefs may also grow more slowly, which makes it harder for them to recover from storms and other damage.',
        'These changes can spread through ocean food webs. Tiny plankton with shells are an important food for fish, whales, and seabirds. If their numbers decline, the animals that eat them may have trouble finding enough food. Coastal communities that depend on fishing and shellfish farming can be affected as well. Not every living thing responds the same way, however, and some seaweeds and sea grasses may grow faster with more carbon dioxide available.',
        'Scientists follow these changes using instruments on ships, floating buoys, and underwater sensors. Some measurements have been collected at the same locations for several decades, revealing a clear and steady trend. Researchers also study how different kinds of sea life respond. This helps them predict which ocean habitats are most at risk and guides people who manage fishing and coastal lands.',
        'Some shellfish farms have already adjusted to the changing water. Workers monitor the water that flows into the tanks where young shellfish are raised. When the water becomes too acidic, they can stop letting it in or treat it before it reaches the young animals. Protecting underwater meadows of sea grass may also help, because these plants take in carbon dioxide from the water around them.',
        'Steps like these can help in certain places, but the biggest cause of ocean acidification is the carbon dioxide released by burning fuels. Reducing those emissions is the most effective way to slow the change. By understanding how the ocean takes in carbon and how sea life responds, people can make informed choices that help protect ocean life for the future.',
      ].join('\n\n'),
    },
    // ---- Band hilo-6-12 (Grades 6-12, easier reading) ----
    // 654 words, 88 blanks, FK 4.0, new form
    {
      id: 'hilo_first_shift',
      bandKey: 'hilo-6-12',
      form: 'A',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'The First Shift at a New Job',
      summary: 'Form A · Nonfiction passage about a first day working at a grocery store (~650 words).',
      everyN: 7,
      passage: [
        'On the first day of a new job at a grocery store, most workers feel a little nervous. That is normal, and the feeling usually fades as the day goes on.',
        'Before the first shift, many stores hold a short training in a back office. New workers watch videos about safety and store rules. They learn to lift heavy boxes with their legs, not their backs. They also learn what to do when something spills on the floor.',
        'Dress and safety matter as well. Most stores ask workers to wear closed shoes with a good grip, because floors can get wet. Long hair is often tied back in the deli or bakery. A clean shirt and clean hands show customers that the store cares.',
        'The shift starts with a short meeting. A manager shows the new worker where to put a coat and how to sign in at the start of each shift. Then the worker gets a name tag and a shirt with the store logo.',
        'Most new workers begin by stocking shelves. They pull boxes from the back room and place each item in the right spot. Older food goes to the front, so it is sold before the newer food.',
        'Stocking shelves takes more care than it looks. Each shelf has a small tag that shows the price and where the item belongs. Cans line up in neat rows with the labels facing out. When a shelf is empty, the worker writes it down so the store can order more.',
        'Some new workers start in the produce section. They stack apples, oranges, and lettuce so the piles look fresh and full. Any fruit that is soft or bruised gets pulled. The cold cases are checked often, because milk and meat must stay cold to be safe.',
        'Later, the worker may learn the cash register. A trainer stands close and helps with codes for fruit and vegetables. Being friendly with customers matters as much as being fast.',
        'Bagging groceries is a skill too. Heavy items like jugs and cans go on the bottom. Bread and eggs go on top, so they do not get crushed. Cold foods are packed together, so they stay cold on the way home.',
        'Customers often ask where to find things. A new worker may not know every aisle yet, and that is fine. It is better to walk the customer to a coworker who knows than to guess. Over time, the worker learns where everything is kept.',
        'Sometimes a customer is upset. Maybe a price looks wrong, or an item is out of stock. A new worker does not have to fix every problem alone. The best step is to stay calm, listen, and call a manager for help.',
        'Breaks are part of every shift. Workers who stand for hours need time to sit, eat, and drink water. The schedule shows when each break starts, so the store always has enough people working. A full break helps a worker stay alert and friendly.',
        'A grocery store runs like a team. Some workers unload trucks early in the morning. Others clean the floors, run the deli, or help people find what they need. When one area gets busy, workers from other areas come over to help.',
        'Good workers ask questions when they are not sure. They come on time, put their phones away, and help others when the store gets busy.',
        'Workers are paid on a set schedule, and a pay statement shows the hours worked and the money earned.',
        'A first job teaches lessons that last a long time. Workers learn to manage their time, follow a schedule, and handle money. They learn how to talk with all kinds of people. Those skills help in school and in every job that comes later.',
        'At the end of the shift, the new worker signs out and checks the schedule for next week. Each shift gets a little easier.',
      ].join('\n\n'),
    },
    // 664 words, 89 blanks, FK 3.8, new form
    {
      id: 'hilo_skate_park',
      bandKey: 'hilo-6-12',
      form: 'B',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'How a Skate Park Gets Built',
      summary: 'Form B · Nonfiction passage about planning, designing, and pouring a concrete skate park (~660 words).',
      everyN: 7,
      passage: [
        'Many skate parks start with a group of young people who ask their town for a safe place to ride. They go to town meetings and explain how a park would help the town.',
        'Paying for a skate park can take a long time. Some towns use their own money, and others ask groups that give money to parks. Young skaters often help by holding contests and other events. The money they raise shows the town that they truly care.',
        'Once the town agrees, designers meet with local skaters. The skaters say what they want, like ramps, rails, stairs, and a deep bowl. The designers draw a plan that fits the space and the money the town has.',
        'Picking the right spot is also important. The park should be easy to reach by foot or by bike. It should sit in an open place where people can see it, which helps keep it safe. Planners also think about noise, shade, and where rain water will drain.',
        'Designers think about how a skater moves through the park. A good layout lets riders link one trick to the next without stopping. They also make areas for different skill levels. Small ramps and low rails help beginners, while bigger features push skilled riders.',
        'Before any digging starts, designers often build a small model or a computer drawing. Skaters look at it and share more ideas. Sometimes a ramp moves or a bowl gets deeper because of what they say. Changes on paper cost much less than changes in concrete.',
        'Next, a crew digs the ground and shapes the dirt. They set steel bars in place to make the concrete strong. Then wet concrete is poured or sprayed into place, and workers smooth it by hand.',
        'Pouring a skate park takes special skill. The curves of a bowl must be smooth, with no bumps or sharp edges. Many crews who build parks are skaters themselves, so they know how a ramp should feel. They check the shape again and again as they work.',
        'The edges of each ramp get a metal pipe called coping. Skaters grind on the coping to do tricks. The concrete needs a few weeks to harden before anyone can ride.',
        'Near the end, workers add lights, benches, trash cans, and water fountains. Some towns plant trees for shade. Local artists may paint murals on nearby walls. These details make the park a nice place to spend time, even for people who do not skate.',
        'On the first day, many towns hold a big party with music and food. Kids, teens, and parents all show up to try the new ramps. Some skaters put on a show, and the best riders help the new ones.',
        'When the park opens, the town posts a few rules, such as wearing helmets, taking turns, and keeping the park clean.',
        'A park needs care after it opens. Skaters often sweep away rocks and sand, which can make wheels stop suddenly. Town workers fix cracks before they grow. When people feel proud of a park, they take good care of it.',
        'A skate park is good for the whole town. It gives young people a safe place to go after school, away from busy streets and crowded parking lots. Parents like knowing where their kids are, and skaters like having a spot of their own.',
        'Skating is also good for the body. It builds strong legs and good balance, and it is a lot of fun. Each new trick takes many tries, so skaters learn to fall, get up, and try again. That habit is useful far beyond the skate park.',
        'In some parks, older skaters teach free lessons on weekends. New riders learn how to stand, push, and stop before they try the ramps. Most skaters remember someone who helped them when they were new.',
        'A good skate park becomes a meeting spot. Skaters of all ages learn from each other, and new riders get better by watching others.',
      ].join('\n\n'),
    },
    // 654 words, 88 blanks, FK 4.1, new form
    {
      id: 'hilo_phone_battery',
      bandKey: 'hilo-6-12',
      form: 'C',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Why a Phone Battery Wears Out',
      summary: 'Form C · Nonfiction passage about how phone batteries charge, age, and last longer (~650 words).',
      everyN: 7,
      passage: [
        'A new phone can usually last all day and into the night on one charge. After a year or two, the same phone may need to be charged by lunch.',
        'Most phones use a battery that stores power using tiny bits that carry a charge. When you charge the phone, the bits move to one side of the battery. When you use the phone, they move back and power the screen and apps.',
        'Inside the battery, a thin layer sits between the two sides. This layer lets the tiny bits pass through, but it keeps the two sides from touching. This simple design lets the battery fill up and empty out many times.',
        'Each full charge and drain is called a cycle. With every cycle, a few parts inside the battery wear down. Over time, the battery holds less power, even when it shows a full charge.',
        'Think of the tiny bits like water in a cup. A new cup can hold a lot. Each time you fill it and pour it out, the cup gets a little smaller. After many fills, it cannot hold as much as it did in the beginning.',
        'Heat makes this happen faster. Leaving a phone in a hot car or charging it under a pillow can hurt the battery.',
        'A phone case can trap heat, so it is smart to take it off if the phone feels hot while it charges. Keep the phone out of direct sunlight on a summer afternoon.',
        'Cold weather can also affect a battery. On a freezing day, a phone may shut off even when it showed plenty of charge. This is usually not lasting harm. Once the phone warms up, the battery often works the way it did before.',
        'Fast chargers can fill a battery quickly, which helps when you are short on time. Most phones charge fast at first and then slow down near the top. This slowdown protects the battery from extra stress. That is why the last part of a charge often takes the longest.',
        'Some apps use more power than others. Video, games, and maps keep the screen bright and the phone busy. Apps that check your location all day can drain power in the background. The settings menu often shows which apps use the most battery.',
        'Many phones also have a setting that shows battery health. It compares how much the battery can hold now with how much it held when it was new. Some phones learn your habits and wait to finish charging until just before you wake up.',
        'You can help a battery last longer. Try not to let it drop close to empty or stay at full charge for hours. Lower the screen brightness and close any apps you are not using.',
        'How you charge the phone matters too. Short charges during the day are fine. You do not have to wait until the battery is almost empty to plug it in. In fact, many short charges are easier on the parts inside than one long drain.',
        'It also helps to use a trusted charger and a sturdy cord. A cheap cord can break or get too warm. If a cord is torn or bent, stop using it and get a new one.',
        'An old battery can sometimes swell up. If the back or the screen of a phone starts to bulge, stop using and charging it, and take it to a repair shop. Do not try to open it or press on it.',
        'When a battery is very worn, a repair shop can replace it. That costs much less than buying a new phone.',
        'Old batteries should never go in the trash. They hold metals that can be used again, and they can be unsafe in a garbage truck. Many stores and repair shops collect old batteries so they can be recycled. With a little care, one phone can stay useful for years.',
      ].join('\n\n'),
    },
    // 656 words, 89 blanks, FK 4.2, new form
    {
      id: 'hilo_food_truck',
      bandKey: 'hilo-6-12',
      form: 'D',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'A Day Inside a Food Truck',
      summary: 'Form D · Nonfiction passage about how a food truck crew plans, cooks, and serves (~660 words).',
      everyN: 7,
      passage: [
        'Running a food truck is like running a small restaurant on wheels. The work starts hours before the first customer walks up to the window.',
        'Before a truck ever opens, the owner plans the menu. A tiny kitchen cannot make everything, so most trucks sell only a few meals. Each dish must be quick to cook and easy to eat while standing. Many owners pick one style of food and do it well.',
        'Many food trucks serve dishes from around the world. One truck might sell tacos with fresh salsa, while another sells noodles, curry, or grilled sandwiches. Owners often test their recipes at home for months before they open. They want every dish to taste the same each time.',
        'In many places, owners also need permits from the city to sell food. Every worker must learn food safety. That means washing hands often, keeping raw meat apart from other food, and making sure hot food stays hot.',
        'Prices matter too. The owner adds up the cost of each ingredient, the fuel, the permits, and the paper plates. Then the owner sets a price that covers the costs and still feels fair. A good price brings customers back again and again.',
        'In the morning, the crew buys fresh food and checks the ingredients. They chop vegetables, mix sauces, and pack everything into the small kitchen. There is not much room, so every tool has its own place.',
        'The inside of a food truck is packed tight. There is a grill, a fryer, a fridge, and sinks for washing. Shelves and hooks hold spatulas, tongs, and spices, and a fan pulls the smoke out. Many trucks use a generator for power. One tank holds clean water, and a separate tank holds the dirty water.',
        'Next, the driver takes the truck to a busy spot, like a park or a street near offices. Some cities have rules about where trucks can park, and health inspectors may check the truck. The crew posts the location online so customers can find them.',
        'Many trucks post photos of their food and tell fans where they will be each day. Some trucks go to fairs, concerts, and games, where crowds are hungry. Loyal fans can keep a truck busy all year.',
        'At lunch, the line can get long very fast. One person takes orders and money while the others cook. They must work quickly and still keep the food safe and clean.',
        'Many trucks take cards as well as cash. A small reader attached to a tablet or phone lets customers tap and pay. Some customers like to get a receipt by text. Paying this way speeds up the line. That helps when hungry people are waiting.',
        'Good teamwork makes the rush go smoothly. Each person knows their job, and they call out orders so nothing gets missed. If one cook has too much to do, another helps. A friendly word at the window helps customers wait calmly.',
        'Weather can change a whole day. Rain or cold can keep customers home. On hot days, the kitchen gets very hot. The crew drinks lots of water and takes turns by the window for fresh air.',
        'When the rush ends, the crew cleans every surface. They count the money and write down which meals sold best.',
        'The day is not over when the truck parks. The crew empties the tanks, fills the fuel tank, and plans the shopping for tomorrow. They study their notes to decide which meals to keep and which to change.',
        'Some owners started out as cooks in restaurants. A truck costs less to start than a full restaurant, so it can be a smart first step. If the truck does well, the owner may later open a restaurant or buy a second truck.',
        'Food truck owners work long days, but many enjoy it. They get to cook food they love and meet new people in every part of the city.',
      ].join('\n\n'),
    },
    // 662 words, 89 blanks, FK 4.1, new form
    {
      id: 'hilo_emt_call',
      bandKey: 'hilo-6-12',
      form: 'E',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'What an EMT Does on an Emergency Call',
      summary: 'Form E · Nonfiction passage about how emergency medical technicians respond and care for patients (~660 words).',
      everyN: 7,
      passage: [
        'When someone calls for help after a car crash or when someone gets very sick, an ambulance crew is sent right away. Many of these workers are emergency medical technicians, or EMTs.',
        'Every call starts with a dispatcher. This person answers the phone and asks key questions about what is wrong and where to go. Then the dispatcher sends the closest ambulance that is free. The dispatcher may also tell the caller what to do until help comes.',
        'An ambulance is like a small room on wheels. It holds a stretcher, blankets, bandages, and a bag of medical tools. It also carries oxygen for people who have trouble breathing. Each item has a set place, so the team can grab it fast. At the start of every shift, the team checks that nothing is missing.',
        'An EMT must stay calm when others are scared. While the crew drives, the dispatcher shares what is known about the patient. The crew thinks about what tools they may need.',
        'Speed matters, but so does care. The ambulance may use flashing lights and a siren to get there fast. Other drivers should move aside and let it pass. Even so, the driver must watch the road and drive with care.',
        'When they arrive, the first job is to make sure it is safe. Then they check the person who needs help. They look at breathing, heart rate, and any bleeding. They ask simple questions to see if the person is awake and clear.',
        'The team talks to each patient in a calm, kind voice. A hurt person may be scared or in pain. The team explains each step before they do it. Even a gentle hand on the shoulder can help someone feel safer.',
        'EMTs can give oxygen, stop bleeding, and use a machine that gives a shock to a heart that is beating in a dangerous way. They place the person on a stretcher and keep watch on the ride to the hospital.',
        'The team also helps the family. A parent or friend may be worried and want to know what is going on. The team tells them where the sick person will go and how they can follow. A few kind words can make a hard moment a little easier.',
        'Not every call is a big emergency. Some calls are for a fall at home or a person who feels dizzy. The team still checks each patient with care. Sometimes the patient does not need to go to the hospital at all.',
        'These teams often work with paramedics. Paramedics have more training and can give some medicines that other crew members cannot. They all work together. They also work with police officers and firefighters at many calls.',
        'At the hospital, they tell the doctors and nurses what they saw and what they did. Then the crew cleans the ambulance and gets ready for the next call.',
        'After each call, the team writes a report. It lists what they saw, what they did, and how the patient changed. This report becomes part of the patient record. Doctors use it to learn what happened before the patient arrived.',
        'Some days are quiet, and the team waits at the station between calls. They clean their gear, fill their bags, and learn new skills. Then a new call comes over the radio, and they leave again.',
        'The job can be hard. Shifts can be long, and some calls are sad. Good teams support each other and talk about hard days. Many find the work worth it, because they help people when they need it most.',
        'Training for this job often takes a few months. In class, they learn first aid and how the body works. They train on dummies and with each other, and in many places they must pass a test before they can work. Some keep going to school to become nurses or paramedics. Others love the work and stay on the team for many years.',
      ].join('\n\n'),
    },
    // 661 words, 90 blanks, FK 4.0, new form
    {
      id: 'hilo_game_testing',
      bandKey: 'hilo-6-12',
      form: 'F',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'How Game Designers Test a New Level',
      summary: 'Form F · Nonfiction passage about playtesting, feedback, and fixing problems in a video game (~660 words).',
      everyN: 7,
      passage: [
        'Before a video game comes out, its levels are played hundreds of times. Game designers want each level to be fun, fair, and not too confusing.',
        'Every level begins with a goal. The player may need to cross a river, find a key, or beat a tough enemy. The designer sketches a map on paper and thinks about how the player should feel. A level might feel calm at the start and exciting near the end.',
        'First, a designer builds a rough version of the level with simple shapes. There is no art or music yet. The designer plays it to see if the path makes sense and if the jumps feel right.',
        'Next, other people play the level while the designer watches. These players are called testers. The designer does not help them. If many testers get lost in the same place, the level needs a clearer path.',
        'Many teams test early and often, because it is much easier to move a wall in a rough level than in a finished one. Small tests along the way save time and money in the end.',
        'Difficulty is one of the hardest things to get right. If a level is too easy, players get bored. If it is too hard, they quit. Designers often add small hints, like a bright light near the right door. They also place save points so players do not lose too much progress.',
        'Timing is part of the test as well. Designers check how long it takes to finish the level. If it takes too long, players may get tired and stop, but if it ends too fast, it may not feel worth it. The team looks for a length that feels right.',
        'Some games record what testers do. The game can track where players fall, how long each part takes, and where they give up. Designers turn this into maps that show trouble spots. A spot where many players fail might need a wider ledge or one less enemy.',
        'After playing, testers share what they liked and what bothered them. Designers listen closely, even when the news is hard to hear. One opinion may not change much. But when many testers say the same thing, the team pays attention.',
        'Testers also find bugs, which are mistakes in the game. A player might fall through the floor or get stuck behind a wall. Each bug is written down so it can be fixed.',
        'Fixing bugs takes teamwork. A tester writes down exactly what happened and how to make it happen again. A programmer finds the cause in the code and fixes it. Then the tester checks that the fix worked and did not break something else.',
        'Testing is not always about finding problems. Sometimes testers find a surprise the team did not plan, like a clever shortcut. If players love it, designers may keep it on purpose. Some of the best parts of a game come from moments like that.',
        'Designers also test with many kinds of players. Some are new to games, and some have played for years. Some may use a different controller or need larger text. Testing with many people helps make a game that more players can enjoy.',
        'Some games ask players to test them before they come out. These players get to try the game early and share what they think. The team gets ideas from thousands of real players, and their notes can shape the final game.',
        'After the changes, the level is tested again. Artists add color, light, and sound once the plan works well.',
        'Sound helps players too. A soft chime might tell a player they found a secret. A deep drum might warn that an enemy is close. Testers notice when a sound is missing or too loud, and the team fixes it.',
        'This cycle can repeat many times. Players may finish a level in five minutes, but it may have taken a team many months to build.',
      ].join('\n\n'),
    },
    // 662 words, 89 blanks, FK 3.7, new form
    {
      id: 'hilo_first_race',
      bandKey: 'hilo-6-12',
      form: 'G',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Training for a First Race',
      summary: 'Form G · Nonfiction passage about building up to a long run with a simple training plan (~660 words).',
      everyN: 7,
      passage: [
        'Many people decide to run their first race, often a short road race, with a friend or a team. With a simple plan, most beginners can be ready in about two months.',
        'Many first races are about five kilometers long. Some of these races raise money for a good cause. They welcome walkers and runners of every speed, so nobody needs to worry about being last.',
        'The plan starts small. In the first week, a runner might jog for one minute and then walk for two minutes. They repeat this a few times, three days a week. Rest days are part of the plan, because muscles grow stronger while they recover.',
        'Each training day starts with a warm up. A few minutes of brisk walking raises the heart rate and warms the muscles. After the run, a slow walk helps the body cool down. Gentle stretches at the end can help the legs feel less stiff.',
        'Each week, the runner jogs a little longer and walks a little less. The goal is to run at a pace where they can still talk. Doing too much too soon is a common way to get hurt.',
        'Good form saves energy. Runners keep their heads up, their shoulders loose, and their arms swinging at their sides. Short, light steps are easier on the legs than long, heavy ones. Breathing should feel steady, not rushed.',
        'Some soreness is normal when starting a new sport. Sore legs the next day usually mean the muscles are working. Sharp pain is different, though. If something hurts in a sharp way, it is smart to rest and tell a coach, parent, or doctor.',
        'Good running shoes help protect the ankles and knees. Runners also stretch, stay hydrated, and eat a small snack before they train.',
        'Blisters are a common problem for new runners. Socks that pull sweat away from the skin help keep feet dry. Shoes should fit well, with a little room at the toes. New shoes should be worn on a few short runs before race day.',
        'Food and water give a runner energy. A meal with bread, rice, or pasta helps fuel longer runs. Fruit and vegetables help the body heal. Runners should drink water during the day, not just right before a run.',
        'Many runners keep a simple log. They write down how far they went, how long it took, and how they felt. Some runners also use a stopwatch or a phone app to track their pace and distance. Looking back at the log shows how much progress they have made. On a hard day, that can help a runner keep going.',
        'Training with a friend makes it easier to stick with the plan. Friends cheer each other on and keep each other going on cold mornings. Some schools and parks have running clubs that welcome beginners. Music or a new route can also make a long run feel shorter.',
        'Safety matters on every run. When there is no sidewalk, runners face oncoming traffic. They wear bright or reflective clothes early in the morning or at dusk. It is smart to tell someone the route and when to expect you back.',
        'The night before the race, the runner lays out clothes and shoes. Then they go to bed early to get a good sleep.',
        'On race morning, the runner eats a light breakfast they have tried before. This is not the day for new food or new shoes. They arrive early to pick up their race number and find the start.',
        'On race day, the course is marked with signs and cones. At the start line, smart runners begin slowly, even when others rush ahead. Volunteers stand along the route and hand out cups of water. Fans line the streets and cheer for every runner. Many races give each finisher a medal or a shirt.',
        'Many runners feel proud when they cross the finish line. Some of them soon start to plan their next race.',
      ].join('\n\n'),
    },
    // 662 words, 89 blanks, FK 4.0, new form
    {
      id: 'hilo_goalkeeper',
      bandKey: 'hilo-6-12',
      form: 'H',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'How a Goalkeeper Reads the Game',
      summary: 'Form H · Nonfiction passage about how soccer goalkeepers position themselves and lead the defense (~660 words).',
      everyN: 7,
      passage: [
        'In soccer, the goalkeeper is the only player who may hold the ball with their hands during play. But good keepers do much more than catch the ball.',
        'Keepers may only use their hands inside a marked box in front of their goal, called the penalty area. Outside that box, the keeper plays like anyone else and must use their feet. Keepers also cannot pick up the ball when a teammate kicks it back to them on purpose.',
        'Keepers wear special gloves with a soft, grippy palm. The gloves help them catch hard shots and protect their fingers. Keepers also wear a shirt with a different color than every other player, so the referee can spot them.',
        'A keeper watches the whole field at once. When the other team moves forward, the keeper steps toward the ball to make the open part of the goal smaller. If the keeper stands too far back, a shooter has more space to aim.',
        'When the ball is far away, the keeper does not just stand still. They move a few steps up the field and stay ready for a long kick over the defenders. This helps them reach the ball before a fast runner from the other team can.',
        'Keepers think about angles all the time. If a shooter is off to the side, the keeper stays close to the near post. That leaves only a thin gap for the ball. A few small steps can turn a hard save into an easy catch.',
        'Size can help, but it is not everything. Tall keepers can reach high shots, but quick feet and good timing matter just as much. A smaller keeper who reads the play well can be in the right spot before the shot comes.',
        'Keepers also study the shooter. They look at the hips and the planted foot, because these often point to where the ball will go. Then the keeper stays ready, with knees bent, to dive either way.',
        'Catching the ball the right way keeps it safe. For a low ball, the keeper bends down and scoops it up into the chest. For a high ball, they spread their hands into a shape. The thumbs sit close together behind the ball. Then they pull it in tight so it does not bounce away.',
        'When the ball is crossed into the box from the side, the keeper must decide quickly. They can come out to catch or punch the ball away, or they can stay on the line. Coming out is risky, but a strong catch ends the threat. Keepers shout a clear word so teammates know to move.',
        'A keeper also needs to be brave. They may need to dive at the feet of a runner or jump into a crowd of players. Coaches teach keepers how to do this the safe way, with their hands first and their head protected.',
        'Keepers talk a lot during a game. They shout to tell teammates who to mark and when to clear the ball. A loud, clear voice keeps the defense organized.',
        'A penalty kick is one of the hardest moments for any keeper. The shooter stands close, and the keeper must keep at least one foot on the goal line until the ball is kicked. Many keepers study which side each shooter likes. Even a good guess is not enough without a fast dive.',
        'After a save, the keeper decides how to start the next play. A quick throw to a teammate can begin an attack before the other team is ready.',
        'Keepers train in their own way. They practice diving onto soft ground, catching balls from every angle, and getting up fast. They also work on footwork, since many plays now start with a pass from the keeper. Strong legs and quick hands both matter.',
        'Great keepers stay calm after a mistake. They know the next shot is the one that matters. They learn from each game and keep getting better.',
      ].join('\n\n'),
    },
    // 664 words, 90 blanks, FK 4.0, new form
    {
      id: 'hilo_learning_to_drive',
      bandKey: 'hilo-6-12',
      form: 'I',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Learning to Drive',
      summary: 'Form I · Nonfiction passage about getting a learner\'s permit and learning to drive (~660 words).',
      everyN: 7,
      passage: [
        'For many young people, learning to drive is a big step toward being on their own. In many places, it starts with a learner\'s permit, not a full license.',
        'A permit lets a new driver practice on real roads. Often, a new driver must pass a written test to get one. The test asks about road signs, speed limits, and who goes first where roads cross. Most people study a book of road rules before the test.',
        'Many places also check each new driver\'s eyes. The teen reads letters on a chart or looks into a small machine. A driver who needs glasses to see well must wear them every time they drive. The office notes this on the permit, and the rule stays in place.',
        'A permit comes with rules. Often, the new driver must have a licensed adult in the front seat at all times. Some places also do not allow driving late at night. These rules give a new driver time to learn before they drive alone.',
        'The first practice drives often happen in an empty parking lot, where there is lots of space and no traffic. The new driver learns how hard to push on the gas and the brake. They learn to turn the wheel smoothly and to park between the lines.',
        'Before the car even moves, a good driver gets ready. They adjust the seat so their feet reach the pedals. They set the mirrors so they can see behind and to the sides. Then everyone in the car buckles up.',
        'Once the basics feel easy, the driver moves to quiet streets. They practice stopping at stop signs and watching for people on bikes. They learn to use the turn signal before every turn. Each drive helps them feel a little more sure of themselves.',
        'Busy roads come later. On a highway, cars move fast, and a driver must merge into traffic. That means matching the speed of the other cars and finding a safe gap. The adult beside them helps the new driver judge when to go.',
        'Some new drivers take lessons at a driving school. A teacher explains the rules and rides along on practice drives. Many training cars have an extra brake in front of the teacher\'s seat. The teacher can use it to stop the car if needed.',
        'Bad weather takes special care. Rain makes roads slick, and fog makes it hard to see what is ahead. A careful driver slows down and leaves more space between cars. They also turn on their headlights.',
        'Staying focused is one of the most important skills. A phone can pull a driver\'s eyes off the road for just a second. In that second, a car ahead may stop or a child may step into the street. Safe drivers put their phones away before they start the car.',
        'Some places ask new drivers to log their practice hours. A parent or another adult signs the log. The hours should include driving at night and in different kinds of weather. This way, the driver has seen many kinds of roads before the final test.',
        'The road test is the last step. A test giver rides along and tells the driver where to go. They watch how the driver stops, turns, and checks mirrors. Most tests also include parking, and some include backing up in a straight line.',
        'Some teens pass the road test on the first try, and others need a second try. That happens to many people. The test giver often explains what went wrong. The driver can practice those skills and try again later.',
        'A car also costs money to run. Drivers pay for gas, insurance, and repairs. Many teens share a family car or save up for a long time before they buy their own.',
        'Learning to drive takes patience and a lot of practice. With time, the steps that once felt hard begin to feel natural. A careful new driver keeps learning on every trip.',
      ].join('\n\n'),
    },
    // 660 words, 88 blanks, FK 3.7, new form
    {
      id: 'hilo_barber_school',
      bandKey: 'hilo-6-12',
      form: 'J',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Learning to Cut Hair',
      summary: 'Form J · Nonfiction passage about how barbers learn their trade (~660 words).',
      everyN: 7,
      passage: [
        'A good haircut can help a person feel confident, and barbers learn a lot before they cut the hair of a real customer. Their training usually takes many months.',
        'Most barbers start by going to barber school. In many places, a person needs a license to cut hair for pay. To get that license, they must spend many hours in training and then pass a test. The test often has a written part and a part where they cut hair.',
        'On the first days of barber school, the new barbers do not cut anyone\'s hair. They learn about the tools first. They learn how each tool works and how to hold it so it feels steady in the hand.',
        'Keeping tools clean is one of the first lessons. A barber cleans every comb and blade after each customer. They wipe down the chair and sweep up hair from the floor. Clean tools keep skin safe and help customers trust the shop.',
        'Next, the new barbers work on a model head. It is a fake head with real or fake hair on it. They can cut it again and again without hurting anyone. They learn to make clean lines and to blend short hair into longer hair.',
        'Clippers come with plastic guards that snap onto the blade. Each guard leaves the hair at a different length. A short guard cuts close to the skin, and a long guard leaves more hair. Barbers switch guards as they move up the head.',
        'One cut that every new barber works on is the fade. In a fade, the hair is very short near the ears and neck. It grows a little longer as it moves toward the top. A good fade has no hard lines, so the change looks smooth from every side.',
        'Learning the fade takes time. At first, beginning barbers often leave dark lines or uneven spots. Teachers watch closely and show them how to tilt the clippers and flick the wrist. With practice, the blend starts to look soft and even.',
        'After weeks of training, they begin to work on real customers. Many barber schools run a shop where people can get a cut for a low price. A teacher stays close and checks each cut before the customer leaves. This gives students a safe way to learn from real people.',
        'Cutting hair is only part of the job. A barber also has to talk with each customer. They ask what kind of cut the person wants and listen carefully. Some customers bring a picture of the style they like.',
        'Different kinds of hair need different care. Thick, curly hair may need a different comb than straight hair. Some hair is fine and soft, while other hair is coarse. A skilled barber learns to work with every kind of hair that sits in the chair.',
        'Barbers also learn to shave and shape beards. They use warm towels to soften the hair and a sharp blade to make a clean edge. This work takes a steady hand and a lot of care, because the skin on the face is thin.',
        'The new barbers learn about the business side too. They learn how to set prices, keep a schedule, and save money for new tools. Some barbers rent a chair in a shop, and others hope to open a shop of their own one day.',
        'After school ends, new barbers take the license test. They cut hair while a tester watches and checks their work. Once they pass, they can work in a shop.',
        'Even skilled barbers keep learning. Styles change over time, and customers ask for new looks. Many barbers watch videos and take short classes to learn new cuts.',
        'A barber shop is often a friendly place where people talk, laugh, and share news. For many barbers, that is the best part of the job. They get to use their hands, build a skill, and help people walk out feeling good.',
      ].join('\n\n'),
    },
    // 655 words, 86 blanks, FK 4.1, new form
    {
      id: 'hilo_first_paycheck',
      bandKey: 'hilo-6-12',
      form: 'K',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Making a Plan for Your First Paycheck',
      summary: 'Form K · Nonfiction passage about making a simple budget with a first paycheck (~660 words).',
      everyN: 7,
      passage: [
        'Getting a first paycheck feels great, and a simple plan can help you use that money well. Here is how to make one.',
        'When the check arrives, the amount is often smaller than people expected. That is because some money is taken out before you get paid. In many places, part of it goes to taxes, which help pay for roads, schools, and other public services. The pay statement shows how much was earned and how much was taken out.',
        'The money you actually take home is called net pay. This is the number to use when you make a plan. It is easy to plan with the bigger number by mistake, so it helps to read the pay statement carefully.',
        'Many employers can send pay straight into a bank account. Then the money arrives in the account instead of on paper. It is quick and convenient, and there is no paper check to lose.',
        'A plan for money is called a budget. A budget is just a list of where your money will go before you spend it. It does not have to be complicated. A notebook, a phone app, or a sheet of paper all work fine.',
        'The first step is to know what you must pay for. These are called needs. For a teen, needs might include a bus pass, fuel for a car, or a phone bill. Some teens also help their families pay for food or other costs at home.',
        'Next come wants. Wants are things that are nice to have but not required. New sneakers, clothes, snacks, and movies are all wants. There is nothing wrong with spending on wants, but it helps to set a limit.',
        'Saving is the third part of a good plan. Many people save a small part of every check, even if it is just a little. Over time, those small amounts can grow into a real amount of money.',
        'It helps to save for a clear goal. A goal might be a car, a trip, a laptop, or money for college. When you know what you are saving for, it is easier to skip purchases you do not really need.',
        'Another good goal is a safety fund. This is money set aside for surprises, like a broken phone screen or a flat tire. With a safety fund, a small problem does not turn into a big one.',
        'One simple way to start is to split each check into three parts. One part goes to needs, one part goes to savings, and one part goes to wants. You can choose how big each part is. The important thing is to decide before you start spending.',
        'Many young workers open a bank account to keep their money safe. Some banks let you set up a savings account next to an everyday account. You can move money into savings as soon as you get paid. That way, you are less likely to spend it by accident.',
        'Small spending can add up through the month. A snack here and a drink there may not seem like much. Together, those small buys can use up a large part of a paycheck. Tracking every purchase for a few weeks can show where the money really goes.',
        'Plans do not always work the first time. You might spend more than you intended, or an unexpected cost might appear. That is okay. The next paycheck is a chance to try again and fix the plan.',
        'It can also help to talk with someone you trust. A parent, a teacher, or another adult may share advice that worked for them. Many schools also have classes or clubs that teach people how to handle money.',
        'Learning to manage money takes practice, just like any other skill. The habits you build with your first paycheck can last for the rest of your life. A simple plan today can help you reach big goals later.',
      ].join('\n\n'),
    },
    // 659 words, 88 blanks, FK 3.7, new form
    {
      id: 'hilo_basketball_practice',
      bandKey: 'hilo-6-12',
      form: 'L',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Inside a Basketball Practice',
      summary: 'Form L · Nonfiction passage about how a basketball team practices (~660 words).',
      everyN: 7,
      passage: [
        'Fans see a basketball team on game night, but most of the real work happens at practice, often in an empty gym after school. That is where a team is really built.',
        'Practice usually starts with a warm up. Players jog around the court, then stretch their legs, arms, and backs. A good warm up loosens the muscles and helps prevent injuries. Some coaches play music to keep the energy high.',
        'Next, players work on footwork. They slide side to side with their knees bent and their hands up. They practice quick stops and sharp turns. Good footwork helps a player stay in front of the person they are guarding.',
        'Ball handling comes after that. Players dribble with one hand, then the other, and then switch back and forth. Some coaches have players dribble two balls at once. This helps players control the ball without looking down at it.',
        'Passing is just as important as dribbling. Players stand in lines and throw chest passes and bounce passes to each other. A good pass is quick, strong, and easy to catch. Coaches remind players to look at their teammate before they throw.',
        'Shooting drills take up a big part of practice. Players start close to the basket with simple layups. Then they move out and take longer shots from different spots on the floor.',
        'Free throws get special attention. A free throw is a shot from a line with no one guarding the shooter. It sounds easy, but it can be hard when the game is close and the crowd is loud. Many players follow the same steps before every free throw to stay calm.',
        'Defense is a big focus for most coaches. Players learn to keep their hands up and stay low. They practice boxing out, which means using their body to keep the other player away from a rebound. Good defense often wins games, even on nights when the team misses many shots.',
        'Coaches also teach plays. A play is a plan that tells each player where to move and when. The team goes over each play slowly at first. Then they run it at full speed until every player knows the steps well.',
        'Near the end of practice, the team often holds a scrimmage. A scrimmage is a practice game, with players split into two sides. It lets the coach see how well the team uses what they learned. The coach may stop the game to point out a good move or fix a mistake.',
        'Talking on the court is a skill too. Players warn each other about blocks, tell teammates where to stand, and cheer each other on. A quiet team can get confused fast. A team that talks well tends to play better together.',
        'Water breaks happen all during practice. Players drink often, because they lose a lot of water when they sweat. Coaches also watch for signs that someone is tired or hurt, and they let players rest when needed.',
        'Some teams watch videos of past games. The coach pauses the video to show what went right and what went wrong. Players can see mistakes they did not notice during the game. This helps them learn without even touching a ball.',
        'Good players also work on their game on their own time. They shoot at a park or near home on the weekend. Some stay after the rest of the team leaves to work on one shot they want to fix. A little extra work each day adds up over a long season.',
        'Practice ends with a cool down. Players walk, stretch again, and drink more water. The coach may talk about the next game and what the team needs to work on.',
        'Practice is not always exciting, and some drills are hard and tiring. But the work in the gym is what builds a strong team. When game night comes, players are ready because they have done the same moves many times before.',
      ].join('\n\n'),
    },
    // 657 words, 88 blanks, FK 3.8, new form
    {
      id: 'hilo_making_a_beat',
      bandKey: 'hilo-6-12',
      form: 'M',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'How Music Producers Make a Beat',
      summary: 'Form M · Nonfiction passage about building a song beat on a computer (~660 words).',
      everyN: 7,
      passage: [
        'Many of the songs you hear today start as a beat that someone built on a computer, often in a small room at home. Here is how a beat usually comes together.',
        'The person who makes a beat is called a producer. A producer uses a computer program to put sounds together. The program shows a grid on the screen. Each row holds one sound, and each box stands for a short moment in time.',
        'Most beats begin with drums. The kick drum makes a deep, low thump. The snare makes a sharp crack, like a hand slap on a table. A small cymbal called a hi hat makes a quick, light tick that keeps the beat moving forward.',
        'First, the beat maker picks a speed for the song. The speed is called the tempo. A slow tempo can make a song feel quiet or sad. A fast tempo can make it feel exciting and full of energy.',
        'Next, the producer clicks boxes on the grid to place each drum sound. Many beats put the kick on the first count and the snare on the second and fourth counts. The hi hat often fills in the spaces between. When the beat maker presses play, the pattern repeats over and over.',
        'A short section that repeats is called a loop. Most beats are built from loops that last just a few seconds. The artist can copy a loop many times to fill a whole song. Then they change little pieces here and there so the song does not get boring.',
        'After the drums, the beat maker adds a bass line. The bass plays low notes that you can sometimes feel in your chest. A good bass line follows the kick drum closely, so the two sound like one strong beat.',
        'Then comes the melody. The melody is the part of a song you might hum or whistle on the way home. Some artists play it on a small piano keyboard that plugs into the computer. Others click notes on the screen one at a time.',
        'Some artists use short clips of sound taken from other recordings. They often chop a clip into small parts and play the parts in a new order. If a clip comes from someone else\'s song, the artist should get permission to use it.',
        'Many artists also make their own sounds. They might record a hand clap, a door closing, or a family member talking. A strange sound can make a beat feel fresh and different from anything else.',
        'Once all the parts are in place, the producer works on the mix. Mixing means setting how loud each sound is. If the drums are too loud, they can drown out the melody. If the bass is too quiet, the song can feel weak and thin.',
        'Artists also place sounds from left to right. Some sounds come more from the left speaker and some from the right. This makes the beat feel wide and full when someone listens with both ears.',
        'Good speakers help a beat maker hear every little detail. Still, many artists check their beats on a phone or in a car. A beat that sounds good in all of those places is ready to share with other people.',
        'Making a beat takes patience. An artist might try many drum patterns before one feels right. They might save a beat and listen to it again a few days later.',
        'Many young producers start with a free program and a pair of headphones. They watch videos, copy beats they like for practice, and then try their own ideas. Over time, they learn what makes people want to nod their heads and move.',
        'In the end, a beat is a set of choices about sound and time. Each choice shapes how the song will make someone feel. With practice, anyone with a computer and a love of music can start making beats of their own.',
      ].join('\n\n'),
    },
    // 664 words, 90 blanks, FK 3.8, new form
    {
      id: 'hilo_family_meal',
      bandKey: 'hilo-6-12',
      form: 'N',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Cooking a Family Meal',
      summary: 'Form N · Nonfiction passage about cooking rice and beans for a family dinner (~660 words).',
      everyN: 7,
      passage: [
        'Rice and beans is a simple meal enjoyed by families in many parts of the world. It is also a great dish to learn to cook.',
        'Before cooking anything, a good cook washes their hands with soap and warm water. They clear space on the counter and get out the pots and tools they need. Then they gather every ingredient and read the whole recipe once before starting. Measuring cups and spoons help the cook use the right amounts. Having everything ready makes cooking calmer and safer.',
        'The beans come first, because they take the longest. Some cooks use dry beans, and others use beans from a can. Dry beans cost less, but they need more time. Many cooks soak them in a bowl of water overnight so they cook faster.',
        'Before soaking, the cook pours the dry beans onto a plate and looks them over. Occasionally, a small stone or a bad bean gets mixed in. The cook picks those out and then rinses the beans in a strainer.',
        'To cook soaked beans, the cook drains them and puts them in a large pot with fresh water. The water should cover the beans well, with room to spare. The pot comes to a boil, and then the cook reduces the heat. The beans simmer for a long time until they are tender all the way through.',
        'Canned beans are much faster. They are already cooked, so they only need to be heated. Many cooks drain and rinse them first. Then they warm them in a skillet with a little broth.',
        'Beans taste best with some flavor. Many cooks start by chopping an onion and a few cloves of garlic. Chopping takes care. The cook keeps their fingers curled under and cuts slowly on a cutting board that does not slide.',
        'The onion and garlic cook in a little oil until they are tender and fragrant. Then the beans go into the skillet, and the cook stirs gently. The cook adds salt and spices, like cumin or a little pepper.',
        'While the beans cook, it is time for the rice. Many cooks rinse the rice in cold water first. This washes away extra starch, so the rice does not get sticky.',
        'The rice goes into a pot with water and a pinch of salt. Many cooks use about twice as much water as rice, but different kinds of rice need different amounts. The pot comes to a boil, and then the cook reduces the heat and puts on a lid.',
        'Waiting is often the hard part of cooking rice. The lid should stay on so the steam can cook the rice evenly. When the water is gone, the cook turns off the heat and lets the rice rest for a few minutes. Then they fluff it with a fork.',
        'Safety in the kitchen matters the whole time. Pot handles should turn toward the back of the stove, so no one bumps them. Hot pots need oven mitts or a thick towel. A good cook also stays close and never leaves a hot stove alone.',
        'When everything is ready, the meal can be served. Some families put the rice and beans side by side on the plate. Others mix them together or spoon the beans over the rice. Fresh herbs or a squeeze of lime can add color.',
        'Cooking for a family is a way to share and take care of each other. Younger siblings can help rinse the rice or set the table. Older family members may share their own tips and family recipes.',
        'After dinner, the work is not quite done. Leftovers go into the fridge once they cool down. Dishes get washed, and the counter gets wiped clean. Many families take turns so everyone helps.',
        'Rice and beans is filling, low in cost, and easy to change. Once a young cook learns the basics, they can try new spices and make the dish their own. It may even become a family favorite.',
      ].join('\n\n'),
    },
    // 652 words, 87 blanks, FK 4.2, new form
    {
      id: 'hilo_animal_shelter',
      bandKey: 'hilo-6-12',
      form: 'O',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Volunteering at an Animal Shelter',
      summary: 'Form O · Nonfiction passage about helping out at an animal shelter (~650 words).',
      everyN: 7,
      passage: [
        'Many teens love animals, and an animal shelter is a great place to use that love to help. Shelters care for dogs and cats that need new homes.',
        'Most shelters have rules about who can volunteer. Some take teens on their own, while others ask younger helpers to come with a parent. New volunteers fill out a form and go to a short training. The training shows them how the shelter works and how to stay safe.',
        'Safety comes first, for people and for animals. Helpers learn to move slowly and speak in a calm voice. They learn to let a dog sniff a hand before they pet it. They also learn to wash their hands after each animal, so germs do not spread.',
        'A shelter can be a loud and busy place. Dogs bark when new people walk by, and some animals feel scared. A kind and patient helper can make a big change in how an animal feels.',
        'Much of the work is cleaning. Helpers scrub the dog pens, wash food bowls, and fold piles of towels. It is not the most fun part of the job, but it matters a lot. A clean space keeps animals healthy and makes the shelter nicer for visitors.',
        'Walking dogs is a favorite task for many helpers. Dogs that sit in a pen all day need to run, sniff, and play. A walk lets them burn off energy. After a good walk, a dog is often more calm when a family comes to meet it.',
        'Before a teen walks a dog alone, a staff member shows how to hold the leash. Some dogs pull hard, so the shelter may give them only to adults. Each dog has a card on its pen with notes about its needs. Good helpers read the card every time.',
        'Cats need help too. Some cats hide in the back of their cage when strangers come close. Helpers sit nearby, talk gently, and let the cat come to them. Over many visits, a shy cat may learn to trust people and enjoy being held.',
        'Some volunteers spend time just keeping animals company. They read a book out loud next to a kennel or play with a toy on a string. This quiet time helps animals get used to people. It also helps workers learn which pets are ready to go home.',
        'Helpers with other talents can help in other ways. Some take bright photos of each pet for the shelter website. Others write short notes that tell what makes each animal special. A good photo and a friendly note can help a pet find a family faster.',
        'Many shelters hold adoption events on weekends. Helpers set up tables, hand out papers, and answer simple questions. When they do not know an answer, they find a worker who does. They never promise that a family can take a pet home. Staff make that choice.',
        'Helping at a shelter can be hard sometimes. A helper may grow close to a dog, and then that dog leaves with a new family. Saying goodbye can feel sad, but it is also the best news a shelter can get. It means the animal finally has a home.',
        'The work teaches lessons that go far beyond pets. Volunteers learn to show up on time and to follow rules that keep everyone safe. They learn to work with adults and to be patient. These skills will be useful in many future jobs.',
        'Some teens find out that they want to work with animals for a living. They might think about a job at an animal hospital or a pet store. Others just enjoy the time and keep coming back. Either way, the animals are better off because they came.',
        'For anyone who loves animals, a shelter is a place to learn new things and to help. It is also a place to make a real difference.',
      ].join('\n\n'),
    },
    // 656 words, 89 blanks, FK 4.0, new form
    {
      id: 'hilo_new_school',
      bandKey: 'hilo-6-12',
      form: 'P',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Starting at a New School in a New Country',
      summary: 'Form P · Nonfiction passage about settling into a new school after moving from another country (~660 words).',
      everyN: 7,
      passage: [
        'Moving to a new country and starting at a new school is a big change. It can feel strange at first, but most students settle in with time.',
        'The first days can be full of new things. The building may be bigger than the old school, and the hallways may be crowded. Bells ring, and students rush to their next class. It is normal to feel lost or tired after the first week.',
        'A school map can help a lot. Many new students carry a copy of their schedule and a map in a pocket. They mark each room and plan the path from one class to the next. After a few days, they find the way without looking.',
        'Many schools give new students a buddy. The buddy is another student who shows them around and sits with them at lunch. A buddy can explain small things, like where to put a backpack or how the lunch line works. These small things can feel hard when everything is new.',
        'Learning a new language takes time. Some students already speak a little of the new language, and others are just starting. Many schools have classes that help students learn the language step by step. In these classes, students often meet others who are going through the same thing.',
        'It is fine to not understand every word. Students can watch what others do, ask a classmate, or ask the teacher to say it again. Many teachers write the main ideas on the board. A phone app that changes one language into another can also help with hard words.',
        'Each country has its own way of doing school. In some places, students stand when a teacher enters the room. In other places, students call teachers by their first names. A new student may need time to learn how things work in the new school.',
        'Asking for help is smart, not a sign of weakness. Teachers want to know when a student is confused. School counselors help students with schedules, classes, and feelings. Many schools also have staff who speak more than one language and can help families.',
        'Making friends can take a while. Clubs and sports teams are a good place to start, because students share an interest. A student who loves soccer, music, or art can find others who love it too. Playing on a team does not need many words at first.',
        'Lunch can feel like the hardest part of the day. It is not always easy to know where to sit. A new student can sit with a buddy or ask a classmate from a morning class. Saying hello and asking a simple question is a good way to start a talk.',
        'Feeling homesick is normal. A student may miss old friends, family members, and favorite foods. Calling or sending messages to old friends can help. So can talking with family at home about how the day went. These feelings often get smaller as the weeks go by.',
        'Students who move to a new country bring a lot with them. They often know more than one language and have seen another part of the world. They can share their food, music, and stories with new classmates. These things make a school a richer place for everyone.',
        'Keeping the home language is a good idea too. Speaking it with family keeps the family close. It is also a skill that can help in many jobs later on. Learning a new language does not mean letting go of the old one.',
        'Good days and hard days will both come. Some days, a student may feel sure and happy. Other days, the new place may feel like too much. Small successes, like finding a class alone or making a joke in the new language, are worth noticing.',
        'Over a few months, the new school starts to feel more like home. The hallways feel familiar, and many classmates become friends.',
      ].join('\n\n'),
    },
    // 657 words, 89 blanks, FK 3.9, new form
    {
      id: 'hilo_car_mechanic',
      bandKey: 'hilo-6-12',
      form: 'Q',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'How a Mechanic Finds the Problem',
      summary: 'Form Q · Nonfiction passage about how a mechanic figures out what is wrong with a car (~660 words).',
      everyN: 7,
      passage: [
        'When a car starts acting strange, a mechanic has to figure out what is wrong. Finding the problem is often the hardest part of the job.',
        'The work starts with a talk. The mechanic asks the driver what the car is doing and when it happens. Does the noise come when the car starts, when it turns, or when it stops? The more the driver can explain, the faster the mechanic can find the cause.',
        'Next, the mechanic may take the car for a short test drive. They listen for sounds and feel for shakes in the wheel or the seat. A squeal, a click, and a grinding sound can each point to a different part. Some problems only show up when the car is moving.',
        'Many cars today have a small computer inside. It watches the engine and many other parts while the car runs. When something goes wrong, the computer may turn on a warning light on the dashboard. It also saves a code that tells what kind of problem it found.',
        'Mechanics use a special tool to read these codes. They plug it into a port under the dashboard, and the tool shows the code on a screen. The code does not always name the broken part. Instead, it points the mechanic toward the area where the trouble is.',
        'After that, the mechanic starts testing. A good mechanic checks the simple things first. Is a wire loose, or is a hose cracked? Is the car low on oil or another fluid? A small and cheap fix may solve the whole problem.',
        'The eyes, ears, and nose are useful tools too. A puddle under the car may show a leak. A burning smell may come from oil dripping on a hot part. A sweet smell can mean that the liquid that cools the engine is leaking out.',
        'Mechanics also check the parts that wear out over time. Brakes slowly wear down each time a driver stops. Belts can crack, and tires can lose their grip. Worn brakes may squeak or take longer to stop the car.',
        'Sometimes the mechanic tests one part at a time. They may use a meter to check if power is moving through a wire. If one part works, they move to the next one. Step by step, they cross off each part that works until only the problem is left.',
        'Some problems are hard to find. A noise may come and go, or it may only happen on cold mornings. In those cases, the mechanic may keep the car for a day or two. They may also look up notes from other mechanics who fixed the same kind of car.',
        'Once they find the cause, they explain it to the driver. They tell what is broken, how much the fix will cost, and how long it will take. A good mechanic answers questions in plain words. The driver then decides whether to go ahead with the repair.',
        'After the repair, the mechanic tests the car again. They take it for another drive to make sure the problem is gone. If the warning light was on, they check that it stays off. Only then is the car ready to go home.',
        'Becoming a mechanic takes training and practice. Many learn in school classes or at a trade school. They study how engines, brakes, and electric parts work. They also learn on the job from mechanics with many years of practice.',
        'Cars keep changing, so mechanics keep learning too. More and more new cars run on electric power and have more computer parts than ever. Mechanics take classes to learn how to work on them safely. People who enjoy puzzles and working with their hands often love this job.',
        'In the end, a mechanic is a problem solver. They gather clues, test ideas, and find the answer one step at a time. Their careful work helps keep drivers safe on the road.',
      ].join('\n\n'),
    },
    // 659 words, 89 blanks, FK 3.9, new form
    {
      id: 'hilo_building_a_pc',
      bandKey: 'hilo-6-12',
      form: 'R',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Building Your Own Computer',
      summary: 'Form R · Nonfiction passage about choosing parts and putting a computer together (~660 words).',
      everyN: 7,
      passage: [
        'Some people buy a computer that is ready to use, but others build their own. Building one can sometimes save money, and it teaches a lot.',
        'The first step is to decide what the computer is for. A machine for school work and watching shows does not need costly parts. A machine for new games or video editing needs more power. Knowing the goal helps a builder pick the right parts and stay on budget.',
        'The main part is the large, flat board that everything plugs into, with slots and ports. The chip that does most of the thinking sits in a small square spot on this board. All the other parts must fit the board, so builders check this before they buy.',
        'Memory is another key part, because it holds the work the computer is doing right now. More of it lets a person keep many things open at once. It comes on thin sticks that snap into long slots on the board.',
        'A computer also needs a place to save files. A storage drive keeps photos, games, and school work even when the power is off. Many new drives are small and very fast. A fast drive helps the computer start up in just a few seconds.',
        'Gamers often add a graphics card. This card makes games and films look smooth and sharp. It can be one of the most costly parts in the whole build. For simple school work, the main chip can often handle pictures on its own.',
        'Every computer needs a power supply, which takes power from the wall and sends it to each part. A good power supply gives enough power for all the parts with some left over. A cheap one can fail and hurt other parts.',
        'All of these parts go inside a case. Cases come in many sizes, and some have clear sides so the parts show. The case needs room for every part and a good flow of air. Fans pull cool air in and push warm air out, so the parts do not get too hot.',
        'Before building, the builder clears a clean table with good light. They keep small screws in a cup so they do not get lost. They also touch a metal part of the case to get rid of static. A tiny spark of static can harm a part without anyone seeing it.',
        'Most builders start by putting the chip, the memory, and the drive on the board. The chip has a small mark that shows which way it goes. It should drop into place with no force at all. Pushing too hard can bend the tiny pins and ruin the part.',
        'Next, the board goes into the case and is held down with small screws. Then the power supply goes in, and the builder plugs cables into each part. Most cables only fit one way, which helps prevent mistakes. Keeping the wires neat helps air move through the case.',
        'Now comes the big moment. The builder connects a screen, a keyboard, and a mouse, and then presses the power button. If the fans spin and a picture shows on the screen, the build worked. If nothing happens, the builder checks each wire and part one at a time.',
        'After the first start, the computer still needs software. The builder puts the main program that runs it on the drive. Then they add small programs that help each part work with the rest. Last, they add the apps and games they want to use.',
        'Building a computer takes patience, and almost every builder makes a mistake at some point. Online guides and videos can help with each step. Many people find that the second build is much easier than the first.',
        'When the work is done, the builder has a computer that fits their needs. They also understand how it works inside. That makes it much easier to fix it or upgrade it later.',
      ].join('\n\n'),
    },
    // 658 words, 89 blanks, FK 3.9, new form
    {
      id: 'hilo_lifeguard',
      bandKey: 'hilo-6-12',
      form: 'S',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'A Day as a Lifeguard',
      summary: 'Form S · Nonfiction passage about the training and work of a pool lifeguard (~660 words).',
      everyN: 7,
      passage: [
        'A lifeguard at a pool has one main job, which is to keep swimmers safe. It is a fun summer job, but it is also a serious one.',
        'Before anyone can work as a lifeguard, they must pass a training course. The course is hard, and not everyone passes on the first try. Students must swim many laps without stopping. They must also tread water for a long time and pull a heavy weight up from the bottom of the deep end.',
        'The course teaches much more than swimming. Students learn how to reach a swimmer in trouble and bring them to the side safely. They practice how to help a person who has hurt their neck or back. They also learn first aid and how to help someone who has stopped breathing.',
        'Each work day starts before the pool opens. The guards check the water to make sure it is clean and safe. They look over the rescue gear, the first aid kit, and the phone. They also walk around the deck to look for broken tiles or anything that could trip a swimmer.',
        'When the gates open, each guard goes to a high chair or a spot by the water. Each guard has a zone, which is the part of the pool they must watch. They scan their zone again and again from one side to the other. They never read, look at a phone, or chat with friends while on duty.',
        'Watching water is harder than it looks. A swimmer in trouble often does not yell or wave. Instead, they may bob up and down with their head tipped back. A lifeguard learns to spot these quiet signs, because there may only be a few seconds to act.',
        'Guards also enforce the pool rules. They blow a whistle when someone runs on the wet deck or dives into the shallow end. They make sure young children who cannot swim well stay close to an adult. Most of the time, a calm reminder is all that is needed.',
        'The job can be hot and tiring. Guards sit in the sun for long hours, so they wear sunscreen, hats, and sunglasses. They drink plenty of water to stay alert. Shade and a cool drink help a guard keep their focus.',
        'To stay sharp, guards switch spots every so often. A guard may move from the high chair to a spot near the slide. Then they take a short break out of the sun. This change keeps their eyes fresh and their mind on the water.',
        'When a guard sees a swimmer in trouble, they act fast. They blow the whistle to signal the other guards and jump in with a rescue tube. They bring the swimmer to the edge, and other guards help lift them out. If the person needs more help, a guard calls for an ambulance.',
        'Real rescues do not happen every day. Most of the work is watching, helping, and stopping problems before they start. A guard who keeps the rules clear and watches closely may go all summer with no big rescue.',
        'Lifeguards practice often to keep their skills strong. Many pools hold drills where one guard pretends to be in trouble. The others must spot the problem and make the save. These drills help the team work together in a real emergency.',
        'At the end of the day, the guards clear the pool and check that everyone is out. They put away the gear. They also write down anything that happened, like a small cut or a swimmer who felt sick.',
        'Being a lifeguard teaches skills that last. Guards learn to stay calm, pay close attention, and act quickly. They learn to speak up and take charge when needed. These skills help in many jobs, from coaching to nursing.',
        'For teens who love the water, lifeguarding is a great summer job. They get to be outside while doing work that truly matters.',
      ].join('\n\n'),
    },
    // 655 words, 89 blanks, FK 3.8, new form
    {
      id: 'hilo_phone_video',
      bandKey: 'hilo-6-12',
      form: 'T',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Making a Short Video on Your Phone',
      summary: 'Form T · Nonfiction passage about planning, filming and editing a short video (~660 words).',
      everyN: 7,
      passage: [
        'Almost anyone with a phone can make a short video. A good video takes more than just hitting the record button, though.',
        'Every good one starts with a plan. The maker first thinks about the main idea and who will watch it. Is it meant to make people laugh, teach a skill, or tell a story? Knowing the goal helps the maker decide what to film.',
        'Next, many makers write a short list of each shot they want. Some draw simple boxes on paper, with a quick sketch of what each part will show. This is called a storyboard. It helps the maker remember every shot and keeps the video from going on too long.',
        'A short film does not need a big cast or a fancy set. A friend, a pet, or a little brother can be the star. What matters most is a clear and simple idea.',
        'Light changes how a video looks. Natural light from a window or from outside on a cloudy day often looks best. The person on camera should face the light, not stand with their back to it. If the light is behind them, their face may look dark.',
        'Holding the phone steady matters too. A shaky video can be hard to watch. Many people hold the phone with both hands and keep their arms close to their body. Others rest the phone on a stack of books or use a small stand.',
        'The way a person holds the phone changes the shape of the film. Holding it up and down makes a tall picture that fits well on a phone screen. Holding it on its side makes a wide picture that fits a computer or a big screen. The maker should pick one way and keep it for the whole film.',
        'Sound is just as important as the picture. People will stop watching if they cannot hear what someone is saying. The phone should be close to the person who is talking. It also helps to film in a quiet room, away from wind, traffic, and loud fans.',
        'Good makers film more than they need. They shoot each part a few times and from different angles. A close shot of a face can show feelings. A wide shot shows the whole room. Having extra clips gives more choices later.',
        'Editing turns the clips into a finished video. Most phones have a simple editing app, and many free apps can do even more. The maker puts the clips in order and cuts out the slow or boring parts. Short clips that move along keep people watching.',
        'Music and words can make a film stronger. Many apps let the maker add music that is free to use. It is not fair to use a song that belongs to someone else without permission. Captions help people who watch with the sound off. They also help people who have trouble hearing.',
        'Before sharing, the maker should watch the whole video from start to finish. They look for mistakes, check the sound, and make sure it is not too long. It also helps to show it to a friend first. A friend may notice something the maker missed.',
        'Makers should also think about privacy. They should ask people before filming them and before sharing a video that shows them. They should not show a home address, a school name, or other private details. Once a video is posted online, it can be hard to remove.',
        'Like any skill, making videos gets easier with practice. The first few may feel rough, and that is fine. Each new one teaches something about light, sound, or how long each part should last. Many people who now make videos for work started out with just a phone.',
        'A short phone video can share a story, teach something new, or make a friend smile. With a clear plan and a little care, it can look great too.',
      ].join('\n\n'),
    },
    // 659 words, 87 blanks, FK 4.1, new form
    {
      id: 'hilo_job_interview',
      bandKey: 'hilo-6-12',
      form: 'U',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Getting Ready for a Job Interview',
      summary: 'Form U · Nonfiction passage about preparing for and doing well in a job interview (~660 words).',
      everyN: 7,
      passage: [
        'A job interview is a meeting where a manager asks questions to see if a person is right for a job. Most people feel nervous before one.',
        'A good first step is to learn about the place. A person can look it up online or visit as a customer. Then it is easier to talk about the job.',
        'It also helps to read the job post again. The post lists the tasks and the skills the employer wants. A person can think of times they used those skills at school, at home, or as a volunteer. Real stories like these make strong answers.',
        'Many interviews use the same kinds of questions. The manager may ask why the person wants the job. They may ask about a time the person fixed a problem or worked in a group. Practicing answers out loud with a friend builds confidence.',
        'A good answer is clear and not too long. One simple plan is to tell what the problem was, what the person did, and how it turned out. A student might talk about helping a club finish a big project on time. Short, true stories are easy to tell and easy to remember.',
        'Some questions are harder. The manager may ask about something the person is not good at yet. A good answer names a real thing and the steps the person is taking to get better. Honest answers build trust.',
        'The day before, a person should plan what to wear. Clothes should be clean, neat, and a little nicer than the uniform workers wear. A plain shirt and plain pants are fine for most first jobs.',
        'It is also smart to plan the trip. A person can check the address and the bus times the night before. Getting there a few minutes early gives time to calm down and find the right room. Showing up late can give the employer a poor impression.',
        'A few things are good to bring. One is a resume, which is a short page that lists school, skills, and past work. A pen and a small notebook help too. The employer may share details about pay or hours. Phones should be turned off and put away.',
        'When the person meets the manager, they can smile, look the manager in the eye, and say hello in a clear voice. In many places, people shake hands, but a polite greeting is always fine. Sitting up straight shows interest.',
        'During the meeting, listening is as important as talking. If a question is not clear, it is fine to ask the employer to repeat it. It is also fine to stop and think for a moment before answering. Calm answers sound better than rushed ones.',
        'Many people who are still learning a new language worry about how they speak. But many employers want workers who speak two languages. A person can speak slowly and use simple words. Being kind and honest counts more than perfect grammar.',
        'Near the end, the manager often asks if the person has any questions. It is good to have one or two ready. A person might ask what a normal day is like on the job. Good questions show real interest. Before leaving, the person should thank the manager.',
        'Later that day, many people send a short thank you note by email. It can be just a few lines long. The note thanks the manager again and says the person still wants the job. This small step helps the employer remember them.',
        'Sometimes the answer is no, and that is part of looking for work. Most people go to several interviews before they get a job. Each one is practice, and each one makes the next one easier. Thinking about what went well helps a person grow.',
        'Getting ready for an interview takes time and effort. But the skills people learn will help them for years. They learn to speak clearly and tell their own story.',
      ].join('\n\n'),
    },
    // 663 words, 89 blanks, FK 4.0, new form
    {
      id: 'hilo_designing_shirt',
      bandKey: 'hilo-6-12',
      form: 'V',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'How a Shirt Is Designed and Made',
      summary: 'Form V · Nonfiction passage about how clothing designers turn an idea into a shirt (~660 words).',
      everyN: 7,
      passage: [
        'Every shirt in a store started as an idea in the mind of a clothing designer. A designer is a person who plans how clothes will look and fit.',
        'Designers find ideas in many places. They look at art, nature, music, and what people wear on the street. They also think about who will buy the shirt. A shirt for runners needs to be light and cool, while a work shirt needs to be strong.',
        'Next, the designer makes a sketch. A sketch is a quick drawing of the shirt from the front and the back. Some designers draw with a pencil, and others use a tablet. They try many different ideas, changing the collar, the sleeves, or the pockets.',
        'Color is a big choice, so the designer picks one big color and sometimes a second color for small details. Many designers make a board with pictures, bits of cloth, and paint chips. The board helps the whole team see the same idea.',
        'Then the designer chooses the fabric, which is the cloth the shirt is made from. Cotton is soft and lets air pass through, so it feels cool. Some cloth can stretch, and some dries fast after sweat. The designer touches and tests many kinds before picking one.',
        'A drawing is not enough to build a real shirt. A pattern maker turns the sketch into flat paper shapes. There is a shape for the front, the back, each sleeve, and the collar. When these pieces are sewn together, they form the shirt.',
        'The first real shirt is called a sample. A sewing worker cuts the cloth using the pattern and stitches the pieces together. The sample shows if the idea works in real life. Often, a shirt looks great in a drawing but feels wrong when worn.',
        'Next comes the fitting. A person tries on the sample, and the team checks how it hangs, how the arms move, and if the neck feels right. They mark changes with pins or chalk, and the pattern maker fixes the paper shapes.',
        'These steps may repeat several times. Each new test shirt gets a little closer to the goal. When the team is happy, the shirt is ready to be made in large numbers.',
        'People come in many shapes and sizes, so one pattern is not enough. The pattern maker makes the shapes bigger and smaller for each size. Clothing makers call this step grading. It keeps the shirt looking the same on a small person and a large person.',
        'Now the shirt is ready for a factory. Workers stack many sheets of fabric on a long table. A machine or a sharp blade cuts through all of them at once, using the pattern as a guide. This saves time and keeps every piece the same.',
        'Sewing happens in steps. One worker may sew the shoulders, while another adds the sleeves. Someone else attaches the collar or the buttons. The shirt moves from station to station until it is whole.',
        'If the shirt has a picture or words on it, they are added with ink or thread. Some prints are pressed on with heat. Others are sewn in with colored thread by a machine. This kind of sewn picture is called embroidery.',
        'Before shipping, workers check each shirt with care. They look for loose threads, crooked seams, and spots. A tag is sewn inside with the size and care steps, like how to wash and dry the shirt. Then the shirts are folded, packed in boxes, and sent to stores.',
        'Many designers now think about the planet too. Making clothes uses a lot of water and power. Some companies make fabric from used materials. Others make shirts that last longer. Buying fewer, better shirts can also help.',
        'The whole process can take many months. It brings together artists, pattern makers, sewing workers, and many others. The next time you pull on a shirt, you can think about every step it took to reach you.',
      ].join('\n\n'),
    },
    // 660 words, 91 blanks, FK 3.9, new form
    {
      id: 'hilo_flat_tire',
      bandKey: 'hilo-6-12',
      form: 'W',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Fixing a Flat Bike Tire',
      summary: 'Form W · Nonfiction passage about finding and patching a hole in a bike tire (~660 words).',
      everyN: 7,
      passage: [
        'A flat tire can quickly end a bicycle ride. Fortunately, most flats are easy to repair with a few simple tools.',
        'Most bicycle tires have two different parts. The outside part is the tire, which is made of thick rubber and touches the road. Inside the tire is a thin rubber tube that holds the air. When something sharp makes a hole in the tube, the air escapes and the tire becomes flat.',
        'Before starting, it is important to gather the right tools. A patch kit usually has small rubber patches, a tiny tube of glue, and a piece of sandpaper. Tire levers are flat plastic tools with a curved end. A pump is also needed.',
        'The first job is to remove the wheel from the bicycle. On many bicycles, the brake must be opened so the tire can slip past it. Some wheels have a lever in the center that opens with a pull. Others are held on with nuts that need a wrench.',
        'The back wheel takes extra attention because of the chain. First, move the chain to the smallest gear in the back. Then the wheel can slide out of the frame more easily.',
        'Next, let out any air that remains in the tube. Then push a tire lever under the edge of the tire and pull it over the rim. Hook that lever onto a spoke to hold it. Slide a second lever along the rim until one side of the tire comes off.',
        'Now the tube can be pulled out. Start across from the valve, which is the small metal stem where air goes in. Carefully pull the tube free all the way around, then remove the valve from the rim last.',
        'Finding the hole is the next step. Pump some air into the tube and listen for a quiet hiss. Move the tube near your face, since skin can feel a tiny stream of air. If the hole is still hard to find, dip the tube in a bowl of water and watch for bubbles.',
        'After finding the hole, mark it with a pen or keep a finger on it. The spot around the hole needs to be rough and clean. Rub it with the sandpaper until the shiny surface becomes dull.',
        'Spread a thin layer of glue over the spot, slightly wider than the patch. Wait a few minutes until the glue no longer looks wet. Then peel the patch from its backing and press it down strongly. Hold it in place for a minute so it sticks well.',
        'Before putting the tube back, check the tire itself. Run your fingers along the inside. A tiny piece of glass, a thorn, or a small wire may still be stuck there. If it is not removed, it will likely make another hole.',
        'To put everything back together, add enough air to give the tube a round shape. Push the valve through the rim and tuck the tube inside the tire. Then use your thumbs to press the edge of the tire over the rim. Avoid using the levers here, because they can pinch the tube.',
        'Once the tire is in place, check both sides. The tube should not be showing anywhere. Then pump the tire to the correct pressure. The number is printed on the side of most tires.',
        'Return the wheel to the bicycle and fasten it tightly. Close the brake if you opened it, and spin the wheel to make sure it turns freely. Test the brakes several times before riding.',
        'Many flats can be prevented. Tires without enough air become flat more often, so check them every week or two. Some riders carry an extra tube, so they can change it quickly and patch the old one at home.',
        'Fixing a flat tire is a useful skill. It saves money, and it means a rider can get home without help. With practice, the whole repair takes less than half an hour.',
      ].join('\n\n'),
    },
    // 661 words, 89 blanks, FK 3.8, new form
    {
      id: 'hilo_school_band',
      bandKey: 'hilo-6-12',
      form: 'X',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Playing in the School Band',
      summary: 'Form X · Nonfiction passage about learning an instrument and playing with a band (~660 words).',
      everyN: 7,
      passage: [
        'Joining the school band is a way to learn music and make friends at the same time. Many students begin with no music lessons.',
        'The first big choice is what to play. Some players blow air through a long tube with keys, like a flute or a clarinet. Others play a metal horn, like a trumpet or a tuba. Drummers play drums, bells, and other things that are hit.',
        'Each group makes sound in a different way. On a clarinet, the player blows past a thin, flat strip called a reed, and the reed shakes very fast. On a trumpet, the player presses their lips together and buzzes them into a small cup. On a drum, the sound comes from hitting a tight skin with a stick.',
        'Many band teachers let new students try a few choices before they pick. Some are easier for beginners. Some fit a smaller or a larger body better. The best choice is often the one that sounds exciting to the player.',
        'The first weeks can feel slow. New players learn how to hold the instrument, how to sit up straight, and how to breathe. Strong, steady air makes a strong, steady sound.',
        'Next, players learn to read music. Music is written on five lines, and each note sits on a line or in a space. Where a note sits shows how high or low it is. The shape of the note shows how long to hold it.',
        'Rhythm is just as important as the notes. Rhythm is the mix of long and short sounds in a song. Most music has a steady beat, like the beat of a heart. Band students often tap their feet or count out loud to stay with the beat.',
        'Practice at home is where most of the learning happens. A short practice every day works better than one long practice each week. Many teachers say to start with long, easy notes to warm up. Then players work on scales, which are notes played in order going up and down.',
        'It is normal to sound rough at first. Squeaks and missed notes happen to everyone in the beginning. With steady practice, the sound gets smoother and fuller.',
        'In band class, everyone plays together. Students sit in groups, with each kind of horn or drum in its own place. The band leader stands in front and moves their hands or a thin stick. This shows the beat and tells the band when to play louder or softer.',
        'Before playing, the band tunes. One player plays a single note, and the others match it. Instruments can drift a little out of tune when they are cold or warm. Tuning helps the whole band sound clear and together.',
        'Playing in a band is a lesson in listening. Each player has to hear the others while they play. Sometimes the flutes play the main tune, and the tubas play a low part under it. A good player knows when to play louder and when to play softly so others can be heard.',
        'Working as a team matters too. If one person rushes, the band loses the beat. If one person skips practice, the whole group sounds weaker. Band members learn to depend on each other and to arrive ready.',
        'Most bands play a few shows each year for family and friends. Before a show, the band practices the same songs many times. Feeling a little nervous on stage is normal, and that feeling often helps players pay close attention.',
        'Every player needs to take care of the instrument. Players wipe off water and spit after each use. Reeds, keys, and other parts need care so they keep working well. A clean instrument sounds better and lasts longer.',
        'Band can teach lessons that reach past music. Students learn to be patient, to practice often, and to work as a team. Some keep playing for the rest of their lives, while others remember the friends they made.',
      ].join('\n\n'),
    },
    // 659 words, 89 blanks, FK 3.8, new form
    {
      id: 'hilo_esports_team',
      bandKey: 'hilo-6-12',
      form: 'Y',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'How an Esports Team Practices',
      summary: 'Form Y · Nonfiction passage about how competitive gaming teams train and work together (~660 words).',
      everyN: 7,
      passage: [
        'Esports are video game contests where teams play each other, sometimes in a big arena. The best teams train as hard as any sports team.',
        'Most teams have a small group of players who play together in each match. Many teams also have a few extra players who can step in. A coach helps plan how the team will play. Some teams also have a person who studies numbers and past games to find what works.',
        'Each player usually has a job on the team. In many team games, one player leads the attack, while another protects the others. Someone may also make the big decisions during a match. Knowing one job well lets a player become really good at it.',
        'A normal practice day often starts with a warm up. Players may spend some time on simple drills to make their hands faster and their aim better. A runner gets ready before a race, and a gamer does the same thing before a match.',
        'Next, the team often plays test matches with other teams. These games are not part of any contest. They let both teams try a new strategy and fix mistakes.',
        'Talking is one of the biggest parts of team play. During a match, players wear headsets so they can hear and talk. They use short, clear words. They share where the other team is and what they will do next. Good teams keep their talk very short in the middle of a fight, since there is no time for long talks.',
        'After practice, many teams watch videos of their own games. The coach stops the video at the big moments. The team talks about what went well and what went wrong. Seeing a mistake on a screen can help a player learn from it.',
        'Teams also study their opponents, which are the teams they will play next. They watch how those teams like to move, attack, and protect each other. Then they make plans to stop them. This kind of study can take many hours each week.',
        'The games change over time, too. Game makers often update their games. This can make some characters stronger or weaker. Teams have to learn the changes fast and fix their plans.',
        'Being a good teammate matters as much as being a strong player. Players need to stay calm and focus when a match goes badly. The best teams give kind but honest advice and then get ready for the next round.',
        'Sitting for long hours can be hard on the body. Many teams take short breaks every hour to stand, walk, and stretch. Players rest their eyes by looking at an object far away. Moving the hands and wrists can help stop pain from too many clicks.',
        'Sleep is another big part of training. Tired players react slowly and lose focus. Many coaches set a bedtime for the team, most of all before a big match. Some teams also go for runs to help players keep their energy.',
        'On the day of a big match, teams use the plans they know best. They warm up and check that their gear works. Then the players sit down, put on their headsets, and start to play.',
        'Many schools now have gaming clubs and teams. Students meet after class and play other schools over the web. These clubs often teach lessons that reach past gaming, like how to plan, how to communicate, and how to speak up in a group.',
        'Gaming can also lead to more than one kind of job. Teams need coaches, video editors, and people who run large events. Some people describe matches live for an audience, the same way people do for other sports.',
        'Like any sport, esports takes time and hard work. The players who get better the most are not always the ones who play the longest. They are the ones who practice with a goal, learn from mistakes, and work well with their team.',
      ].join('\n\n'),
    },
    // 664 words, 90 blanks, FK 4.0, new form
    {
      id: 'hilo_community_garden',
      bandKey: 'hilo-6-12',
      form: 'Z',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Growing Food in a Community Garden',
      summary: 'Form Z · Nonfiction passage about growing vegetables in a shared neighborhood garden (~660 words).',
      everyN: 7,
      passage: [
        'A community garden is a shared piece of land where neighbors grow their own food together. Many cities have these gardens on empty lots or near schools. People of all ages come to plant, water, and pick fresh vegetables.',
        'Most community gardens are split into small plots. A plot is a patch of ground that one person or family takes care of. Some gardens also have raised beds, which are big wooden boxes filled with soil. Raised beds are easy to reach, and they help the soil stay loose and warm.',
        'To get a plot, people usually sign up with the group that runs the garden. Some gardens ask for a small fee each year. The money pays for water, tools, and repairs. In return, each gardener agrees to follow the garden rules and keep the plot neat.',
        'Before anything goes in the ground, gardeners need to plan. They think about how much sun each spot gets. Many vegetables need a lot of direct sun each day. Tall plants should not be put where they will block the sun from the small plants next to them.',
        'Next comes the soil. Good soil is dark, soft, and full of nutrients, which are the things plants need to grow. People mix in compost to make it rich. Compost is made from old leaves, grass, and food scraps that break down over time. Many of these gardens keep a compost bin that everyone can use.',
        'Now it is time to plant. Some crops start from seeds pushed right into the dirt. Others start as small plants called seedlings. Gardeners dig a hole, set the seedling inside, and press the soil around it. Then they water it well.',
        'Water is one of the biggest jobs in any garden. Young plants need water often, but too much can rot the roots. The best time to water is early in the morning, before the day gets hot. People often take turns, so no plot dries out when someone is away.',
        'Weeds are plants that grow where you do not want them. They take water and food from the soil that your vegetables need. Gardeners pull weeds by hand or cover the ground with straw. The straw keeps weeds down and helps the soil hold water.',
        'Insects are part of every garden, and not all of them are bad. Bees carry pollen from flower to flower, which helps plants make fruit. Ladybugs eat tiny bugs that chew on leaves. Many gardeners plant flowers near their vegetables to bring in these helpful insects.',
        'After weeks of care, the plants are ready to pick. This step is called the harvest. Tomatoes turn red, beans grow long, and lettuce fills out with fresh leaves. Picking often can help some plants keep making more food.',
        'Sometimes a garden grows more food than one family can eat. Many gardeners share their extra crops with neighbors. Some gardens give food to a local pantry that helps people in need. Sharing the food you grow is a big part of what makes a community garden feel so good to be in.',
        'A community garden is also a place to learn. Older gardeners often teach new ones how to plant and care for crops. Students may visit to see how food grows from a seed. People who do not speak the same language can still work next to each other and share tips.',
        'When the cold months come, the garden slows down. Gardeners pull out old plants and add compost to the beds. Some plant special crops that cover the soil and keep it healthy until spring. The tools are cleaned and put away in a shed until it is time to plant again.',
        'Working in a garden can help you feel calm. You spend time outside, move your body, and watch something grow because of your work. You also get to know the people who live near you. A small plot of land can bring a neighborhood closer.',
      ].join('\n\n'),
    },
    // 664 words, 89 blanks, FK 4.0, new form
    {
      id: 'hilo_exam_prep',
      bandKey: 'hilo-6-12',
      form: 'AA',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Getting Ready for a Big Exam',
      summary: 'Form AA · Nonfiction passage about planning and studying for a big exam (~660 words).',
      everyN: 7,
      passage: [
        'A big exam can feel stressful, but a good plan can make it much easier to handle. An exam is a long test that covers a large amount of material from a class. Getting ready for one starts weeks before the test day.',
        'The first step is to find out what the exam will cover. Ask your teacher which topics will be on the test and what kind of questions to expect. Look at your class notes, your homework, and any old quizzes from the unit. These show you what the teacher thinks is most important.',
        'Next, look at a calendar and count the days until the exam. Pick a few times each week when you can study. Short study times spread over many days work better than one long night. Your brain needs time to store new facts so you can find them later.',
        'It helps to make a study schedule. A schedule is a plan that shows what you will study and when. You might review one topic on the first day and a different topic on the next day. Writing the plan down makes it easier to follow it.',
        'Where you study matters too. Find a quiet place with good light and a clear table. Put your phone in another room or turn off the sound. Even a short message can take your attention away from your work.',
        'Reading your notes again is a start, but it is not the best way to learn. A better way is to test yourself. Cover your notes and try to explain an idea out loud. Then check to see what you got right and what you missed.',
        'Flash cards are a simple way to test yourself. Write a question or a vocabulary word on one side of a card, and write the answer on the other side. Go through the cards and put the ones you miss in a separate pile to practice again.',
        'Some students like to study with a friend or a small group. You can quiz each other and explain hard ideas in your own words. Teaching someone else is a great way to check if you really understand. Just make sure the group stays focused on the work.',
        'If something does not make sense, ask for help early. Your teacher may have extra time before or after class. A classmate or a tutor, who is a person trained to help students learn, can also help. Waiting until the night before leaves no time to fix the problem.',
        'Taking care of your body is part of getting ready. Try to get enough sleep, especially in the days before the exam. Sleep helps your brain hold on to what you learned. Eat regular meals and drink water so you have energy to think.',
        'The night before the test, pack what you need. You may need pencils, an eraser, a calculator, or your student card. Look over your notes one last time, but do not try to learn everything new. Go to bed at a normal time.',
        'On the day of the exam, get to class a little early. Take a few slow, deep breaths if you feel nervous. When you get the test, read the directions with care. Look over the whole test so you know how much time to spend on each part.',
        'Start with the questions you know well, because this builds your confidence and saves time. If a question is hard, mark it and come back later. Before you hand in the test, check that you answered every question.',
        'After the exam, take time to think about how it went. What did you study that helped the most? What would you do differently next time? Each big test teaches you something about how you learn best.',
        'Feeling a little nervous before a big test is normal. It shows that you care about doing well. With a clear plan and steady work, you can walk into the room feeling ready.',
      ].join('\n\n'),
    },
    // 664 words, 88 blanks, FK 3.9, new form
    {
      id: 'hilo_painting_mural',
      bandKey: 'hilo-6-12',
      form: 'BB',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'How a Mural Gets Painted',
      summary: 'Form BB · Nonfiction passage about planning and painting a large wall mural (~660 words).',
      everyN: 7,
      passage: [
        'A mural is a large painting made right on a wall, and it can change the whole look of a street. Some murals cover the side of a tall building. Others brighten a school hallway, a park wall, or the inside of a library.',
        'Every big wall painting starts with an idea. The artist thinks about who will see the wall and what the place means to them. Many artists talk with people who live or work nearby. They ask what stories, colors, or symbols matter to the neighborhood.',
        'Next, the artist makes a design. A design is a small drawing that shows what the finished mural will look like. The artist may sketch it on paper or make it on a tablet. Often the drawing is shared with the owner of the wall and the community. People may ask for changes before the plan is set.',
        'Before any paint goes on, the artist needs permission. The owner of the wall must agree to the plan. In many towns, the artist also needs approval from the local government. Getting these steps done early keeps the project from being stopped later.',
        'Then it is time to get the wall ready. This step is very important. Workers wash away dirt and scrape off any loose or peeling paint. If the wall has cracks, they fill them in. A clean, smooth wall helps the paint last much longer.',
        'After the wall is clean, it gets a coat of primer. Primer is a base layer of paint that helps the colors stick. It also protects the wall from water. This base coat must dry fully before the next step can begin.',
        'Now the artist has to move the small drawing to the huge wall. One good way is to use a grid. The artist draws a grid of squares over the drawing. Then they draw a larger grid of squares on the wall with chalk. They copy each small square into the matching big square, one at a time.',
        'Some artists use a projector at night instead. A projector shines the picture on the wall so the artist can trace the lines. Other artists are skilled enough to draw the outline by hand. Each method helps the shapes come out the right size.',
        'Painting on a wall takes the right supplies. Artists use strong outdoor paint that can handle sun and rain. They use brushes of many sizes and rollers for wide spaces.',
        'Big walls often need special equipment. A painter may stand on a ladder, a scaffold, or a lift. A scaffold is a metal frame with boards to stand on. To stay safe up high, many painters wear a safety harness and work with a partner.',
        'Most artists paint the big blocks of color first, like the sky or the background. Then they add the large shapes. Small details come last, such as faces, shadows, and bright highlights. The artist often steps back to look at the whole wall and make sure the parts fit together.',
        'Many murals are painted by a team. A lead artist may guide a group of helpers, including students and neighbors. Each person might paint one section. Working together helps people feel proud of the wall they made.',
        'When the paint is dry, the wall gets a clear top coat. This coat protects the colors from sunlight, rain, and dirt. It can also make it easier to clean off marks later. Some walls get a new top coat every few years.',
        'The work can take a few days or many weeks. The time depends on the size of the wall, the weather, and how detailed the picture is. Hot sun, rain, or strong wind can also slow the work down.',
        'When it is finished, the mural belongs to everyone who walks by. It can tell the history of a place or celebrate the people who live there. A blank wall becomes something people stop to look at, talk about, and remember.',
      ].join('\n\n'),
    },
    // 662 words, 90 blanks, FK 3.7, new form
    {
      id: 'hilo_martial_arts',
      bandKey: 'hilo-6-12',
      form: 'CC',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Inside a Martial Arts Class',
      summary: 'Form CC · Nonfiction passage about what students learn in a martial arts class (~660 words).',
      everyN: 7,
      passage: [
        'Martial arts are ways of moving and defending yourself that people have studied for hundreds of years. Many teens join a martial arts class to get strong and fit. They also learn to stay calm and focus.',
        'There are many kinds of martial arts, and they come from many parts of the world. Some kinds teach kicks and strikes with the hands. Others teach throws, holds, and ways to get free from a grab. Each style has its own moves and rules.',
        'Most classes take place in a big room with soft mats on the floor. The mats protect students when they fall or roll. Students often wear a simple uniform made of thick cloth. A belt is tied around the waist to hold the jacket closed.',
        'In many schools, the color of the belt shows how much a person has learned. New students often start with a white belt. As they get better, they can take a test to earn a new color. A black belt is often a sign of many years of hard work.',
        'Respect is a big part of every class. In many schools, people bow when they enter the room and when they face a partner. A bow is a short bend at the waist that shows respect. Students listen closely to the teacher and wait their turn.',
        'Class most often starts with a warm up. Students jog, stretch, and do easy exercises to get their muscles ready. A good warm up helps prevent injuries, which means it helps keep people from getting hurt. It also makes the heart beat faster and gets the mind ready to learn.',
        'Next, the teacher shows a new move. It might be a kick, a block, or a way to fall the right way. The teacher breaks the move into small steps. Students copy each step slowly, then practice until it feels smooth.',
        'Learning to fall is one of the first skills taught in many classes. It may sound strange, but it is very useful. You learn to roll and spread out the force of the fall across your body. This can keep you from getting hurt, even outside of class.',
        'Many classes use pads and targets. One partner holds a pad, and the other student kicks it. This lets students practice with power without hurting anyone. Then the partners switch places so both get a turn.',
        'Some kinds of martial arts teach forms. A form is a set of moves done in a certain order, almost like a dance. Students practice forms alone to build balance, memory, and control. The goal is to make every move clean and sharp.',
        'As they grow, students may try sparring, which is a practice match with a partner. Both people wear safety gear, such as helmets and pads. A teacher watches closely and sets clear rules to keep everyone safe. The goal is to learn and get better, not to win.',
        'A good class teaches more than moves. You learn patience, because new skills take time to master. You also learn self control, which means you choose how to act even when you feel upset. Many teachers say the most important lesson is to stay out of fights whenever you can.',
        'This kind of class can also build confidence. As you improve, you see that your hard work makes a real difference. You feel proud when you can do a move that once felt hard. That feeling can help you at school, in sports, and at work.',
        'At the end of class, the group often cools down with slow stretches. They may sit quietly for a short time to rest and breathe. Then they bow again to thank the teacher and their partners.',
        'Anyone can start a martial arts class, even with no experience at all. You do not need to be strong or fast on the first day. What matters is that you show up, try your best, and treat others with respect.',
      ].join('\n\n'),
    },
    // 661 words, 90 blanks, FK 4.1, new form
    {
      id: 'hilo_riding_the_bus',
      bandKey: 'hilo-6-12',
      form: 'DD',
      canonicalId: 'maze-reading-hilo-6-12',
      gradeBand: 'Grades 6-12, easier reading',
      title: 'Getting Around Town by Bus',
      summary: 'Form DD · Nonfiction passage about planning a trip and riding the city bus (~660 words).',
      everyN: 7,
      passage: [
        'Riding the city bus is a cheap and simple way to get around town without a car. The bus is one kind of public transportation, which means it is open to everyone who pays. With some planning, you can reach school, work, and stores on your own.',
        'A city bus follows a set path called a route. Each route has a number or a name, and it stops at the same places every trip. These places are called bus stops. Most stops have a sign, and some have a bench or a small shelter from the rain.',
        'Before you ride, plan your trip. First, decide on your starting point and your destination, which is the place you want to go. Then find a route that connects those two locations. Many cities have a map of every route on their website or at the central station.',
        'Phones can make planning much easier. A map app can show you which bus to take, where to board, and where to exit. It can also tell you how long the trip will take. Some apps show where the bus is right now, so you know if it is late.',
        'Next, look at the schedule. A schedule is a chart that shows what time the bus comes to each stop. Buses come often during busy hours and less often at night or on weekends. Arrive at the stop a few minutes early, because buses do not wait long.',
        'You also need to know how to pay. The price of a ride is called the fare. In some cities, you pay with coins or bills when you get on, so it helps to have the exact amount. Other cities use a plastic card that you tap on an electronic reader. Many places offer lower fares for students, so ask about a student pass.',
        'Sometimes one bus will not take you all the way. You may need to transfer, which means getting off one bus and getting on another. A transfer is often free or costs less if you make it within a set amount of time. Plan where you will switch so you do not get confused.',
        'When the bus comes, check the sign on the front. It displays the route number and the final stop on the route. Make sure it is the correct bus before you step on. Let other passengers get off first.',
        'Once you are on board, find a seat or hold a pole or strap. Some seats near the front are reserved for older passengers and people with disabilities. If someone needs one of those seats, politely offer yours. Many buses also have a ramp or a lift for passengers who use wheelchairs.',
        'Polite behavior helps everyone have a better ride. Keep your backpack on your lap or at your feet, not on an empty seat. Use headphones if you want to listen to music. Speak quietly, and keep the bus clean.',
        'Watch the street signs as the bus travels, or follow along on your phone. Many buses display the name of the next stop on a screen or announce it out loud. When your stop is approaching, pull the cord or press the button to signal the driver.',
        'Wait until the bus comes to a complete stop before you stand up. Get off through the door the driver tells you to use. Then wait for the bus to leave, and look both ways before crossing the street.',
        'Safety matters on any trip. Tell a family member where you are traveling and when you expect to return. Stay in bright, busy places at night. If you ever feel unsure, you can ask the driver for help.',
        'Riding the bus takes practice at first, but it becomes easier every time. You learn the routes, the times, and the best places to sit. Soon you will be able to plan your own trips with confidence. The bus can help you discover your whole community.',
      ].join('\n\n'),
    },
  ];

  // Standard 2-item warm-up sentence used before the 3-minute clock in Check mode.
  var WARMUP_ITEMS = [
    {
      id: 'mz-warmup-1',
      word: 'Warm-up 1',
      practice: true,
      blankNum: 1,
      blankTotal: 2,
      contextLead: '',
      before: 'Every morning, the bakery opens its doors early. Warm bread fills the ',
      after: ' with a sweet smell.',
      choices: ['room', 'swim', 'blue'],
      answer: 'room',
    },
    {
      id: 'mz-warmup-2',
      word: 'Warm-up 2',
      practice: true,
      blankNum: 2,
      blankTotal: 2,
      contextLead: 'Every morning, the bakery opens its doors early. Warm bread fills the room with a sweet smell.',
      before: 'Neighbors stop by to ',
      after: ' fresh loaves before work.',
      choices: ['hat', 'buy', 'red'],
      answer: 'buy',
    },
  ];

  function clone(v) {
    return JSON.parse(JSON.stringify(v), function (k, val) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : val;
    });
  }

  function str(v, max) {
    var s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
    return max ? s.slice(0, max) : s;
  }

  function fnv1a(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }

  function hashNum(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function slug(text, max) {
    var raw = String(text || '').trim();
    var lim = max || 48;
    var out = '';
    try {
      out = raw.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
    } catch (_) {
      out = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }
    if (!out && raw) out = 'maze-' + fnv1a(raw);
    return (out || 'maze').slice(0, lim).replace(/-+$/, '') || 'maze';
  }

  function codeName(value) {
    var t = typeof value === 'string' ? value : '';
    try {
      return t.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim();
    } catch (_) {
      return t.replace(/[^A-Za-z0-9 ._-]+/g, '').trim().slice(0, 40);
    }
  }

  function withCodeName(html, name) {
    var clean = codeName(name);
    var openTag = '<script type="application/json" id="packet-manifest">';
    var at = typeof html === 'string' ? html.indexOf(openTag) : -1;
    if (at < 0) return html;
    var from = at + openTag.length;
    var to = html.indexOf('</script>', from);
    if (to < 0) return html;
    var manifest;
    try {
      manifest = JSON.parse(html.slice(from, to), function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
    } catch (_) { return html; }
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return html;
    if (clean) manifest.learner = clean;
    else if (Object.prototype.hasOwnProperty.call(manifest, 'learner')) delete manifest.learner;
    else return html;
    var json = JSON.stringify(manifest).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return html.slice(0, from) + json + html.slice(to);
  }

  function fileName(title, mode, learner) {
    var base = slug(title || 'maze-probe', 48);
    var suffix = mode === 'probe' || mode === 'check' ? '-maze-check' : '-maze-practice';
    var who = codeName(learner);
    var whoPart = who ? '__' + slug(who, 28) : '';
    return base + suffix + whoPart + '.html';
  }

  // ---------------------------------------------------------------------------
  // Deterministic CBM-Maze Tokenization & Distractor Engine
  // ---------------------------------------------------------------------------
  function classifyWord(word) {
    var low = String(word || '').toLowerCase();
    if (typeof FUNCTION_WORDS[low] === 'string') return 'func';
    if (low.length >= 6 && /ing$/.test(low)) return 'ing';
    if (low.length >= 5 && /ed$/.test(low) && !/eed$/.test(low)) return 'ed';
    if (low.length >= 5 && /ly$/.test(low)) return 'ly';
    if (low.length >= 4 && /s$/.test(low) && !/(?:ss|us|is|as|os)$/.test(low)) return 'pl';
    return 'base';
  }

  function matchCase(candidate, model) {
    var w = String(candidate || '').toLowerCase();
    if (!w) return w;
    if (/^[A-Z]/.test(String(model || ''))) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }
    return w;
  }

  var cachedWordlistIndex = null;
  var cachedExplicitWordlist = null;
  var cachedExplicitIndex = null;
  function buildWordlistPool(explicitWordlist) {
    var wl = explicitWordlist || null;
    if (!wl && typeof root.createWordSoundsWordlist === 'function') {
      try { wl = root.createWordSoundsWordlist(); } catch (_) { wl = null; }
    }
    if (!wl || typeof wl.rows !== 'function') return null;
    if (!explicitWordlist && cachedWordlistIndex) return cachedWordlistIndex;
    if (explicitWordlist && cachedExplicitWordlist === explicitWordlist) return cachedExplicitIndex;
    var EXCLUDE_DISTRACTORS = {
      childs: 1, womans: 1, mans: 1, foots: 1, tooths: 1, mouses: 1, sheeps: 1, fishs: 1,
      amino: 1, acids: 1, acid: 1, anxiety: 1, aspect: 1, aspects: 1, atlas: 1, algae: 1,
      alkali: 1, allele: 1, alleles: 1, alloy: 1, alloys: 1, anode: 1, aorta: 1, apex: 1,
    };
    var buckets = { ing: [], ed: [], ly: [], pl: [], func: [], base: [] };
    var zipf = Object.create(null);
    var rows = wl.rows();
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r || !r.word) continue;
      var w = String(r.word).toLowerCase();
      if (Number(r.zipf) > 0) zipf[w] = Number(r.zipf);
      if (r.blocked || r.nearBlocked || r.dropBlocked || r.british || r.soft) continue;
      if (!/^[\p{L}\p{M}]{3,12}$/u.test(w)) continue;
      if (EXCLUDE_DISTRACTORS[w]) continue;
      if (!((Number(r.books) || 0) >= 25 || (Number(r.rank) > 0 && Number(r.rank) <= 3000))) continue;
      var cls = classifyWord(w);
      buckets[cls].push(w);
    }
    // Deterministically scatter each bucket across A-Z so distractors are never biased toward "a".
    // (No cap since 2026-11-29: choices are now matched on exact length, which needs the whole bucket.)
    Object.keys(buckets).forEach(function (k) {
      buckets[k].sort(function (a, b) {
        return hashNum('mzpool:' + a) - hashNum('mzpool:' + b);
      });
    });
    buckets.zipf = zipf;
    if (!explicitWordlist) cachedWordlistIndex = buckets;
    else { cachedExplicitWordlist = explicitWordlist; cachedExplicitIndex = buckets; }
    return buckets;
  }

  // Near-synonym groups. A distractor from the target's own group could also fit the sentence, so it is never offered.
  var NEAR_SYNONYMS = [
    ['under', 'below', 'beneath', 'underneath'], ['above', 'over'], ['around', 'about', 'nearly', 'almost', 'roughly'],
    ['inside', 'within', 'into'], ['toward', 'towards'], ['along', 'beside', 'alongside'], ['among', 'between', 'amid'],
    ['before', 'until'], ['after', 'since'], ['through', 'across', 'throughout', 'during'], ['during', 'while'],
    ['quickly', 'briskly', 'swiftly', 'rapidly'], ['softly', 'quietly', 'gently', 'faintly', 'lightly', 'calmly'],
    ['slowly', 'gradually'], ['clearly', 'plainly'], ['firmly', 'tightly'], ['closely', 'carefully'], ['widely', 'broadly'],
    ['usually', 'nearly', 'often', 'mostly', 'rarely'],
    ['big', 'large', 'huge', 'giant', 'tall', 'wide'],
    ['small', 'little', 'tiny', 'short', 'thin'],
    ['fast', 'quick', 'rapid', 'swift'],
    ['happy', 'glad', 'joyful', 'cheerful'],
    ['cold', 'cool', 'chilly', 'icy'],
    ['warm', 'hot', 'sunny'],
    ['many', 'several', 'some', 'most', 'few'],
    ['every', 'each', 'all'],
    ['good', 'nice', 'fine', 'great', 'kind'],
    ['new', 'fresh', 'young'],
    ['old', 'aged', 'ancient'],
    ['look', 'watch', 'see', 'view'],
  ];
  var SYN_GROUP = Object.create(null);
  NEAR_SYNONYMS.forEach(function (g, gi) { g.forEach(function (w) { (SYN_GROUP[w] = SYN_GROUP[w] || []).push(gi); }); });
  function sameSynGroup(a, b) {
    var ga = SYN_GROUP[a], gb = SYN_GROUP[b];
    if (!ga || !gb) return false;
    for (var i = 0; i < ga.length; i++) if (gb.indexOf(ga[i]) !== -1) return true;
    return false;
  }

  // Word frequency on one scale (about 3.5 rare to 7.7 for "the"): the word list's figure when it is loaded,
  // else a count over the starter passages. Used so the right word is not always the most familiar choice.
  var cachedCorpusFrequency = null;
  function corpusFrequency() {
    if (cachedCorpusFrequency) return cachedCorpusFrequency;
    var counts = Object.create(null);
    var total = 0;
    for (var i = 0; i < STARTER_PASSAGES.length; i++) {
      var words = String(STARTER_PASSAGES[i].passage || '').toLowerCase().match(/[a-z]+/g) || [];
      for (var j = 0; j < words.length; j++) {
        counts[words[j]] = (counts[words[j]] || 0) + 1;
        total++;
      }
    }
    var perBillion = Math.log(1e9 / Math.max(1, total)) / Math.LN10;
    var out = Object.create(null);
    for (var w in counts) out[w] = perBillion + Math.log(counts[w]) / Math.LN10;
    cachedCorpusFrequency = out;
    return out;
  }

  // Wrong-choice candidates by class and exact length, built once per word list (or once for "no word list").
  var cachedIndexKey = null;
  var cachedIndex = null;
  function distractorIndex(wlPool) {
    var key = wlPool || CURATED_BANK;
    if (cachedIndex && cachedIndexKey === key) return cachedIndex;
    var index = { ing: {}, ed: {}, ly: {}, pl: {}, base: {}, kind: {} };
    var seen = Object.create(null);
    var add = function (table, tag, list, contentOnly) {
      for (var i = 0; i < list.length; i++) {
        var w = String(list[i]).toLowerCase();
        if (seen[tag + w]) continue;
        if (contentOnly && (classifyWord(w) === 'func' || NEVER_OFFERED[w])) continue;
        seen[tag + w] = true;
        (table[w.length] = table[w.length] || []).push(w);
      }
    };
    ['ing', 'ed', 'ly', 'pl', 'base'].forEach(function (cls) {
      add(index[cls], cls + ':', CURATED_BANK[cls], true);
      if (cls === 'base') add(index.base, 'base:', CURATED_BANK.noun, true);
      if (wlPool && Array.isArray(wlPool[cls])) add(index[cls], cls + ':', wlPool[cls], true);
    });
    Object.keys(FUNCTION_DISTRACTORS).forEach(function (kind) {
      index.kind[kind] = {};
      add(index.kind[kind], kind + ':', FUNCTION_DISTRACTORS[kind], false);
    });
    index.kind.noun = {};
    add(index.kind.noun, 'noun:', CURATED_BANK.noun, false);
    cachedIndexKey = key;
    cachedIndex = index;
    return index;
  }

  var FREQUENCY_WINDOW = 0.8;

  // Picks the two wrong choices for one blank. Rules, in order:
  // 1. Never a word that could also fit: not the right word's near-synonym, not a word printed within six words of
  //    the blank (except below), not the same first four letters; a small joining word only gets words that do a
  //    different job.
  // 2. Same class as the right word (-ing, -ed, -ly, plural, other), as before.
  // 3. Same number of letters as the right word. When that is not possible the right word takes turns being the
  //    shortest, the middle and the longest choice, so length never points at the answer.
  // 4. As common as the right word where there is a choice, with the right word taking turns being the most common.
  function pickDistractors(targetWord, localWordsSet, seedStr, wlPool, nearWordsSet, nextWord) {
    var low = String(targetWord || '').toLowerCase();
    var cls = classifyWord(low);
    var wantLen = low.length;
    var stem = low.slice(0, Math.min(4, low.length));
    var index = distractorIndex(wlPool);
    var zipf = wlPool && wlPool.zipf ? wlPool.zipf : null;
    var corpus = corpusFrequency();
    var freq = function (w) { return zipf && zipf[w] > 0 ? zipf[w] : (corpus[w] || 3.6); };
    var targetFreq = freq(low);

    var isEligible = function (cand, allowLocal) {
      if (!cand || cand === low) return false;
      if (!allowLocal && localWordsSet[cand]) return false;
      if (sameSynGroup(low, cand)) return false;
      if (stem.length >= 4 && cand.slice(0, 4) === stem) return false;
      return true;
    };

    // A small joining word: the kinds of word that cannot do its job, so cannot fit its place in the sentence.
    var kinds = null;
    if (cls === 'func') {
      var jobs = FUNCTION_WORDS[low];
      kinds = FUNCTION_ALLOWED[jobs.charAt(0)].slice();
      for (var j = 1; j < jobs.length; j++) {
        var alsoAllowed = FUNCTION_ALLOWED[jobs.charAt(j)];
        kinds = kinds.filter(function (k) { return alsoAllowed.indexOf(k) !== -1; });
      }
      // "learn about plants" -> "learn the plants" fits, "about the plants" -> "the the plants" does not:
      // a pointer word is offered only when the next word is a pointer word too.
      if (!POINTER_WORDS[String(nextWord || '').toLowerCase()]) {
        kinds = kinds.filter(function (k) { return k !== 'det'; });
      }
    }

    // Eligible candidates with lo..hi letters. For a joining word, "close" holds the other joining words and
    // "all" adds plain things (one close choice and one clearly wrong one, as before).
    var collect = function (lo, hi, withBase, allowLocal) {
      var close = [];
      var all = [];
      var take = function (table, into) {
        for (var len = Math.max(2, lo); len <= hi; len++) {
          var list = table[len];
          if (!list) continue;
          for (var i = 0; i < list.length; i++) {
            if (isEligible(list[i], allowLocal)) into.push(list[i]);
          }
        }
      };
      if (kinds) {
        for (var k = 0; k < kinds.length; k++) take(index.kind[kinds[k]], kinds[k] === 'noun' ? all : close);
        all = close.concat(all);
      } else {
        take(index[cls], all);
        if (withBase && cls !== 'base') take(index.base, all);
      }
      return { close: close.length ? close : all, all: all };
    };

    // Candidates on one side of the right word's frequency (more common, or less), nearest in frequency first.
    var bySide = function (list, moreCommon) {
      var near = [];
      var far = [];
      for (var i = 0; i < list.length; i++) {
        var f = freq(list[i]);
        if (moreCommon ? f < targetFreq : f > targetFreq) continue;
        if (Math.abs(f - targetFreq) <= FREQUENCY_WINDOW) near.push(list[i]); else far.push(list[i]);
      }
      if (near.length >= 3 || !far.length) return near;
      far.sort(function (a, b) {
        return (Math.abs(freq(a) - targetFreq) - Math.abs(freq(b) - targetFreq)) || (a < b ? -1 : a > b ? 1 : 0);
      });
      return near.concat(far.slice(0, 4 - near.length));
    };

    var h1 = hashNum(seedStr + ':d1:' + low);
    var h2 = hashNum(seedStr + ':d2:' + low);
    var moreCommonCount = hashNum(seedStr + ':fq:' + low) % 3; // 0, 1 or 2 wrong choices more common than the right word
    var pickPair = function (poolA, poolB, first) {
      var firstHigh = moreCommonCount === 2 || (moreCommonCount === 1 && (h1 >>> 9) % 2 === 0);
      var secondHigh = moreCommonCount === 2 || (moreCommonCount === 1 && !firstHigh);
      var d1 = first || '';
      if (!d1) {
        var a = bySide(poolA.close, firstHigh);
        if (!a.length) a = bySide(poolA.close, !firstHigh);
        if (!a.length) return null;
        d1 = a[h1 % a.length];
      }
      var differs = function (c) { return c !== d1 && c.slice(0, 3) !== d1.slice(0, 3); };
      var b = bySide(poolB.all, secondHigh).filter(differs);
      if (!b.length) b = bySide(poolB.all, !secondHigh).filter(differs);
      if (!b.length) return null;
      return [d1, b[h2 % b.length]];
    };

    var chooseByLength = function (withBase) {
      var exact = collect(wantLen, wantLen, withBase);
      var found = exact.all.length >= 3 ? pickPair(exact, exact) : null;
      if (found) return found;
      var turn = hashNum(seedStr + ':len:' + low) % 3; // 0 right word shortest, 1 in the middle, 2 longest
      for (var t = 0; t < 3 && !found; t++) {
        var role = (turn + t) % 3;
        for (var spread = 1; spread <= 2 && !found; spread++) {
          var shorter = role > 0 ? collect(wantLen - spread, wantLen - 1, withBase) : null;
          var longer = role < 2 ? collect(wantLen + 1, wantLen + spread, withBase) : null;
          if ((shorter && !shorter.all.length) || (longer && !longer.all.length)) continue;
          found = role === 0 ? pickPair(longer, longer) : (role === 2 ? pickPair(shorter, shorter) : pickPair(shorter, longer));
        }
      }
      return found;
    };

    var pair = null;
    // The right word is also printed beside the blank. Offer a wrong choice that is printed there too, so
    // "pick the word I can see nearby" does not work. Joining words only: their wrong choices cannot fit anyway.
    // That word may be one letter longer or shorter; the other wrong choice then has the right word's length.
    if (kinds && nearWordsSet && nearWordsSet[low]) {
      var beside = collect(wantLen - 1, wantLen + 1, false, true).all.filter(function (c) { return nearWordsSet[c]; });
      if (beside.length) {
        var seen = beside[h1 % beside.length];
        var sameLength = function (c) { return c.length === wantLen; };
        pair = pickPair(null, { all: beside.filter(sameLength) }, seen) ||
          pickPair(null, { all: collect(wantLen, wantLen, false).all }, seen);
      }
    }
    if (!pair) pair = chooseByLength(false);
    if (!pair && !kinds && cls !== 'base') pair = chooseByLength(true);
    if (!pair) {
      var wide = collect(wantLen - 4, wantLen + 4, true);
      pair = wide.all.length >= 2 ? pickPair(wide, wide) : null;
    }
    if (!pair) {
      var spare = ['apple', 'bridge', 'basket', 'winter'].filter(function (w) { return w !== low; });
      pair = [spare[h1 % spare.length], spare[(h1 + 1) % spare.length]];
    }
    return [matchCase(pair[0], targetWord), matchCase(pair[1], targetWord)];
  }

  function orderThreeChoices(answer, d1, d2, seedStr) {
    var perms = [
      [answer, d1, d2],
      [d1, answer, d2],
      [d1, d2, answer],
      [answer, d2, d1],
      [d2, answer, d1],
      [d2, d1, answer],
    ];
    return perms[hashNum(seedStr) % perms.length];
  }

  function tokenizePassage(rawText) {
    var text = String(rawText || '').replace(/\r\n?/g, '\n').trim();
    var re = /([\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*|\d+(?:[.,]\d+)*|\s+|[^\s\p{L}\p{M}0-9]+)/gu;
    var tokens = [];
    var m;
    while ((m = re.exec(text))) {
      var val = m[0];
      var isWord = /^[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*$/u.test(val);
      var isSpace = /^\s+$/.test(val);
      var isSentEnd = !isWord && !isSpace && /[.!?。！？؟]/.test(val);
      tokens.push({
        text: val,
        isWord: isWord,
        isSpace: isSpace,
        isSentEnd: isSentEnd,
        isParaBreak: isSpace && /\n\s*\n/.test(val),
      });
    }
    return tokens;
  }

  function generateMaze(passageText, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var everyN = Math.max(MIN_EVERY_N, Math.min(MAX_EVERY_N, Math.round(Number(opts.everyN) || DEFAULT_EVERY_N)));
    var maxItems = Math.max(1, Math.min(150, Math.round(Number(opts.maxItems) || MAX_ITEMS)));
    var raw = String(passageText || '').replace(/\r\n?/g, '\n').trim();
    if (!raw) {
      return { passage: '', everyN: everyN, targets: [], items: [], stats: { totalWords: 0, sentenceOneWords: 0, targetCount: 0 } };
    }

    var tokens = tokenizePassage(raw);
    var totalWords = tokens.filter(function (t) { return t.isWord; }).length;

    // 1. Keep the entire first sentence intact (up to first sentence-ending punctuation or 24 words).
    var firstSentEndIdx = -1;
    var wordsInFirst = 0;
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].isWord) wordsInFirst++;
      if (tokens[i].isSentEnd && wordsInFirst >= 4) {
        firstSentEndIdx = i;
        break;
      }
      if (wordsInFirst >= 24) {
        firstSentEndIdx = i;
        break;
      }
    }
    if (firstSentEndIdx < 0) firstSentEndIdx = tokens.length - 1;

    var sentenceStartAt = function (tokIdx) {
      for (var k = tokIdx - 1; k >= 0; k--) {
        if (tokens[k].isParaBreak) return true;
        if (tokens[k].isSpace) continue;
        return !!tokens[k].isSentEnd;
      }
      return true;
    };

    var isEligibleTarget = function (tokIdx) {
      var tok = tokens[tokIdx];
      if (!tok || !tok.isWord) return false;
      var w = tok.text;
      if (w.length < 3) return false;
      if (/['’-]/.test(w)) return false;
      if (/^[A-Z]{2,}$/.test(w)) return false; // acronym
      if (/^[A-Z]/.test(w) && !sentenceStartAt(tokIdx)) return false; // likely proper noun
      return true;
    };

    var seedBase = String(opts.seed || fnv1a(raw + '|' + everyN));
    var wlBuckets = buildWordlistPool(opts.wordlist);
    var overrides = opts.overrides && typeof opts.overrides === 'object' ? opts.overrides : {};

    // 2. Select every Nth word after sentence 1 (sliding forward slightly if Nth word is ineligible).
    var targetTokIndices = [];
    var wordStep = 0;
    var pendingDue = false;
    for (var ti = firstSentEndIdx + 1; ti < tokens.length && targetTokIndices.length < maxItems; ti++) {
      if (!tokens[ti].isWord) continue;
      wordStep++;
      if (wordStep >= everyN) pendingDue = true;
      if (pendingDue && isEligibleTarget(ti)) {
        targetTokIndices.push(ti);
        wordStep = 0;
        pendingDue = false;
      }
    }

    var joinTokens = function (fromIdx, toIdx) {
      var out = '';
      for (var k = fromIdx; k < toIdx && k < tokens.length; k++) out += tokens[k].text;
      return out;
    };

    var sentenceSnippetBefore = function (tokIdx) {
      var start = tokIdx;
      var wordsSeen = 0;
      for (var k = tokIdx - 1; k >= 0; k--) {
        if (tokens[k].isWord) wordsSeen++;
        if (tokens[k].isParaBreak && wordsSeen >= 5) { start = k + 1; break; }
        if (tokens[k].isSentEnd && wordsSeen >= 10) { start = k + 1; break; }
        if (wordsSeen >= 22) { start = k; break; }
        start = k;
      }
      return joinTokens(start, tokIdx).replace(/^\s+/, '');
    };

    var targets = [];
    var items = [];
    for (var bi = 0; bi < targetTokIndices.length; bi++) {
      var tIdx = targetTokIndices[bi];
      var prevTarget = bi > 0 ? targetTokIndices[bi - 1] : -1;
      var nextTarget = bi + 1 < targetTokIndices.length ? targetTokIndices[bi + 1] : tokens.length;
      var targetWord = tokens[tIdx].text;

      // Local sentence word set (+/- 6 words) so distractors never duplicate nearby words.
      var localSet = Object.create(null);
      var seenW = 0;
      for (var l = tIdx - 1; l >= 0 && seenW < 6; l--) {
        if (tokens[l].isWord) { localSet[tokens[l].text.toLowerCase()] = true; seenW++; }
      }
      seenW = 0;
      for (var r = tIdx + 1; r < tokens.length && seenW < 6; r++) {
        if (tokens[r].isWord) { localSet[tokens[r].text.toLowerCase()] = true; seenW++; }
      }

      // Words printed beside this blank on screen (from the blank before it to the blank after it).
      var nearSet = Object.create(null);
      for (var nw = prevTarget + 1; nw < nextTarget && nw < tokens.length; nw++) {
        if (nw !== tIdx && tokens[nw].isWord) nearSet[tokens[nw].text.toLowerCase()] = true;
      }
      var nextWord = '';
      for (var nx = tIdx + 1; nx < tokens.length; nx++) {
        if (tokens[nx].isWord) { nextWord = tokens[nx].text; break; }
        if (!tokens[nx].isSpace) break;
      }

      var distractors = pickDistractors(targetWord, localSet, seedBase + ':' + bi, wlBuckets, nearSet, nextWord);
      var choices = orderThreeChoices(targetWord, distractors[0], distractors[1], seedBase + ':ord:' + bi);
      var answer = targetWord;

      // Apply teacher manual override for this blank if provided.
      var ov = overrides[bi] || overrides[String(bi)] || overrides['mz-' + (bi + 1)];
      if (ov && typeof ov === 'object') {
        if (Array.isArray(ov.choices)) {
          var cleanChoices = ov.choices.map(function (c) { return str(c, 36); }).filter(Boolean).slice(0, 3);
          if (cleanChoices.length === 3) {
            choices = cleanChoices;
            var ovAns = str(ov.answer, 36);
            if (ovAns && cleanChoices.some(function (c) { return c.toLowerCase() === ovAns.toLowerCase(); })) {
              answer = ovAns;
            } else if (!cleanChoices.some(function (c) { return c.toLowerCase() === answer.toLowerCase(); })) {
              answer = cleanChoices[0];
            }
          }
        }
      }

      var beforeText = joinTokens(prevTarget + 1, tIdx);
      var afterText = joinTokens(tIdx + 1, nextTarget);
      var lead = bi === 0 ? '' : sentenceSnippetBefore(prevTarget + 1);
      var itemId = 'mz-' + (bi + 1);

      targets.push({
        index: bi,
        id: itemId,
        tokenIndex: tIdx,
        answer: answer,
        choices: choices.slice(),
        before: beforeText,
        after: afterText,
      });

      items.push({
        id: itemId,
        word: 'Blank ' + (bi + 1) + ' (' + answer + ')',
        target: answer,
        blankNum: bi + 1,
        blankTotal: targetTokIndices.length,
        contextLead: lead,
        before: beforeText,
        after: afterText,
        choices: choices.slice(),
        answer: answer,
        maxAttempts: 2,
      });
    }

    return {
      passage: raw,
      everyN: everyN,
      targets: targets,
      items: items,
      stats: {
        totalWords: totalWords,
        sentenceOneWords: wordsInFirst,
        targetCount: items.length,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Self-Contained Student Adapter: maze_reading (ZERO outer closure references!)
  // ---------------------------------------------------------------------------
  var MAZE_LABELS = {
    maze_reading_title: 'Maze Reading',
    maze_reading_directions: 'Read the passage. At each blank, choose the one word out of three that makes the best sense in the sentence.',
    maze_reading_practice_wrong: 'For this sentence, the best fit is "{answer}".',
    mz_group_label: 'Choose the word for blank {n}',
    mz_progress: 'Blank {n} of {total}',
    mz_warmup_badge: 'Warm-up practice',
    mz_key_hint: 'Tip: You can tap a word or press 1, 2, or 3.',
    mz_correct: 'That fits the sentence.',
    mz_try_again: 'Read the sentence again and try another word.',
    mz_missed: 'The best fit here is "{answer}".',
    mz_fit_badge: 'Fits',
    mz_tried_badge: 'Tried',
  };

  function renderMazeReading(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var root = ctx.root;
    var isCheck = !!ctx.check;
    var isWarmup = !!ctx.practice || !!item.practice;
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var locked = false;
    var tried = Object.create(null);
    var buttons = [];

    var doc = root && root.ownerDocument;
    var store = ctx.sessionCache || (doc ? (doc.__mzTrail || (doc.__mzTrail = Object.create(null))) : null);
    if (!isWarmup && Number(item.blankNum) === 1 && store) store.mazeTrail = '';
    var trail = store ? (store.mazeTrail || '') : '';
    var hearCtxBtn = (!isCheck && typeof ctx.deviceVoice === 'function') ? el('button', {
      type: 'button',
      'data-mz-hear-ctx': '1',
      style: 'min-height:36px;padding:4px 10px;font-size:.86rem',
      text: '\u25B6 Hear sentence context',
      on: {
        click: function () {
          var v = ctx.deviceVoice('en-US');
          if (v && typeof v.speak === 'function') {
            var spoken = String(item.before || '').trim() + ' ... blank ... ' + String(item.after || '').trim();
            v.speak(spoken);
          }
          if (typeof ctx.support === 'function') ctx.support('mazeContextAudio');
        },
      },
    }) : null;
    var headerRow = el('div', { class: 'mz-meta' }, [
      isWarmup ? el('span', { class: 'mz-tag', text: L.mz_warmup_badge || 'Warm-up practice' }) : null,
      item.blankTotal ? el('span', { class: 'muted mz-pos', text: fmt(L.mz_progress || 'Blank {n} of {total}', { n: item.blankNum || 1, total: item.blankTotal }) }) : null,
      hearCtxBtn,
    ]);
    var previewBanner = (!isCheck && !isWarmup && Number(item.blankNum) === 1) ? el('p', {
      class: 'muted',
      'data-maze-preview': '1',
      style: 'margin:0 0 10px;padding:8px 12px;border-radius:10px;border:1px solid var(--accent);background:var(--soft);font-size:0.95rem',
      text: 'Strategy before you begin: read the words before and after each blank aloud so the sentence makes sense.',
    }) : null;
    var contextCueEl = !isCheck ? el('p', {
      class: 'muted',
      'data-maze-context-cue': '1',
      role: 'status',
      'aria-live': 'polite',
      style: 'margin:8px 0 6px;padding:8px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-weight:600',
      hidden: true,
    }) : null;
    var showMazeRetryCue = function (chosenWord, expectedWord) {
      if (isCheck || !contextCueEl) return;
      var beforeWords = String(item.before || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
      var afterWords = String(item.after || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
      var ctxSnippet = beforeWords.slice(-2).join(' ') + ' ___ ' + afterWords.slice(0, 2).join(' ');
      var fnWords = { the: 1, a: 1, an: 1, in: 1, on: 1, to: 1, of: 1, for: 1, with: 1, is: 1, are: 1, was: 1, were: 1, he: 1, she: 1, they: 1, it: 1, his: 1, her: 1, their: 1, and: 1, but: 1, or: 1, at: 1, by: 1, from: 1 };
      var sufOf = function (w) {
        if (w.length > 4 && /ing$/.test(w)) return 'ing';
        if (w.length > 3 && /ed$/.test(w)) return 'ed';
        if (w.length > 3 && /ly$/.test(w)) return 'ly';
        if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return 's';
        return '';
      };
      var wLow = String(chosenWord || '').toLowerCase().trim();
      var eLow = String(expectedWord || '').toLowerCase().trim();
      var isGrammar = !!(fnWords[wLow] !== fnWords[eLow] || (sufOf(wLow) !== sufOf(eLow) && (sufOf(wLow) || sufOf(eLow))));
      contextCueEl.setAttribute('data-maze-diag', isGrammar ? 'grammar' : 'meaning');
      contextCueEl.textContent = isGrammar
        ? 'Grammar fit check: read "' + ctxSnippet.trim() + '" aloud — listen for the word form that sounds grammatically right.'
        : 'Meaning fit check: read "' + ctxSnippet.trim() + '" aloud — which remaining word fits what the passage is about?';
      contextCueEl.hidden = false;
      if (typeof ctx.support === 'function') ctx.support(isGrammar ? 'diag_maze_grammar' : 'diag_maze_meaning');
    };

    var inlineGroup = el('span', {
      class: 'mz-inline-group',
      role: 'group',
      'aria-label': fmt(L.mz_group_label || 'Choose the word for blank {n}', { n: item.blankNum || 1 }),
      'data-mz-group': '',
    });

    var recordTrail = function (pickedWord) {
      if (!store || isWarmup) return;
      var piece = String(item.before || '') + String(pickedWord || '');
      var combined = (String(store.mazeTrail || '') + piece).replace(/\s+/g, ' ').trim();
      if (combined.length > 220) {
        var cut = combined.slice(combined.length - 200);
        var sp = cut.indexOf(' ');
        combined = '...' + (sp > 0 ? cut.slice(sp + 1) : cut);
      }
      store.mazeTrail = combined;
    };

    var pickChoice = function (idx) {
      if (locked || idx < 0 || idx >= choices.length) return;
      var word = choices[idx];
      if (!isCheck && tried[idx]) return;

      if (isCheck) {
        var prevTrail = store ? (store.mazeTrail || '') : '';
        recordTrail(word);
        var res = ctx.answer(word);
        if (res === 'recorded' || res === 'correct' || res === 'missed') {
          locked = true;
          buttons.forEach(function (b, bi) {
            b.disabled = true;
            if (bi === idx) b.setAttribute('aria-pressed', 'true');
          });
        } else if (store) {
          store.mazeTrail = prevTrail;
        }
        return;
      }

      var expected = String(item.answer || '').trim().toLowerCase();
      var isRight = String(word || '').trim().toLowerCase() === expected;
      var outcome = ctx.answer(word, isRight, {
        correctText: L.mz_correct || 'That fits the sentence.',
        retryText: L.mz_try_again || 'Read the sentence again and try another word.',
        missedText: fmt(L.mz_missed || 'The best fit here is "{answer}".', { answer: item.answer || '' }),
      });
      if (outcome === 'correct') {
        locked = true;
        recordTrail(word);
        buttons.forEach(function (b, bi) {
          b.disabled = true;
          if (bi === idx) {
            b.className = 'mz-opt is-right';
            b.setAttribute('aria-pressed', 'true');
            var kEl = b.querySelector('.mz-key');
            if (kEl) kEl.textContent = '\u2713';
          }
        });
      } else if (outcome === 'retry') {
        tried[idx] = true;
        buttons[idx].className = 'mz-opt is-tried';
        buttons[idx].setAttribute('aria-disabled', 'true');
        var kRetry = buttons[idx].querySelector('.mz-key');
        if (kRetry) kRetry.textContent = '\u2717';
        showMazeRetryCue(word, expected);
        for (var next = 0; next < buttons.length; next++) {
          if (!tried[next] && typeof buttons[next].focus === 'function') { buttons[next].focus(); break; }
        }
      } else if (outcome === 'missed') {
        locked = true;
        recordTrail(item.answer || word);
        buttons.forEach(function (b, bi) {
          b.disabled = true;
          var kEnd = b.querySelector('.mz-key');
          if (String(choices[bi] || '').trim().toLowerCase() === expected) {
            b.className = 'mz-opt is-right';
            if (kEnd) kEnd.textContent = '\u2713';
          } else if (bi === idx) {
            b.className = 'mz-opt is-tried';
            if (kEnd) kEnd.textContent = '\u2717';
          }
        });
      }
    };

    choices.forEach(function (choiceWord, ci) {
      var btn = el('button', {
        type: 'button',
        class: 'mz-opt',
        'data-mz-choice': String(ci),
        'data-mz-word': choiceWord,
        'aria-label': 'Choice ' + (ci + 1) + ': ' + choiceWord,
        'aria-keyshortcuts': String(ci + 1),
        title: 'Shortcut: ' + (ci + 1),
        on: {
          click: function () { pickChoice(ci); },
          keydown: function (ev) {
            if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
              ev.preventDefault();
              var n1 = buttons[(ci + 1) % buttons.length];
              if (n1 && typeof n1.focus === 'function') n1.focus();
            } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
              ev.preventDefault();
              var n2 = buttons[(ci - 1 + buttons.length) % buttons.length];
              if (n2 && typeof n2.focus === 'function') n2.focus();
            } else if (ev.key === 'Home') {
              ev.preventDefault();
              if (buttons[0] && typeof buttons[0].focus === 'function') buttons[0].focus();
            } else if (ev.key === 'End') {
              ev.preventDefault();
              var last = buttons[buttons.length - 1];
              if (last && typeof last.focus === 'function') last.focus();
            }
          },
        },
      }, [
        el('span', { class: 'mz-key', 'aria-hidden': 'true', text: String(ci + 1) }),
        el('span', { class: 'mz-word', text: choiceWord }),
      ]);
      buttons.push(btn);
      inlineGroup.appendChild(btn);
    });

    var leadText = !isWarmup && trail ? trail : String(item.contextLead || '');
    var passageBox = el('div', { class: 'mz-passage', 'data-mz-passage': '' }, [
      leadText ? el('p', { class: 'mz-lead muted', text: leadText }) : null,
      el('p', { class: 'mz-active-line' }, [
        item.before ? el('span', { class: 'mz-before', text: item.before }) : null,
        inlineGroup,
        item.after ? el('span', { class: 'mz-after', text: item.after }) : null,
      ]),
    ]);

    var hintLine = el('p', { class: 'muted mz-hint', text: L.mz_key_hint || 'Tip: Tap a word or press 1, 2, or 3.' });

    root.appendChild(headerRow);
    if (previewBanner) root.appendChild(previewBanner);
    root.appendChild(passageBox);
    if (contextCueEl) root.appendChild(contextCueEl);
    root.appendChild(hintLine);
    if (!isCheck) {
      var mzExText = (typeof item.workedExample === 'string' && item.workedExample.trim())
        ? item.workedExample.trim()
        : 'Parallel example: "The heavy rain made the dirt trail [muddy / purple / loud] before noon." Read the whole sentence with each choice, rule out words that break meaning or grammar, and pick "muddy."';
      var mzExOpen = false;
      var mzExLogged = false;
      var mzExBox = el('div', {
        class: 'mz-example',
        'data-mz-example': '',
        role: 'status',
        'aria-live': 'polite',
        hidden: true,
      }, [
        el('strong', { text: 'Worked example: ' }),
        el('span', { text: mzExText }),
      ]);
      var mzExBtn = el('button', {
        type: 'button',
        class: 'mz-example-btn',
        'data-mz-example-btn': '1',
        'aria-expanded': 'false',
        on: {
          click: function () {
            mzExOpen = !mzExOpen;
            mzExBox.hidden = !mzExOpen;
            mzExBtn.setAttribute('aria-expanded', mzExOpen ? 'true' : 'false');
            mzExBtn.textContent = mzExOpen ? 'Hide worked example' : 'See worked example';
            if (mzExOpen) {
              if (!mzExLogged && !locked) {
                mzExLogged = true;
                if (typeof ctx.support === 'function') ctx.support('workedExample');
              }
              if (typeof ctx.announce === 'function') ctx.announce('Worked example: ' + mzExText);
            }
          },
        },
      }, ['See worked example']);
      root.appendChild(el('div', { class: 'row mz-example-row' }, [mzExBtn]));
      root.appendChild(mzExBox);
    }

    if (typeof ctx.keys === 'function') {
      ctx.keys(function (k) {
        if (k === '1' || k === '2' || k === '3') {
          pickChoice(Number(k) - 1);
          return true;
        }
        return false;
      });
    }

    return {
      reveal: function (correctOrAnswer) {
        locked = true;
        var right = typeof correctOrAnswer === 'string' ? correctOrAnswer : (item.answer || '');
        var rightLow = String(right).trim().toLowerCase();
        buttons.forEach(function (b, bi) {
          b.disabled = true;
          if (rightLow && String(choices[bi] || '').trim().toLowerCase() === rightLow) {
            b.className = 'mz-opt is-right';
          }
        });
      },
    };
  }

  function prepareMazeCheck(raw) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var choices = Array.isArray(r.choices) ? r.choices.map(function (c) { return str(c, 40); }).filter(Boolean).slice(0, 3) : [];
    var answer = str(r.answer, 40);
    if (choices.length !== 3 || !answer) {
      return { item: null, missing: ['3 choices and 1 answer'] };
    }
    var n = Number(r.blankNum) || 1;
    var isPractice = !!r.practice;
    return {
      item: {
        id: str(r.id, 40) || ('mz-' + n),
        word: isPractice ? ('Warm-up ' + n) : ('Blank ' + n),
        blankNum: n,
        blankTotal: Number(r.blankTotal) || 1,
        contextLead: isPractice ? str(r.contextLead, 260) : '',
        before: String(r.before || '').slice(0, 600),
        after: String(r.after || '').slice(0, 400),
        choices: choices,
        answer: answer,
      },
    };
  }

  function scoreMazeReading(item, answer, response) {
    var want = String(answer == null ? '' : answer).trim().toLowerCase();
    var got = String(response == null ? '' : response).trim().toLowerCase();
    return { correct: !!want && got === want, digitsCorrect: null, digitsPossible: null };
  }

  var EXTRA_CSS = [
    '.mz-meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}',
    '.mz-tag{display:inline-block;padding:3px 10px;border-radius:999px;font-size:.82rem;font-weight:700;background:var(--soft);color:var(--accent);border:1px solid var(--accent)}',
    '.mz-pos{font-size:.9rem;font-weight:700}',
    '.mz-passage{padding:14px 16px;border-radius:14px;border:1.5px solid var(--line);background:var(--bg);line-height:1.85;font-size:1.08rem}',
    '.mz-lead{margin:0 0 10px;font-size:.95rem;line-height:1.55;border-bottom:1px solid var(--line);padding-bottom:8px}',
    '.mz-active-line{margin:0}',
    '.mz-inline-group{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px;margin:2px 6px;padding:4px 6px;border-radius:12px;border:2px solid var(--accent);background:var(--card);vertical-align:middle}',
    '.mz-opt{display:inline-flex;align-items:center;gap:6px;min-height:44px;min-width:44px;padding:6px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--soft);color:var(--ink);font-weight:700;font-size:.98rem;line-height:1.2}',
    '.mz-opt:hover:not(:disabled){border-color:var(--accent)}',
    '.mz-opt.is-right{border-color:var(--ok);background:var(--ok-bg);color:var(--ok)}',
    '.mz-opt.is-tried{border-style:dashed;border-color:var(--warn);background:var(--warn-bg);color:var(--warn);opacity:.72}',
    '.mz-key{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:999px;border:1px solid var(--line);background:var(--card);font-size:.78rem;font-weight:700;color:var(--muted)}',
    '.mz-hint{margin:10px 0 0;font-size:.88rem}',
    '.mz-example-row{margin:10px 0 0}',
    '.mz-example-btn{min-height:44px;padding:6px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--soft);color:var(--ink);font-weight:700;font-size:.9rem}',
    '.mz-example{margin:8px 0 0;padding:10px 12px;border-radius:10px;border-inline-start:4px solid var(--accent);background:var(--soft);font-size:.92rem;line-height:1.5}',
    '@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto}}',
    '@media (forced-colors:active){.mz-inline-group{border:2px solid CanvasText}.mz-opt.is-right,.mz-opt[aria-pressed=true],.mz-opt[data-hearing],[data-mz-read-aloud][aria-pressed=true]{forced-color-adjust:none;border:2px solid Highlight;background:Highlight;color:HighlightText}}',
    '@media print{.mz-hint,.progress{display:none!important}.card{border:0;box-shadow:none;padding:0}.mz-passage{border:1px solid #000;background:#fff}.mz-inline-group{border:1px solid #000}}',
  ].join('\n');

  var ADAPTERS = {
    maze_reading: {
      title: 'Maze Reading',
      labels: MAZE_LABELS,
      render: renderMazeReading,
      prepare: prepareMazeCheck,
      score: scoreMazeReading,
    },
  };

  // ---------------------------------------------------------------------------
  // Read aloud, practice files only (2026-11-29). Off unless the maker asks (input.readAloud). A file without it is
  // byte for byte what it was: it carries renderMazeReading as before. A file with it carries renderMazeReadingAloud,
  // which draws the same screen and adds one Read aloud button at the current blank: the sentence of that blank (a
  // recording, else the device voice when the file carries it), then the three choices in their order on screen, each
  // outlined while it is read. A check file never gets it.
  // ---------------------------------------------------------------------------
  // Self-contained like renderMazeReading (it runs inside the student file): only its parameters.
  function mazeReadAloud(item, ctx, handle) {
    var out = handle && typeof handle === 'object' ? handle : {};
    var L = ctx.L || {};
    var root = ctx.root;
    var doc = root && root.ownerDocument;
    var view = doc && doc.defaultView;
    if (!root || !view || typeof ctx.playAll !== 'function') return out;
    var labelStart = L.read_aloud || 'Read aloud';
    var labelStop = L.stop_reading || 'Stop reading';
    var choiceIds = Array.isArray(item.choiceAudio) ? item.choiceAudio : [];
    var sentence = String(item.say || '');
    var on = false, run = 0, counted = false, timers = [], dv = null;
    var later = function (fn, ms) { var t = view.setTimeout(fn, ms); timers.push(t); return t; };
    var clearTimers = function () { timers.forEach(function (t) { view.clearTimeout(t); }); timers = []; };
    var choiceButtons = function () { return [].slice.call(root.querySelectorAll('[data-mz-choice]')); };
    var clearMarks = function () { choiceButtons().forEach(function (b) { b.removeAttribute('data-hearing'); }); };
    var btn = ctx.el('button', { type: 'button', 'data-mz-read-aloud': '', 'aria-pressed': 'false', on: { click: function () { if (on) halt(); else start(); } } });
    var note = ctx.el('p', { class: 'hear-now muted', 'aria-live': 'polite', 'data-mz-read-now': '' });
    var paint = function () {
      btn.textContent = on ? labelStop : labelStart;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    var onKey = function (ev) {
      if (!root.isConnected) { halt(); return; }
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var tg = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : '';
      if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (ev.target && ev.target.isContentEditable)) return;
      var k = String(ev.key || '');
      if (/^([1-9rR]|Esc|Escape)$/.test(k)) {
        if (k === 'Escape' || k === 'Esc') ev.preventDefault();
        halt();
      }
    };
    var onClick = function (ev) {
      var b = ev && ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (on && b && b !== btn) halt();
    };
    var listen = function (yes) {
      var fn = yes ? 'addEventListener' : 'removeEventListener';
      try { doc[fn]('keydown', onKey, true); root[fn]('click', onClick, true); } catch (_) {}
    };
    var halt = function () {
      if (!on) return;
      on = false; run++;
      clearTimers();
      listen(false);
      clearMarks();
      note.textContent = '';
      paint();
      if (dv) { try { dv.stop(); } catch (_) {} }
      if (typeof ctx.stop === 'function') ctx.stop();
    };
    // Counted once a press is heard: readAloud, and slowAudio when the reading tools have the voice slower.
    var heard = function (mine, voiceCountsSlow) {
      if (counted || mine !== run || typeof ctx.support !== 'function') return;
      counted = true;
      ctx.support('readAloud');
      var slowTool = !!(typeof ctx.toolPref === 'function' && ctx.toolPref('audioSpeed'));
      var rate = typeof ctx.speedRate === 'function' ? Number(ctx.speedRate()) : 1;
      if (!slowTool && rate > 0 && rate < 1) ctx.support('slowAudio');
    };
    // One recorded clip: true when it ended, false when it did not play (the player says so on screen), null when
    // it was cut off. onStart runs once the clip is heard.
    var clip = function (id, mine, onStart) {
      return new Promise(function (resolve) {
        var done = false, poll = 0;
        var fin = function (ok) { if (done) return; done = true; if (poll) view.clearInterval(poll); resolve(ok); };
        later(function () { fin(null); }, 90000);
        if (onStart && typeof ctx.audioTime === 'function') {
          poll = view.setInterval(function () { if (mine !== run) { fin(null); return; } if (Number(ctx.audioTime()) > 0) { view.clearInterval(poll); poll = 0; onStart(); } }, 80);
        }
        Promise.resolve(ctx.playAll([id])).then(function (ok) { if (ok && onStart) onStart(); fin(!!ok); }, function () { fin(false); });
      });
    };
    // The sentence with the device voice: each blank is said "blank" with a pause on each side.
    var voice = function (mine) {
      return new Promise(function (resolve) {
        if (!dv && typeof ctx.deviceVoice === 'function') {
          try { dv = ctx.deviceVoice((doc.documentElement && doc.documentElement.lang) || L.lang || 'en'); } catch (_) { dv = null; }
        }
        if (!dv || !dv.available() || !sentence) { resolve(false); return; }
        var text = sentence.replace(/\s*_{2,}\s*,?\s*/g, '... blank... ').replace(/\s+/g, ' ').trim();
        var began = false, over = false;
        var fin = function (ok) { if (over) return; over = true; resolve(ok); };
        var rate = typeof ctx.speedRate === 'function' ? Math.max(0.5, Number(ctx.speedRate()) || 1) : 1;
        later(function () { fin(began); }, Math.round((2000 + text.length * 130) / Math.min(1, rate)));
        var started = dv.speak(text, function (ok) { fin(ok !== false && began); }, null, function () { began = true; heard(mine, true); });
        if (!started) fin(false);
      });
    };
    var failed = function () {
      // The player's own note: "That sound did not play..." (an id the file does not have).
      try { ctx.playAll(['mz-read-aloud-missing']); } catch (_) {}
    };
    var start = function () {
      if (on || !root.isConnected) return;
      on = true; counted = false;
      var mine = ++run;
      paint();
      listen(true);
      var said = item.sayAudio ? clip(item.sayAudio, mine, function () { heard(mine, false); }) : voice(mine);
      said.then(function (ok) {
        if (mine !== run) return;
        if (ok === null) { halt(); return; }
        if (!ok) { halt(); if (!item.sayAudio) failed(); return; }
        var list = choiceButtons();
        var step = function (i) {
          if (mine !== run) return;
          clearMarks();
          if (i >= list.length || !root.isConnected) { halt(); return; }
          var b = list[i], n = i + 1, id = choiceIds[Number(b.getAttribute('data-mz-choice'))];
          b.setAttribute('data-hearing', String(n));
          note.textContent = ctx.fmt(L.hear_all_now || 'Choice {n} of {total}', { n: n, total: list.length });
          if (!id) { later(function () { step(i + 1); }, 700); return; }
          clip(id, mine, null).then(function (res) {
            if (mine !== run) return;
            if (res === null) { halt(); return; }
            later(function () { step(i + 1); }, 450);
          });
        };
        later(function () { step(0); }, 450);
      });
    };
    paint();
    var row = ctx.el('div', { class: 'row mz-read-row', 'data-mz-read-row': '' }, [btn, note]);
    var hint = root.querySelector('.mz-hint');
    if (hint && hint.parentNode === root) root.insertBefore(row, hint); else root.appendChild(row);
    var baseStop = typeof out.stop === 'function' ? out.stop : null;
    out.stop = function (a) { halt(); if (baseStop) { try { baseStop(a); } catch (_) {} } };
    var baseReveal = typeof out.reveal === 'function' ? out.reveal : null;
    out.reveal = function (a) { halt(); if (baseReveal) { try { return baseReveal(a); } catch (_) {} } };
    return out;
  }

  function renderMazeReadingAloud(item, ctx) {
    return mazeReadAloud(item, ctx, renderMazeReading(item, ctx));
  }
  // The file is given both functions in full, so the one it carries has no outer references either.
  renderMazeReadingAloud.toString = function () {
    return 'function (item, ctx) {\nreturn (' + mazeReadAloud.toString() + ')(item, ctx, (' + renderMazeReading.toString() + ')(item, ctx));\n}';
  };

  var READ_ALOUD_ADAPTERS = {
    maze_reading: {
      title: 'Maze Reading',
      labels: MAZE_LABELS,
      render: renderMazeReadingAloud,
      prepare: prepareMazeCheck,
      score: scoreMazeReading,
      css: '.mz-read-row{margin:10px 0 0}',
    },
  };

  var READ_ALOUD_BLANK = '___';
  var READ_ALOUD_MAX_CLIP = 2 * 1024 * 1024;
  var READ_ALOUD_SENTENCE_URI = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/]+={0,2}$/i;
  var READ_ALOUD_WORD_URI = /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3);base64,[A-Za-z0-9+/]+={0,2}$/i;
  function readAloudWordKey(word) {
    return String(word == null ? '' : word).replace(/\s+/g, ' ').trim().toLowerCase().replace(/’/g, "'");
  }
  // The blanks of a file, with what they are read from, made the same way for the recordings and for the file:
  // { sentences: [text], blanks: [{ id, sentence, choices }] }. A sentence runs to . ! or ? (or a blank line) and is
  // kept only when it has a blank; it is shown text with every blank in it written ___ (never a choice), spaces
  // squeezed. input is what lessonFromMaze takes (passage, everyN, maxItems, seed, wordlist, overrides, or generated).
  function readAloudPlan(input) {
    var cfg = input && typeof input === 'object' ? input : {};
    var gen = cfg.generated && Array.isArray(cfg.generated.targets) && typeof cfg.generated.passage === 'string'
      ? cfg.generated
      : generateMaze(cfg.passage || '', {
        everyN: Math.max(MIN_EVERY_N, Math.min(MAX_EVERY_N, Math.round(Number(cfg.everyN) || DEFAULT_EVERY_N))),
        maxItems: cfg.maxItems || MAX_ITEMS,
        seed: cfg.seed,
        wordlist: cfg.wordlist,
        overrides: cfg.overrides,
      });
    var tokens = tokenizePassage(gen.passage || '');
    var targets = Array.isArray(gen.targets) ? gen.targets : [];
    var items = Array.isArray(gen.items) ? gen.items : [];
    var blankAt = Object.create(null);
    targets.forEach(function (t, i) { blankAt[t.tokenIndex] = i + 1; });
    var sentences = [], ofBlank = [];
    var close = function (from, to) {
      var text = '', inIt = [];
      for (var k = from; k < to; k++) {
        if (blankAt[k]) { text += READ_ALOUD_BLANK; inIt.push(blankAt[k] - 1); } else text += tokens[k].text;
      }
      if (!inIt.length) return;
      text = str(text);
      if (sentences.indexOf(text) < 0) sentences.push(text);
      inIt.forEach(function (b) { ofBlank[b] = text; });
    };
    var from = 0;
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].isParaBreak) { close(from, i); from = i + 1; }
      else if (tokens[i].isSentEnd) { close(from, i + 1); from = i + 1; }
    }
    close(from, tokens.length);
    return {
      sentences: sentences,
      blanks: targets.map(function (t, bi) {
        var it = items[bi] || t;
        return { id: t.id, sentence: ofBlank[bi] || '', choices: (Array.isArray(it.choices) ? it.choices : []).slice() };
      }),
    };
  }
  // The sentence texts to record for this file, in order, each once (the keys of input.readAloud.sentences).
  function readAloudTexts(input) {
    return readAloudPlan(input).sentences;
  }
  // Every choice word of the file, right and wrong, in lower case, each once (the keys of input.readAloud.words).
  function readAloudWords(input) {
    var out = [];
    readAloudPlan(input).blanks.forEach(function (b) {
      b.choices.forEach(function (c) { var k = readAloudWordKey(c); if (k && out.indexOf(k) < 0) out.push(k); });
    });
    return out;
  }
  // input.readAloud: { sentences: { text: data:audio/mpeg }, words: { word: data:audio/... } }, either may be empty.
  function readAloudSpec(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var pick = function (map, re, keyOf) {
      var outMap = Object.create(null);
      if (!map || typeof map !== 'object' || Array.isArray(map)) return outMap;
      Object.keys(map).forEach(function (k) {
        var v = map[k], key = keyOf(k);
        if (key && typeof v === 'string' && v.length <= READ_ALOUD_MAX_CLIP && re.test(v)) outMap[key] = v;
      });
      return outMap;
    };
    return { sentences: pick(raw.sentences, READ_ALOUD_SENTENCE_URI, function (k) { return str(k); }), words: pick(raw.words, READ_ALOUD_WORD_URI, readAloudWordKey) };
  }

  // ---------------------------------------------------------------------------
  // CBM-Maze Net Score Computation, 3-Consecutive-Error Ceiling & Early-Finish Proration
  // ---------------------------------------------------------------------------
  var MIN_PRORATION_SECONDS = 20;
  var CEILING_CONSECUTIVE_ERRORS = 3;

  function computeMazeNetScore(correct, incorrect) {
    var c = Math.max(0, Math.floor(Number(correct) || 0));
    var w = Math.max(0, Math.floor(Number(incorrect) || 0));
    return Math.max(0, c - w);
  }

  function scoreMazeResult(resultObj, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var r = resultObj && resultObj.result ? resultObj.result : (resultObj || {});
    var items = Array.isArray(r.items) ? r.items : [];
    var scored = items.filter(function (it) { return it && !it.practice; });
    var correct = 0;
    var incorrect = 0;
    var skipped = 0;
    var consecErrors = 0;
    var maxConsecErrors = 0;
    var ceilingItem = null;
    var ceilingItemIndex = null;
    var ceilingItemId = null;
    var correctBeforeCeiling = 0;
    var incorrectBeforeCeiling = 0;

    scored.forEach(function (it, idx) {
      if (it.flag === 'skipped') { skipped++; return; }
      if (!it.done || !(Number(it.attempts) > 0)) return;
      if (it.correct) {
        correct++;
        consecErrors = 0;
        if (ceilingItem === null) correctBeforeCeiling++;
      } else {
        incorrect++;
        consecErrors++;
        if (consecErrors > maxConsecErrors) maxConsecErrors = consecErrors;
        if (ceilingItem === null) {
          incorrectBeforeCeiling++;
          if (consecErrors >= CEILING_CONSECUTIVE_ERRORS) {
            ceilingItem = idx + 1;
            ceilingItemIndex = idx;
            ceilingItemId = it.itemId || it.id || ('mz-' + (idx + 1));
          }
        }
      }
    });

    var attempted = correct + incorrect;
    var netScore = computeMazeNetScore(correct, incorrect);
    var sc = r.score && typeof r.score === 'object' ? r.score : {};
    var untimed = sc.untimed === true || opts.untimed === true;
    var parseFiniteOpt = function (v) {
      if (v === null || v === undefined || typeof v === 'boolean') return null;
      if (typeof v === 'string' && !v.trim()) return null;
      var n = Number(v);
      return isFinite(n) ? n : null;
    };
    var rawLimit = parseFiniteOpt(sc.timeLimitS);
    var optLimit = parseFiniteOpt(opts.timeLimitS);
    var timeLimitS = rawLimit !== null ? rawLimit : optLimit;
    var rawElapsed = parseFiniteOpt(sc.elapsedS);
    var rawMs = parseFiniteOpt(r.durationMs);
    var hasElapsed = rawElapsed !== null || (rawMs !== null && rawMs > 0);
    var elapsedS = rawElapsed !== null ? rawElapsed : Math.round((rawMs || 0) / 1000);
    var completion = String(sc.completion || opts.completion || '').toLowerCase();
    var discontinueAfter3Errors = opts.discontinueAfter3Errors === true || sc.discontinueAfter3Errors === true || !!(r.check && r.check.discontinueAfter3Errors === true);

    var flags = [];
    var threeConsecutiveErrors = discontinueAfter3Errors && ceilingItem !== null;
    if (threeConsecutiveErrors) flags.push('three_consecutive_errors');

    // Early-finish proration: only when ALL blanks were genuinely attempted (no skips) before the timed window ends.
    var effectiveLimitS = !untimed && timeLimitS > 0 ? timeLimitS : null;
    var finishedAll = scored.length > 0 && skipped === 0 && attempted >= scored.length;
    var validCompletion = completion !== 'ended_early' && completion !== 'time_up_away';
    var earlyFinish = !untimed && effectiveLimitS !== null && finishedAll && validCompletion && hasElapsed && elapsedS >= 0 && elapsedS < effectiveLimitS;
    var prorated = false;
    var proratedNetScore = null;
    var proratedCorrect = null;
    var proratedRatePerMin = null;
    var proratedBlockedReason = '';

    if (earlyFinish) {
      if (elapsedS >= MIN_PRORATION_SECONDS) {
        prorated = true;
        proratedNetScore = Math.round(netScore * (effectiveLimitS / elapsedS));
        proratedCorrect = Math.round(correct * (effectiveLimitS / elapsedS));
        proratedRatePerMin = Math.round((netScore * 60 / elapsedS) * 10) / 10;
        flags.push('prorated_early_finish');
      } else {
        proratedBlockedReason = 'too_fast';
        flags.push('early_finish_too_fast');
      }
    }

    return {
      measure: sc.measure || 'maze_correct_3m',
      scoreUnit: sc.scoreUnit || 'items_correct',
      correct: correct,
      incorrect: incorrect,
      skipped: skipped,
      attempted: attempted,
      total: scored.length,
      netScore: netScore,
      accuracyPct: attempted ? Math.round((correct / attempted) * 100) : 0,
      elapsedS: elapsedS,
      timeLimitS: timeLimitS,
      untimed: untimed,
      discontinueAfter3Errors: discontinueAfter3Errors,
      three_consecutive_errors: threeConsecutiveErrors,
      ceilingItem: threeConsecutiveErrors ? ceilingItem : null,
      ceilingItemIndex: threeConsecutiveErrors ? ceilingItemIndex : null,
      ceilingItemId: threeConsecutiveErrors ? ceilingItemId : null,
      maxConsecutiveErrors: maxConsecErrors,
      netBeforeCeiling: threeConsecutiveErrors ? computeMazeNetScore(correctBeforeCeiling, incorrectBeforeCeiling) : netScore,
      prorated: prorated,
      proratedNetScore: proratedNetScore,
      proratedCorrect: proratedCorrect,
      proratedRatePerMin: proratedRatePerMin,
      proratedBlockedReason: proratedBlockedReason,
      flags: flags,
    };
  }

  // ---------------------------------------------------------------------------
  // Lesson & Packet Builders + Reopen Reader
  // ---------------------------------------------------------------------------
  function resolveLoader(explicit) {
    if (explicit && typeof explicit.buildHtml === 'function') return explicit;
    if (root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome.buildHtml === 'function') {
      return root.AlloWordSoundsTakeHome;
    }
    throw new Error('AlloWordSoundsTakeHome loader is required.');
  }

  function passages() {
    return STARTER_PASSAGES.map(clone);
  }

  function passageById(id) {
    for (var i = 0; i < STARTER_PASSAGES.length; i++) {
      if (STARTER_PASSAGES[i].id === id) return clone(STARTER_PASSAGES[i]);
    }
    return null;
  }

  function lessonFromMaze(input) {
    var cfg = input && typeof input === 'object' ? input : {};
    var mode = cfg.mode === 'probe' || cfg.mode === 'check' ? 'probe' : 'practice';
    var everyN = Math.max(MIN_EVERY_N, Math.min(MAX_EVERY_N, Math.round(Number(cfg.everyN) || DEFAULT_EVERY_N)));
    var generated = cfg.generated && Array.isArray(cfg.generated.items)
      ? cfg.generated
      : generateMaze(cfg.passage || '', {
        everyN: everyN,
        maxItems: cfg.maxItems || MAX_ITEMS,
        seed: cfg.seed,
        wordlist: cfg.wordlist,
        overrides: cfg.overrides,
      });

    if (!generated.items.length) {
      throw new Error('Passage needs at least two sentences with enough words to build Maze items.');
    }

    var title = str(cfg.title || 'Maze Reading Check', 80);
    var untimed = cfg.untimed === true;
    var discontinueAfter3Errors = mode === 'probe' && cfg.discontinueAfter3Errors === true;
    var rawTime = cfg.timeLimitS != null ? Number(cfg.timeLimitS) : DEFAULT_TIME_LIMIT_S;
    var timeLimitS = mode === 'probe' ? (untimed ? null : Math.max(30, Math.min(1800, Math.round(rawTime || DEFAULT_TIME_LIMIT_S)))) : null;
    var includeWarmup = mode === 'probe' && cfg.includeWarmup !== false;

    var finalItems = includeWarmup
      ? WARMUP_ITEMS.map(clone).concat(generated.items.map(clone))
      : generated.items.map(clone);

    // Read aloud (practice only; a check ignores input.readAloud): each blank gets the text of its sentence (say),
    // that sentence's recording (sayAudio) when there is one, and a recording for each choice (choiceAudio, null
    // where the word has none). The recordings go in lesson.audio.
    var readAloud = mode === 'practice' ? readAloudSpec(cfg.readAloud) : null;
    var readAloudAudio = null, readAloudInfo = null;
    if (readAloud) {
      var plan = readAloudPlan(Object.assign({}, cfg, { everyN: everyN, generated: generated }));
      readAloudAudio = {};
      readAloudInfo = { sentences: plan.sentences.length, recorded: 0, words: 0, wordsRecorded: 0 };
      var heardSentence = Object.create(null), seenWord = Object.create(null);
      finalItems.forEach(function (it, bi) {
        var text = plan.blanks[bi] ? plan.blanks[bi].sentence : '';
        it.say = text;
        if (text && readAloud.sentences[text]) {
          var sid = 'ms' + fnv1a('maze-sentence|' + text);
          readAloudAudio[sid] = readAloud.sentences[text];
          it.sayAudio = sid;
          heardSentence[text] = true;
        }
        it.choiceAudio = (it.choices || []).map(function (c) {
          var k = readAloudWordKey(c);
          if (k && !seenWord[k]) { seenWord[k] = true; readAloudInfo.words++; if (readAloud.words[k]) readAloudInfo.wordsRecorded++; }
          if (!k || !readAloud.words[k]) return null;
          var wid = 'mw' + fnv1a('maze-word|' + k);
          readAloudAudio[wid] = readAloud.words[k];
          return wid;
        });
      });
      readAloudInfo.recorded = Object.keys(heardSentence).length;
    }

    var homeLanguages = Array.isArray(cfg.homeLanguages)
      ? cfg.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(Boolean).slice(0, 14)
      : [];
    var bilingualGlossary = {};
    if (cfg.bilingualGlossary && typeof cfg.bilingualGlossary === 'object' && !Array.isArray(cfg.bilingualGlossary)) {
      bilingualGlossary = clone(cfg.bilingualGlossary);
    }
    var hasGlossary = Object.keys(bilingualGlossary).length > 0;

    var hasOverrides = !!(cfg.overrides && typeof cfg.overrides === 'object' && Object.keys(cfg.overrides).length);
    var canonical = null;
    if (mode === 'probe' && !hasOverrides) {
      var cleanIn = String(generated.passage || '').trim();
      for (var cp = 0; cp < STARTER_PASSAGES.length; cp++) {
        var sp = STARTER_PASSAGES[cp];
        if (sp.everyN === everyN && sp.passage.trim() === cleanIn) {
          canonical = sp;
          break;
        }
      }
    }
    var formLabel = mode === 'probe' ? str(cfg.form || (canonical ? canonical.form : 'Form A'), 40) : '';

    var basis = JSON.stringify({
      v: VERSION,
      mode: mode,
      title: title,
      everyN: everyN,
      untimed: untimed,
      discontinueAfter3Errors: discontinueAfter3Errors,
      timeLimitS: timeLimitS,
      includeWarmup: includeWarmup,
      form: formLabel,
      items: finalItems,
      homeLanguages: homeLanguages,
      bilingualGlossary: bilingualGlossary,
      stationMode: !!cfg.stationMode,
    });
    var rev = 'm' + fnv1a(basis);
    var lessonId = canonical ? canonical.canonicalId : (slug(title, 36) + '-maze-' + rev.slice(0, 5));

    var mazeMeta = mode === 'probe'
      ? { everyN: everyN, untimed: untimed, includeWarmup: includeWarmup }
      : { everyN: everyN, passage: generated.passage };
    if (readAloudInfo) mazeMeta.readAloud = readAloudInfo;
    if (discontinueAfter3Errors) mazeMeta.discontinueAfter3Errors = true;
    if (canonical) {
      mazeMeta.passageId = canonical.id;
      mazeMeta.benchmarkBand = canonical.bandKey;
    }

    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: lessonId,
      revision: rev,
      title: title,
      language: 'en',
      mode: mode,
      blocks: [{ activity: 'maze_reading', items: finalItems }],
      activityTitles: { maze_reading: 'Maze Reading' },
      audio: readAloudAudio || {},
      images: {},
      feedback: { correct: [], retry: null },
      mazeMeta: mazeMeta,
    };

    if (mode === 'probe') {
      lesson.form = formLabel;
      lesson.timeLimitS = timeLimitS;
      lesson.check = {
        measure: 'maze_correct_3m',
        scoreUnit: 'items_correct',
        allowSkip: true,
        scoringVersion: 1,
        formVersion: 2, // 2 = wrong choices matched on length, 2026-11-29
        untimed: untimed,
        usualTimeLimitS: DEFAULT_TIME_LIMIT_S,
      };
      if (discontinueAfter3Errors) lesson.check.discontinueAfter3Errors = true;
      if (canonical && canonical.bandKey) lesson.check.grade = canonical.bandKey;
    }
    if (homeLanguages.length) lesson.homeLanguages = homeLanguages;
    if (lesson.mode !== 'probe' && hasGlossary) lesson.bilingualGlossary = bilingualGlossary;
    if (cfg.stationMode === true) lesson.stationMode = true;
    return lesson;
  }

  // 2026-11-29: "Hear the directions" on the Get ready screen of a Maze check, from the same recordings as the math
  // checks (packets_check_directions.js: { clips: { line: data URI } }). The lines are the screen's own: the Maze
  // directions, the time line and the one-try line. Every line needs a recording of exactly its words, or the file gets
  // none (a translated screen, a missing clip). A time with no recording of its own (a custom timer) drops only the time
  // line. Played only when the button is pressed, so a check without audio stays the default for the student.
  function mazeDirections(lesson, loader, bank, labels) {
    if (!lesson || lesson.mode !== 'probe' || !bank || typeof bank !== 'object' || !bank.clips || typeof bank.clips !== 'object') return null;
    if (!loader || typeof loader !== 'object' || !loader.CHECK_LABELS) return null;
    var copy = function (src) {
      var out = {};
      if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
      Object.keys(src).forEach(function (k) { if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') out[k] = src[k]; });
      return out;
    };
    var L = Object.assign({}, copy(loader.CHECK_LABELS), copy(MAZE_LABELS), copy(labels));
    var txt = function (v) { return typeof v === 'string' ? v : ''; };
    var n = Math.round(Number(lesson.timeLimitS));
    var timeLine;
    if (!(n > 0)) timeLine = txt(L.check_ready_untimed);
    else {
      var time = n % 60 === 0 ? (n === 60 ? txt(L.check_one_minute) : txt(L.check_minutes).replace('{n}', n / 60)) : txt(L.check_seconds).replace('{n}', n);
      timeLine = txt(L.check_ready_timed).replace('{time}', time);
    }
    var howLine = txt(L.maze_reading_directions);
    var tryLine = txt(L.check_ready_one_try);
    var isAudioUri = function (uri) { return /^data:audio\/(?:mpeg|wav);base64,[A-Za-z0-9+/]+=*$/.test(uri); };
    var clipFor = function (line) { return line && Object.prototype.hasOwnProperty.call(bank.clips, line) ? txt(bank.clips[line]) : ''; };
    var lines = [howLine, timeLine, tryLine];
    var clips = lines.map(clipFor);
    if (clips.some(function (uri) { return !isAudioUri(uri); })) {
      var sameTimeWords = ['check_ready_timed', 'check_ready_untimed', 'check_one_minute', 'check_minutes', 'check_seconds'].every(function (k) { return txt(L[k]) === txt(loader.CHECK_LABELS[k]); });
      if (n > 0 && sameTimeWords && !clipFor(timeLine) && isAudioUri(clips[0]) && isAudioUri(clips[2])) {
        lines = [howLine, tryLine];
        clips = [clips[0], clips[2]];
      } else {
        return null;
      }
    }
    return { lines: lines, clips: clips, voice: txt(bank.voice).slice(0, 120) || 'a machine voice' };
  }

  function buildMazePacket(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = resolveLoader(opts.loader);
    var lesson = opts.lesson && Array.isArray(opts.lesson.blocks) ? clone(opts.lesson) : lessonFromMaze(opts);
    var isProbe = lesson.mode === 'probe';
    if (isProbe && lesson.bilingualGlossary) delete lesson.bilingualGlossary;

    var rawLangs = opts.homeLanguages != null ? opts.homeLanguages : lesson.homeLanguages;
    var hasLangs = Array.isArray(rawLangs) ? rawLangs.length > 0 : !!(typeof rawLangs === 'string' && rawLangs.trim());
    var rawGloss = opts.bilingualGlossary != null ? opts.bilingualGlossary : lesson.bilingualGlossary;
    var hasGloss = !isProbe && !!(rawGloss && typeof rawGloss === 'object' && Object.keys(rawGloss).length > 0);

    // Read aloud travels only in a practice file made with it. The device voice goes in only when a sentence has no
    // recording (a teacher's own passage), and reads only those sentences.
    var raMeta = !isProbe && lesson.mazeMeta && lesson.mazeMeta.readAloud && typeof lesson.mazeMeta.readAloud === 'object' ? lesson.mazeMeta.readAloud : null;
    var raItems = raMeta ? ((lesson.blocks[0] && lesson.blocks[0].items) || []) : [];
    var raVoice = !!raMeta && raItems.some(function (it) { return it && !it.sayAudio; });

    var buildOpts = {
      extraAdapters: isProbe ? undefined : (raMeta ? READ_ALOUD_ADAPTERS : ADAPTERS),
      readAloud: raVoice ? true : undefined,
      adapters: isProbe ? ADAPTERS : undefined,
      core: isProbe ? { soundAnswerMatches: function () { return false; } } : undefined,
      extraCss: EXTRA_CSS,
      title: opts.title || lesson.title,
      labels: opts.labels,
      teacherCode: opts.teacherCode,
      qrPublicKey: opts.qrPublicKey,
      qrCrypto: opts.qrCrypto,
      stationMode: opts.stationMode === true || lesson.stationMode === true,
      homeLanguages: hasLangs ? rawLangs : undefined,
      bilingualGlossary: hasGloss ? rawGloss : undefined,
      stationBilingual: opts.stationBilingual || root.AlloPacketStationBilingual,
    };

    var spoken = isProbe && opts.directions ? mazeDirections(lesson, loader, opts.directions, opts.labels) : null;
    if (spoken) {
      lesson.audio = Object.assign({}, lesson.audio || {});
      lesson.directions = spoken.clips.map(function (uri, i) { var id = 'directions-' + (i + 1); lesson.audio[id] = uri; return id; });
      buildOpts.labels = Object.assign({ about_never: 'It never uses the microphone or the camera. It has no cookies and runs no AI. The voice that reads the directions is a set of recordings made ahead of time with a computer voice; this file makes no speech itself.' }, opts.labels || {});
      buildOpts.attributions = ['Recordings of the directions: made ahead of time with ' + spoken.voice + '. No person has listened to each one.'];
    }

    var baseHtml = loader.buildHtml(lesson, buildOpts);
    var cleanLearner = codeName(opts.learner || '');
    var html = cleanLearner ? withCodeName(baseHtml, cleanLearner) : baseHtml;
    var plain = fileName(lesson.title, lesson.mode, '');
    var name = fileName(lesson.title, lesson.mode, cleanLearner);
    var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(html).length : html.length;
    var allItems = (lesson.blocks[0] && lesson.blocks[0].items) || [];
    var scoredCount = allItems.filter(function (it) { return !it.practice; }).length;
    var warmupCount = allItems.length - scoredCount;
    var readAloudOut;
    if (raMeta) {
      var clipBytes = 0;
      Object.keys(lesson.audio || {}).forEach(function (id) { clipBytes += String(lesson.audio[id]).length; });
      readAloudOut = {
        sentences: Number(raMeta.sentences) || 0,
        recorded: Number(raMeta.recorded) || 0,
        words: Number(raMeta.words) || 0,
        wordsRecorded: Number(raMeta.wordsRecorded) || 0,
        deviceVoice: raVoice,
        clipBytes: clipBytes,
      };
    }

    var built = {
      html: html,
      baseHtml: baseHtml,
      bytes: bytes,
      lesson: lesson,
      name: name,
      plain: plain,
      learner: cleanLearner,
      mode: isProbe ? 'probe' : 'practice',
      itemCount: scoredCount,
      warmupCount: warmupCount,
      revision: lesson.revision,
      spoken: spoken ? spoken.lines : null,
    };
    if (readAloudOut) built.readAloud = readAloudOut;
    return built;
  }

  function readMazePacket(input, verifyCore) {
    var verify = verifyCore || root.AlloPacketVerify;
    var fail = function (kind, why, page) {
      return { ok: false, kind: kind, why: why, page: page || null, notes: [] };
    };
    if (!verify || typeof verify.readParts !== 'function') {
      return fail('other', 'This page could not load the file reader. Load the page again.');
    }
    var parts = verify.readParts(input);
    if (parts.refused === 'too_big') return fail('other', 'This file is larger than 60 MB.');
    if (parts.refused === 'empty') return fail('other', 'This file is empty.');
    if (parts.refused) return fail('other', 'This browser could not read the file.');
    if (parts.kind === 'results') {
      return fail('results', 'This is a results file, not a Maze check file. Add up results reads it.', { href: 'packets-results.html', name: 'Add up results' });
    }
    if (!parts.ok || !parts.lesson) {
      return fail('other', 'This is not a packet file made with this page. Choose the .html file you saved in step 3.');
    }
    var lesson = parts.lesson;
    var manifest = parts.manifest || {};
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
    if (!blocks.length || !blocks.every(function (b) { return b && b.activity === 'maze_reading'; })) {
      return fail('other', 'This packet uses another activity type. Open it in the maker page that built it.', { href: 'packets.html', name: 'Packets home' });
    }
    var mode = lesson.mode === 'probe' || (manifest.packet && manifest.packet.mode === 'check') ? 'probe' : 'practice';
    var meta = lesson.mazeMeta && typeof lesson.mazeMeta === 'object' ? lesson.mazeMeta : {};
    var rawItems = Array.isArray(blocks[0].items) ? blocks[0].items : [];
    var scoredItems = rawItems.filter(function (it) { return it && !it.practice; });
    var notes = [];
    var passage = '';
    var overrides = {};

    var checkKeySealed = false;
    if (mode === 'practice') {
      passage = typeof meta.passage === 'string' && meta.passage.trim()
        ? meta.passage
        : scoredItems.map(function (it, idx) {
          var tail = idx === scoredItems.length - 1 ? String(it.after || '') : '';
          return String(it.before || '') + String(it.answer || '') + tail;
        }).join('');
      scoredItems.forEach(function (it, idx) {
        if (Array.isArray(it.choices) && it.choices.length === 3 && it.answer) {
          overrides[idx] = { choices: it.choices.slice(), answer: it.answer };
        }
      });
    } else {
      var canonicalRef = meta.passageId ? passageById(meta.passageId) : null;
      if (canonicalRef) {
        passage = canonicalRef.passage;
        notes.push('Restored built-in Form ' + canonicalRef.form + ' matched passage text cleanly (answers stay hidden in the student check file).');
      } else {
        checkKeySealed = true;
        passage = scoredItems.map(function (it, idx) {
          var tail = idx === scoredItems.length - 1 ? String(it.after || '') : '';
          var pick = Array.isArray(it.choices) && it.choices[0] ? it.choices[0] : 'word';
          return String(it.before || '') + pick + tail;
        }).join('');
        notes.push('Check mode seals answers inside the file, so the passage was reconstructed using placeholder choices — review every target answer and distractor before saving again.');
      }
    }

    var teacherCode = !!(lesson.check && lesson.check.lock);
    if (teacherCode) {
      notes.push('A teacher code is not stored in plain text inside the file. Enter it again if needed.');
    }
    var homeLanguages = [];
    if (lesson.bilingual && Array.isArray(lesson.bilingual.codes)) {
      homeLanguages = lesson.bilingual.codes.map(function (c) { return String(c || '').toLowerCase(); }).filter(Boolean);
    } else if (Array.isArray(lesson.homeLanguages)) {
      homeLanguages = lesson.homeLanguages.slice();
    }

    return {
      ok: true,
      kind: 'maze',
      title: str(lesson.title || manifest.title, 80),
      mode: mode,
      everyN: Math.max(MIN_EVERY_N, Math.min(MAX_EVERY_N, Math.round(Number(meta.everyN) || DEFAULT_EVERY_N))),
      passage: passage,
      overrides: overrides,
      form: str(lesson.form, 40) || 'Form A',
      timeLimitS: lesson.timeLimitS != null ? Number(lesson.timeLimitS) : null,
      untimed: !!(meta.untimed || (lesson.check && lesson.check.untimed)),
      discontinueAfter3Errors: !!(meta.discontinueAfter3Errors || (lesson.check && lesson.check.discontinueAfter3Errors)),
      includeWarmup: meta.includeWarmup !== false,
      homeLanguages: homeLanguages,
      bilingualGlossary: lesson.bilingual && lesson.bilingual.glossary && typeof lesson.bilingual.glossary === 'object' ? clone(lesson.bilingual.glossary) : {},
      stationMode: lesson.stationMode === true || manifest.stationMode === true,
      qrPublicKey: (lesson.qr && typeof lesson.qr.k === 'string') ? lesson.qr.k : '',
      learner: codeName(manifest.learner || ''),
      teacherCode: teacherCode,
      passageId: typeof meta.passageId === 'string' ? meta.passageId : '',
      benchmarkBand: typeof meta.benchmarkBand === 'string' ? meta.benchmarkBand : '',
      itemCount: scoredItems.length,
      readAloud: mode === 'practice' && !!(meta.readAloud && typeof meta.readAloud === 'object'),
      checkKeySealed: checkKeySealed,
      notes: notes,
    };
  }

  function benchmarkBands() {
    var order = ['2-3', '4-5', '6-8', '9-12', 'hilo-6-12'];
    return order.map(function (bk) {
      var list = STARTER_PASSAGES.filter(function (p) { return p.bandKey === bk; }).map(clone);
      return {
        bandKey: bk,
        gradeBand: list[0] ? list[0].gradeBand : ('Grades ' + bk),
        canonicalId: list[0] ? list[0].canonicalId : ('maze-reading-g' + bk),
        forms: list,
      };
    });
  }

  function recommendedBlanksFor(timeLimitS) {
    var secs = Math.max(30, Math.min(1800, Math.round(Number(timeLimitS) || DEFAULT_TIME_LIMIT_S)));
    return Math.max(12, Math.round((secs / 60) * MIN_BLANKS_PER_MIN));
  }

  function checkLengthRisk(blankCount, timeLimitS) {
    var count = Math.max(0, Math.floor(Number(blankCount) || 0));
    var secs = Math.max(30, Math.min(1800, Math.round(Number(timeLimitS) || DEFAULT_TIME_LIMIT_S)));
    var recommended = recommendedBlanksFor(secs);
    return {
      short: count > 0 && count < recommended,
      blankCount: count,
      timeLimitS: secs,
      recommendedBlanks: recommended,
      recommendedWords: Math.round(recommended * DEFAULT_EVERY_N * 1.1),
    };
  }

  var api = {
    VERSION: VERSION,
    DEFAULT_EVERY_N: DEFAULT_EVERY_N,
    MIN_EVERY_N: MIN_EVERY_N,
    MAX_EVERY_N: MAX_EVERY_N,
    DEFAULT_TIME_LIMIT_S: DEFAULT_TIME_LIMIT_S,
    MAX_ITEMS: MAX_ITEMS,
    MIN_BLANKS_PER_MIN: MIN_BLANKS_PER_MIN,
    MIN_PRORATION_SECONDS: MIN_PRORATION_SECONDS,
    CEILING_CONSECUTIVE_ERRORS: CEILING_CONSECUTIVE_ERRORS,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    MAZE_LABELS: MAZE_LABELS,
    mazeDirections: mazeDirections,
    WARMUP_ITEMS: WARMUP_ITEMS,
    passages: passages,
    passageById: passageById,
    benchmarkBands: benchmarkBands,
    recommendedBlanksFor: recommendedBlanksFor,
    checkLengthRisk: checkLengthRisk,
    generateMaze: generateMaze,
    computeMazeNetScore: computeMazeNetScore,
    scoreMazeResult: scoreMazeResult,
    lessonFromMaze: lessonFromMaze,
    buildMazePacket: buildMazePacket,
    readMazePacket: readMazePacket,
    readAloudTexts: readAloudTexts,
    readAloudWords: readAloudWords,
    readAloudPlan: readAloudPlan,
    codeName: codeName,
    withCodeName: withCodeName,
    fileName: fileName,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketMaze = api;
})(typeof window !== 'undefined' ? window : globalThis);
