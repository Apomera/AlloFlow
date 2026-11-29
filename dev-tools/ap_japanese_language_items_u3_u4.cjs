#!/usr/bin/env node
'use strict';

// 74 original UTF-8 Japanese (hiragana/katakana/kanji) items covering AP Japanese Unit 3 (37 items: 3.1-3.6)
// and Unit 4 (37 items: 4.1-4.6), with romaji/English rationales >= 120 chars and distinct >= 11-word wrongReasons.

const JAPANESE_ITEMS_U3_U4 = [
  // ===================== UNIT 3: INFLUENCES OF BEAUTY AND ART (37 items) =====================
  // Topic 3.1 (7 items): Wabi-Sabi, Mono no Aware & Seasonal Aesthetics
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の美意識「わび・さび」を最も的確に表している特徴はどれですか。',
    answer: '簡素さや不完全さ、経年の趣に静かな美を見いだす感性',
    distractors: [
      '金銀や宝石を隙間なく並べて豪華絢爛を競う装飾様式',
      'すべての器を工場で一ミリの誤差もなく大量生産する基準',
      '自然の植物をすべて人工プラスチック製に置き換える設計',
    ],
    rationale: 'Wabi-sabi (わび・さび) honors understated simplicity, natural asymmetry, and weathered patina—finding serene depth in imperfect, time-worn beauty rather than flashy symmetry.',
    wrongReasons: [
      'Competing with lavish jewels and gilded splendor contrasts directly with rustic wabi-sabi restraint.',
      'Wabi-sabi prizes unique hand-thrown organic irregularity rather than identical factory perfection.',
      'Authentically embracing natural wood, clay, and moss opposes synthetic plastic imitation.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '春に満開になった桜がわずか一週間ほどで風に舞い散る姿に、日本人が深い美しさと切なさを感じる美意識を何と言いますか。',
    answer: '物の哀れ（もののあわれ）',
    distractors: [
      '年功序列（ねんこうじょれつ）',
      '交通渋滞（こうつうじゅうたい）',
      '大量消費（たいりょうしょうひ）',
    ],
    rationale: 'Mono no aware (物の哀れ)—articulated in classical Heian literature like The Tale of Genji—captures tender awareness of impermanence, making brief cherry blossoms (桜) all the more precious.',
    wrongReasons: [
      '年功序列 is a traditional seniority-based employment system rather than an aesthetic feeling toward fleeting beauty.',
      '交通渋滞 means roadway traffic congestion, unrelated to seasonal poetic poignancy.',
      '大量消費 means mass consumerism, far removed from classical Japanese seasonal aesthetics.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '京都の龍安寺などに見られる「枯山水（かれさんすい）」の石庭は、水を一切使わずに白い砂の波紋と岩だけで海や山を表現しています。この庭園が鑑賞者に促す体験は？',
    answer: '余白を静かに眺めながら心の中で自然の風景を思い描く体験',
    distractors: [
      '白い砂の上に自由に絵を描いたり砂山を作って遊ぶ体験',
      '庭園の中央に大型モーターボートを浮かべて競争する体験',
      '色鮮やかな熱帯魚が泳ぐ水槽を歩きながら見る体験',
    ],
    rationale: 'Zen dry rock gardens—枯山水 (karesansui)—use raked white gravel and sculpted stones to evoke vast oceans and mountain peaks in stillness, inviting mindful contemplation.',
    wrongReasons: [
      'Raked temple gravel patterns are sacred contemplative artworks viewed calmly from the veranda, never playgrounds.',
      'Karesansui gardens famously use ZERO water, ruling out motorboats or tropical fish aquariums.',
      'Monochrome stone, moss, and gravel create serene Zen abstraction rather than bright tropical aquariums.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の和菓子（わがし）は、春の桜餅、夏の涼しげな水ようかん、秋の紅葉形の練り切りなど季節ごとに姿を変えます。これは日本文化のどんな特徴の表れですか。',
    answer: '四季の移ろいを味覚だけでなく視覚でも愛でる「季節感」',
    distractors: [
      '一年中まったく同じ色と形の菓子しか作ってはいけない規則',
      '和菓子は砂糖を一切使わず塩だけで味付けする伝統',
      '季節の名称を覚えるための学校テスト専用の教材',
    ],
    rationale: 'Japanese seasonal confections (和菓子, wagashi) mirror sakura petals, cool summer streams, and autumn maple leaves—celebrating 季節感 (kisetsukan, keen sensitivity to the four seasons) with every sense.',
    wrongReasons: [
      'Wagashi artisans intentionally transform shapes, colors, and seasonal fillings every few weeks rather than staying uniform.',
      'Traditional wagashi feature delicate sweet red bean paste (あんこ) balanced harmoniously with bitter matcha tea.',
      'Seasonal sweets delight everyday families and tea guests across Japan rather than serving strictly as exam props.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本では春の「花見（桜）」だけでなく、秋の「紅葉狩り（もみじがり）」も大変人気があります。「紅葉狩り」という言葉の本来の意味はどれですか。',
    answer: '赤や黄色に色づいた秋の山野を歩いて紅葉を鑑賞すること',
    distractors: [
      '山に入って野生の動物を弓矢で捕まえる伝統的な狩猟',
      '公園の紅葉した木をすべて切り倒して薪にすること',
      '秋に落ちた葉をすべて集めて青いペンキで塗り直す行事',
    ],
    rationale: '紅葉狩り (momijigari, literally "autumn-leaf hunting") is Japan\'s beloved autumn counterpart to spring hanami—strolling through crimson maple hills to savor seasonal color.',
    wrongReasons: [
      'In classical Japanese aesthetics, 狩り ("hunting") poetically denotes seeking out seasonal blossoms or foliage, not wildlife.',
      'Admirers preserve and photograph autumn maples respectfully rather than cutting down park trees.',
      'Natural scarlet and golden autumn colors are treasured untouched rather than painted artificially.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の絵画や音楽、会話で大切にされる「間（ま）」という概念は、どのような美学を指しますか。',
    answer: '音のない静寂や余白が生み出す豊かな緊張感と余韻',
    distractors: [
      '一秒の休みもなく大音量で演奏し続けるスピード重視の表現',
      '絵の具を何十回も厚く塗り重ねて隙間を完全に消す技法',
      '会話中に相手の話を遮って自分の意見だけを叫ぶ態度',
    ],
    rationale: 'Ma (間)—meaningful pause, interval, or open negative space—gives Japanese music, Noh theater, gardens, and polite conversation breathing room and emotional resonance.',
    wrongReasons: [
      'Unrelenting high-volume speed eliminates the quiet expressive pause at the heart of 間 (ma).',
      'Covering every millimeter with thick paint opposes the luminous open space cherished in Japanese aesthetics.',
      'Interrupting others aggressively violates both conversational 間 and Japanese interpersonal harmony.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '美術館の解説：「この茶碗のわずかな歪みと素朴な土の風合いにこそ、作り手の温もりと自然の調和が宿っている。」この解説が評価している美の基準は？',
    answer: '人工的な均一さよりも手作りの個性と自然の風合いを尊ぶ基準',
    distractors: [
      '少しでも形が歪んだ陶器は失敗作として廃棄すべきだという基準',
      '茶碗は必ず金属製で鏡のように光っていなければならない基準',
      '土の風合いを隠すために派手な蛍光色の塗料を塗る基準',
    ],
    rationale: 'Praising a tea bowl\'s slight organic irregularity (わずかな歪み) and earthy clay texture (素朴な土の風合い) captures the very essence of wabi-sabi ceramic appreciation (like Raku ware, 楽焼).',
    wrongReasons: [
      'The museum label explicitly treasures subtle handmade asymmetry rather than condemning it as defective waste.',
      'Traditional tea bowls celebrate warm tactile ceramic clay rather than mirror-polished industrial metal.',
      'Bright neon coatings would obscure the natural earthy clay patina lauded by the curator.',
    ],
  },

  // Topic 3.2 (6 items): Tea Ceremony (茶道), Ikebana, Calligraphy & Kintsugi
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '茶道（さどう）の精神を表す有名な四字熟語「一期一会（いちごいちえ）」は、お茶会に臨む主人と客にどのような心構えを教えていますか。',
    answer: '一生に一度きりの出会いと思い、誠心誠意もてなし味わう心',
    distractors: [
      '一年に一度だけ春にイチゴを食べながらお茶を飲む規則',
      '同じ相手とは二度と会ってはいけないという厳しい戒律',
      'お茶を五秒以内に飲み干してすぐ立ち去る作法',
    ],
    rationale: 'Ichigo ichie (一期一会, "one lifetime, one encounter") reminds both host and guests in 茶道 (sadō) to treat every single gathering as an unrepeatable treasure worthy of complete mindfulness.',
    wrongReasons: [
      'Although いちご sounds like strawberry, 一期 means "one lifetime" rather than eating seasonal berries.',
      'Guests may gladly meet again—the saying teaches cherishing EACH moment because exact circumstances never repeat.',
      'Tea ceremony is unhurried meditative hospitality rather than racing to finish in five seconds.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '茶道の基本精神として千利休が説いた四つの言葉「和・敬・清・寂（わけいせいじゃく）」のうち、「清（せい）」と「敬（けい）」が表す態度はどれですか。',
    answer: '場と心を清らかに保ち、互いを敬い合う態度',
    distractors: [
      '高価な茶道具の値段を客に自慢して競い合う態度',
      '茶室の床を掃除せず自然のままの泥を残す態度',
      '身分の高い人だけが最初にお茶を飲み他は無視する態度',
    ],
    rationale: 'Sen no Rikyū\'s four principles—和 (harmony), 敬 (respect), 清 (purity/cleanliness), 寂 (tranquility)—unite spotless physical and inner purity with egalitarian mutual respect inside the tearoom.',
    wrongReasons: [
      'Boasting over expensive utensils contradicts both humble respect (敬) and wabi-sabi simplicity.',
      '清 (purity) emphasizes sweeping the garden path and purifying utensils cleanly before every gathering.',
      'Even samurai removed swords at the low tearoom doorway (にじり口) to enter as equal, respectful guests.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の伝統的な「生け花（華道）」が、花束を左右対称にぎっしり詰める西洋式フラワーアレンジメントと大きく異なる美学はどれですか。',
    answer: '枝の線や非対称の調和、そして花のない空間（余白）を生かす点',
    distractors: [
      '茎や葉をすべて切り落として花びらだけを水面に浮かべる点',
      '必ず百本以上の同じ色のバラだけを使う決まりがある点',
      '枯れた枝や季節のつぼみを一切使ってはならない規則がある点',
    ],
    rationale: 'Ikebana (生け花 / 華道, kadō) sculpts asymmetry, graceful branch lines, and open negative space (余白)—honoring living buds, leaves, and seasonal balance with minimal stems.',
    wrongReasons: [
      'Stems, curved branches, and leaves are vital expressive lines in ikebana rather than discarded.',
      'Ikebana often achieves breathtaking elegance with just three carefully angled stems rather than a hundred identical roses.',
      'Buds (future), blooms (present), and dry branches (past) are all treasured in ikebana to evoke time\'s flow.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '近年、海外でも注目される日本の「金継ぎ（きんつぎ）」のワークショップに若い世代が多く参加しています。現代の環境意識とも深く響き合う理由は？',
    answer: '壊れた物をすぐ捨てず、手間をかけて直し長く愛着を持つ精神',
    distractors: [
      '壊れた陶器を溶かしてプラスチック製品に作り変える技術',
      '新品の皿をわざと毎日割って金粉を塗る商業ゲーム',
      '割れた器を修理せずにそのまま危険な状態で使い続けること',
    ],
    rationale: 'Kintsugi (金継ぎ) unites wabi-sabi aesthetics with modern circular sustainability (もったいない)—honoring patient repair so treasured ceramics live on even more meaningfully instead of hitting landfills.',
    wrongReasons: [
      'Ceramic pottery is repaired lovingly with natural urushi lacquer and gold dust, never melted into plastic.',
      'Kintsugi cherishes accidental real-life wear and repair rather than smashing new dishes intentionally.',
      'Natural lacquer bonds shards cleanly and smoothly so mended vessels return safely to everyday use.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の正月に新しい年の抱負や好きな言葉を毛筆で半紙に書く伝統行事を何と言いますか。',
    answer: '書き初め（かきぞめ）',
    distractors: [
      '盆踊り（ぼんおどり）',
      '豆まき（まめまき）',
      '紅葉狩り（もみじがり）',
    ],
    rationale: 'Kakizome (書き初め, traditionally performed on January 2) is the first brush calligraphy of the New Year, where students and families write auspicious resolutions or poetic phrases.',
    wrongReasons: [
      '盆踊り is summer Obon folk dancing in August rather than New Year\'s brush calligraphy.',
      '豆まき is February Setsubun bean-throwing rather than a January calligraphy tradition.',
      '紅葉狩り is autumn maple viewing rather than writing New Year resolutions with ink and brush.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の伝統芸道には「茶道」「華道」「書道」「柔道」「剣道」のように「道（どう）」の字が付くものが多くあります。この「道」が表す共通の価値観は？',
    answer: '技術の上達だけでなく、生涯を通じて礼儀や人間性を磨く姿勢',
    distractors: [
      'すべて屋外の舗装道路の上だけで行うという場所の規則',
      '一週間の短期講習を受ければ完全に極められる手軽さ',
      '試合の勝敗だけを目的とし礼儀作法は不要とする考え方',
    ],
    rationale: 'The suffix 道 (dō, "Way/Path") in sadō, kadō, shodō, jūdō, and kendō signifies lifelong discipline uniting technical craft with courtesy, mindfulness, and character growth.',
    wrongReasons: [
      '道 is a philosophical metaphor for a lifelong path of cultivation rather than literally practicing on paved roads.',
      'Every traditional Japanese dō emphasizes patient lifelong refinement rather than instant one-week mastery.',
      'Courtesy ("begins and ends with a bow", 礼に始まり礼に終わる) lies at the very heart of every dō.',
    ],
  },

  // Topic 3.3 (6 items): Performing Arts (Kabuki, Noh, Rakugo) & Instruments
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '歌舞伎（かぶき）の劇場で客席の中を貫くように延び、役者が観客のすぐそばを通って華やかに登場・退場する通路を何と言いますか。',
    answer: '花道（はなみち）',
    distractors: [
      '玄関（げんかん）',
      '縁側（えんがわ）',
      '改札（かいさつ）',
    ],
    rationale: 'The hanamichi (花道, literally "flower path") is Kabuki\'s signature raised runway cutting straight through the audience, bringing dynamic poses (見得) thrillingly close to spectators.',
    wrongReasons: [
      '玄関 is the sunken shoe-removal entryway of a Japanese house rather than a Kabuki theater runway.',
      '縁側 is the wooden veranda bordering a traditional home\'s garden rather than a stage walkway.',
      '改札 refers to automated train-station ticket gates rather than a theatrical performance aisle.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '14世紀に観阿弥・世阿弥によって大成され、役者が木彫りの面（能面）をつけて静謐に舞う日本の古典芸能はどれですか。',
    answer: '能（のう）',
    distractors: [
      '漫才（まんざい）',
      '落語（らくご）',
      'カラオケ',
    ],
    rationale: 'Noh (能, Nō)—perfected in the 14th century by Kan\'ami and Zeami—is UNESCO-recognized classical masked dance-drama prized for quiet spiritual depth (幽玄, yūgen).',
    wrongReasons: [
      '漫才 (manzai) is rapid-fire modern stand-up duo comedy popular in Osaka rather than medieval masked drama.',
      '落語 (rakugo) is unmasked solo comic storytelling seated on a cushion rather than masked dance-drama.',
      'カラオケ is modern participatory sing-along entertainment rather than 14th-century classical theater.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '歌舞伎では近年、人気の現代漫画やアニメを原作とした「新作歌舞伎」が上演され、若い観客が初めて劇場へ足を運ぶきっかけになっています。この試みの意義は？',
    answer: '伝統の演技技法を生かしつつ新しい世代へ魅力を広げる点',
    distractors: [
      '古典演目をすべて禁止してアニメ上映会だけにする点',
      '歌舞伎役者が伝統的な化粧や衣装を完全に廃止した点',
      '劇場内での生演奏をやめて無音で上演するようにした点',
    ],
    rationale: 'Staging modern manga-inspired "New Kabuki" (新作歌舞伎) keeps Edo stagecraft alive—including live shamisen, 隈取 makeup, and 花道 entrances—while welcoming a fresh wave of young theatergoers.',
    wrongReasons: [
      'Classic Edo masterpieces continue anchoring Kabuki seasons alongside innovative new productions.',
      'New Kabuki famously adapts traditional vibrant costumes, wigs, and stylized 見得 poses to new stories.',
      'Live traditional percussion and shamisen accompaniment remain integral to Kabuki theater energy.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の伝統楽器である「琴（筝・こと）」「三味線（しゃみせん）」「尺八（しゃくはち）」のうち、竹で作られた縦笛（管楽器）はどれですか。',
    answer: '尺八（しゃくはち）',
    distractors: [
      '琴（13本の弦を爪ではじく楽器）',
      '三味線（3本の弦を撥で弾く楽器）',
      '和太鼓（木の胴に皮を張った打楽器）',
    ],
    rationale: 'The shakuhachi (尺八, named for its standard length of one shaku eight sun) is a meditative end-blown bamboo flute, whereas koto and shamisen are plucked strings and taiko is a drum.',
    wrongReasons: [
      'The koto is a 13-stringed horizontal plucked zither played with finger picks (爪), not a bamboo flute.',
      'The shamisen is a three-stringed plucked lute played with a wide plectrum (撥), not a wind instrument.',
      'Taiko is a powerful percussion drum struck with wooden bachi sticks rather than a bamboo flute.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '落語家がそばを食べる場面で、本物のどんぶりも箸も持たず、閉じた扇子を箸に見立てて「ずずっ」と音を立てると、観客には湯気まで見えるように感じられます。この芸の魅力は？',
    answer: '最小限の道具と巧みな仕草で観客の想像力を引き出す点',
    distractors: [
      '高座の上で本当に熱いそばを調理して客席に配る点',
      '最新鋭の3Dホログラム映像を使って本物の麺を映す点',
      '落語家が一切声を出さずに字幕だけで話を進める点',
    ],
    rationale: 'A Rakugo storyteller turning a folded fan (扇子) into chopsticks and miming slurping noodles exemplifies Japanese minimalist artistry—activating the audience\'s vivid imagination with zero clutter.',
    wrongReasons: [
      'No real food or bowls ever appear onstage; the entire magic lies in expressive mime and voice craft.',
      'Traditional Rakugo relies purely on human voice, facial expression, fan, and towel—never 3D holograms.',
      'Lively vocal dialogue switching swiftly between comic characters is the very heartbeat of Rakugo.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '能の舞台で役者がつける「能面（のうめん）」は、顔の角度をわずかに上向き（照らす）や下向き（曇らす）に傾けるだけで喜びや悲しみを表現します。この工夫が示すものは？',
    answer: '光と影の繊細な変化で豊かな感情を暗示する高度な表現力',
    distractors: [
      '能面が電池式モーターで自動的に目や口を動かす仕組み',
      '役者が一分ごとに舞台裏へ走って十種類の面を付け替える規則',
      '能には登場人物の喜怒哀楽が一切存在しないという決まり',
    ],
    rationale: 'Subtle tilts of a carved wooden Noh mask—tilting slightly up to catch light (照らす, joy) or down into shadow (曇らす, sorrow)—show Japan\'s extraordinary mastery of understated visual nuance.',
    wrongReasons: [
      'Noh masks are hand-carved cypress wood artworks with zero electric motors or mechanical moving parts.',
      'A single finely carved mask expresses shifting emotions cleanly through subtle head angles and lighting.',
      'Noh dramas explore profound human grief, longing, and transcendence through restrained poetic craft.',
    ],
  },

  // Topic 3.4 (6 items): Haiku, Literature, Manga, Anime & Global Pop Culture
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '松尾芭蕉の有名な俳句「古池や　蛙飛び込む　水の音」において、春の季節を示す「季語（きご）」はどの言葉ですか。',
    answer: '蛙（かわず／かえる）',
    distractors: [
      '古池（ふるいけ）',
      '水の音（みずのおと）',
      '飛び込む（とびこむ）',
    ],
    rationale: 'In Matsuo Bashō\'s immortal 5-7-5 haiku, 蛙 (kawazu, frog) is the traditional spring 季語 (kigo, seasonal word), anchoring the quiet pond splash vividly in springtime awakening.',
    wrongReasons: [
      'An old pond (古池) exists year-round across all four seasons rather than serving as a specific seasonal kigo.',
      'The sound of water (水の音) captures the sensory moment without designating one specific season.',
      '飛び込む ("leaps in") is an action verb rather than a seasonal noun.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の漫画やアニメが世界各国の幅広い年齢層に支持され、日本語学習を始める大きなきっかけになっている理由として最も適切なものはどれですか。',
    answer: '子ども向けから歴史・環境・人間ドラマまで題材が極めて多彩',
    distractors: [
      '日本のアニメはすべて幼児向けの五分間番組だけだから',
      '日本の漫画はセリフがすべて英語で印刷されているから',
      '海外の図書館では日本の漫画以外の本が置けないから',
    ],
    rationale: 'Japanese manga and anime span every demographic and theme—from sports teamwork and slice-of-life history to deep ecological and philosophical cinema—motivating millions globally to study Japanese.',
    wrongReasons: [
      'Japanese anime includes feature films and adult literary dramas alongside youth series, never solely 5-minute toddler clips.',
      'Original Japanese manga are written in Japanese (often with furigana!), directly inspiring Japanese reading study.',
      'Global libraries carry manga alongside world literature because readers genuinely love its storytelling depth.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '11世紀初頭に紫式部が著し、平安貴族の繊細な心理や四季の美を描いた世界最古級の長編小説は何ですか。',
    answer: '源氏物語（げんじものがたり）',
    distractors: [
      '吾輩は猫である（わがはいはねこである）',
      '銀河鉄道の夜（ぎんがてつどうのよる）',
      '古事記（こじき）',
    ],
    rationale: 'The Tale of Genji (源氏物語, Genji Monogatari), authored by court lady Murasaki Shikibu in the early 11th century, is celebrated globally as a foundational psychological novel steeped in 物の哀れ.',
    wrongReasons: [
      'I Am a Cat (吾輩は猫である) is Natsume Sōseki\'s witty 20th-century Meiji satire, written nine centuries later.',
      'Night on the Galactic Railroad (銀河鉄道の夜) is Kenji Miyazawa\'s beloved 20th-century poetic story.',
      'Kojiki (古事記, 712 CE) is an early mythological and imperial chronicle rather than Murasaki Shikibu\'s novel.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '人気アニメの舞台となった実在の町や神社をファンが訪れ、地元グルメや風景を楽しむ旅行は「聖地巡礼（アニメツーリズム）」と呼ばれます。地域社会にもたらす好影響は？',
    answer: '地方の商店街や交通機関が活気づき、地域の魅力が再発見される',
    distractors: [
      '地元の住民が全員アニメの衣装を着て出勤しなければならなくなる',
      '町の歴史ある神社や古い駅舎がすべて取り壊される',
      '観光客が地元のお店で一切買い物をしなくなる',
    ],
    rationale: 'Anime tourism (聖地巡礼, seichi junrei) brings enthusiastic domestic and international visitors to quiet regional towns—energizing local rail lines, inns, and craft shops when managed respectfully.',
    wrongReasons: [
      'Residents keep normal everyday attire while welcoming visitors warmly with maps and local specialties.',
      'Fans travel specifically to see preserved historic stations and shrines intact rather than demolished.',
      'Visitors actively support regional bakeries, cafes, ryokan inns, and local souvenir shops.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の書店で広く親しまれている「文庫本（ぶんこぼん）」は、通勤電車やカフェで手軽に読めるように工夫された本です。その最大の特徴は？',
    answer: 'ポケットや鞄に入る小型サイズで手頃な価格のソフトカバー本',
    distractors: [
      '一冊の重さが五キロ以上ある豪華な革張りの大型辞典',
      '文字が一切なく白紙のページだけが百枚綴じられた本',
      '図書館の地下室に鍵をかけて保管される非売品古文書',
    ],
    rationale: 'Bunkobon (文庫本, compact A6 paperbacks) are affordable, feather-light, and pocket-sized—often wrapped in a bookstore paper cover (ブックカバー) for easy reading on commuter trains.',
    wrongReasons: [
      'Compact portability for train commutes is the exact opposite of a five-kilogram leather encyclopedia.',
      'Bunkobon publish full novels, essays, and classics in crisp print rather than blank notebooks.',
      'Bunkobon are sold affordably in neighborhood bookstores and station kiosks across Japan.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '近年、紙の漫画に加えてスマートフォンで縦読みできる電子漫画も急速に普及しました。しかし「お気に入りの作品だけは紙の単行本で本棚に並べたい」という読者も多くいます。この傾向は？',
    answer: 'デジタルの手軽さと紙の所有感を目的に応じて使い分けている',
    distractors: [
      '紙の漫画本が来月から日本全国で販売禁止になる',
      '電子書籍は白黒文字だけでイラストを一切表示できない',
      '日本の読者は紙の本と電子書籍のどちらも読まなくなった',
    ],
    rationale: 'Readers blend digital convenience for commuting with collecting favorite print volumes (単行本) on home shelves—a prime topic for AP Japanese Compare & Contrast Articles!',
    wrongReasons: [
      'Print manga and bookstores remain vibrant alongside growing digital apps rather than facing any ban.',
      'Digital manga platforms display crisp black-and-white and full-color artwork smoothly on screens.',
      'Japan maintains one of the world\'s most enthusiastic reading cultures across both print and digital formats.',
    ],
  },

  // Topic 3.5 (6 items): Traditional Architecture (和室), Modern Design & Kimono/Yukata
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の伝統的な部屋「和室（わしつ）」では、朝起きると布団を押し入れに片付け、同じ部屋を居間や勉強部屋として使います。この住まい方の知恵は？',
    answer: '限られた室内空間を時間帯に応じて多目的に有効活用できる点',
    distractors: [
      '部屋の中に家具を五十個以上並べて歩けなくする工夫',
      '一年中一度も窓を開けずに暖房費を十倍にする工夫',
      '和室には天井がなく星空の下でそのまま眠る構造',
    ],
    rationale: 'Storing futons neatly in sliding-door closets (押し入れ, oshiire) transforms a compact tatami room (和室) effortlessly from bedroom to dining or study space—a hallmark of ingenious Japanese spatial design.',
    wrongReasons: [
      'Minimalist multi-use tatami rooms stay uncluttered and open rather than crammed with fifty pieces of furniture.',
      'Sliding fusuma and shōji screens allow breezy summer airflow and cozy winter zoning.',
      'Traditional washitsu are fully roofed wooden rooms prized for soft diffused light through paper shōji.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '夏祭りで「浴衣（ゆかた）」を着るとき、襟（えり）の合わせ方として絶対に守らなければならない日本のマナーはどれですか。',
    answer: '自分から見て左側の襟を上（前）に重ねる「右前」で着る',
    distractors: [
      '自分から見て右側の襟を上に重ねる「左前」で着る',
      '襟をまったく重ねずボタンで後ろ向きに留める',
      '帯を締めずに両袖を肩の上で固く結んで歩く',
    ],
    rationale: 'Living wearers ALWAYS wrap the left panel over the right (右前, migimae—forming a "y" shape across the chest); wrapping right-over-left (左前) is strictly reserved for dressing the deceased at funerals!',
    wrongReasons: [
      'Wrapping right-over-left (左前) is a serious cultural taboo reserved exclusively for funeral attire.',
      'Traditional yukata have no buttons and are secured cleanly at the waist with a cloth sash (帯, obi).',
      'Proper yukata wearing keeps sleeves flowing gracefully while securing the garment neatly with an obi.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '和室に張られる白い和紙の引き戸「障子（しょうじ）」は、日本の住まいにおいてどのような快適な働きをしますか。',
    answer: '強い日差しを柔らかく拡散して室内を穏やかな明るさに保つ',
    distractors: [
      '鉄の扉のように外の光を完全に遮断して室内を真っ暗にする',
      '冬に部屋の外から冷たい強風を直接吹き込ませる',
      '防音壁として飛行場の滑走路の周囲に設置される',
    ],
    rationale: 'Wooden lattice screens covered in translucent washi paper—障子 (shōji)—diffuse harsh glare into calm, even natural light while preserving privacy and gentle breathability.',
    wrongReasons: [
      'Translucent washi paper lets soft daylight glow inside rather than plunging the room into total darkness.',
      'Closed shōji screens shield interiors gently from drafts while softening winter sunlight.',
      'Delicate paper shōji belong inside serene interior rooms rather than outdoors beside jet runways.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '二十歳（または十八歳）の門出を祝う1月の「成人式（二十歳のつどい）」や卒業式で、多くの若者が華やかな「振袖（ふりそで）」や「袴（はかま）」を身にまといます。これは何を示していますか。',
    answer: '普段は洋服で暮らす現代でも人生の節目に和装を大切にする心',
    distractors: [
      '日本の大学生は毎日の講義に必ず振袖を着て出席する規則',
      '若い世代が洋服をすべて捨てて着物生活に戻ったこと',
      '成人式は夏休み中の八月に海辺で行われること',
    ],
    rationale: 'While Western clothing dominates daily wear, donning long-sleeved furisode (振袖) or hakama (袴) for Coming-of-Age Day and graduations honors life\'s milestones with proud traditional dress.',
    wrongReasons: [
      'Japanese university students wear casual modern attire to daily lectures, reserving furisode/hakama for ceremonies.',
      'Ceremonial traditional wear complements everyday Western fashion rather than replacing it.',
      'Coming-of-Age Day (成人の日) takes place in mid-January rather than on an August beach.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の現代建築家（隈研吾、安藤忠雄、坂茂ら）が世界的に高く評価される特徴の一つとして、木材・紙管・光・自然との調和を生かした設計が挙げられます。これは何の継承と言えますか。',
    answer: '自然素材と空間の静けさを尊ぶ日本建築の伝統精神の現代化',
    distractors: [
      '自然の光を完全に排除した窓のない地下要塞だけの建設',
      'すべての建物を同じピンク色のプラスチックで統一する流行',
      '伝統的な木造の知恵を全面否定する極端な鉄骨主義',
    ],
    rationale: 'World-renowned Japanese architects—such as Kengo Kuma\'s warm timber lattices, Tadao Ando\'s sculptural daylight, and Shigeru Ban\'s disaster-relief paper tubes—reimagine traditional Japanese harmony with nature for the 21st century.',
    wrongReasons: [
      'Japanese modern masters famously choreograph natural sunlight and breezes rather than windowless bunkers.',
      'Natural cedar, concrete, bamboo, and paper-tube craft oppose garish monochrome plastic uniformity.',
      'Contemporary timber joinery and light-filled proportions honor traditional wooden craft creatively.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '和室の床に敷かれる「畳（たたみ）」の主な天然素材である「い草（いぐさ）」には、高温多湿な日本の夏に適したどんな機能がありますか。',
    answer: '湿気を吸収・放出して足元をさらりと快適に保つ調湿機能',
    distractors: [
      '部屋の湿度を百パーセントまで上げて床を濡らす機能',
      '金属の鉄板のように真冬に氷点下まで冷え切る性質',
      '強い化学薬品のにおいを出して室内の空気を濁らせる性質',
    ],
    rationale: 'Woven rush grass (い草, igusa) in tatami mats naturally absorbs excess summer humidity, releases moisture in dry winter air, cushions footsteps, and lends a soothing natural aroma.',
    wrongReasons: [
      'Igusa rush regulates humidity comfortably rather than soaking the floor with excess moisture.',
      'Air-filled rush fibers insulate gently against winter chill rather than turning icy like bare steel.',
      'Fresh tatami emits a famously calming natural grassy scent rather than harsh chemical fumes.',
    ],
  },

  // Topic 3.6 (6 items): Aesthetic Evaluation & Compare-Contrast Grammar
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '比較・対照記事で「日本の畳の部屋と西洋のフローリングの部屋には、どちらも家族がくつろぐ空間だという＿＿＿がある」と書くとき、空欄に最適な漢語はどれですか。',
    answer: '共通点（きょうつうてん）',
    distractors: [
      '出発点（しゅっぱつてん）',
      '終着点（しゅうちゃくてん）',
      '交差点（こうさてん）',
    ],
    rationale: '共通点 (kyōtsūten, "point in common / similarity") paired with どちらも ("both") clearly signals shared ground—an essential scoring pillar of AP Japanese Compare & Contrast Articles.',
    wrongReasons: [
      '出発点 means starting point rather than a shared similarity between two cultural practices.',
      '終着点 means final terminus of a train line rather than a comparative similarity.',
      '交差点 means a roadway street intersection rather than common thematic ground.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '「浴衣は綿製で夏祭りに気軽に着られる。＿＿＿、フォーマルな着物は絹製が多く成人式などの儀式に用いられる。」対照的な内容をつなぐ接続詞はどれですか。',
    answer: '一方で（いっぽうで）',
    distractors: [
      'したがって',
      'たとえば',
      'なぜなら',
    ],
    rationale: '一方で (ippō de, "on the other hand") transitions smoothly from breezy casual cotton yukata to formal silk ceremonial kimono—a premier connector for AP Japanese FRQ 2.',
    wrongReasons: [
      'したがって means "therefore / consequently," which signals cause-and-effect rather than contrast.',
      'たとえば means "for example" rather than contrasting two distinct types of traditional attire.',
      'なぜなら means "because," introducing a reason rather than juxtaposing two garments.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '「日本の和菓子は季節の美しさを表現する＿＿＿、体に優しい植物性の材料が多いという良さもある。」二つの長所を重ねて述べる表現はどれですか。',
    answer: 'だけでなく',
    distractors: [
      'にもかかわらず',
      'かわりに',
      'くせに',
    ],
    rationale: '〜だけでなく〜も ("not only...but also...") stacks two complementary strengths—seasonal visual artistry AND gentle plant-based ingredients—creating smooth analytical flow.',
    wrongReasons: [
      '〜にもかかわらず means "despite," which wrongly pits visual beauty against healthy ingredients as enemies.',
      '〜かわりに means "instead of," implying wagashi lack visual beauty when using plant ingredients.',
      '〜くせに is a colloquial criticizing expression ("even though/despite") completely inappropriate in polite praise.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '展覧会の感想文：「伝統工芸の漆器は手入れに少し気を使うが、使い込むほど艶が増す点に大量生産品にはない魅力があると言える。」筆者の評価は？',
    answer: '手入れの手間を認めつつも、長く育てる独自の美を高く評価している',
    distractors: [
      '手入れが面倒なので伝統漆器は買う価値がないと批判している',
      '大量生産のプラスチック食器の方がはるかに美しいと主張している',
      '漆器は使うほどすぐに色あせて壊れてしまうと嘆いている',
    ],
    rationale: 'Using 〜が ("although...") followed by 〜点に魅力があると言える ("it can be said its charm lies in..."), the writer acknowledges gentle care needs while praising lacquerware\'s deepening patina.',
    wrongReasons: [
      'The sentence explicitly concludes that lacquerware holds irreplaceable charm rather than lacking value.',
      'The phrase 大量生産品にはない魅力 explicitly states lacquerware possesses beauty mass-produced goods lack.',
      '使い込むほど艶が増す means luster DEEPENS the more it is used, not fading or breaking.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '次の比較文のうち、「〜のに対して」の接続（文法形）が最も正しい文はどれですか。',
    answer: '紙の書籍は目が疲れにくいのに対して、電子書籍は荷物が軽くなる。',
    distractors: [
      '紙の書籍は目が疲れにくいに対して、電子書籍は荷物が軽くなる。',
      '紙の書籍は目が疲れにくくてに対して、電子書籍は荷物が軽くなる。',
      '紙の書籍は目が疲れにくいだに対して、電子書籍は荷物が軽くなる。',
    ],
    rationale: 'When attaching に対して after an i-adjective (疲れにくい) or plain verb, Japanese requires nominalizer の («疲れにくいのに対して»)—a classic AP Japanese writing accuracy point!',
    wrongReasons: [
      'Omitting nominalizer の directly after an i-adjective («疲れにくいに対して») is ungrammatical.',
      'Attaching に対して to a て-form («疲れにくくてに対して») violates Japanese clause-linking grammar.',
      'Adding copula だ directly after an i-adjective («疲れにくいだ») is ungrammatical in standard Japanese.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'AP日本語の比較・対照記事（Compare & Contrast Article）で高評価を得る構成として最も充実しているのはどれですか。',
    answer: '導入・共通点・具体例付き相違点・自分の好みと理由・結びを統一文体で書く',
    distractors: [
      '片方の対象だけを詳しく紹介し、もう一方は最後の一文に名前だけ書く',
      '共通点も自分の意見も書かず、箇条書きの単語だけを十個並べる',
      '前半は「です・ます」、後半は「だ・である」に変えて変化をつける',
    ],
    rationale: 'Top-scoring AP Japanese Compare & Contrast Articles integrate introduction, shared ground (共通点), concrete contrasts (一方で・のに対して), personal preference with reasoning, and consistent register throughout.',
    wrongReasons: [
      'Neglecting the second subject fails the core comparative balance required by the task.',
      'Listing ten disconnected bullet words misses both coherent prose and required similarities/personal preference.',
      'Switching mid-article between です・ます and だ・である breaks written register consistency.',
    ],
  },

  // ===================== UNIT 4: SCIENCE AND TECHNOLOGY (37 items) =====================
  // Topic 4.1 (7 items): Shinkansen, IC Cards & Punctual Rail Systems
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '1964年の東京オリンピック直前に開業した東海道新幹線は、60年以上にわたり高速運転と高い安全記録を誇っています。地震発生時に安全を守る重要な仕組みは？',
    answer: '初期微動を検知すると自動で非常ブレーキが作動するシステム',
    distractors: [
      '地震が起きたら運転士が電車を時速五百キロへ加速させる仕組み',
      '線路の下に巨大なゴムボートを敷いて海へ浮かべる仕組み',
      '地震の日は一年前から予測して全列車を運休にする仕組み',
    ],
    rationale: 'The Shinkansen\'s early seismic detection network (UrEDAS) detects initial P-waves and automatically cuts traction power and engages emergency brakes—preventing passenger fatalities since 1964.',
    wrongReasons: [
      'Safety engineering brakes trains rapidly to a controlled stop rather than accelerating during shaking.',
      'High-speed rail runs on reinforced viaducts and derailment guards, never rubber boats.',
      'Earthquakes cannot be predicted a year ahead; automatic millisecond-scale P-wave sensors provide real-time protection.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の都市生活に欠かせない「Suica」や「PASMO」「ICOCA」などの交通系ICカードが広く愛用される最大の理由はどれですか。',
    answer: '改札にタッチするだけで乗車でき、コンビニや自販機決済にも使える',
    distractors: [
      '一度改札を通るたびにカードを捨てて新品を買い直す仕組みだから',
      'カードを持っていれば日本中の新幹線が一生無料になるから',
      '現金の代わりに切手だけを貼って使う紙製の回数券だから',
    ],
    rationale: 'Rechargeable contactless IC cards (Suica, PASMO, ICOCA—now also on smartphones) let riders tap smoothly through commuter gates in under a second and buy snacks or drinks seamlessly.',
    wrongReasons: [
      'IC cards are reusable and rechargeable for years (even inside smartphones) rather than disposable paper tickets.',
      'IC cards deduct standard stored-value transit fares rather than granting free lifetime bullet-train travel.',
      'IC cards use embedded RFID chips rather than paper books of postage stamps.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '東京駅で新幹線が折り返す際、専門の清掃スタッフがわずか7分間で全車両のゴミ回収、座席回転、テーブル拭きを終える仕事ぶりは海外でも「7分間の奇跡」と称賛されます。この背景にある価値観は？',
    answer: '時間を厳守し、次の乗客を気持ちよく迎える誇りとおもてなし',
    distractors: [
      '掃除を急ぐあまりゴミを座席の下に押し込んで隠す習慣',
      '乗客自身が必ずモップを持参して車内を清掃する規則',
      '新幹線が一度到着すると必ず三時間停車する余裕のダイヤ',
    ],
    rationale: 'The "7-minute miracle" (7分間の奇跡) by Tessei cleaning crews combines disciplined teamwork, punctual respect for timetables, and warm pride in welcoming the next wave of travelers cleanly.',
    wrongReasons: [
      'Crews are praised globally specifically for spotless thoroughness—never hiding trash under seats.',
      'Professional dedicated teams sanitize every car rapidly between runs so passengers board fresh seats.',
      'Precision seven-minute turnarounds enable dense, frequent departures rather than three-hour layovers.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の電車の車内マナーとして、混雑した車内でよく呼びかけられている気配りはどれですか。',
    answer: '携帯電話はマナーモードにし、通話を控え優先席付近で配慮する',
    distractors: [
      '車内でスピーカーを最大音量にして動画を流しながら通話する',
      '大きなリュックを背負ったままドアの真ん中に立ち止まる',
      '優先席が空いていたら高齢者が立っていても必ず荷物を置く',
    ],
    rationale: 'Japanese commuter-rail etiquette keeps cars remarkably peaceful: switching phones to silent (マナーモード), avoiding voice calls, carrying backpacks in front, and yielding priority seats (優先席).',
    wrongReasons: [
      'Playing loud videos or chatting loudly on phone calls disrupts the quiet shared cabin and breaches rail etiquette.',
      'Riders shift backpacks to their front or overhead racks and step inside from doors so boarding flows smoothly.',
      'Priority seats (優先席) are kept ready for seniors, expectant mothers, and passengers with disabilities or injuries.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '日本の駅のホームには、目の不自由な方が安全に歩ける黄色い「点字ブロック（視覚障害者誘導用ブロック）」が広く敷設されています。この発明はどこの国で生まれ世界へ広まりましたか。',
    answer: '日本（岡山県で1960年代に考案され世界基準へ普及）',
    distractors: [
      '古代ローマ帝国の石畳街道で二千年前に発明された',
      '2020年に南極観測基地の雪上だけで初めて考案された',
      '視力検査用のポスターを床に貼っただけの装飾模様',
    ],
    rationale: 'Tactile paving blocks (点字ブロック, tenji burokku) were invented in Okayama, Japan by Seiichi Miyake in 1965—an enduring Japanese universal-design innovation now protecting blind pedestrians worldwide!',
    wrongReasons: [
      'Tactile guidance blocks are a 1960s Japanese accessibility invention rather than ancient Roman roadwork.',
      'They were first laid in Okayama in 1967—decades before 2020—for everyday urban pedestrian safety.',
      'Raised directional lines and warning dots are tactile underfoot guides, never flat printed eye charts.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の駅のホームで近年設置が進んでいる「ホームドア（可動式ホーム柵）」の最も直接的な目的はどれですか。',
    answer: 'ホームからの転落事故や列車との接触を未然に防ぐこと',
    distractors: [
      '切符を持っていない乗客がホームの景色を見られないようにする',
      'ホーム上の広告ポスターを貼る面積を十倍に増やすこと',
      '電車の窓を開けてホームの売店から弁当を買うための窓口',
    ],
    rationale: 'Automated platform screen doors (ホームドア) open only after trains come to a complete halt, dramatically reducing accidental falls onto tracks and improving safety for visually impaired and elderly commuters.',
    wrongReasons: [
      'Half-height platform gates remain transparent and open to view; their sole focus is passenger life safety.',
      'Safety barriers are engineered to prevent track falls rather than merely expanding advertising space.',
      'Passengers purchase station bento (駅弁) at kiosks before boarding rather than leaning through train windows.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '電車の車内アナウンスで「まもなく終点、京都です。お忘れ物のないようご注意ください」と流れました。この文の「終点（しゅうてん）」の意味はどれですか。',
    answer: 'その列車が最後に到着する一番終わりの駅',
    distractors: [
      '電車が発車した直後の最初の通過駅',
      '特急料金を追加で支払うための車内売店',
      '線路工事のため三十分間停車する臨時信号所',
    ],
    rationale: '終点 (shūten, "final stop / terminus") signals the end of the train\'s run—followed by the courteous reminder お忘れ物のないよう ("please be careful not to leave belongings behind").',
    wrongReasons: [
      'The very first departure stop is 始発駅 (shihatsu-eki), the exact opposite of 終点 (final terminus).',
      '終点 names the terminal station rather than an onboard snack or ticket booth.',
      'A temporary maintenance stop would be announced explicitly as a signal delay rather than 終点.',
    ],
  },

  // Topic 4.2 (6 items): Robotics, Automation & Supporting an Aging Workforce
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本で開発されたアザラシ型の癒やしロボット「パロ（PARO）」は、高齢者施設や病院で認知症の方々に寄り添い心を穏やかにする効果で知られます。このロボットの主な役割は？',
    answer: '触れ合いを通じて高齢者の不安や孤独感を和らげるセラピー支援',
    distractors: [
      '重い大型トラックのタイヤ交換を自動で行う工場機械',
      '医師に代わって複雑な心臓手術を単独で執刀する装置',
      '施設の警備犬として不審者を追いかけて捕まえる装置',
    ],
    rationale: 'PARO (パロ), a soft seal-like therapeutic companion robot developed in Japan, responds gently to touch and voice to soothe anxiety and spark smiles among seniors and dementia patients.',
    wrongReasons: [
      'PARO is a cuddly therapeutic companion rather than heavy industrial automotive-factory machinery.',
      'Therapeutic companion robots offer emotional comfort and never perform autonomous cardiac surgery.',
      'PARO comforts residents warmly in lounges and hospitals rather than acting as an aggressive security guard.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本のファミリーレストランや回転寿司店では、猫型の配膳ロボットが料理をテーブルまで運ぶ光景が一般的になりました。導入が急拡大した最大の社会的背景は？',
    answer: '少子高齢化に伴う飲食・サービス業界の深刻な人手不足',
    distractors: [
      '人間の店員が料理を運ぶことが法律で禁止されたため',
      'ロボットが客の代わりにすべての寿司を食べてくれるため',
      '配膳ロボットを導入すると水道代と家賃が無料になるため',
    ],
    rationale: 'Facing acute service-sector staffing shortages (人手不足) from demographic aging, Japanese family restaurants deploy server robots to carry heavy trays while human staff focus on welcoming guests.',
    wrongReasons: [
      'Human servers continue working side by side with delivery robots rather than facing any legal ban.',
      'Delivery robots bring fresh plates smoothly to seated diners rather than eating the food themselves.',
      'Restaurants adopt robots to ease workload and wait times rather than receiving free rent or water.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '体の不自由な方や外出が難しい方が、自宅から分身ロボット「OriHime（オリヒメ）」を遠隔操作してカフェの接客係として働く取り組みが東京で注目されています。この技術の意義は？',
    answer: '移動の制約を超え、誰もが社会参加し働ける包摂的な機会を開く',
    distractors: [
      '人間の声をすべて機械の無感情な合成音に置き換えること',
      '外出できる健康な人だけがカフェに入れるようにすること',
      'カフェのコーヒー豆をすべて宇宙ステーションで栽培すること',
    ],
    rationale: 'Avatar robots like OriHime enable homebound or severely disabled pilots to greet guests, chat, and earn wages remotely—exemplifying inclusive, human-centered Japanese assistive technology.',
    wrongReasons: [
      'The human pilot speaks live in their own warm voice through the avatar robot rather than synthetic scripts.',
      'The café welcomes all guests while empowering people with mobility barriers to participate joyfully in work.',
      'The innovation centers on inclusive human telepresence rather than growing coffee beans in space.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の農業でも高齢化が進む中、ドローンによる生育確認やGPS搭載の自動走行トラクターなど「スマート農業」が広がっています。その期待される効果は？',
    answer: '少ない人手でも負担を減らしながら安定した農作物生産を続ける',
    distractors: [
      '田んぼや畑の土をすべて撤去してコンクリートの床にする',
      '農家がパソコン画面を見るだけで水や太陽なしで米を育てる',
      '日本のすべての地方農村から農業を完全に廃止する',
    ],
    rationale: 'Smart agriculture (スマート農業) uses drones, soil sensors, and GPS-guided tractors to reduce heavy manual labor so aging rural farmers and young agricultural newcomers can sustain local harvests.',
    wrongReasons: [
      'Smart farming monitors living soil and crops more precisely rather than paving fertile farmland in concrete.',
      'Crops still depend on water, soil, and sunlight; smart sensors simply optimize irrigation and care.',
      'The entire goal of smart farming is revitalizing and sustaining rural Japanese agriculture.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'ある介護施設の園長は「センサーや見守りロボットのおかげで夜間の巡回負担が減り、その分、昼間に利用者さんとゆっくりおしゃべりする時間が増えた」と語ります。園長の考えは？',
    answer: 'ロボットは人間の温かさを奪うのではなく、寄り添う時間を生み出す',
    distractors: [
      'ロボットさえあれば職員と高齢者が会話する必要は全くない',
      '夜間の見守りセンサーは音がうるさくて全く役に立たない',
      '高齢者施設では今後すべてのロボットを撤去する予定だ',
    ],
    rationale: 'The director highlights how overnight monitoring sensors cut exhaustion so caregivers have MORE daytime hours for heartfelt human conversation—capturing Japan\'s cooperative vision of assistive tech.',
    wrongReasons: [
      'The director explicitly celebrates gaining extra daytime time for personal conversation with residents.',
      'Praising the sensors with 〜のおかげで ("thanks to...") confirms they work effectively and quietly.',
      'Seeing clear benefits for both staff and residents supports thoughtful partnership rather than removing sensors.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'understand',
    prompt: 'ニュース記事の表現「日本のロボット開発は、人間に代わるのではなく『人に寄り添う』設計思想が特徴だ」において、「寄り添う」が伝えるニュアンスは？',
    answer: '使う人の気持ちや生活に温かく近づき、支え合う姿勢',
    distractors: [
      '人間の後ろを無断で追い回して監視し続ける姿勢',
      '人間の命令を無視してロボット同士だけで会議する姿勢',
      '工場の鉄の壁に密着させて絶対に動かさない設置方法',
    ],
    rationale: '寄り添う (yorisou, literally "nestle close beside / stay empathetically by someone\'s side") captures Japan\'s warm, supportive design ethos for assistive and companion robotics.',
    wrongReasons: [
      '寄り添う conveys gentle empathy and supportive care rather than intrusive covert surveillance.',
      'Human-centered assistive devices serve people\'s comfort rather than ignoring users to hold robot meetings.',
      'The verb is emotional and human-focused rather than bolting industrial machines motionless against a wall.',
    ],
  },

  // Topic 4.3 (6 items): Earthquake Early Warning, Seismic Engineering & Disaster Tech
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '地震の多い日本で、高層ビルや病院の地下に積層ゴムなどの装置を設け、地面の激しい揺れを建物へ伝わりにくくする建築技術を何と言いますか。',
    answer: '免震構造（めんしんこうぞう）',
    distractors: [
      '茅葺き構造（かやぶきこうぞう）',
      '完全無重力構造（むじゅうりょく）',
      '地下迷路構造（ちかめいろ）',
    ],
    rationale: 'Base-isolation engineering (免震構造, menshin kōzō) mounts structures atop laminated rubber-steel bearings that absorb violent ground motion, keeping skyscrapers and hospital operating rooms remarkably steady.',
    wrongReasons: [
      '茅葺き (kayabuki) refers to traditional thatched rural farmhouses like Shirakawa-gō rather than modern base isolators.',
      'Buildings on Earth remain governed by gravity; base isolation decouples horizontal seismic waves mechanically.',
      'Underground mazes have nothing to do with engineered laminated rubber seismic-isolation bearings.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '日本のスマートフォンに「緊急地震速報」の警報音が鳴った直後、室内にいる人が取るべき最初の安全行動として適切なものはどれですか。',
    answer: '頑丈な机の下などに身を隠し、頭と首を落下物から守る',
    distractors: [
      '慌ててエレベーターに飛び乗り最上階まで移動する',
      '大きな窓ガラスのすぐ横に立って外の景色を撮影する',
      'まずコンロの火を強火にしてお湯を沸かし始める',
    ],
    rationale: 'During the precious seconds after an Earthquake Early Warning (緊急地震速報), dropping under a sturdy desk and shielding one\'s head from falling glass or shelves prevents the most common indoor injuries.',
    wrongReasons: [
      'Elevators automatically stop during earthquakes and risk trapping riders—never rush into an elevator.',
      'Standing beside large glass windows invites serious laceration hazards if panes shatter during shaking.',
      'Igniting stove flames during a tremor creates severe fire and scald dangers rather than safety.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の各市区町村が住民へ配布・公開している「ハザードマップ」には、どのような防災情報が地図上に色分けされていますか。',
    answer: '洪水・土砂災害・津波の危険区域と安全な避難場所の位置',
    distractors: [
      '市内で一番おいしいラーメン店とカフェの割引クーポン情報',
      '春の桜並木と秋の紅葉スポットだけの観光ドライブコース',
      '住民一人ひとりの銀行残高と毎月の携帯電話料金一覧',
    ],
    rationale: 'Municipal hazard maps (ハザードマップ) color-code floodplains, landslide zones, and tsunami inundation areas alongside exact evacuation routes and shelters (避難所) so families plan ahead.',
    wrongReasons: [
      'Hazard maps provide life-saving flood, tsunami, and landslide risk guidance rather than restaurant coupons.',
      'Scenic blossom driving guides are tourism brochures rather than emergency hazard-zone maps.',
      'Personal banking and phone bills are strictly private financial records never published on city maps.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '東京スカイツリーの建築には、日本の伝統的な五重塔（法隆寺など）に見られる「心柱（しんばしら）」の揺れを抑える知恵が応用されています。この事実が示す点は？',
    answer: '千年以上前の伝統木造の知恵が現代最先端の耐震技術に生きている',
    distractors: [
      '東京スカイツリーは鉄を一切使わず杉の木だけで建てられた',
      '古代の五重塔は地震に弱く一本も現代まで残っていない',
      '現代の建築家は日本の歴史的建造物をまったく研究しない',
    ],
    rationale: 'Tokyo Skytree\'s central vibration-damping pillar (心柱制振) adapts the 1,300-year-old seismic counter-sway principle of Hōryū-ji\'s five-story wooden pagoda into a 634-meter steel broadcast tower!',
    wrongReasons: [
      'Tokyo Skytree is a modern steel-and-concrete tower inspired structurally by wooden pagodas, not built purely of cedar.',
      'Ancient Japanese five-story pagodas like Hōryū-ji are famous precisely for surviving earthquakes for over a millennium.',
      'Adapting classical 心柱 mechanics proves modern Japanese engineers study historic wooden wisdom deeply.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '訪日外国人観光客や在住外国人が災害時に孤立しないよう、観光庁などが監修する無料アプリ「Safety tips」が提供されています。このアプリの主な機能は？',
    answer: '地震速報・津波警報・避難手順を多言語でリアルタイム通知する',
    distractors: [
      '新幹線や飛行機の座席を半額で予約できる旅行代理店機能',
      '日本全国の温泉旅館の夕食メニューを翻訳するグルメ機能',
      '地震が起きた場所へ観光客を車で案内するツアー予約機能',
    ],
    rationale: 'Safety tips delivers instant Earthquake Early Warnings, tsunami alerts, and step-by-step evacuation guidance in over a dozen languages plus Easy Japanese, keeping international visitors safe.',
    wrongReasons: [
      'Safety tips is a public disaster-alert utility rather than a commercial half-price ticket booking agency.',
      'Its core mission is emergency public-safety alerts rather than translating resort dinner menus.',
      'Disaster apps guide visitors calmly AWAY from danger zones toward safe shelters, never toward epicenters.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '防災ニュースの解説で「津波警報が出たら、海岸付近の人は一刻も早く高台へ避難してください」と伝えられました。「高台（たかだい）」とはどんな場所ですか。',
    answer: '標高の高い安全な丘や高い建物の上階',
    distractors: [
      '波打ち際に一番近い砂浜の低い休憩ベンチ',
      '駅の地下三階にある広いショッピングモール',
      '港の船着き場に停泊している小さな木造の漁船',
    ],
    rationale: 'During a tsunami warning (津波警報), evacuating immediately to 高台 (takadai, high ground or designated upper floors of sturdy tsunami-evacuation towers) moves people safely above rising surges.',
    wrongReasons: [
      'Low shoreline beaches sit directly in the path of incoming tsunami waves and are extremely hazardous.',
      'Underground shopping levels flood rapidly during tsunamis and coastal surges—always go UP, never down.',
      'Small coastal boats moored near shore can be violently tossed by tsunami currents.',
    ],
  },

  // Topic 4.4 (6 items): Smartphones, LINE, Digitalization (DX) & Cashless Evolution
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本で家族、友人、学校の連絡網として最も広く利用されているメッセージアプリ「LINE（ライン）」で、言葉を添えずに気持ちや挨拶を可愛く伝えるイラスト機能を何と言いますか。',
    answer: 'スタンプ',
    distractors: [
      'ハガキ',
      'ハンコ',
      '切符',
    ],
    rationale: 'LINE stickers—called スタンプ (sutanpu, "stamps") in Japanese—let friends and families convey nuanced warmth, apologies («すみません»), and cheers («お疲れさま») instantly across every age group.',
    wrongReasons: [
      'ハガキ refers to physical paper postcards sent through Japan Post (such as New Year\'s 年賀状).',
      'ハンコ refers to physical carved personal ink seals stamped on paper documents.',
      '切符 refers to physical paper train or event admission tickets rather than chat illustrations.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の行政や企業が進める「DX（デジタルトランスフォーメーション）」では、紙の申請書や押印（ハンコ）を減らしオンライン手続きを増やしています。一方で慎重に配慮されている点は？',
    answer: 'スマホを持たない高齢者などのために対面窓口も残すこと',
    distractors: [
      '来月から日本国内のすべての紙と鉛筆の販売を禁止すること',
      'オンライン申請の手数料を紙の十倍に値上げすること',
      '役所の職員を全員退職させて市役所を閉鎖すること',
    ],
    rationale: 'Responsible DX in Japan digitizes forms and trims redundant physical stamps (脱ハンコ) while keeping staffed counters and phone support so seniors without smartphones are never left behind.',
    wrongReasons: [
      'Digital modernization streamlines bureaucracy while notebooks, books, and fine stationery remain beloved.',
      'E-government services aim to reduce cost and save citizens time rather than charging tenfold fees.',
      'Municipal staff shift from tedious paper filing to higher-value human assistance at community windows.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'かつて「現金主義」と言われた日本でも、近年はICカードやQRコードによるキャッシュレス決済が急速に広がりました。ただし地方の神社や古い個人商店で今も大切な備えは？',
    answer: '少額の現金（小銭）も財布に持っておくと安心できる点',
    distractors: [
      '現金を一切持ち歩かず金塊だけで支払いを行う点',
      'お賽銭（さいせん）を必ずクレジットカードで払う規則',
      '日本国内では五百円硬貨がすでに完全廃止された点',
    ],
    rationale: 'While urban QR and IC cashless payments have surged in Japan, carrying modest coins/cash remains smart and courteous for traditional shrine offerings (お賽銭), rural buses, and cozy family ramen shops.',
    wrongReasons: [
      'Gold bullion is not everyday pocket currency; ordinary yen coins and bills remain widely handy.',
      'Traditional shrine offering boxes (賽銭箱) still overwhelmingly welcome five-yen (ご縁) and other coins.',
      'Japanese 500-yen coins (recently updated with anti-counterfeit bi-metallic design) remain in wide circulation.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の若者の間で「既読スルー（LINEでメッセージを読んだ印『既読』が付いたのに返事をしないこと）」が人間関係の悩みになることがあります。その背景にある心理は？',
    answer: 'すぐ返信しないと相手を不安にさせるのではという強い気遣い',
    distractors: [
      'LINEにはメッセージを読んだかどうか表示する機能がない',
      '日本の若者は友人から来たメッセージを一切読まない習慣がある',
      '既読が付くと自動的に携帯電話の通話料金が二倍になる仕組み',
    ],
    rationale: 'Anxiety over 既読スルー (kidoku surū, "leaving someone on read") reflects high-context Japanese sensitivity to maintaining smooth peer harmony—encouraging healthy digital boundaries among teens.',
    wrongReasons: [
      'LINE explicitly displays the 既読 ("read") timestamp mark right beside opened messages.',
      'The entire concern arises specifically because teens read messages promptly and worry about replying politely.',
      'Opening a message in LINE incurs no doubled phone charge; the concern is purely interpersonal.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の学校で児童生徒一人に一台のタブレットやパソコンを配備し、高速ネットワークを整える国の教育政策を何と言いますか。',
    answer: 'GIGAスクール構想',
    distractors: [
      'クールビズ運動（省エネ服装運動）',
      '参勤交代制度（江戸時代の制度）',
      '年賀状廃止令（郵便制度の規則）',
    ],
    rationale: 'The GIGA School Program (GIGAスクール構想) equipped Japanese elementary and junior high students nationwide with one-to-one tablets/laptops and high-speed classroom Wi-Fi for collaborative learning.',
    wrongReasons: [
      'Cool Biz promotes light summer office attire to conserve air-conditioning power rather than school tablets.',
      'Sankin-kōtai was an Edo-period daimyō attendance system centuries before digital classrooms.',
      'New Year\'s postcards (年賀状) remain a cherished voluntary postal tradition rather than an education tech program.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'ある文具メーカーの調査で、タブレット学習が普及した今でも「暗記や考えを整理するときは紙のノートとシャープペンシルを使う」と答えた高校生が七割を超えました。これは何を示しますか。',
    answer: 'デジタル機器と手書き文具のそれぞれの良さを併用する学習観',
    distractors: [
      '日本の高校生がタブレットの電源の入れ方を全く知らないこと',
      '文房具店が全国から完全に姿を消してノートが買えないこと',
      'デジタル教材がすべての学校で全面禁止されたこと',
    ],
    rationale: 'Combining digital tablets for research and slides with tactile paper notebooks and precision mechanical pencils (シャープペンシル) for memory shows thoughtful Japanese hybrid study habits.',
    wrongReasons: [
      'Students use tablets routinely under GIGA School while choosing paper deliberately when hand-writing aids recall.',
      'Japan\'s innovative stationery shops (文房具屋) thrive nationwide and are beloved by students and tourists alike.',
      'Tablets remain widely integrated across Japanese schools alongside cherished paper notebooks.',
    ],
  },

  // Topic 4.5 (6 items): Medical Innovation, Renewable Tech, JAXA & AI Ethics
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '京都大学の山中伸弥教授らが開発し、ノーベル生理学・医学賞を受賞した「iPS細胞（人工多能性幹細胞）」が医療分野で大きく期待される理由はどれですか。',
    answer: 'さまざまな組織の細胞へ変化でき、難病治療や新薬開発に役立つ',
    distractors: [
      'スマートフォンのバッテリーを十年間充電不要にする電池技術',
      '建物の外壁に塗ると地震の揺れを完全に止める特殊塗料',
      '海の塩水を瞬時に甘いジュースへ変える食品添加物',
    ],
    rationale: 'Nobel laureate Shinya Yamanaka\'s iPS cells (iPS細胞) reprogram adult cells into pluripotent stem cells capable of growing into heart, retinal, or nerve tissues—revolutionizing regenerative medicine and drug discovery.',
    wrongReasons: [
      'iPS cells are a breakthrough in biomedical regenerative science rather than smartphone battery engineering.',
      'Seismic protection relies on structural engineering like 免震 bearings, not biological stem cells.',
      'iPS cells advance clinical medicine and pharmacology rather than commercial beverage sweetening.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '火山大国である日本が、脱炭素社会に向けて太陽光や洋上風力と並んで注目している「地熱発電（ちねつはつでん）」の大きな強みはどれですか。',
    answer: '天気や昼夜に左右されず、一年中安定して発電できる再生可能エネルギー',
    distractors: [
      '曇りや雨の日にはまったく発電できない不安定な電源',
      '大量の石炭を毎日燃やし続けなければ動かない火力方式',
      '温泉地の景観をすべてコンクリート工場に変えてしまう方式',
    ],
    rationale: 'Geothermal power (地熱発電) taps Japan\'s abundant volcanic heat for steady 24/7 renewable baseload electricity—unaffected by cloudy weather or nightfall while carefully respecting local onsen springs.',
    wrongReasons: [
      'Unlike weather-dependent solar panels, underground geothermal heat operates reliably day and night regardless of clouds.',
      'Geothermal energy is clean renewable earth heat burning zero coal or fossil fuels.',
      'Modern Japanese geothermal projects collaborate closely with local onsen communities to protect hot-spring heritage.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '2024年、JAXAの月面探査機「SLIM（スリム）」は、目標地点からわずか数十メートル以内という世界初の「ピンポイント着陸」に成功しました。この技術の意義は？',
    answer: '降りやすい場所ではなく「降りたい場所」へ正確に降りられる技術革新',
    distractors: [
      '月面のどの場所に着陸しても誤差が数千キロあっても構わない技術',
      '月の表面に巨大スーパーマーケットを建設する商業計画',
      '宇宙探査からロボットを排除して紙飛行機だけを飛ばす実験',
    ],
    rationale: 'JAXA\'s SLIM ("Moon Sniper") achieved unprecedented precision landing within tens of meters of its target—shifting lunar exploration from "landing where we can" to "landing where science demands."',
    wrongReasons: [
      'Pinpoint landing specifically slashes previous multi-kilometer landing errors down to tens of meters.',
      'SLIM is a scientific unmanned lunar probe advancing precision navigation rather than building retail stores.',
      'SLIM showcases advanced autonomous optical image-matching robotics rather than paper airplanes.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: '日本の文部科学省が学校向けに示した生成AI利用ガイドラインでは、「AIの回答には誤りも含まれることを理解し、読書感想文などを丸写しさせない」と述べています。その趣旨は？',
    answer: '批判的思考力を養い、AIを盲信せず主体的な学びに生かすこと',
    distractors: [
      '生成AIの文章は常に完璧なので人間が検証する必要はないこと',
      '全国の学校からパソコンとインターネット回線を撤去すること',
      '生徒が自分の言葉で感想を書くことを禁止しAIに任せること',
    ],
    rationale: 'Japan\'s Ministry of Education (文部科学省) guidelines emphasize critical literacy—recognizing AI hallucinations, forbidding wholesale copy-pasting of book reports, and preserving students\' own authentic thinking.',
    wrongReasons: [
      'The guideline explicitly warns that AI responses can contain factual errors requiring human verification.',
      'Educational guidelines promote safe, responsible digital literacy rather than removing school internet access.',
      'Forbidding copy-pasting specifically protects students\' personal voice and independent reflection.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の自動車メーカーが早くから普及させた「ハイブリッド車」や、水しか排出しない「燃料電池車（水素自動車）」が世界的に注目される理由は？',
    answer: '燃費効率を高め走行時の二酸化炭素排出を大幅に削減できる点',
    distractors: [
      'ガソリンを従来の三倍以上消費して大量の黒煙を出す点',
      '道路ではなく海の中だけを潜水して走る特殊な構造である点',
      '時速十キロ以下でしか走行できない歩行補助機である点',
    ],
    rationale: 'Japanese hybrid vehicles (ハイブリッド車) and hydrogen fuel-cell vehicles (燃料電池車, emitting only water vapor) exemplify clean-mobility engineering reducing urban carbon emissions.',
    wrongReasons: [
      'Hybrid and fuel-cell drivetrains dramatically lower or eliminate tailpipe CO2 rather than tripling gasoline smoke.',
      'They are everyday passenger cars, buses, and trucks built for normal roads, not underwater submarines.',
      'Both hybrids and fuel-cell cars cruise effortlessly at full highway speeds alongside clean efficiency.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '科学コラムより：「AI翻訳の精度は目覚ましく向上したが、敬語の微妙な距離感や相手の気持ちをくむ『行間』までは機械だけでは伝えきれない。」筆者が強調する外国語学習の価値は？',
    answer: '文化背景や心の機微を直接感じ取り深い信頼関係を築く力',
    distractors: [
      '翻訳アプリがあれば今後誰も外国語を学ぶ意味はないこと',
      'AI翻訳は漢字を一文字も変換できないほど精度が低いこと',
      '日本語の敬語は翻訳機のためすべて廃止すべきであること',
    ],
    rationale: 'Noting that AI translators miss subtle Keigo distance and "reading between the lines" (行間, gyōkan) affirms why learning Japanese directly unlocks genuine empathy and cross-cultural trust.',
    wrongReasons: [
      'The columnist argues the exact opposite: human language fluency remains irreplaceable despite strong AI tools.',
      'The opening clause explicitly credits AI translation with remarkable accuracy gains (目覚ましく向上).',
      'Praising Keigo\'s subtle emotional nuance affirms its cultural richness rather than calling for its abolition.',
    ],
  },

  // Topic 4.6 (6 items): Schedules/Charts, Passive (受身) & Causative (使役) Grammar
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '「この画期的な青色LEDは、日本の科学者たち＿＿＿開発された。」受身文で発明者（動作主）を表す最も適切な表現はどれですか。',
    answer: 'によって',
    distractors: [
      'によると',
      'にくらべて',
      'について',
    ],
    rationale: 'In formal Japanese passives describing inventions, artworks, or discoveries (開発された = was developed), the creator/agent is marked strictly by 〜によって ("by [the scientists]").',
    wrongReasons: [
      '〜によると means "according to [a report/source]" and cannot mark the creator of an invention.',
      '〜にくらべて means "compared with," which does not indicate who developed the blue LED.',
      '〜について means "about / concerning," whereas passive agency requires 〜によって.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '「日本のゴミ分別のルールは、住んでいる自治体＿＿＿少しずつ異なります。」ここでの「〜によって」の意味はどれですか。',
    answer: '〜の違いに応じて異なるという意味',
    distractors: [
      '〜のおかげで必ず全国統一されているという意味',
      '〜にもかかわらずゴミを捨ててはいけないという意味',
      '〜のためにゴミの量が半分になるという意味',
    ],
    rationale: 'Paired with 異なります ("differs"), 自治体によって expresses variation ("varies depending on the municipality")—the second essential meaning of 〜によって in AP Japanese reading!',
    wrongReasons: [
      '異なります explicitly states that sorting rules DIFFER by town rather than being identical nationwide.',
      'The sentence describes varying local sorting categories rather than forbidding waste disposal.',
      'The expression indicates regional variation rather than claiming waste volume drops in half.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '「満員電車の中で隣の人に足を踏まれてしまいました。」この文の受身表現「踏まれてしまいました」が表す話し手の気持ちは？',
    answer: '自分の意思に反して迷惑や困った被害を受けた気持ち',
    distractors: [
      '自分から喜んで隣の人の足を踏んであげた親切な気持ち',
      '隣の人に頼んで足をマッサージしてもらった感謝の気持ち',
      'これから電車を降りて散歩へ行く楽しみな気持ち',
    ],
    rationale: 'Japanese "adversative/suffering passive" (迷惑の受身) paired with 〜てしまいました («踏まれてしまいました», got my foot stepped on!) vividly conveys unintended inconvenience or regret.',
    wrongReasons: [
      'Passive 踏まれた shows the speaker\'s own foot was stepped on by someone else, not vice versa.',
      'Expressing mishap via passive + てしまう conveys unwanted discomfort rather than a requested massage.',
      'The sentence focuses on a crowded-train mishap rather than planning a pleasant post-ride walk.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '「両親は私の将来の夢を応援し、一年間日本へ留学＿＿＿くれました。」（「行かせてくれた」＝許可の使役）空欄に入る最も自然な形はどれですか。',
    answer: 'させて',
    distractors: [
      'されて',
      'させられて',
      'しなくて',
    ],
    rationale: 'Causative させて + くれました («留学させてくれました», "kindly let me study abroad") expresses generous parental permission and gratitude—a key high-level AP Japanese grammar structure!',
    wrongReasons: [
      'されて is passive ("was studied abroad"), which is ungrammatical and misses parental permission.',
      'させられて is causative-passive ("was reluctantly forced to"), clashing with warmly supportive parents.',
      'しなくて ("without doing") would contradict the parents\' encouragement and grateful くれました.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '新幹線の時刻表注記：「のぞみ12号（東京9:00発 → 京都11:11着）※全席指定席。自由席はございません。」この案内から確実に言えることはどれですか。',
    answer: '事前予約が必須で、所要時間は2時間11分だ',
    distractors: [
      '切符を予約せずに空いている自由席へ自由に座れる',
      '東京から京都まで五時間以上かかる各駅停車である',
      'のぞみ12号は京都駅に停車せずそのまま通過する',
    ],
    rationale: 'Reading the timetable carefully: 9:00 to 11:11 = 2 hours 11 minutes (2時間11分), and 全席指定席 / 自由席はございません ("all seats reserved; no non-reserved cars") means advance seat reservation is required.',
    wrongReasons: [
      '自由席はございません explicitly warns that there are ZERO non-reserved seats on this train.',
      'Subtracting 9:00 from 11:11 yields 2 hours 11 minutes—far faster than five hours.',
      '京都11:11着 confirms Nozomi #12 arrives directly at Kyoto Station at 11:11 a.m.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '「子供のころ、兄に毎日テレビゲームのコントローラーを譲らされた。」この文の使役受身「譲らされた」が示す状況はどれですか。',
    answer: '本当は嫌だったが兄に強いられて仕方なくコントローラーを渡した',
    distractors: [
      '兄が優しいので自分から喜んでコントローラーをプレゼントした',
      '弟が兄に頼んで新しいゲーム機を買ってあげた',
      '兄と一緒に仲良く外でサッカーをして遊んだ',
    ],
    rationale: 'Causative-passive 〜させられる / 〜らされる (譲らされた, "was forced to yield/hand over") expresses being reluctantly made to do something against one\'s wishes—a classic nuance tested on AP Japanese Reading.',
    wrongReasons: [
      'Causative-passive conveys reluctant obligation rather than happily giving a voluntary present.',
      'The speaker (younger sibling) was forced by the older brother rather than buying a console for him.',
      'The sentence clearly describes an indoor video-game controller dispute rather than outdoor soccer.',
    ],
  },
];

module.exports = { JAPANESE_ITEMS_U3_U4 };
