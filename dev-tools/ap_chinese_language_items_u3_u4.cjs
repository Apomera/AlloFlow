#!/usr/bin/env node
'use strict';

// 74 original UTF-8 Simplified Chinese items covering AP Chinese Unit 3 (37 items: 3.1-3.6)
// and Unit 4 (37 items: 4.1-4.6), with pinyin/English rationales >= 120 chars and distinct >= 11-word wrongReasons.

const CHINESE_ITEMS_U3_U4 = [
  // ===================== UNIT 3: INFLUENCES OF BEAUTY AND ART (37 items) =====================
  // Topic 3.1 (7 items): Calligraphy (书法), Ink-Wash Painting & Four Treasures
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '学习中国传统书法和国画时，人们常提到“文房四宝”。这四样经典工具分别是哪四样？',
    answer: '笔、墨、纸、砚',
    distractors: [
      '琴、棋、书、画',
      '梅、兰、竹、菊',
      '春、夏、秋、冬',
    ],
    rationale: 'The Four Treasures of the Study—文房四宝 (wénfáng sìbǎo)—are 笔 (brush), 墨 (inkstick), 纸 (Xuan paper), and 砚 (inkstone), the foundational instruments of Chinese calligraphy and ink painting.',
    wrongReasons: [
      '琴棋书画 (guqin, Go, calligraphy, painting) are the Four Arts of traditional scholars rather than writing tools.',
      '梅兰竹菊 (plum, orchid, bamboo, chrysanthemum) are the Four Gentlemen botanical motifs in Chinese ink painting.',
      '春夏秋冬 name the four seasons of the calendar rather than traditional studio tools for calligraphy.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在中国水墨画中，梅、兰、竹、菊被称为“四君子”。画家反复描绘竹子，最主要是赞美它哪一种高尚品格？',
    answer: '虚心有节、坚韧不屈的君子气节',
    distractors: [
      '色彩艳丽耀眼、花瓣硕大华贵的外表',
      '只在寒冷北极冰原才能生长的稀有特性',
      '用来搭建高楼大厦的现代钢铁建筑性能',
    ],
    rationale: 'Among the Four Gentlemen (四君子, sì jūnzǐ), bamboo (竹, zhú) symbolizes hollow-hearted humility (虚心), moral integrity (有节, punning on bamboo nodes), and resilient flexibility in wind and snow.',
    wrongReasons: [
      'Bamboo is prized for quiet evergreen simplicity rather than showy colorful petals like peonies.',
      'Bamboo flourishes across temperate and subtropical regions of China rather than polar ice fields.',
      'Ink painters celebrate bamboo\'s poetic moral symbolism rather than industrial steel-frame construction.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一位书法老师对初学者说：“练毛笔字不只是为了把字写整齐，更是静心养气、磨炼耐心的过程。”老师最强调书法的哪一方面价值？',
    answer: '修身养性与内在专注的精神陶冶',
    distractors: [
      '用毛笔抄写作业比电脑键盘打字快十倍',
      '只有写得越大越粗才算优秀书法作品',
      '书法练习必须完全模仿印刷体电脑字体',
    ],
    rationale: 'In Chinese culture, calligraphy (书法, shūfǎ) transcends neat penmanship—practicing controlled brushstrokes cultivates calm breathing, patience, and inner moral refinement (修身养性).',
    wrongReasons: [
      'Calligraphy values deliberate mindfulness and rhythm rather than outpacing digital keyboard typing speeds.',
      'Expressive calligraphy balances thick and delicate strokes harmoniously rather than merely making huge thick lines.',
      'Mechanical computer fonts lack the personal vitality and rhythmic flow prized in traditional brush calligraphy.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '与传统西方油画常把画布铺满色彩不同，中国传统山水画非常注重“墨分五色”与“留白”。这里的“墨分五色”指的是？',
    answer: '靠水分调节墨色浓淡干湿呈现丰富层次',
    distractors: [
      '一幅水墨画只能使用红黄蓝绿紫五种油彩',
      '画家必须把五瓶不同品牌的墨汁混在一起',
      '古代纸张太薄所以最多只能画五条黑色线条',
    ],
    rationale: '墨分五色 (mò fēn wǔsè, "ink divides into five shades") captures how skilled ink painters vary water dilution and brushwork (焦、浓、重、淡、清) to suggest mist, stone, pine, and distance using black ink alone.',
    wrongReasons: [
      'Traditional pure ink-wash painting achieves tonal depth through black ink and water rather than bright oil pigments.',
      'The aesthetic principle concerns artistic control of ink dilution rather than mixing five commercial ink bottles.',
      'Masterpieces on Xuan paper contain intricate layered brushwork rather than a five-line material limitation.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '在安徽泾县传承千年的“宣纸”素有“纸寿千年”的美誉，深受书画家喜爱，其最突出的实用艺术特点是？',
    answer: '吸墨润泽柔和、质地柔韧且能长久保存',
    distractors: [
      '表面覆有防水塑料膜，完全不吸收任何墨汁',
      '质地像铁板一样坚硬，无法卷起存放运输',
      '生产成本极低，只用来包装超市冷冻食品',
    ],
    rationale: 'Xuan paper (宣纸, Xuānzhǐ) from Anhui absorbs ink with luminous tonal halos while remaining remarkably durable ("lasting a thousand years", 纸寿千年) for scrolls and museum preservation.',
    wrongReasons: [
      'Plastic-coated paper would repel ink, whereas Xuan paper is treasured specifically for sensitive ink absorption.',
      'Traditional scrolls roll smoothly on wooden rods precisely because Xuan paper is supple and flexible.',
      'Handcrafted Xuan paper is an intangible-heritage fine-art paper rather than disposable freezer wrap.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '汉字书法历经演变形成了篆、隶、楷、行、草五种主要书体。日常印刷课本最接近端庄规整的哪一种书体？',
    answer: '楷书（结构方正规范，清晰易读）',
    distractors: [
      '狂草（笔画高度连绵奔放，难以逐字辨认）',
      '甲骨文（商代刻在龟甲兽骨上的古老铭文）',
      '小篆（秦朝统一使用的圆转对称古篆体）',
    ],
    rationale: 'Regular script—楷书 (kǎishū)—features balanced, crisp, distinct strokes that served as the standard model for schooling and modern Chinese print typography.',
    wrongReasons: [
      'Wild cursive script (狂草) prioritizes sweeping artistic speed over textbook legibility for everyday learners.',
      'Shang dynasty oracle-bone script (甲骨文) is an archaic archaeological script rather than modern print type.',
      'Small seal script (小篆) is used today mainly in artistic red seals (印章) rather than standard schoolbooks.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '欣赏一幅传统中国画卷时，除了画作本身，画面空白处常有画家亲笔题写的诗句和红色印章，这体现了中国艺术“诗书画印一体”的特点。以下理解最准确的是？',
    answer: '诗歌、书法、绘画与篆刻相互映衬成整体',
    distractors: [
      '画家因为忘了画风景才临时用大段文字补白',
      '红色印章是海关检查时强行盖上的税收标记',
      '观众只需看红色印章而不必欣赏山水笔墨',
    ],
    rationale: 'Integrating poetry (诗), calligraphy (书), painting (画), and carved stone seals (印) unites literary emotion, brushwork, visual composition, and bright cinnabar accents into one harmonious artwork.',
    wrongReasons: [
      'Inscribed poems and red seals are planned compositional elements interacting deliberately with 留白 negative space.',
      'Artists carve and stamp their own artistic seals (篆刻) as personal signatures, not customs tax stamps.',
      'The four arts reinforce one another as a unified aesthetic whole rather than making painting secondary.',
    ],
  },

  // Topic 3.2 (6 items): Classical Architecture & Harmony with Nature
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '北京传统民居“四合院”由东、西、南、北四面房屋围合而成，中间留出宽敞院落。这种布局在气候和生活上有什么突出优点？',
    answer: '采光通风良好，既保护隐私又利于邻里亲情',
    distractors: [
      '每一户四合院都高达五十层，俯瞰全城高楼',
      '院子屋顶完全密封，终年照不到任何阳光',
      '建筑全部用玻璃幕墙建成，没有传统砖瓦',
    ],
    rationale: 'Beijing\'s 四合院 (sìhéyuàn, four-sided courtyard home) shields families from winter north winds, opens south-facing main rooms to sunlight, and creates a serene inner courtyard for gardening and family life.',
    wrongReasons: [
      'Traditional courtyard residences are low-rise single-story wooden-and-brick homes rather than fifty-story towers.',
      'The defining heart of a 四合院 is its open skyward courtyard welcoming fresh air and sunlight.',
      'Classical courtyard homes use gray brick, tiled roofs, and timber pillars rather than modern glass curtain walls.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '游览苏州古典园林（如拙政园、留园）时，导游常介绍“移步换景”和“借景”手法。这说明苏州园林设计最追求哪一种美学境界？',
    answer: '在有限空间里营造宛如自然山水的深远意境',
    distractors: [
      '把所有草坪修剪成完全对称的直线几何方阵',
      '用高大水泥围墙挡住园外所有远山和古塔',
      '在园内修建宽阔的六车道汽车观光公路',
    ],
    rationale: 'Suzhou classical gardens (苏州园林, UNESCO World Heritage) use winding paths ("changing vistas with each step", 移步换景) and borrowed scenery (借景, framing distant pagodas) to embody harmony with nature (天人合一).',
    wrongReasons: [
      'Unlike strictly geometric European formal gardens, Suzhou gardens favor organic curves echoing natural mountains and streams.',
      'Borrowed scenery (借景) deliberately opens frames toward distant hills or pagodas rather than blocking them out.',
      'Classical gardens are tranquil pedestrian sanctuaries designed for quiet strolling and contemplation, never six-lane roads.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '北京故宫等中国古代木结构宫殿建筑，主要依靠木件之间凹凸咬合的“榫卯（sǔnmǎo）”工艺连接，几乎不用一根铁钉。这项工艺的科学优势是什么？',
    answer: '结构富有弹性，能有效缓冲地震震动能量',
    distractors: [
      '因为中国古代工匠从未掌握任何金属冶炼技术',
      '使木建筑重量减轻到可以随风飘浮在空中',
      '让建筑只能维持两年就需要重新拆除建造',
    ],
    rationale: 'Mortise-and-tenon wooden joinery (榫卯, sǔnmǎo) locks beams together with subtle flexibility, dissipating seismic shockwaves so grand wooden halls like the Forbidden City (故宫) have endured for over 600 years.',
    wrongReasons: [
      'Ancient China excelled in bronze and iron metallurgy; builders chose wooden joinery deliberately because wood flexes while iron rusts.',
      'Massive palace timber frames rely on gravity and elastic joint friction rather than floating in the wind.',
      'Forbidden City halls built with 榫卯 have survived centuries of earthquakes rather than lasting only two years.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '福建的“客家土楼”以夯土筑成高大厚实的圆形或方形集体建筑，几十户同族家庭共居其中。这种独特民居最初主要适应了哪些需求？',
    answer: '聚族而居、互助防御与冬暖夏凉的气候调节',
    distractors: [
      '专门用于举办冬季室内冰雪滑冰国际赛事',
      '为海上远洋货轮提供高空灯塔导航信号',
      '供单人短期旅游露营使用的轻便折叠帐篷',
    ],
    rationale: 'Fujian\'s Hakka Tulou (客家土楼, UNESCO World Heritage) housed extended clans together inside thick rammed-earth walls offering collective security, family solidarity, and natural thermal insulation.',
    wrongReasons: [
      'Subtropical Fujian tulou are multi-family clan residences rather than winter indoor ice-skating arenas.',
      'Tulou sit in inland mountainous valleys rather than serving as coastal ocean-shipping lighthouses.',
      'Multi-story earthen tulou are monumental permanent dwellings built to last centuries, not foldable camping tents.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '某历史街区改造方案提出“修旧如旧，保留胡同肌理，同时升级地下管网与社区绿地”。这项改造原则的核心理念是什么？',
    answer: '保护历史建筑风貌并改善居民现代宜居条件',
    distractors: [
      '推倒全部历史老宅，改建千篇一律的玻璃商场',
      '禁止居民在老房子里安装任何自来水或暖气',
      '把老街区彻底封锁，不允许原住居民继续生活',
    ],
    rationale: '修旧如旧 ("restore the old as old") paired with upgraded underground utilities respects historic hutong architecture while meaningfully improving everyday comfort and sanitation for local residents.',
    wrongReasons: [
      'Preserving the historic hutong fabric directly opposes demolishing old homes for generic glass malls.',
      'Upgrading underground utilities explicitly modernizes water, power, and heating inside preserved historic homes.',
      'Adding community green spaces and modern infrastructure specifically supports living neighborhoods rather than evicting residents.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '建筑评论常赞叹某座现代美术馆巧妙融合了江南“白墙黛瓦”的视觉元素。“白墙黛瓦”描绘的是哪一地区传统建筑的典型色彩？',
    answer: '江南水乡素雅清新的白色粉墙与青黑色瓦片',
    distractors: [
      '东北雪原色彩艳丽的木屋与彩色霓虹招牌',
      '西北沙漠中用金黄色玻璃建成的现代摩天楼',
      '草原牧区便于拆装迁移的白色圆形蒙古包',
    ],
    rationale: '白墙黛瓦 (báiqiáng dàiwǎ, whitewashed walls and dark slate-gray tiles) is the iconic understated color palette of Jiangnan water-town architecture (Suzhou, Hangzhou, Huizhou), inspiring modern architects like I. M. Pei.',
    wrongReasons: [
      'White walls and ink-dark tiles evoke Jiangnan waterways rather than neon-lit northeastern snow towns.',
      'Glass desert skyscrapers contrast sharply with traditional white-plaster and dark-tile Jiangnan courtyards.',
      'Nomadic yurts (蒙古包) use felt and wooden latticework rather than white plaster walls and clay tiles.',
    ],
  },

  // Topic 3.3 (6 items): Performing Arts (京剧, 民乐) & Contemporary Cinema
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在京剧舞台上，演员手拿一根马鞭做出抬腿、转身动作，观众就能立刻明白人物正在策马飞奔。这体现了中国传统戏曲表演的什么美学特色？',
    answer: '以虚拟写意动作激发观众丰富想象力',
    distractors: [
      '剧团因为买不起木马模型才临时凑合表演',
      '舞台上必须牵来真正的骏马才能演出战争戏',
      '京剧演出完全依靠电影屏幕特效取代演员表演',
    ],
    rationale: 'Chinese opera (戏曲) prizes stylized symbolism (写意虚拟)—a single horsewhip (马鞭) or oar evokes galloping across plains or rowing a river through refined movement and shared audience imagination.',
    wrongReasons: [
      'Symbolic staging is a deliberate, centuries-old aesthetic choice rather than an accidental budget shortcut.',
      'Bringing live horses onto a classical opera stage would contradict traditional stylized theatrical conventions.',
      'Peking Opera centers on the actor\'s mastery of 唱念做打 rather than replacing live performers with digital CGI.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '被称为中国传统民族管弦乐代表乐器的“二胡”与“古筝”，在演奏方式上最明显的区别是什么？',
    answer: '二胡是两根弦的拉弦乐器，古筝是多弦弹拨乐器',
    distractors: [
      '二胡和古筝都属于需要用嘴吹气的竹制管乐器',
      '二胡由铜片敲击发声，古筝是西方键盘乐器',
      '两种乐器都只能在室外舞狮表演时敲打伴奏',
    ],
    rationale: 'The erhu (二胡, èrhú) is an expressive two-stringed bowed instrument, whereas the guzheng (古筝, gǔzhēng) is a horizontal multi-stringed plucked zither—both beloved in traditional and crossover ensembles.',
    wrongReasons: [
      'Bamboo wind instruments include the 笛子 (flute) and 箫, whereas both erhu and guzheng are stringed instruments.',
      'Neither is a copper percussion cymbal or Western keyboard; they are signature Chinese bowed and plucked strings.',
      'Lion dances rely on drums and gongs (锣鼓), whereas erhu and guzheng shine in solo, chamber, and orchestral repertoire.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一支由“95后”音乐学院学生组成的民乐团，用琵琶、笛子和古筝重新改编流行歌曲与动漫配乐，在视频平台上收获数百万年轻粉丝。这一现象说明什么？',
    answer: '跨界创新能让传统民族音乐焕发青春活力',
    distractors: [
      '年轻人对所有传统中国乐器都彻底失去兴趣',
      '演奏现代流行曲目会立刻毁坏传统木制乐器',
      '古典民乐以后只能在手机短视频里听到十秒钟',
    ],
    rationale: 'Young conservatory musicians adapting pop and animation scores on pipa, dizi, and guzheng demonstrate how creative crossover bridges traditional folk instruments with Gen-Z listeners.',
    wrongReasons: [
      'Millions of young online followers prove enthusiastic youth interest when heritage instruments meet fresh arrangements.',
      'Playing contemporary melodies on traditional instruments showcases their versatility without harming the wood.',
      'Online popularity draws many new young listeners into full-length concert halls rather than limiting music to ten seconds.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '在京剧四大行当“生、旦、净、丑”中，“旦”角主要扮演哪一类人物角色？',
    answer: '各类年龄与性格的女性人物角色',
    distractors: [
      '脸上画着浓重彩色花纹的武将角色',
      '负责幽默插科打诨的滑稽喜剧配角',
      '站在台后专门敲击大鼓的乐队鼓师',
    ],
    rationale: 'In Peking Opera\'s four main role types (生旦净丑, shēng dàn jìng chǒu), 旦 (dàn) encompasses all female roles—from dignified 青衣 and lively 花旦 to martial 武旦 and elder 老旦.',
    wrongReasons: [
      'Painted-face warriors and forceful male characters belong to the 净 (jìng, 花脸) category rather than 旦.',
      'Witty comic roles belong to the 丑 (chǒu, clown/comic) category rather than 旦.',
      'Backstage percussionists belong to the orchestra (文武场) rather than onstage dramatic role categories.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '近年来一部取材自唐代诗人李白与高适友情的中国动画电影《长安三万里》引发观影热潮，许多小观众在影院里跟着背诵唐诗。这部影片成功的关键在于？',
    answer: '用现代动画艺术生动激活古典诗词情感共鸣',
    distractors: [
      '影片完全去掉了所有历史人物与古诗对白',
      '电影院规定必须背会一百首唐诗才允许购票',
      '动画技术只适合讲述未来外太空科幻故事',
    ],
    rationale: 'Blending contemporary animation craft with Tang dynasty poetry and friendship awakens emotional resonance across generations, showing how modern Chinese cinema revitalizes classical literary heritage.',
    wrongReasons: [
      'The film\'s celebrated appeal grew directly out of weaving iconic Tang poets and verses into its emotional story.',
      'Children recited poems spontaneously out of joy rather than facing any box-office memorization requirement.',
      'Historical literary animation proves modern digital animation excels far beyond futuristic sci-fi settings.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '乐评称赞某位演奏家“把二胡拉得如泣如诉、扣人心弦”。句中“扣人心弦”主要形容音乐产生了什么效果？',
    answer: '深深打动听众心弦，极富情感感染力',
    distractors: [
      '演奏时用力过猛不小心拉断了二胡琴弦',
      '音乐音量太小导致后排观众完全听不见',
      '曲调节奏过于单调让听众昏昏欲睡打哈欠',
    ],
    rationale: '扣人心弦 (kòurén xīnxián, literally "striking the heartstrings") vividly praises a deeply moving artistic performance that captivates listeners\' emotions.',
    wrongReasons: [
      'The idiom refers metaphorically to touching the audience\'s emotions rather than physically snapping an instrument string.',
      'Deeply gripping emotional power contradicts the claim that listeners could barely hear the performance.',
      'Captivating an audience\'s heartstrings is the exact opposite of a dull, sleep-inducing rendition.',
    ],
  },

  // Topic 3.4 (6 items): Classical Poetry, Folk Crafts & Intangible Heritage
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '唐代诗人李白的《静夜思》写道：“床前明月光，疑是地上霜。举头望明月，低头思故乡。”这首脍炙人口的短诗抒发了诗人怎样的情感？',
    answer: '身在异乡、仰望明月时的深切思乡之情',
    distractors: [
      '丰收季节与朋友在酒馆里举杯欢庆的喜悦',
      '对古代城市建筑施工噪音的强烈不满情绪',
      '希望立刻出海探险寻找新大陆的豪迈抱负',
    ],
    rationale: 'Li Bai\'s 《静夜思》 (Jìngyèsī, "Quiet Night Thought") uses cool moonlight (明月光) likened to frost (霜) to evoke universal, tender homesickness (思故乡) far from home.',
    wrongReasons: [
      'The quiet solitary bedroom under moonlight conveys nostalgic longing rather than noisy tavern celebration.',
      'The poem centers on serene nocturnal reflection rather than complaining about urban construction.',
      'Looking up at the moon leads the poet\'s thoughts back toward home rather than launching an ocean voyage.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '江西“景德镇”被誉为中国“瓷都”，其青花瓷（蓝白釉下彩瓷器）曾通过海上丝绸之路远销世界各地。这反映了中国手工艺的什么历史影响？',
    answer: '精湛陶瓷技艺成为中外文化贸易交流名片',
    distractors: [
      '青花瓷历史上从未出口到中国大陆以外地区',
      '景德镇只生产一次性的纸质饮料杯和餐盒',
      '瓷器制作完全不需要高温窑炉烧制工艺',
    ],
    rationale: 'Jingdezhen\'s blue-and-white porcelain (青花瓷, qīnghuācí) became an iconic symbol of Chinese craftsmanship and global maritime cultural exchange—even inspiring the English word "china."',
    wrongReasons: [
      'Porcelain was among the most sought-after Chinese exports along both overland and maritime Silk Roads.',
      'Jingdezhen\'s millennium-old fame rests on fine kiln-fired ceramic art rather than disposable paper cups.',
      'High-temperature kiln firing is the defining technical foundation of true porcelain production.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '过春节或举办婚礼时，许多家庭会在窗户上贴红色“剪纸”，图案常见“喜”字、莲花或鲤鱼。这些民间剪纸图案最核心的文化功能是？',
    answer: '寄托吉祥喜庆、富足和谐的美好祝愿',
    distractors: [
      '用来遮挡室内全部光线使房间完全漆黑',
      '替代窗玻璃防止冬季狂风吹进室内房间',
      '记录家庭每个月的水电煤气账单支出明细',
    ],
    rationale: 'Traditional Chinese paper-cutting (剪纸, jiǎnzhǐ) uses auspicious red motifs—double happiness (囍), lotus/fish (连年有余), and blossoms—to express joyful blessings at New Year and weddings.',
    wrongReasons: [
      'Delicate latticework paper cuts let warm sunlight shine through red silhouettes rather than blacking out windows.',
      'Paper-cuts decorate glass panes aesthetically rather than replacing solid window glass against winter wind.',
      'Folk window cuts celebrate festive blessings rather than tracking household utility expenses.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '宋代诗人苏轼在中秋词《水调歌头》中写下名句：“但愿人长久，千里共婵娟。”每逢中秋，海外华人和亲友互发这句诗，表达什么心愿？',
    answer: '虽相隔千里，愿亲人健康并共赏同一轮明月',
    distractors: [
      '希望亲友在千里之外立刻搬到同一栋楼居住',
      '抱怨中秋节夜晚云层太厚完全看不见月亮',
      '庆祝古代驿站马车送信速度创造了新纪录',
    ],
    rationale: 'Su Shi\'s beloved Song lyric (但愿人长久，千里共婵娟, where 婵娟 poetically means the moon) wishes loved ones long life and shared moonlight across a thousand miles—a timeless Mid-Autumn blessing.',
    wrongReasons: [
      'The verse gracefully accepts physical distance across a thousand miles rather than demanding immediate relocation.',
      'Sharing the radiant moon (共婵娟) expresses warm hope rather than complaining about cloudy skies.',
      'The lyric expresses tender family affection across distance rather than celebrating postal-courier speed.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '许多非遗传承人如今通过线上直播演示苏绣、油纸伞和木版年画的制作过程，吸引数十万网友下单定制。这种传播方式带来的积极影响是？',
    answer: '拓宽手工艺市场并吸引年轻一代关注技艺',
    distractors: [
      '迫使手工艺人放弃手工技艺改用全塑料模具',
      '让古老民间工艺变得越来越神秘无人知晓',
      '禁止实体博物馆继续展出任何刺绣与年画',
    ],
    rationale: 'Livestreaming authentic craft steps for Suzhou embroidery (苏绣), oil-paper umbrellas, and woodblock prints builds transparent appreciation, direct artisan income, and youth curiosity in intangible heritage.',
    wrongReasons: [
      'Showing painstaking handmade steps online elevates the value of authentic handcraft rather than switching to plastic molds.',
      'Hundreds of thousands of viewers make folk crafts far MORE visible and appreciated rather than obscure.',
      'Online craft showcases complement physical museum exhibitions and often inspire in-person visits.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '古诗赏析中常提到“借景抒情”手法，例如用萧瑟秋风烘托离别伤感，用明媚春花寄托重逢喜悦。这说明中国古典诗词擅长怎样表达感情？',
    answer: '将人物内心情感含蓄融汇于自然景物描绘中',
    distractors: [
      '完全禁止在诗中提及任何山川草木和季节变化',
      '用枯燥的统计学表格直接列出诗人每日心情',
      '每首诗必须超过两百行才能表达一种情绪',
    ],
    rationale: '借景抒情 (jièjǐng shūqíng, expressing emotion through natural scenery) is a hallmark of classical Chinese poetry, conveying subtle feeling indirectly through autumn winds, spring blossoms, or moonlight.',
    wrongReasons: [
      'Natural imagery of seasons, rivers, and flowers is the very medium of 借景抒情 rather than forbidden.',
      'Classical lyric poetry evokes emotion through vivid concise imagery rather than statistical mood tables.',
      'Tang quatrains (绝句) famously distill profound emotion into just twenty or twenty-eight characters.',
    ],
  },

  // Topic 3.5 (6 items): Hanfu Revival, Guochao Design & Changing Aesthetic Ideals
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '周末在杭州西湖或西安大唐不夜城，常能看到身穿交领右衽传统服饰拍照游园的年轻人。这种在当代青年中兴起的文化潮流称为？',
    answer: '汉服热（年轻人对传统服饰美学的复兴）',
    distractors: [
      '工业革命时期西方工厂制服的复古收藏热',
      '专为冬季高山滑雪设计的防水冲锋衣潮流',
      '要求全国中小学取消现代运动校服的法令',
    ],
    rationale: 'The Hanfu revival (汉服热, hànfúrè) sees young enthusiasts celebrating traditional cross-collar garments (交领右衽) at historic gardens and festivals as expressive cultural pride and aesthetic creativity.',
    wrongReasons: [
      'Hanfu draws inspiration from historical Chinese dynasties rather than Western industrial-era workwear.',
      'Flowing traditional silk and cotton robes are cultural garments rather than alpine waterproof ski shells.',
      'Hanfu participation is a voluntary youth cultural hobby rather than a law replacing modern school uniforms.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '近年来“国潮”品牌把敦煌飞天色彩、汉字书法和传统纹样融入运动鞋、茶饮包装和文具设计，赢得大量年轻消费者青睐。这种趋势反映出当代青年的什么心态？',
    answer: '文化自信增强，喜爱传统与现代潮流的融合',
    distractors: [
      '盲目排斥一切现代科技材料与当代生活用品',
      '只愿意购买价格最昂贵的外国奢侈品牌商品',
      '认为敦煌壁画和传统纹样已经过时毫无美感',
    ],
    rationale: 'Guochao (国潮, guócháo—"China-chic") blends Dunhuang mural palettes and calligraphy into sneakers, tea packaging, and notebooks, reflecting growing youth cultural confidence and modern aesthetic fusion.',
    wrongReasons: [
      'Pairing traditional motifs with modern sneakers and ergonomic stationery embraces contemporary materials wholeheartedly.',
      'Guochao\'s rise highlights enthusiasm for creative domestic design rather than exclusive foreign luxury.',
      'Strong youth demand for Dunhuang-inspired products directly proves deep admiration for classical aesthetics.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一家独立服装工作室推出“新中式”日常穿搭，保留立领、盘扣等古典细节，但改用轻便透气的棉麻面料以适应通勤上班。设计师的核心思路是？',
    answer: '兼顾东方雅致神韵与现代生活的舒适实用',
    distractors: [
      '要求上班族每天穿着厚重繁复的古代朝服挤地铁',
      '彻底去掉所有中国传统剪裁元素以模仿西装',
      '将服装定价极高，仅限博物馆玻璃柜内展示',
    ],
    rationale: 'Neo-Chinese style (新中式, xīn Zhōngshì) adapts subtle traditional cues like mandarin collars (立领) and frog buttons (盘扣) into breathable cotton-linen everyday wear for comfortable modern commuting.',
    wrongReasons: [
      'Using light breathable fabrics for commuting explicitly avoids impractical heavy ceremonial court robes.',
      'Keeping mandarin collars and knotted buttons intentionally preserves recognizable Chinese tailoring details.',
      'Everyday commuter clothing is designed to be worn comfortably in daily life rather than locked in museum cases.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '随着社交媒体上“容貌焦虑”讨论增多，越来越多中国年轻博主倡导“健康自然、多元自信”的审美观。这种声音主要希望引导大家？',
    answer: '摆脱单一修图标准，欣赏健康自信的真实之美',
    distractors: [
      '每天花五小时修图以追求完全相同的网红脸',
      '为了变瘦长期节食而不顾身体健康与睡眠',
      '禁止普通人在社交媒体分享任何户外运动照片',
    ],
    rationale: 'Pushing back against appearance anxiety (容貌焦虑, róngmào jiāolǜ) and heavy photo-filtering, contemporary youth voices champion authentic, healthy, and diverse ideals of beauty.',
    wrongReasons: [
      'Challenging uniform influencer filters directly opposes spending hours editing photos into one identical look.',
      'Healthy natural beauty promotes balanced nutrition and vitality rather than harmful extreme dieting.',
      'Outdoor sports photos actively embody energetic, healthy beauty rather than facing bans.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '故宫博物院、三星堆博物馆等纷纷推出考古盲盒、文物造型雪糕和手账胶带等“文创”产品。博物馆开发这些产品的主要目的是？',
    answer: '拉近文物与大众距离，让历史文化活在当下',
    distractors: [
      '把馆藏珍贵青铜器直接装进纸盒低价出售',
      '用卖雪糕完全替代博物馆的学术研究和文物修复',
      '禁止中小学生免费进入博物馆展厅参观学习',
    ],
    rationale: 'Museum cultural-creative goods (文创, wénchuàng)—like Sanxingdui bronze-mask ice pops and Palace Museum stationery—spark public curiosity and bring history playfully into everyday life.',
    wrongReasons: [
      'Museum blind boxes contain replica miniatures and educational cards, never genuine priceless historical artifacts.',
      'Revenue and public enthusiasm from 文创 support rather than replace conservation and scholarly curation.',
      'Playful museum designs specifically attract more families and students to explore exhibition halls.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '评论文章写道：“真正优秀的国潮设计不应停留在表面贴几个汉字，而要深挖传统工艺的精神内涵。”作者对部分浅层设计提出了什么建议？',
    answer: '注重文化内涵与工艺品质而非简单符号堆砌',
    distractors: [
      '必须在每件商品表面印满至少五十个繁体汉字',
      '建议所有设计师立即停止参考任何中国传统艺术',
      '认为商品外观只要颜色鲜红就一定拥有深厚内涵',
    ],
    rationale: 'The critic urges designers to move beyond superficial tokenism ("pasting a few characters on the surface") toward genuine craft quality and deep engagement with traditional cultural spirit (精神内涵).',
    wrongReasons: [
      'Printing fifty random characters would worsen the exact surface-level symbol pasting the critic warns against.',
      'Calling for deeper engagement with traditional craft affirms heritage inspiration rather than rejecting it.',
      'Relying solely on bright red color without craft depth exemplifies superficial design rather than true meaning.',
    ],
  },

  // Topic 3.6 (6 items): Artistic Evaluation, Figurative Language & Tone
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '阅读书评：“与其匆匆打卡十个热门景点拍几张照，不如静下心在一家老书店或古镇茶馆细细感受当地风情。”作者更推荐哪一种旅行方式？',
    answer: '放慢节奏，深入体验当地文化与生活氛围',
    distractors: [
      '一天之内奔波十个热门景点抢拍打卡照片',
      '旅行时完全待在酒店房间里不接触当地文化',
      '只去大型免税购物中心买纪念品立刻返程',
    ],
    rationale: 'In the Chinese preference structure 与其 A，不如 B ("rather than A, it is better to B"), the author unambiguously recommends B—slowing down at a local bookstore or teahouse to savor authentic culture.',
    wrongReasons: [
      'Rushing through ten crowded photo spots is clause A (after 与其), which the reviewer specifically advises against.',
      'Staying shut inside a hotel room misses the local bookstore and teahouse atmosphere recommended by the author.',
      'Shopping quickly at duty-free malls mirrors hurried sightseeing rather than deep cultural immersion.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '艺术展评论说：“本次青年陶瓷展构思新颖、釉色清雅，美中不足的是展品文字说明字体偏小，对老年观众不够友好。”作者对展览的整体评价是？',
    answer: '充分肯定艺术水准，同时温和建议改进细节',
    distractors: [
      '认为全部陶瓷展品缺乏创意，展览彻底失败',
      '指责主办方故意拒绝六十岁以上市民入场',
      '建议取消所有文字介绍，改放吵闹摇滚音乐',
    ],
    rationale: 'Praising fresh concepts and elegant glazes before introducing a single practical note via 美中不足 (měizhōng bùzú, "one slight flaw") signals a strongly favorable review with constructive accessibility feedback.',
    wrongReasons: [
      'The reviewer explicitly praises both originality (构思新颖) and glaze elegance (釉色清雅) rather than calling the show a failure.',
      'Small label print is an unintended accessibility oversight rather than intentional exclusion of senior visitors.',
      'The critic wants clearer, larger readable labels—not removing explanations or blasting loud music.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '观后感写道：“这座新落成的图书馆既保留了江南园林的亭台水景，又引入了智能借还书系统，可谓独具匠心。”句中“独具匠心”赞美了设计者什么？',
    answer: '构思巧妙独特、富有创造性的巧思',
    distractors: [
      '只雇用了木匠而拒绝任何现代建筑工程师',
      '完全照搬照抄了另一座城市的旧图书馆图纸',
      '为了节约经费省略了所有室内座椅和照明灯',
    ],
    rationale: '独具匠心 (dújù jiàngxīn, "possessing unique artisan ingenuity") lauds original, thoughtful design craft—here blending classical Jiangnan garden pavilions harmoniously with smart library automation.',
    wrongReasons: [
      '匠心 metaphorically means master-craftsman creativity rather than literally hiring carpenters instead of engineers.',
      'Originality (独具) is the exact opposite of copying another city\'s existing building blueprints mechanically.',
      'Thoughtful architectural craft enhances reader comfort rather than stripping away chairs and lighting.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '音乐会观众留言：“原以为传统古琴演奏会很枯燥，没想到现场如清泉流淌，听完竟觉得满心宁静！”从“原以为……没想到……”可以看出观众感受经历了什么转折？',
    answer: '从预先担心枯燥转为深受感动与惊喜赞叹',
    distractors: [
      '整场音乐会完全印证了她原本的乏味预期',
      '她因为听不懂古琴旋律而提前十分钟离场',
      '现场音响发生故障导致所有演出被迫取消',
    ],
    rationale: 'The expectation-reversal frame 原以为...没想到... ("originally assumed...never expected...") marks a delighted shift from anticipating boredom to experiencing serene wonder at the live guqin recital.',
    wrongReasons: [
      '没想到 ("unexpectedly") explicitly overturns the initial fear of boredom rather than confirming it.',
      'Feeling deeply peaceful afterward shows attentive enjoyment rather than walking out early in confusion.',
      'Likening the live sound to a clear flowing spring describes an enchanting performance, not a canceled show.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '句子“这件青铜器不仅造型庄重典雅，而且铭文清晰完整，具有极高的历史研究价值”中，“不仅……而且……”起到了什么逻辑作用？',
    answer: '层层递进，从艺术外观延伸至深层学术价值',
    distractors: [
      '前后转折，否定青铜器的任何审美艺术意义',
      '表示造型优美与历史价值两者只能二选一',
      '说明青铜器表面的铭文已被完全磨损看不清',
    ],
    rationale: '不仅...而且... (bùjǐn...érqiě..., "not only...but also...") builds progressive emphasis from aesthetic elegance (造型庄重典雅) to even higher historical research significance (极高的历史研究价值).',
    wrongReasons: [
      'Progressive 不仅...而且... reinforces and adds to the first point rather than contradicting it.',
      'The bronze artifact possesses BOTH visual dignity and scholarly value rather than forcing an either-or choice.',
      'The sentence explicitly states the inscriptions are clear and intact (清晰完整) rather than worn away.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '一位建筑评论家指出：“评价老街翻新不能只看拍照好不好看，更要看原住居民的生活是否真正变便利了。”评论家的核心判断标准是？',
    answer: '以居民日常宜居实用为核心，避免流于表面打卡',
    distractors: [
      '老街翻新唯一目标就是吸引外地摄影师来拍照',
      '历史街区应当拆除所有民居改建大型停车场',
      '外墙颜色越鲜艳就代表居民生活品质越高',
    ],
    rationale: 'Using 不能只看...更要看... ("must not look only at...even more importantly look at..."), the critic prioritizes genuine livability for original residents over photogenic tourist facades.',
    wrongReasons: [
      'The critic explicitly warns against treating photogenic appeal as the sole standard of urban renovation.',
      'Demolishing homes for parking lots would harm original residents rather than improving their daily convenience.',
      'Bright paint addresses surface photography rather than substantive everyday infrastructure and comfort.',
    ],
  },

  // ===================== UNIT 4: SCIENCE AND TECHNOLOGY (37 items) =====================
  // Topic 4.1 (7 items): Mobile Payments, Super-Apps & Everyday Digital Convenience
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '短文介绍：“如今在上海街头买早点、坐公交或去医院缴费，市民只需打开手机扫描二维码，几秒钟就能完成支付。”这段文字主要描述哪种日常生活变化？',
    answer: '移动支付高度普及，日常消费更加高效便捷',
    distractors: [
      '市民出门必须随身携带沉重的金属硬币袋',
      '上海所有早餐店与公交车都已免费无需付费',
      '只有在大型五星级酒店才支持手机扫码结账',
    ],
    rationale: 'Scanning QR codes (扫描二维码, sǎomiáo èrwéimǎ) for breakfast stalls, buses, and hospital fees demonstrates how deeply mobile payment (移动支付) streamlines everyday urban commerce.',
    wrongReasons: [
      'Smartphone QR payments sharply reduce the need to carry heavy pouches of metal coins.',
      'Paying swiftly via smartphone still pays the fare or bill rather than making goods and transit free.',
      'The passage highlights everyday street breakfasts and public buses, not exclusively five-star hotels.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '为了方便入境外籍游客消费，中国多地机场和热门商圈推出“外卡绑定移动支付”指南，同时要求商户备足零钱找零。这两项举措共同体现了什么原则？',
    answer: '推进数字便利的同时保持多元包容支付体验',
    distractors: [
      '强迫所有国际旅客在机场购买新款国产手机',
      '禁止外籍游客在热门商业街使用任何银行卡',
      '取消所有中国本地居民原有的二维码付款方式',
    ],
    rationale: 'Enabling international credit cards inside mobile wallets while requiring merchants to stock cash change ensures inclusive, friction-free payment access for global visitors and cash users alike.',
    wrongReasons: [
      'Linking foreign bank cards works right on visitors\' existing phones rather than forcing new handset purchases.',
      'Supporting foreign-card binding actively expands international card usability rather than banning it.',
      'Local residents continue using QR payments seamlessly alongside expanded cash and international-card options.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一位消费者在网络论坛留言：“手机点外卖和网购虽然省时省力，但有时不知不觉就买了一堆根本用不上的东西，月末看账单吓一跳！”这位网友主要提醒大家注意什么？',
    answer: '移动消费过于便捷容易引发冲动消费，应理性规划',
    distractors: [
      '网购商品送货速度太慢，通常需要等待半年',
      '手机支付软件经常故意多扣消费者十倍货款',
      '外卖平台禁止顾客在月底查看自己的消费账单',
    ],
    rationale: 'Noticing how frictionless one-tap ordering led to unneeded purchases and a shocking month-end statement warns constructively against impulse spending (冲动消费) in cashless life.',
    wrongReasons: [
      'The commenter explicitly praises online ordering for saving time and effort rather than complaining about half-year delays.',
      'The surprise bill came from buying unneeded items impulsively, not from tenfold software overcharging.',
      'The commenter reviewed their monthly statement directly inside the app rather than facing any access block.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '许多城市推出了“一网通办”政务小程序，市民足不出户就能线上申请补办证件、查询医保记录和缴纳水电费。这类数字政务服务最大的好处是？',
    answer: '减少排队奔波，大幅提升公共办事效率',
    distractors: [
      '要求每位居民每周亲自去市政大厅签字报到',
      '将居民个人医保记录公开张贴在社区公告栏',
      '关闭城市里所有的自来水与电力供应服务站',
    ],
    rationale: 'One-stop e-government mini-programs (一网通办政务小程序) let residents handle ID renewals, medical insurance queries, and utility bills from home—saving commute and queuing time.',
    wrongReasons: [
      '足不出户 ("without stepping outside") specifically eliminates repeated in-person queuing at city hall.',
      'Personal medical insurance records remain private account queries rather than being posted publicly on bulletin boards.',
      'Paying utility bills online streamlines billing without closing physical water or electric infrastructure.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '面对餐厅普遍采用“扫码点餐”的情况，消费者协会提醒商家不得借扫码强制收集顾客手机号、生日等无关隐私信息。这一提醒重点保护消费者的哪项权利？',
    answer: '个人信息隐私安全与自主选择权',
    distractors: [
      '要求每家餐厅必须免费赠送顾客甜品和饮料',
      '禁止餐厅使用任何电子菜单或彩色菜品图片',
      '允许顾客吃完饭后不付款直接离开餐厅大厅',
    ],
    rationale: 'Barred from forcing diners to surrender phone numbers or birthdates just to view a QR menu, consumer protection rules safeguard personal data privacy (个人隐私保护) alongside optional paper menus.',
    wrongReasons: [
      'Data-minimization rules govern personal privacy rather than requiring free desserts or beverages.',
      'Digital menus remain completely allowed so long as they do not harvest unrelated personal data coercively.',
      'Consumer privacy guidelines protect personal information rather than excusing diners from paying their meal bill.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '小刘发现自己每天花在刷短视频上的时间超过三小时，于是开启了手机的“专注模式”并设定每日限额，把省出的时间用来练吉他。小刘的做法体现了？',
    answer: '主动管理屏幕时间，做科技工具的主人',
    distractors: [
      '彻底扔掉智能手机并永远拒绝使用互联网',
      '认为短视频平台完全没有任何知识科普内容',
      '每天把手机电量耗尽来测试电池最大寿命',
    ],
    rationale: 'Enabling Focus Mode (专注模式) and setting daily app caps to reclaim guitar practice time illustrates healthy digital self-regulation—using technology intentionally rather than passively.',
    wrongReasons: [
      'Xiao Liu kept their smartphone and used its built-in limit tools thoughtfully rather than discarding the internet.',
      'Limiting excessive three-hour scrolling addresses personal balance rather than claiming every video lacks value.',
      'Setting screen-time caps reduces phone drain rather than trying to exhaust the battery purposefully.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'understand',
    prompt: '科技专栏指出：“超级应用把通讯、支付、打车和买票集成在一起，固然便利，但也要警惕‘把所有鸡蛋放在同一个篮子里’的账号安全风险。”这句话提醒用户什么？',
    answer: '高度集成的应用一旦账号受损影响面极大',
    distractors: [
      '市民在菜市场买鸡蛋时绝不能使用手机付款',
      '手机应用里集成的功能越少就越容易发生故障',
      '超级应用完全不支持设置密码或双重验证保护',
    ],
    rationale: 'Applying the proverb "putting all eggs in one basket" (把所有鸡蛋放在同一个篮子里) to super-apps highlights cybersecurity risk: if one all-in-one account is compromised, messaging, payments, and tickets are all exposed.',
    wrongReasons: [
      'The eggs-in-one-basket expression is a risk metaphor rather than a rule about buying groceries at markets.',
      'The column specifically warns about concentrated risk inside ALL-IN-ONE super-apps, not single-purpose tools.',
      'Security reminders actually encourage users to activate strong passwords and two-factor authentication.',
    ],
  },

  // Topic 4.2 (6 items): High-Speed Rail (高铁), Shared Mobility & Smart Urban Infrastructure
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '铁路新闻报道：“随着京沪高铁持续提速，北京到上海一千三百多公里的旅程最快仅需约四个半小时，而且发车准点率极高。”高铁普及给人们生活带来的显著改变是？',
    answer: '大幅缩短城际时空距离，促进商务探亲旅游',
    distractors: [
      '彻底取消了北京与上海之间的所有民航航班',
      '要求旅客在火车上全程站立不允许携带行李',
      '使高铁票价变得比私人包机还要昂贵十倍',
    ],
    rationale: 'Linking Beijing and Shanghai (~1,300 km) in roughly 4.5 hours with high punctuality makes high-speed rail (高铁, gāotiě) a transformative catalyst for same-day business, family visits, and regional tourism.',
    wrongReasons: [
      'Commercial flights continue operating busy schedules alongside high-speed rail rather than being abolished.',
      'High-speed trains provide reserved seating, luggage racks, and dining cars rather than forcing passengers to stand.',
      'High-speed rail offers accessible public fares far more affordable than chartering private aircraft.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '为了解决上班族从地铁站到公司“最后一公里”的出行难题，中国各大城市广泛投放了手机扫码解锁的共享单车。这种模式在城市交通中的独特优势是？',
    answer: '无缝衔接公交地铁，既灵活便捷又低碳环保',
    distractors: [
      '可以骑着共享单车直接开上城际高速公路',
      '市民必须自己花大价钱购买并维修每辆单车',
      '彻底消除了城市里对地铁和公交线路的需求',
    ],
    rationale: 'App-unlocked bike-sharing (共享单车, gòngxiǎng dānchē) solves the "last-mile" (最后一公里) transit gap cleanly, pairing effortlessly with subways while producing zero tailpipe emissions.',
    wrongReasons: [
      'Bicycles travel on urban bike lanes and local streets—never on intercity motorways.',
      'Shared bikes require only a modest per-ride fee with maintenance handled by operators rather than private purchase.',
      'Bike-sharing complements metro and bus lines rather than replacing long-distance urban mass transit.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '针对早期共享单车乱停乱放占用盲道的问题，城市管理部门划定了电子围栏停车区：未停入白线框内将无法顺利锁车计费。这项技术治理措施体现了？',
    answer: '运用智能规范引导文明用车与保护无障碍通道',
    distractors: [
      '彻底拆除所有城市人行道盲道以便停放单车',
      '强制禁止所有市民在工作日骑行任何自行车',
      '鼓励骑行者把单车随意丢弃在小区楼梯间内',
    ],
    rationale: 'Geofenced parking zones (电子围栏) ensure shared bikes stay inside painted bays and off tactile paving for blind pedestrians (盲道), blending smart tech with civic accessibility.',
    wrongReasons: [
      'The policy explicitly protects tactile blind pathways (盲道) from obstruction rather than removing them.',
      'Geofencing keeps bike-sharing orderly and available every day rather than banning weekday cycling.',
      'Requiring parking inside marked white zones prevents disorderly dumping in stairwells or sidewalks.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '高铁车厢内如今普遍推广“静音车厢”选项：购票时自愿选择该车厢的旅客需把手机调至静音并佩戴耳机。推出静音车厢的主要目的是？',
    answer: '满足旅客在旅途中安静阅读休息的细分需求',
    distractors: [
      '禁止列车乘务员在紧急情况下广播安全提示',
      '要求全列车所有乘客全程闭目不许交谈一句',
      '把高铁车厢改建成只运送货物的无人仓库',
    ],
    rationale: 'Opt-in "quiet carriages" (静音车厢, jìngyīn chēxiāng) let travelers who want peaceful reading, work, or rest book a calm cabin while preserving normal conversation in standard coaches.',
    wrongReasons: [
      'Essential safety announcements still function normally; quiet rules target personal phone speakers and loud chatter.',
      'Quiet carriages are optional designated coaches rather than imposing total silence across the entire train.',
      'Quiet coaches are passenger seating cars enhancing travel comfort rather than unmanned freight wagons.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '许多城市公交站台安装了电子屏和语音播报系统，实时显示下一班公交车还有几站、几分钟到达。这项智慧交通设施特别有利于？',
    answer: '减少候车焦虑，并方便视障人士与老人出行',
    distractors: [
      '让公交车司机不必遵守红绿灯交通信号规则',
      '取消所有公交车固定站点，改为随机停靠路边',
      '将城市公交票价根据天气好坏每分钟随意涨价',
    ],
    rationale: 'Real-time bus arrival screens paired with audio announcements (实时播报) lower commuter uncertainty and improve accessible urban mobility for visually impaired riders and older adults.',
    wrongReasons: [
      'Real-time GPS tracking monitors normal traffic adherence rather than exempting buses from red lights.',
      'Arrival countdowns rely on predictable fixed bus stops rather than arbitrary roadside stops.',
      'Municipal bus fares remain regulated and transparent rather than fluctuating wildly every minute.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '短文说：“以前从老家县城去省会要颠簸一整天，高铁通车后，如今只需五十分钟，真正实现了‘一小时生活圈’。”这里“一小时生活圈”指的是？',
    answer: '周边城镇凭借高速交通形成高效同城化往来',
    distractors: [
      '规定所有居民每天出门散步不得超过一小时',
      '高铁列车每行驶一小时就必须停靠维修一天',
      '市民只能在方圆一公里之内购物和寻找工作',
    ],
    rationale: 'A "one-hour living circle" (一小时生活圈) describes how high-speed rail links neighboring counties and provincial capitals within a 60-minute commute for work, healthcare, education, and weekend leisure.',
    wrongReasons: [
      'The term refers to regional rapid-transit connectivity rather than capping daily outdoor walking duration.',
      'High-speed rail runs continuously across long routes without stopping for full-day repairs every hour.',
      'Rapid rail EXPANDS residents\' access across cities rather than restricting them to a one-kilometer radius.',
    ],
  },

  // Topic 4.3 (6 items): Online Education, Digital Divide & Media Literacy
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '一所山区中学通过高速网络接入省城重点中学的“同步云课堂”，山里学生可以实时向名校科学老师提问互动。这个项目最直接促进了什么？',
    answer: '跨区域共享优质教学资源，缩小城乡教育差距',
    distractors: [
      '要求山区中学解雇本校所有现场任课教师',
      '让学生彻底不再使用课本和实验室器材学习',
      '仅允许大城市学生观看山区风景录像放松',
    ],
    rationale: 'Live "twin-teacher cloud classrooms" (同步云课堂) let rural students interact directly with experienced urban STEM teachers, narrowing the urban-rural educational resource gap (缩小城乡教育差距).',
    wrongReasons: [
      'Local teachers collaborate alongside remote instructors to guide exercises rather than being dismissed.',
      'Cloud lessons supplement textbooks and hands-on experiments rather than replacing physical learning materials.',
      'The live science classroom delivers two-way academic instruction to rural students rather than passive scenic videos.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '调查发现，部分农村高龄老人不会在网上预约医院专家号，也不熟悉健康码或电子医保卡。这种因年龄和设备产生的技术使用障碍通常被称为？',
    answer: '数字鸿沟（Digital Divide）',
    distractors: [
      '文化休克（Culture Shock）',
      '温室效应（Greenhouse Effect）',
      '人口红利（Demographic Dividend）',
    ],
    rationale: '数字鸿沟 (shùzì hónggōu, digital divide) refers directly to unequal access to or usability of digital services across age, geography, or income—motivating senior-friendly 适老化 reforms.',
    wrongReasons: [
      'Culture shock describes disorientation when moving across cultural environments rather than smartphone interface barriers.',
      'The greenhouse effect is an atmospheric climate phenomenon unrelated to hospital booking apps.',
      'Demographic dividend is an economic age-structure concept rather than a technology accessibility gap.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '爷爷在家庭微信群里转发了一篇标题骇人的文章：“震惊！喝白开水超过三杯就会中毒！快转给全家！”作为具备良好信息素养（信息辨别力）的孙辈，你最恰当的做法是？',
    answer: '温和核查权威医学来源，并耐心向爷爷科普解释',
    distractors: [
      '立刻不经查证把文章转发给全校两百名同学',
      '在家庭群里大声嘲笑爷爷没有科学文化常识',
      '假装没看见，同时再编造一条更夸张的假消息',
    ],
    rationale: 'Practicing media literacy (信息素养) with filial warmth means verifying claims against authoritative medical sources and explaining the facts gently to Grandpa—protecting health AND his dignity (面子).',
    wrongReasons: [
      'Forwarding sensational unverified claims spreads health misinformation (网络谣言) across the school community.',
      'Mocking Grandpa publicly in the family group hurts his dignity (面子) and violates respectful family care.',
      'Inventing even wilder rumors undermines trust and worsens misinformation inside the family.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '许多线上公开课平台免费开放大学名师讲座，但教育研究者也提醒：“看十小时网课若不动笔思考讨论，学习效果往往有限。”研究者意在强调？',
    answer: '数字学习仍需主动思考、练习与深度互动',
    distractors: [
      '所有免费线上大学课程内容质量都非常低劣',
      '学生每天必须连续观看二十小时网课才有效',
      '阅读纸质教材与参与课堂讨论已毫无价值',
    ],
    rationale: 'While open online courses expand access dramatically, researchers emphasize active recall, note-taking, and dialogue—passive video watching alone rarely builds lasting mastery.',
    wrongReasons: [
      'The researcher acknowledges respected university lectures while focusing on the learner\'s active study habits.',
      'Passive marathon watching worsens fatigue rather than solving the lack of reflection and practice.',
      'Stressing active note-taking and discussion underscores the continuing value of engaged study methods.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '为防止未成年人过度沉迷网络游戏，部分平台上线了“青少年模式”，限制每日使用时长、关闭深夜访问并推荐科普益智内容。该模式的主要目标是？',
    answer: '保护青少年视力作息并引导健康上网习惯',
    distractors: [
      '要求所有中学生每天必须玩满五小时网络游戏',
      '将青少年全部拉黑，禁止他们使用任何学习软件',
      '鼓励小学生在凌晨两点登录游戏商城大额消费',
    ],
    rationale: 'Youth Mode (青少年模式, qīngshàonián móshì) sets time limits, blocks late-night access, and curates educational content to protect young learners\' eyesight, sleep, and balanced digital habits.',
    wrongReasons: [
      'Daily caps restrict excessive gaming rather than mandating five hours of play per day.',
      'Youth Mode specifically curates science and learning resources rather than banning educational apps.',
      'Late-night curfews and purchase blocks explicitly prevent midnight gaming and impulsive spending.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '短评写道：“面对铺天盖地的网络信息，学会‘让子弹飞一会儿’、等待权威核实再发表评论，是成熟网民的标志。”句中“让子弹飞一会儿”在语境中比喻什么？',
    answer: '先保持冷静耐心，等事实真相明朗再作判断',
    distractors: [
      '遇到突发新闻立刻在三秒内转发并情绪化指责',
      '建议普通网民去电影院反复观看同一部动作片',
      '说明网络谣言传播速度比真实新闻慢得多',
    ],
    rationale: 'The popular Chinese media-literacy catchphrase 让子弹飞一会儿 ("let the bullet fly a bit"—from a well-known film) advises pausing calmly for verified facts before reacting to breaking viral posts.',
    wrongReasons: [
      'Reacting emotionally within three seconds is the exact impulsive rumor-spreading habit the phrase cautions against.',
      'Although borrowed from cinema, here the phrase is a standard media-literacy metaphor, not a movie recommendation.',
      'Viral rumors often race faster than corrections, which is precisely why pausing for verification matters.',
    ],
  },

  // Topic 4.4 (6 items): Traditional Chinese Medicine (中医), Modern Healthcare & Telemedicine
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中医传统诊断方法被称为“望、闻、问、切”四诊法。其中“切”指的是医生通过哪项方式了解病人身体状况？',
    answer: '把脉（轻按手腕脉搏感受脉象变化）',
    distractors: [
      '立刻用手术刀为病人进行外科微创手术',
      '把中草药切碎后直接撒在病人的衣服上',
      '用大型核磁共振仪器扫描病人全身骨骼',
    ],
    rationale: 'The Four Diagnostic Methods of TCM (望闻问切, wàng wén wèn qiè) are visual observation (望), listening/smelling (闻), interviewing (问), and pulse palpation (切/把脉, feeling the wrist pulse).',
    wrongReasons: [
      'Surgical operations belong to modern surgical biomedicine rather than the four classical TCM diagnostic checks.',
      'Herbs are decocted into internal teas or poultices rather than sprinkled dry onto clothing.',
      'MRI scanners are modern biomedical imaging devices rather than classical pulse palpation (切诊).',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在许多现代中国综合医院里，急性骨折病人先接受西医X光检查与手术复位，康复阶段则配合中医针灸和推拿理疗。这种模式展现了什么特点？',
    answer: '中西医结合，各自发挥精准急救与整体调理优势',
    distractors: [
      '西医和中医在现代医院里绝对禁止合作交流',
      '针灸和推拿已经彻底取代了X光影像检测技术',
      '病人必须先背诵古代医书才能进入现代医院急诊',
    ],
    rationale: 'Integrative healthcare (中西医结合, Zhōng-Xīyī jiéhé) pairs biomedical imaging and acute surgery with rehabilitative acupuncture (针灸) and therapeutic massage (推拿) for comprehensive patient recovery.',
    wrongReasons: [
      'Combining X-ray surgery and rehabilitative acupuncture directly demonstrates active collaboration between both fields.',
      'The patient received biomedical X-rays first, showing imaging remains essential alongside TCM rehabilitation.',
      'Hospital emergency care treats patients immediately based on clinical need rather than testing classical medical texts.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '随着“远程医疗”普及，偏远海岛或山村卫生院的医生可以把患者CT影像实时传给大城市三甲医院专家会诊。这项科技突破最直接造福了谁？',
    answer: '交通不便、缺少专科大医院的偏远地区患者',
    distractors: [
      '只需要在家里购买感冒贴的市中心健康白领',
      '希望减少农村基层医疗卫生院数量的建筑商',
      '专门拍摄科幻医院电视剧的影视道具公司',
    ],
    rationale: 'Telemedicine (远程医疗, yuǎnchéng yīliáo) transmits rural CT scans live to top urban hospital specialists, saving remote island and mountain patients long, exhausting journeys for expert diagnosis.',
    wrongReasons: [
      'Downtown healthy residents already live near major hospitals; remote patients benefit most dramatically from tele-consults.',
      'Telemedicine strengthens rural clinics by linking them with experts rather than closing village clinics.',
      'Live specialist CT consultation delivers life-saving clinical care rather than serving TV prop production.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中医非常重视“治未病”理念，强调根据四季变化调整饮食、保持充足睡眠和适度运动。这里的“治未病”核心思想是？',
    answer: '重在日常预防保健，防患于未然',
    distractors: [
      '等到病情极其危重时才开始考虑就医检查',
      '认为人类在现代社会永远不会生任何小病',
      '主张每天服用大量昂贵补药代替一日三餐',
    ],
    rationale: '治未病 (zhì wèibìng, literally "treating illness before it arises") captures TCM\'s classic preventive-medicine philosophy—nurturing sleep, seasonal diet, and gentle exercise to maintain health proactively.',
    wrongReasons: [
      'Waiting until an illness turns critical is the exact opposite of proactive preventive care (治未病).',
      'Preventive wellness aims to lower illness risk sensibly rather than claiming total immunity from sickness.',
      'Traditional wellness emphasizes balanced everyday meals and sleep rather than substituting expensive supplements for food.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '过去煎煮传统中药需要守在灶台旁花一两个小时，如今许多中医院推出经过标准化检测的“中药颗粒冲剂”，热水一冲即可服用。这种改良反映了什么？',
    answer: '运用现代制药工艺让传统中医药更适配快节奏生活',
    distractors: [
      '中医专家决定停止使用一切草本植物药材',
      '现代年轻人不再关心个人身体健康与调理',
      '颗粒冲剂不需要医生辨证开方，可当普通糖果吃',
    ],
    rationale: 'Standardized herbal granules (中药颗粒) apply modern extraction and quality-control technology so busy urban patients can take prescribed TCM formulas safely without hours of stovetop decoction.',
    wrongReasons: [
      'Herbal granules are concentrated extracts made directly from authentic medicinal herbs rather than abandoning them.',
      'Strong demand for convenient wellness formulas proves young adults actively prioritize health.',
      'Standardized herbal granules remain medical prescriptions requiring professional diagnosis, never casual candy.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '科普文章写道：“屠呦呦团队经历了一百九十次失败，才在低温提取实验中迎来转机，最终造福全球数百万疟疾患者。”这段叙述最突出展现了科学研究的哪一种精神？',
    answer: '不畏挫折、严谨求实的持久探索精神',
    distractors: [
      '依靠一次偶然运气而无需任何重复验证',
      '遇到第一次实验失败后立刻转行放弃课题',
      '完全拒绝查阅历史资料或与团队成员协作',
    ],
    rationale: 'Enduring 190 failed trials before succeeding with low-temperature ether extraction highlights Tu Youyou\'s perseverance (坚持不懈) and empirical rigor in discovering life-saving artemisinin (青蒿素).',
    wrongReasons: [
      'One hundred ninety systematic experiments prove disciplined scientific persistence rather than effortless luck.',
      'Persisting through 190 setbacks directly contradicts quitting after a single failed attempt.',
      'Tu Youyou\'s team famously combined classical medical archives with rigorous collaborative lab chemistry.',
    ],
  },

  // Topic 4.5 (6 items): Artificial Intelligence, Space, Renewable Tech & Tech Ethics
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '科技新闻报道：“中国‘天宫’空间站航天员多次开展‘天宫课堂’太空科普直播，在失重环境下为全国中小学生演示水球光学实验。”这项活动最主要的社会意义是？',
    answer: '激发青少年探索航天与基础科学的浓厚兴趣',
    distractors: [
      '计划明年把全国所有中学教室直接搬到月球',
      '证明地球上的普通物理实验以后都不必再做',
      '向公众高价出售太空实验使用的全部金属螺丝',
    ],
    rationale: 'Tiangong Class (天宫课堂) live-streamed microgravity physics demonstrations from China\'s space station ignite curiosity and STEM inspiration among millions of students nationwide.',
    wrongReasons: [
      'Space-station livestreams enrich Earthbound science education rather than relocating schools to the Moon.',
      'Comparing zero-gravity behavior with Earthbound lab experiments reinforces—not replaces—classroom physics.',
      'Public educational broadcasts share scientific wonder freely rather than auctioning station hardware.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在医院影像科，人工智能辅助系统几秒钟就能标出肺部CT中的可疑微小结节，再由经验丰富的放射科医生仔细复核确诊。这种“人机协作”模式的优势在于？',
    answer: '结合AI筛查速度与人类医生的综合临床判断',
    distractors: [
      '用人工智能算法彻底取代所有医院医生和护士',
      '人工智能诊断结果百分之百绝对正确无需复核',
      '迫使每位患者自己在家编写医学影像识别代码',
    ],
    rationale: 'Human-AI collaboration (人机协作, rén-jī xiézuò) pairs rapid algorithmic anomaly flagging with experienced physicians\' holistic clinical judgment and accountability.',
    wrongReasons: [
      'The passage explicitly stresses that experienced radiologists review and make the final diagnosis.',
      'Requiring physician review specifically acknowledges that AI screening aids—never guarantees infallible diagnosis alone.',
      'Clinical AI tools operate inside hospital radiology workflows rather than asking patients to code software.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: '针对部分学生用生成式AI直接代写中文作文的现象，学校发布倡议：“AI可以作为头脑风暴和语法检查助手，但独立思考与真实情感必须出自学生本人。”学校主张的是？',
    answer: '合理善用AI辅助学习，坚守学术诚信与独立思考',
    distractors: [
      '鼓励学生把AI生成的整篇文章直接署自己名字上交',
      '禁止学校计算机教室接入任何互联网学习资源',
      '从此取消语文写作课程，改由AI自动互相批改',
    ],
    rationale: 'Guiding students to use AI ethically for brainstorming or grammar review while authoring original ideas and personal voice upholds academic integrity (学术诚信) and genuine language growth.',
    wrongReasons: [
      'Submitting AI-written essays under one\'s own name is the exact dishonesty the school policy prohibits.',
      'Permitting ethical brainstorming and grammar checks avoids blanket bans on internet learning tools.',
      'Insisting on authentic human voice reaffirms the core value of writing courses rather than canceling them.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '在青海、内蒙古等光照充足的荒漠戈壁地区，成片光伏板下不仅能发电，遮阴降温后的土地还能种植耐旱牧草、放养羊群（“光伏治沙”）。这项创新科技实现了什么？',
    answer: '清洁能源发电与荒漠生态修复协同双赢',
    distractors: [
      '将大片草原改造成毫无植物的纯水泥工业区',
      '证明太阳能电池板只能在阴雨连绵的室内工作',
      '要求牧民搬离家乡彻底放弃任何畜牧业生产',
    ],
    rationale: '"Agrivoltaic desert restoration" (光伏治沙, guāngfú zhìshā) generates clean solar electricity while solar panels shade desert soil, cutting evaporation so drought-tolerant grasses and sheep thrive underneath.',
    wrongReasons: [
      'Growing drought-tolerant pasture under solar panels restores greenery rather than paving grasslands in concrete.',
      'Arid sunny plateaus in Qinghai and Inner Mongolia are chosen specifically for abundant outdoor sunshine.',
      'Grazing sheep beneath elevated panels actually supports local herders\' livelihoods sustainably.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在智能工厂中，机械臂承担了高温、高粉尘的重复焊接工作，而原有工人通过企业免费培训转型为设备维护与质检技术员。这一案例说明自动化升级应当重视什么？',
    answer: '同步推进职业技能再培训以保障劳动者转型',
    distractors: [
      '自动化工厂永远不需要任何人类技术人员参与',
      '保留高温高粉尘人工岗位比保障工人健康更好',
      '工人学习设备维护技术必须自行辞职出国留学',
    ],
    rationale: 'Automating hazardous high-heat welding while funding employer-sponsored reskilling (技能再培训) into maintenance and quality-control roles shows socially responsible industrial modernization.',
    wrongReasons: [
      'Trained human technicians remain indispensable for maintaining, calibrating, and inspecting automated lines.',
      'Moving workers out of hot, dusty repetitive tasks directly improves occupational safety and health.',
      'The company provided free on-site retraining rather than forcing workers to resign or study abroad.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '科技伦理学者提醒：“人脸识别技术虽然开门支付很方便，但生物特征信息一旦泄露便无法像密码那样随意更换，因此必须严格限定使用场景。”学者最担忧什么？',
    answer: '人脸等生物信息具有不可更改的高敏感风险',
    distractors: [
      '人脸识别摄像头在白天光线充足时无法工作',
      '普通数字密码比人脸生物特征更难进行更改',
      '人们以后必须每天更换不同的帽子才能进门',
    ],
    rationale: 'Unlike a leaked password that you can reset in seconds, biometric facial data (生物特征信息) is permanent—justifying strict legal limits and non-biometric alternatives (如刷卡/密码) in public life.',
    wrongReasons: [
      'The scholar\'s concern is permanent privacy vulnerability upon data breach, not daytime camera lighting.',
      'Digital passwords can be changed easily anytime, whereas a person cannot change their face after a leak.',
      'Strict privacy guardrails limit unnecessary biometric collection rather than requiring daily disguise hats.',
    ],
  },

  // Topic 4.6 (6 items): Graphs/Notices, Cause-Effect Connectors & 把/被 Syntax
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '数据简报：“与五年前相比，该市新能源汽车保有量翻了一番，公共充电桩数量增长了三倍。”如果五年前该市有10万辆新能源汽车，现在大约有多少辆？',
    answer: '20万辆（“翻了一番”即变为原来的两倍）',
    distractors: [
      '11万辆（仅比五年前增加了百分之十）',
      '15万辆（仅比五年前增加了百分之五十）',
      '100万辆（变为五年前数量的整整十倍）',
    ],
    rationale: 'In Chinese quantitative reporting, 翻了一番 (fān le yì fān) strictly means doubled (×2): 100,000 × 2 = 200,000 (20万辆)—a classic AP Chinese chart-reading vocabulary anchor.',
    wrongReasons: [
      'A 10% increase would be phrased as 增长了10%, whereas 翻了一番 always means doubling to 200%.',
      'A 50% rise would be 增长了一半 or 50%, not 翻了一番 (which multiplies the baseline by two).',
      'Multiplying by ten would be 增长到原来的十倍, far larger than doubling once (翻了一番).',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '阅读句子：“由于本周五晚图书馆将升级智能借书系统，因此自助借还机将暂停服务三小时，读者可前往一楼人工服务台办理。”以下哪一项信息与通知一致？',
    answer: '周五晚系统升级期间仍可在人工台借还书',
    distractors: [
      '本周五整天图书馆大门紧闭完全停止开放',
      '一楼人工服务台将永久关闭改由机器替代',
      '系统升级需要连续停机整整三天三夜时间',
    ],
    rationale: '由于...因此... (because...therefore...) explains that self-service kiosks pause for three hours Friday night during upgrades while first-floor staffed desks remain open (可前往一楼人工服务台办理).',
    wrongReasons: [
      'Only self-service kiosks pause for three evening hours; the library itself remains open with staff service.',
      'The first-floor staffed counter stays open specifically to serve readers during the kiosk upgrade.',
      'The notice clearly specifies three hours (三小时), not three full days and nights.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '以下哪一句符合标准汉语“把字句”的语法结构（动词后带有明确的结果或去向补语）？',
    answer: '请把实验数据整理好发给指导老师。',
    distractors: [
      '请把这篇科技新闻看。',
      '我把那位新来的科学老师认识了。',
      '昨天晚上他把图书馆去了。',
    ],
    rationale: 'A grammatical 把字句 requires a controllable action verb followed by a result, completion, or directional complement (整理好发给... "organize cleanly and send to...") acting on a specific object.',
    wrongReasons: [
      'A bare verb («看») with no result complement like 完 or 仔细 violates essential 把字句 grammar rules.',
      'Stative/cognitive verbs like 认识 (know/be acquainted with) cannot express disposal inside a 把字句.',
      'Intransitive motion verbs like 去 (go) do not take a 把 object—standard phrasing is 他去了图书馆.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '句子“这项节水滴灌技术已被西北地区二十多个农业县广泛应用”中，“被”字句在现代新闻科普语体中起什么作用？',
    answer: '客观突出这项技术作为受事主体获得推广',
    distractors: [
      '暗示这项节水技术给当地农田带来了灾难',
      '表示农业县农民强烈反对安装任何滴灌管',
      '说明这项技术目前仍停留在纸面尚未应用',
    ],
    rationale: 'In modern journalism and scientific prose, 被 (bèi) frequently expresses neutral or positive passives (被广泛应用, 被评为) to keep the innovation in topic-subject focus—not strictly unfortunate events!',
    wrongReasons: [
      'While colloquial 被 often marks mishaps, modern formal prose uses 被广泛应用于 positively for widespread adoption.',
      'Widespread adoption across over twenty agricultural counties indicates enthusiastic success rather than opposition.',
      '已 (already) confirms active real-world deployment rather than remaining merely an untested paper concept.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '图表说明：“在受访的500名高中生中，用电子词典查生词的占比62%，用纸质词典的占18%，两者结合使用的占20%。”根据数据，以下哪项结论准确？',
    answer: '超过八成受访学生日常至少使用过电子词典',
    distractors: [
      '没有任何一位受访高中生还会翻阅纸质词典',
      '使用纸质词典的学生人数超过了电子词典用户',
      '数据总和超过了百分之百，统计存在明显错误',
    ],
    rationale: 'Adding electronic-only users (62%) plus combined users (20%) equals 82%—literally over eighty percent (超过八成) of surveyed students use electronic dictionaries at least part of the time (and 62+18+20 = 100%).',
    wrongReasons: [
      'Eighteen percent use print exclusively and twenty percent use both (38% total), so print dictionaries remain in use.',
      'Electronic-only (62%) far exceeds print-only (18%), reversing the relationship stated in this distractor.',
      'Adding 62% + 18% + 20% sums to an exact 100%, showing a clean, internally consistent survey breakdown.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '阅读因果句：“该App之所以深受视障用户欢迎，是因为团队在研发初期就邀请盲人体验官参与无障碍测试。”句中“之所以”后面的内容属于什么逻辑成分？',
    answer: '已经呈现的结果（App深受视障用户欢迎）',
    distractors: [
      '造成该结果的前提原因（邀请盲人参与测试）',
      '对未来十年科技股价走势的纯商业预测',
      '与主句毫无逻辑关联的随机背景补充语',
    ],
    rationale: 'In 之所以 A，是因为 B, the clause right after 之所以 always introduces the observed RESULT/OUTCOME (popularity among blind users), while the clause after 是因为 explains the underlying CAUSE (inclusive co-design).',
    wrongReasons: [
      'Inviting blind testers comes AFTER 是因为 as the cause, whereas 之所以 introduces the outcome first.',
      'The sentence explains real-world inclusive UX design success rather than predicting stock market prices.',
      '之所以...是因为... creates a tight explicit cause-and-effect link rather than an unrelated aside.',
    ],
  },
];

module.exports = { CHINESE_ITEMS_U3_U4 };
