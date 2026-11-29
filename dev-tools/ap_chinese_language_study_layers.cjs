#!/usr/bin/env node
'use strict';

// Study layers for AP Chinese Language & Culture Native Learning Library:
// 6 quickReference, 30 glossary, 6 playbooks, 4 unscored official-format FRQ workshops
// (Story Narration, Email Response, Conversation, Cultural Presentation),
// 24 flashcards (back >= 80c), 6 memoryAids, 24 routes, 10 sessions, 6 spacedPlans,
// 6 unitReviewRoutes, 3 reviewLadders, 3 45-MCQ practiceForms.

const { CHINESE_UNITS, unitReferences } = require('./ap_chinese_language_blueprint.cjs');

function buildChineseStudyLayers(chapters, items) {
  const chId = (u) => `ap-zh-ch-${String(u).padStart(2, '0')}`;
  const unitId = (u) => CHINESE_UNITS[u - 1].id;

  // 1. Quick Reference (6)
  const quickReference = [
    {
      id: 'ap-zh-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference: Family Care, Festivals & Polite Register',
      keyFacts: [
        '孝顺 (filial piety) adapts today via daily video calls, nearby housing, and 社区老年食堂 (community senior canteens).',
        'Festival homophones (谐音): 鱼/余 (abundance), 年糕/年年高 (rising prosperity), 月饼 (Mid-Autumn unity), 粽子 (Dragon Boat), 扫墓 (Qingming).',
        'Formal address: 您 + Surname + 老师/先生/女士/经理; plural formal = 各位 (NOT 您们).',
        'Tactful refusal formula: 真不好意思 + brief reason + 希望下次有机会.',
      ],
      decisionRules: [
        'Match 您 vs. 你 strictly to the recipient\'s role across the entire Email Response.',
        'Distinguish paternal grandparents (爷爷/奶奶) from maternal grandparents (外公/外婆 or 姥爷/姥姥).',
        'Use 因材施教 (teaching by aptitude) when discussing individualized educational support.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-zh-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference: Language, Diversity, Etiquette & Chengyu',
      keyFacts: [
        '普通话 (Mandarin) coexists with regional 方言 (粤语, 吴语, 闽南语); shared 汉字 unite written communication.',
        'Over 80% of Chinese characters are 形声字 (semantic radical + phonetic hint): 氵 water, 讠 speech, 忄 emotion.',
        '56 ethnic groups contribute distinct festivals (Dai 泼水节, Mongolian 那达慕) and 非遗 crafts.',
        'Etiquette: 谦虚 modesty («哪里哪里»), 面子 mutual respect, avoid gifting clocks (送钟) or #4 (四).',
      ],
      decisionRules: [
        'Inspect the semantic radical FIRST when guessing an unfamiliar character in AP Reading.',
        'Decode 成语 figuratively from paragraph context (一举两得, 入乡随俗, 画蛇添足, 半途而废).',
        'Cite specific regional/ethnic traditions rather than generalizing one city to all of China.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-zh-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference: Aesthetics, Performing Arts & Review Tone',
      keyFacts: [
        '文房四宝 = 笔 (brush), 墨 (ink), 纸 (paper), 砚 (inkstone); 留白 = intentional open space evoking 意境.',
        '四合院 courtyard homes & 苏州园林 embody 天人合一 (harmony with nature) and 榫卯 nail-free joinery.',
        '京剧 4 skills = 唱念做打; 脸谱 colors: red = loyal/brave, black = upright, white = crafty.',
        'Youth heritage trends: 汉服 revival, museum 文创 products, and 国潮 design fusion.',
      ],
      decisionRules: [
        'In «与其 A，不如 B», the speaker ALWAYS prefers B (after 不如).',
        '«美中不足的是...» signals an overall positive review noting one small drawback.',
        'Always link artistic products (书法, 京剧, 园林) to underlying cultural perspectives.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-zh-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference: Tech Innovation, Inclusion & Causal Syntax',
      keyFacts: [
        '移动支付 (QR codes), 高铁 (300+ km/h rail), and 共享单车 transform daily travel; refusing cash (拒收现金) remains prohibited.',
        '适老化改造 (care-mode large text + voice guidance) bridges the elder 数字鸿沟 (digital divide).',
        '中西医结合 pairs clinical biomedicine with holistic TCM (illustrated by Tu Youyou\'s Nobel-winning 青蒿素).',
        'Chart cues: 翻了一番 = doubled (×2); 占比 = share/proportion; 之所以 A 是因为 B -> A = Effect, B = Cause.',
      ],
      decisionRules: [
        'In «之所以 A，是因为 B», read A as the outcome and B as the cause.',
        'Every 把字句 requires a result/location complement after the verb (e.g., 把手机充好电).',
        'Balance tech benefits with privacy (隐私保护) and accessibility in analytical responses.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-zh-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference: Quality of Life, Cuisine & Connectors',
      keyFacts: [
        '素质教育 and 减负 seek holistic balance alongside 高考 academic preparation.',
        '八大菜系 vary widely (spicy 川菜 vs. mild fresh 粤菜); dining promotes 公筷公勺 and 以茶待客.',
        'Park wellness: 太极拳, water calligraphy (地书), and 静音广场舞 (Bluetooth headsets resolving noise).',
        'Tourism & careers: new tier-one cities, rural 民宿, and museum 预约限流 (timed reservations).',
      ],
      decisionRules: [
        'Pair 虽然...但是... and 尽管...还是... accurately in Chinese (do NOT mix 因为 with 但是).',
        'Structure balanced discussions with 一方面...另一方面... and close with 总而言之.',
        'Explain cultural rationale behind dining taboos (never plant chopsticks upright in rice).',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-zh-qr-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Unit 6 Quick Reference: Environment, Aging & Conditional Logic',
      keyFacts: [
        '垃圾分类 sorts 4 streams (可回收, 有害, 厨余, 其他); 光盘行动 normalizes right-sized orders and 打包 leftovers.',
        '人口老龄化 spurs 老年大学 (active senior learning), 银发经济, and rural 乡村振兴 via 返乡青年.',
        '大熊猫国家公园 corridors and 海绵城市 (sponge cities) protect biodiversity and urban water.',
        'Formal conditionals: 只有...才... (ONLY IF = necessary) vs. 只要...就... (AS LONG AS = sufficient).',
      ],
      decisionRules: [
        'Never cross-wire 只有...才... and 只要...就... in formal Chinese writing.',
        'Spot persuasive advocacy cues (呼吁, 倡导, 采取措施) in editorial passages.',
        'Synthesize Unit 6 environment/aging themes with Unit 1 family and Unit 4 tech anchors.',
      ],
      references: unitReferences(6),
    },
  ];

  // 2. Glossary (30 terms — 5 per CED Unit)
  const glossarySpecs = [
    [1, '孝顺 (xiàoshùn)', 'Filial piety—deep respect, emotional care, and practical support for parents and elders, modernized today through nearby housing, calls, and community support.'],
    [1, '空巢老人 (kōngcháo lǎorén)', 'Empty-nest elders whose adult children live or work in another city, increasingly supported by neighborhood canteens (社区食堂) and digital-inclusion clubs.'],
    [1, '谐音 (xiéyīn)', 'Auspicious or taboo wordplay based on identical/similar pronunciation—e.g., 鱼 (fish) = 余 (surplus), while 钟 (clock) echoes 终 (end/funeral).'],
    [1, '因材施教 (yīncái shījiào)', 'Confucian educational principle advocating individualized teaching tailored to each student\'s unique aptitude, interests, and pace.'],
    [1, '敬语与尊称 (jìngyǔ / zūnchēng)', 'Polite Chinese register using 您, surname + title (王老师, 林先生), and courteous openings/closings in emails and formal speech.'],
    [2, '普通话与方言 (Pǔtōnghuà / fāngyán)', 'Standard Mandarin functioning as a shared national lingua franca alongside rich regional spoken varieties such as Cantonese, Wu, and Minnan.'],
    [2, '形声字 (xíngshēngzì)', 'Phono-semantic characters (over 80% of Chinese script) pairing a meaning-bearing radical (偏旁) with a phonetic component.'],
    [2, '非物质文化遗产 (非遗)', 'Intangible cultural heritage—living traditions such as folk festivals (泼水节), embroidery, Peking Opera, and calligraphy passed across generations.'],
    [2, '谦虚与面子 (qiānxū / miànzi)', 'Interpersonal virtues combining gracious modesty when praised («哪里哪里») with mutual respect that protects everyone\'s public dignity.'],
    [2, '成语 (chéngyǔ)', 'Four-character idiomatic expressions distilling classical fables or wisdom (e.g., 一举两得, 入乡随俗, 画蛇添足, 半途而废).'],
    [3, '文房四宝 (wénfáng sìbǎo)', 'The Four Treasures of the Study used in traditional calligraphy and ink painting: 笔 (brush), 墨 (ink), 纸 (paper), and 砚 (inkstone).'],
    [3, '留白 (liúbái)', 'Intentional unpainted white space in Chinese ink-wash painting and aesthetics that evokes poetic depth (意境) and invites imagination.'],
    [3, '天人合一 (tiānrén héyī)', 'Classical Chinese ideal of harmony between humanity and nature, embodied in Suzhou gardens (苏州园林), courtyards (四合院), and landscape art.'],
    [3, '京剧脸谱 (Jīngjù liǎnpǔ)', 'Symbolic painted-face makeup in Peking Opera signaling character traits instantly (red = loyalty/bravery, black = uprightness, white = craftiness).'],
    [3, '国潮与文创 (guócháo / wénchuàng)', 'Contemporary youth-driven design movements blending classical museum aesthetics, calligraphy, and heritage motifs into everyday modern goods.'],
    [4, '移动支付 (yídòng zhīfù)', 'QR-code smartphone payment systems ubiquitous across daily urban commerce, paired with regulations safeguarding cash acceptance for inclusivity.'],
    [4, '数字鸿沟 (shùzì hónggōu)', 'The digital divide separating connected users from rural residents or older adults facing usability barriers on smartphone-first services.'],
    [4, '适老化改造 (shìlǎohuà gǎizào)', 'Senior-friendly redesign of apps and public services using oversized fonts, voice narration, simplified menus, and human service counters.'],
    [4, '中西医结合 (Zhōng-Xīyī jiéhé)', 'Integrative healthcare uniting modern clinical biomedicine with Traditional Chinese Medicine\'s preventive balance, herbal research, and rehabilitation.'],
    [4, '把字句与被字句', 'High-frequency Chinese structures highlighting disposal/transformation of a specific object (把 + O + V + result) or passive recipient (被 + V).'],
    [5, '素质教育与减负', 'Educational initiatives promoting well-rounded physical, artistic, and civic growth while easing excessive homework and exam-only pressure.'],
    [5, '八大菜系 (bādà càixì)', 'China\'s eight major regional culinary traditions—including spicy Sichuan (川菜), delicate Cantonese (粤菜), Jiangsu/Zhejiang, and Shandong styles.'],
    [5, '公筷公勺 (gōngkuài gōngsháo)', 'Dedicated communal serving chopsticks and spoons promoting hygienic shared-plate family and restaurant dining (合餐).'],
    [5, '静音广场舞', 'Community fitness innovation where evening square dancers wear synced wireless headphones, preserving both senior exercise and quiet neighborhoods.'],
    [5, '预约限流 (yùyuē xiànliú)', 'Timed-entry reservation caps at museums and natural parks protecting fragile heritage relics while improving visitor comfort.'],
    [6, '低碳生活 (dītàn shēnghuó)', 'Low-carbon daily habits—public transit, shared bikes, electric vehicles, energy conservation, and reduced single-use plastics.'],
    [6, '垃圾分类 (lājī fēnlèi)', 'Municipal four-stream waste sorting separating recyclables (可回收), hazardous waste (有害), food waste (厨余), and residual trash (其他).'],
    [6, '光盘行动 (Guāngpán Xíngdòng)', 'The Clean Plate Campaign redefining courteous dining around right-sized ordering and proudly packing leftovers (打包) to curb food waste.'],
    [6, '老年大学 (lǎonián dàxué)', 'Community universities for retirees offering arts, technology, music, and wellness classes that promote active aging and social belonging.'],
    [6, '海绵城市 (hǎimián chéngshì)', 'Ecological urban planning using permeable pavements, rain gardens, and wetlands to absorb stormwater, curb flooding, and recharge groundwater.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-zh-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-zh-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Locking In 您/你 Register, Kinship Titles & Tactful Email Pragmatics',
      targetMisconception: 'Mixing 您 and 你 inside formal emails, writing «您们», or giving blunt English-style refusals without polite softening.',
      stages: [
        { stage: 1, title: 'Verify Audience & Title First', instruction: 'Identify recipient status immediately: adult/teacher -> 尊敬的 + Surname + 老师/先生/女士 + 您; plural formal -> 各位.' },
        { stage: 2, title: 'Check All Prompt Questions', instruction: 'Number every question in the incoming email and ensure each receives a specific, culturally natural Chinese answer.' },
        { stage: 3, title: 'Soften Requests & Closings', instruction: 'Use 请问您能否..., 非常感谢您的帮助, and close warmly with 祝您工作顺利！/ 期待您的回复！.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-zh-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Decoding Unknown Characters via Radicals & Chengyu via Context',
      targetMisconception: 'Panicking at unfamiliar Hanzi or translating four-character chengyu word-for-word instead of tracking contextual meaning.',
      stages: [
        { stage: 1, title: 'Scan the Semantic Radical (偏旁)', instruction: 'Check high-yield radicals (氵 water, 讠 speech, 忄 feeling, 病/疒 health, 艹 plant) to narrow word family immediately.' },
        { stage: 2, title: 'Read Before and After Every 成语', instruction: 'Check whether the sentence tone is praising (一举两得, 坚持不懈) or critiquing (画蛇添足, 半途而废) before selecting.' },
        { stage: 3, title: 'Check Etiquette & Homophone Cues', instruction: 'Watch for auspicious/taboo homophones (鱼/余, 钟/终, 四/死) and modest praise replies (哪里哪里).' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-zh-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Reading Balanced Aesthetic Reviews Without Reversing Author Tone',
      targetMisconception: 'Misreading «美中不足» as total rejection or picking clause A instead of clause B in «与其 A，不如 B».',
      stages: [
        { stage: 1, title: 'Circle Pivot Markers First', instruction: 'Underline 不过, 然而, 美中不足的是, and 与其...不如... before checking answer options.' },
        { stage: 2, title: 'Apply the 不如 Preference Rule', instruction: 'In «与其 A，不如 B», lock in B as the author\'s recommended artistic or cultural choice.' },
        { stage: 3, title: 'Connect Product to Perspective', instruction: 'Link 留白, 苏州园林, 京剧脸谱, and 国潮文创 to underlying Chinese values (意境, 天人合一, 文化传承).' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-zh-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Mastering 之所以...是因为..., 把/被 Syntax & Quantitative Chart Traps',
      targetMisconception: 'Swapping cause and effect in «之所以...是因为...», omitting result complements in 把 sentences, or misreading «翻了一番».',
      stages: [
        { stage: 1, title: 'Label Effect vs. Cause Explicitly', instruction: 'Mark 之所以 = EFFECT and 是因为 = CAUSE so causal reading items stay 100% accurate.' },
        { stage: 2, title: 'Audit 把/被 Result Complements', instruction: 'Verify every 把 sentence includes a completion/result/direction element (了, 完, 好, 到, 成).' },
        { stage: 3, title: 'Check Exact Quantitative Terms', instruction: 'Verify 翻了一番 (×2), 占比 (percentage share), 增长了 (increased by), and cash-inclusion rules.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-zh-pb-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Building Natural Cohesion with Concessive & Balanced Connectors',
      targetMisconception: 'Dropping «但是» after «虽然», mismatching «因为...但是...», or stringing events together solely with «然后».',
      stages: [
        { stage: 1, title: 'Use Complete Chinese Pairs', instruction: 'Pair 虽然...但是..., 尽管...还是..., 不仅...而且..., and 一方面...另一方面... cleanly.' },
        { stage: 2, title: 'Upgrade Story Transitions', instruction: 'Replace repetitive 然后 with 起初, 紧接着, 没想到, 幸好, and 最终 in Story Narration.' },
        { stage: 3, title: 'Anchor Everyday Cultural Detail', instruction: 'Weave concrete daily practices (公筷, 静音广场舞, 预约参观) into speaking and writing.' },
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-zh-pb-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Separating 只有...才... vs. 只要...就... & Structuring Cultural Presentations',
      targetMisconception: 'Cross-wiring 只有 with 就, or delivering a disorganized 2-minute Cultural Presentation lacking clear cultural perspectives.',
      stages: [
        { stage: 1, title: 'Lock Conditional Pairs', instruction: 'Necessary condition = 只有...才...; sufficient condition = 只要...就...; universal = 无论...都....' },
        { stage: 2, title: 'Follow the 4-Part Presentation Frame', instruction: 'Intro (name specific topic) -> 2 concrete practices/examples -> deeper cultural perspective (为什么重要) -> modern relevance/conclusion.' },
        { stage: 3, title: 'Link Tradition to Contemporary Life', instruction: 'Show how modern initiatives (光盘行动, 老年大学, 海绵城市) renew enduring Chinese values.' },
      ],
      references: unitReferences(6),
    },
  ];

  // 4. Four Unscored Official-Format AP Chinese FRQ Workshops (100% unique fields!)
  const constructedResponseWorkshops = [
    {
      id: 'ap-zh-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'FRQ 1 Workshop: Story Narration (看图写故事 — 4-Panel Narrative Sequence)',
      taskType: 'Presentational Writing: Story Narration',
      estimatedMinutes: 15,
      unscored: true,
      prompt: 'Narrate a cohesive, vivid Chinese story based on a four-scene text-described sequence: (1) High school student 小明 notices his grandmother looking puzzled while trying to book a doctor\'s appointment on her smartphone; (2) 小明 sits beside her with tea and draws a large-font step-by-step guide card; (3) Together they switch her app into 关怀模式 (care mode) and successfully confirm the appointment; (4) The next weekend, grandmother proudly teaches two neighbors in the community park how to use the guide card. Write a complete beginning-middle-end narrative in Simplified Chinese.',
      taskParts: [
        'Part A (Scene 1–2 Setup & Action): Establish characters, setting, emotional reaction, and the turning-point decision using clear time transitions (周末上午, 看到这一幕, 于是).',
        'Part B (Scene 3–4 Resolution & Growth): Narrate the step-by-step solution using at least one 把字句 (e.g., 把字号调大) and conclude with the heartwarming community ripple effect.',
        'Part C (Linguistic Polish): Integrate at least one natural idiom (如 一举两得 or 耐心细致) and vivid dialogue or inner thought without repeating 然后.',
      ],
      planningFrame: [
        'Minutes 0–2 (4-Box Outline): Jot 2–3 Chinese verbs/phrases per scene + 1 emotion word + 1 cultural detail (孝顺 / 适老化).',
        'Minutes 2–13 (Typing/Drafting): Write 4 balanced paragraphs (one per scene) using 起初 -> 于是 -> 没过多久 -> 到了下个周末.',
        'Minutes 13–15 (Accuracy Audit): Verify pinyin-to-character homophones (的/地/得, 在/再, 做/作) and check punctuation.',
      ],
      successCriteria: [
        'Covers all four scenes logically in chronological order with smooth narrative transitions (not just 然后).',
        'Demonstrates intermediate-high/advanced Chinese syntax (把字句, time phrases, quoted dialogue, descriptive adverbs).',
        'Maintains clean Simplified Chinese character accuracy with zero confused homophones (的/地/得, 在/再).',
      ],
      sampleOutline: [
        '1. Scene 1 (Opening): 周六上午，小明去探望奶奶，发现奶奶正对着手机发愁——原来医院挂号软件字体太小，她怎么也找不到按钮。',
        '2. Scene 2 (Action): 小明马上泡了一杯热茶，耐心地把每一步操作画在一张大字卡片上，陪奶奶一遍遍练习。',
        '3. Scene 3 (Climax): 紧接着，小明帮奶奶把手机调成大字体“关怀模式”，奶奶自己顺利完成了预约，脸上露出了灿烂的笑容。',
        '4. Scene 4 (Ending): 下个周末，奶奶在社区公园里自豪地拿出卡片教两位邻居用手机，这不仅拉近了祖孙亲情，也帮老人们跨越了数字鸿沟，真是一举两得！',
      ],
      commonPitfalls: [
        'Describing each scene as a disconnected static caption ("第一张图有...") instead of telling a flowing story.',
        'Confusing high-frequency pinyin homophones like 在 (at) vs. 再 (again) or 的 vs. 地 vs. 得 when typing.',
        'Leaving the ending abrupt without showing emotional reflection or closure.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-zh-ws-02',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'FRQ 2 Workshop: Email Response (回复电子邮件 — Community Cultural Exchange)',
      taskType: 'Interpersonal Writing: Email Response',
      estimatedMinutes: 15,
      unscored: true,
      prompt: 'Read and respond in Simplified Chinese to an email from your Chinese pen pal/school exchange coordinator 林老师 (Teacher Lin), who invites you to help plan an upcoming "Green & Traditional Campus Day" (绿色传统文化日). Answer all four items in the message: (1) express enthusiasm and confirm your availability; (2) recommend one Chinese cultural activity (such as calligraphy, tea tasting, or paper-cutting) and explain why students will enjoy it; (3) suggest one practical 低碳/光盘 eco-friendly measure for the event; and (4) ask one polite follow-up question about volunteer scheduling.',
      taskParts: [
        'Part A (Salutation & Opening): Greet 林老师 respectfully using 您, thank them for the invitation, and confirm participation warmly.',
        'Part B (Cultural Activity & Eco Suggestion): Recommend one concrete heritage activity plus one practical green step (如 自带水杯, 垃圾分类, 光盘行动) linked by 不仅...而且....',
        'Part C (Follow-Up Question & Formal Sign-Off): Ask one clear scheduling question using 请问您... and close with a courteous Chinese well-wish.',
      ],
      planningFrame: [
        'Minutes 0–2 (Checklist): Mark all 4 required points + lock formal 您 register.',
        'Minutes 2–12 (Drafting): Greeting -> Point 1 (confirm) -> Point 2 (cultural booth + reason) -> Point 3 (eco measure) -> Point 4 (polite question) -> Formal closing.',
        'Minutes 12–15 (Register Check): Audit 您 consistency, connector pairs (不仅...而且..., 既...又...), and character accuracy.',
      ],
      successCriteria: [
        'Addresses every single question and detail requested in the incoming email completely.',
        'Maintains consistent formal register (尊敬的林老师, 您, 请问, 期待您的回复, 祝您工作顺利).',
        'Uses cohesive paragraph transitions and culturally grounded Chinese vocabulary (茶文化, 剪纸, 低碳环保).',
      ],
      sampleOutline: [
        '1. Greeting: 尊敬的林老师：您好！非常感谢您的来信，得知学校将举办“绿色传统文化日”，我感到十分兴奋，也非常乐意参加志愿筹备。',
        '2. Cultural Proposal: 关于文化体验活动，我建议设立“中国茶文化与剪纸体验角”，因为同学们既可以亲手剪出象征祝福的“福”字，又能品尝清香的龙井茶，寓教于乐。',
        '3. Eco Measure: 在环保方面，我建议提醒大家自带水杯并在现场设置清晰的四类垃圾分类箱，同时倡导茶点区“适量取用、践行光盘行动”。',
        '4. Question & Closing: 请问志愿者培训具体安排在下周哪一天？期待您的回复！祝您工作顺利、身体健康！学生 [Name] 敬上。',
      ],
      commonPitfalls: [
        'Slipping casually from 您 to 你 halfway through an email addressed to a teacher.',
        'Forgetting to answer one of the embedded sub-questions (such as asking a follow-up question).',
        'Omitting a culturally appropriate Chinese greeting and closing well-wish.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-zh-ws-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'FRQ 3 Workshop: Simulated Conversation (模拟对话 — 6 Timed 20-Second Turns)',
      taskType: 'Interpersonal Speaking: Simulated Conversation',
      estimatedMinutes: 15,
      unscored: true,
      prompt: 'Rehearse a six-turn spoken Chinese conversation (20 seconds per turn) with your Chinese friend 李华 (peer informal 你 register), who is inviting you to visit their family in Hangzhou during summer break and wants to plan itinerary, dining, transportation, and a small gift for their grandparents.',
      taskParts: [
        'Turns 1–2 (Warm Greeting & Itinerary Preference): Greet 李华 enthusiastically, express excitement about visiting Hangzhou, and choose between West Lake cycling or a tea-village visit with a clear reason.',
        'Turns 3–4 (Transit & Regional Cuisine): React positively to taking 高铁 (high-speed rail) from Shanghai, mention one dish or tea you hope to try (如 龙井茶, 杭州菜), and note any dietary habit.',
        'Turns 5–6 (Host Gift Etiquette & Closing): Ask/respond thoughtfully about bringing an appropriate gift for 李华\'s grandparents (avoiding taboos like clocks; choosing fruit or hometown specialty) and wrap up warmly.',
      ],
      planningFrame: [
        'Register Lock: Friend 李华 = friendly informal 你 (太好了！/ 没问题！), while speaking respectfully ABOUT grandparents (爷爷奶奶).',
        '20-Second Turn Rhythm: Direct answer (5s) -> Elaboration with 1 reason or detail (10s) -> Follow-up reaction/question (5s).',
        'Cultural Bonus: Mention 龙井茶, 高铁方便又环保, and avoiding 送钟 when picking a gift for elders.',
      ],
      successCriteria: [
        'Responds directly and naturally to all 6 conversational turns within 20 seconds per turn without dead silence.',
        'Uses lively peer-appropriate Chinese pragmatics (太棒了, 说实话, 对了, 真的非常感谢) and clear pronunciation/tones.',
        'Demonstrates authentic cultural awareness around hospitality, regional food, and gift etiquette.',
      ],
      sampleOutline: [
        '1. Turn 1: 李华你好！收到你的邀请我太高兴了，我一直很想亲眼看看杭州美丽的西湖，暑假去拜访你真是太棒了！',
        '2. Turn 2: 我特别想去龙井茶村走一走，因为一方面我很喜欢中国茶文化，另一方面还可以顺便体验采茶和当地风景。',
        '3. Turn 3: 坐高铁去太方便了！高铁既准时又环保，还能沿途欣赏江南景色，我一定提前查好车次。',
        '4. Turn 4: 我平时口味偏清淡，特别期待尝尝正宗的杭州菜和现泡的西湖龙井，听说还非常讲究新鲜食材！',
        '5. Turn 5: 给爷爷奶奶带礼物一定不能马虎！我知道中国讲究不能送钟，所以我打算带一些家乡特色水果和健康零食，表达我的心意。',
        '6. Turn 6: 谢谢你这么细心地帮我安排！等我订好车票马上发微信告诉你，咱们杭州见！',
      ],
      commonPitfalls: [
        'Answering in a tiny 3-second sentence («好，我喜欢») and leaving 17 seconds of awkward silence.',
        'Using overly stiff textbook phrasing («尊敬的李华先生») with a close peer friend.',
        'Ignoring the cultural clue in the prompt (such as picking an inappropriate gift for elders).',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-zh-ws-04',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'FRQ 4 Workshop: Cultural Presentation (文化演讲 — 2-Minute Organized Speech)',
      taskType: 'Presentational Speaking: Cultural Presentation',
      estimatedMinutes: 20,
      unscored: true,
      prompt: 'Prepare (4 minutes) and deliver (2 minutes) an organized spoken Cultural Presentation in Mandarin Chinese on ONE specific Chinese cultural practice or product—such as Chinese Tea Culture (中国茶文化), Lunar New Year Family Traditions (春节习俗), Suzhou Classical Gardens (苏州园林), or Contemporary Low-Carbon Initiatives (中国低碳环保与光盘行动). Describe the chosen topic clearly and explain its deeper significance in Chinese society.',
      taskParts: [
        'Part A (Introduction, ~20s): Greet the audience formally (各位老师、各位同学，大家好！), state your exact cultural topic, and preview why it holds lasting meaning.',
        'Part B (Core Description & Concrete Examples, ~65s): Present 2–3 specific, accurate cultural features (products, rituals, regional variations, or modern adaptations) using clear sequence markers (首先, 其次, 此外).',
        'Part C (Cultural Significance & Conclusion, ~35s): Explain the deeper cultural perspective (such as 团圆, 礼仪, 天人合一, or 可持续发展), note how it thrives today, and close gracefully (我的演讲到此结束，谢谢大家！).',
      ],
      planningFrame: [
        'Minute 0–1 (Pick & Focus): Choose ONE concrete anchor (e.g., 中国茶文化) rather than trying to cover five topics shallowly.',
        'Minute 1–3 (3-Pillar Note Card): Bullet (1) History/Varieties (绿茶/乌龙/普洱), (2) Social Practice (以茶待客/叩手礼), (3) Deeper Meaning (和平、尊重、慢生活) + 1 idiom (以茶会友).',
        'Minute 3–4 (Rehearse Opening & Closing): Lock in crisp opening greeting, transitions (首先/其次/总而言之), and polite thank-you.',
      ],
      successCriteria: [
        'Fills nearly the full 2 minutes smoothly with well-organized introduction, rich cultural examples, and clear conclusion.',
        'Goes beyond surface facts to explain WHY the product or practice matters culturally (perspectives & values).',
        'Demonstrates clear Mandarin tone accuracy, formal presentational register, and cohesive discourse connectors.',
      ],
      sampleOutline: [
        '1. Opening: 各位评委、老师，大家好！今天我想介绍对中国社会影响深远的一项文化传统——中国茶文化。',
        '2. Pillar 1 (Products & Variety): 首先，中国茶叶种类丰富，从清新的杭州西湖龙井绿茶，到醇厚的福建乌龙茶和云南普洱茶，不同地区的气候孕育了独特的茶香。',
        '3. Pillar 2 (Practices & Etiquette): 其次，喝茶不仅是日常饮品，更是重要的社交礼仪。“以茶待客”体现主人的热情，而客人轻叩桌面的“叩手礼”则无声表达感谢。',
        '4. Pillar 3 (Significance & Modern Life): 更重要的是，茶文化蕴含着和谐、尊重与宁静的哲理。如今，新中式茶饮和公园茶馆让年轻人也在快节奏生活中品味慢生活。',
        '5. Closing: 总而言之，一杯清茶连接着历史与当代生活。我的介绍到此结束，谢谢大家聆听！',
      ],
      commonPitfalls: [
        'Listing only vague tourist facts without explaining deeper cultural significance or values.',
        'Speaking for only 50 seconds and running out of ideas because no 3-pillar outline was drafted during prep.',
        'Forgetting a polite formal opening and closing greeting.',
      ],
      references: unitReferences(6),
    },
  ];

  // 5. Flashcards (24 — 4 per Cultural Theme, unique fronts/backs, every back >= 80 chars)
  const flashcardSpecs = [
    [1, '[Empty-Nest Eldercare (空巢老人)] 现代中国城市如何结合家庭亲情来支持“空巢老人”？', '通过社区老年食堂、日间照料中心、志愿者手机培训以及子女的日常视频通话与节假日探望，传统孝顺（xiàoshùn）在现代社会获得了新的实践方式。 (Modern filial piety blends neighborhood senior canteens, youth tech classes, and daily family video calls.)'],
    [1, '[Festival Homophones (谐音祝福)] 春节年夜饭中“吃鱼”和“吃年糕”分别寄托了什么谐音（xiéyīn）祝福？', '“鱼”与“余”同音，象征“年年有余”（生活富足）；“年糕”与“年高”谐音，寄托着学业、事业和生活一年比一年高升的美好祝愿。 (Fish (yu) echoes surplus and niangao echoes rising yearly prosperity at Spring Festival.)'],
    [1, '[Confucian Individualized Teaching (因材施教)] 孔子“因材施教”的教育理念对当代家庭与学校有什么启发？', '因材施教强调根据每位学生的个性特长和学习节奏采用不同方法，引导现代家长和教师重视全面发展，避免千篇一律的死记硬背。 (Tailoring instruction to each student\'s aptitude promotes balanced holistic growth over rote drills.)'],
    [1, '[Formal Email Register (正式邮件礼仪)] 给老师或长辈写正式中文邮件时，称呼、人称代词和结尾应注意什么？', '应使用“姓氏+尊称”（如尊敬的王老师）、全程保持敬称“您”（复数用“各位”而非“您们”），并以“祝您工作顺利、期待您的回复”等礼貌语结尾。 (Use surname plus title, polite nin throughout, gewei for plural, and courteous closing wishes.)'],
    [2, '[Putonghua & Regional Dialects (普通话与方言)] 普通话（Pǔtōnghuà）与各地汉语方言在当代社会中分别承担什么功能？', '普通话作为全国通用语保障跨地区教育、新闻与职场顺畅沟通，而粤语、吴语、闽南语等方言则承载着地方戏曲、饮食记忆与家庭亲切感。 (Standard Mandarin unites nationwide communication while regional dialects preserve opera and family roots.)'],
    [2, '[Phono-Semantic Radicals (形声字偏旁)] 为什么说识别“形声字”偏旁部首是AP中文阅读的重要提分技巧？', '超过八成现代汉字是形声字，例如“氵”多与水有关、“讠”与语言有关、“忄”与心理情绪有关，结合语境能迅速推断生词的大致词义。 (Over 80% of Hanzi pair semantic radicals like water, speech, or emotion with phonetic clues for reading.)'],
    [2, '[Chinese Gift Etiquette (送礼禁忌)] 中国传统送礼习俗中为什么常避开“挂钟”，而偏好水果或茶叶？', '因为“送钟（sòngzhōng）”与“送终”同音带有不吉联想，所以传统礼节通常回避送钟表，改送寓意健康团圆的新鲜水果、优质茶叶或点心。 (Avoid clocks (songzhong echoes funeral) and choose seasonal fruit, fine tea, or auspicious pastries.)'],
    [2, '[High-Frequency Chengyu (常用成语)] 成语“一举两得”、“入乡随俗”和“画蛇添足”分别表达什么比喻意义？', '一举两得指做一件事收获两种好处；入乡随俗指尊重并适应当地风俗习惯；画蛇添足比喻做多余的事反而把原本不错的结果弄巧成拙。 (Yiju liangde = two gains at once; ruxiang suisu = adapt locally; huashe tianzu = ruin by overdoing.)'],
    [3, '[Four Treasures & Negative Space (文房四宝与留白)] 中国水墨山水画中的“留白（liúbái）”与“文房四宝”指什么？', '文房四宝指笔、墨、纸、砚；留白是刻意保留空白画面以营造悠远意境，邀请观者发挥想象力，体现中国美学含蓄深远的审美追求。 (Brush, ink, paper, inkstone plus purposeful unpainted liubai space invite poetic viewer contemplation.)'],
    [3, '[Courtyards & Suzhou Gardens (四合院与园林)] 北京四合院与苏州古典园林共同体现了哪一种中国传统哲学观念？', '两者都体现“天人合一”的自然和谐观：四合院围合向阳庭院兼顾私密与亲情，苏州园林通过借景、假山与曲径在有限空间中展现自然意趣。 (Both reflect harmony with nature (tianren heyi) through sunny courtyards and borrowed garden vistas.)'],
    [3, '[Peking Opera Skills & Masks (京剧四功与脸谱)] 京剧的“四功”以及红、黑、白三种脸谱颜色分别象征什么？', '京剧四功是唱、念、做、打；传统脸谱中红色象征忠义勇敢（如关羽），黑色象征刚直公正，白色多用来刻画狡猾奸诈的人物性格。 (Four skills are singing, speech, acting, acrobatics; red = loyal, black = upright, white = crafty.)'],
    [3, '[Balanced Review Connectors (艺术评论语气)] 在艺术评论中，“与其A，不如B”和“美中不足”分别传达作者怎样的立场？', '“与其A，不如B”明确表示作者更推荐B而非A；“美中不足”指整体非常欣赏，只在结尾委婉指出一处较小的缺点或改进空间。 (Yuqi A buru B prefers option B; meizhong buzu signals overall praise with one gentle critique.)'],
    [4, '[Cash Acceptance Protection (拒收现金禁令)] 尽管移动支付极为便捷，中国为何仍规定商家不得“拒收现金”？', '保留现金支付通道是为了保障不熟悉智能手机的老年人、外籍访客以及遇到断网或手机没电情况的市民同样享有公平便利的日常消费权利。 (Requiring cash acceptance alongside QR apps safeguards seniors, international visitors, and offline access.)'],
    [4, '[Senior-Friendly App Redesign (适老化关怀模式)] 智能手机应用推行“适老化改造（关怀模式）”包含哪些具体设计？', '适老化改造通过放大字体、简化操作层级、加入语音播报和一键人工客服，并保留线下服务窗口，帮助老年人切实跨越数字鸿沟。 (Oversized text, voice guidance, simpler menus, and staffed desks bridge the elder digital divide.)'],
    [4, '[Integrative Medicine & Tu Youyou (中西医结合)] 屠呦呦提取青蒿素获诺贝尔奖的故事如何体现“中西医结合”的价值？', '她从东晋古典中医典籍中寻找灵感，并运用现代化学提取与严谨临床实验验证疗效，证明传统医药智慧与现代科学方法能够相得益彰。 (Extracting artemisinin (qinghaosu) united classical herbal texts with rigorous modern clinical science.)'],
    [4, '[Causal Syntax & Chart Multipliers (之所以与翻一番)] 句型“之所以A，是因为B”与数据词“翻了一番”在阅读理解中该如何准确判断？', '“之所以”后面先说结果A，“是因为”后面才交代原因B，切忌因果颠倒；“翻了一番”表示数量变为原来的两倍（×2），而非增加一成。 (Zhisuoyi introduces effect first and shiyinwei states cause; fan le yifan means doubled (2x).)'],
    [5, '[Eight Regional Cuisines (八大菜系比较)] 中国“八大菜系”在风味上为何差异显著？请比较川菜与粤菜的特点。', '受气候、物产与历史影响，各省菜系各具特色：四川盆地潮湿使川菜以麻辣鲜香著称，而岭南物产丰饶使粤菜讲究清淡爽滑、突出食材本味。 (Climate and geography shape bold spicy Sichuan dishes versus delicate, fresh Cantonese cuisine.)'],
    [5, '[Serving Chopsticks Hygiene (公筷公勺合餐)] 家庭和餐厅推广“公筷公勺”如何兼顾中国传统饮食文化与现代健康？', '使用公筷公勺既保留了亲友围坐圆桌、共享佳肴（合餐）的热闹与温情，又有效降低交叉传染风险，成为现代文明餐桌的新风尚。 (Communal serving utensils keep warm round-table sharing alive while safeguarding public hygiene.)'],
    [5, '[Silent Square Dancing (静音广场舞)] “静音广场舞”如何化解城市公园健身与周边邻里安静需求之间的矛盾？', '舞者统一佩戴同步蓝牙耳机听伴奏，在公园里既能畅快锻炼、增进社交快乐，又不产生外放噪音干扰学生复习或周边居民夜间休息。 (Synced Bluetooth headsets let park dancers exercise joyfully while keeping nearby homes peaceful.)'],
    [5, '[Concessive vs Causal Pairs (虽然但是配对)] 为什么汉语中“虽然……但是……”成对使用完全正确，而“因为……但是……”不行？', '汉语转折复句习惯成对搭配“虽然……但是……”或“尽管……还是……”来强化逻辑对比，而“因为”表原因，必须与“所以”搭配，不能混配“但是”。 (Chinese naturally pairs suiran with danshi for contrast, whereas yinwei pairs strictly with suoyi.)'],
    [6, '[Four-Stream Waste Sorting (四类垃圾分类)] 城市“垃圾分类”四分法主要包括哪四类？废旧电池应投入哪一类？', '标准四分类为可回收物、有害垃圾、厨余（湿）垃圾和其他（干）垃圾；含重金属的废旧电池与过期药品必须投入“有害垃圾”专用箱。 (Sort recyclables, hazardous waste (batteries/medicine), kitchen scraps, and residual trash cleanly.)'],
    [6, '[Clean Plate Dining Shift (光盘行动与面子)] “光盘行动”如何重塑中国人外出聚餐时关于“面子”的传统看法？', '过去请客常以点菜过多显得大方，而光盘行动倡导按需适量点餐、剩余菜品光荣打包带走，把珍惜粮食与节俭环保变成了现代人的新面子。 (Right-sized ordering and proudly packing leftovers (dabao) redefine courteous modern hospitality.)'],
    [6, '[Sponge City Design (海绵城市生态)] 城市规划中的“海绵城市”如何缓解暴雨内涝与季节性缺水问题？', '海绵城市通过透水路面、下沉式绿地、雨水花园和湿地公园在雨季吸收并净化雨水，既减少街道积水，又在旱季回补地下水和绿化灌溉。 (Permeable pavements, rain gardens, and wetlands absorb storm floods and recharge urban groundwater.)'],
    [6, '[Necessary vs Sufficient Conditions (只有才与只要就)] 汉语正式条件句“只有……才……”与“只要……就……”在逻辑上有何区别？', '“只有……才……”强调唯一必要条件（缺此不可，如只有共同参与才能成功），而“只要……就……”表示充分条件（满足这一条件就会产生结果）。 (Zhiyou...cai marks a strict necessary condition; zhiyao...jiu marks an accessible sufficient condition.)'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-zh-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (6 — 1 per Cultural Theme)
  const memoryAidSpecs = [
    [1, '您/尊称 + 谐音祝福 + 现代孝顺 (Unit 1)', 'Formal Email = 尊敬的+姓+老师/先生 + 您 + 各位 (never 您们); remember 鱼/余, 年糕/年年高, and modern 社区食堂 eldercare.'],
    [2, '形声偏旁 + 谦虚面子 + 四字成语 (Unit 2)', 'Decode unknown Hanzi via radicals (氵/讠/忄); remember 哪里哪里 modesty, avoid 送钟/#4, and read 成语 figuratively in context.'],
    [3, '文房四宝 + 留白意境 + 不如选后者 (Unit 3)', '笔墨纸砚 + 留白 negative space + 京剧红忠黑直白奸; in 与其A不如B always pick B, and 美中不足 = overall praise + tiny flaw.'],
    [4, '之所以(果)是因为(因) + 把字补语 + 适老化 (Unit 4)', 'Never flip 之所以(Result)/是因为(Cause); every 把 verb needs a result complement; pair QR/高铁 efficiency with 适老化 & cash inclusion.'],
    [5, '虽然但是成对 + 公筷合餐 + 静音广场舞 (Unit 5)', 'Keep 虽然...但是... and 一方面...另一方面... paired cleanly; cite 公筷, 八大菜系, 静音广场舞, and 预约限流 in Unit 5 FRQs.'],
    [6, '只有才 / 只要就 + 光盘海绵 + 演讲三支柱 (Unit 6)', 'Necessary = 只有...才..., Sufficient = 只要...就...; structure the 2-min Cultural Presentation as Intro -> 2–3 Practices -> Deeper Perspective -> Close.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-zh-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Apply this anchor during ${CHINESE_UNITS[unit - 1].shortLabel} interpretive and presentational tasks.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (24 — 1 per section)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-zh-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, review the cultural & linguistic matrices, and complete ${matchingItems.length} aligned AP Chinese items.`,
      });
    }
  }

  // 8. Study Session Plans (10 — 6 theme sprints + 4 FRQ/exam sprints)
  const studySessionPlans = [
    ...CHINESE_UNITS.map((u, idx) => ({
      id: `ap-zh-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} — ${u.shortLabel} Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} across all 4 sections and ${u.targetItems} authentic Simplified Chinese MCQs.`,
      steps: [
        `Read all 4 sections of ${chapters[idx].title} and inspect the 4-node cultural concept diagram.`,
        'Complete all 4 inline AP Chinese knowledge checks before checking rationales.',
        `Practice ${u.targetItems} unit-aligned comprehension, cultural-connection, and grammar/chengyu items.`,
        'Review the unit quick-reference sheet and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-zh-session-07',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Session 7: FRQ 1 Sprint — Story Narration (看图写故事) & 把字句 Fluency',
      durationMinutes: 45,
      focus: 'Write cohesive 4-scene narratives in 15 minutes using vivid transitions, 把字句, and accurate Simplified Chinese character selection.',
      steps: [
        'Complete FRQ 1 Workshop (grandmother smartphone guide story) under a 15-minute timer.',
        'Audit homophones (的/地/得, 在/再), 把 result complements, and transitions via Playbooks 4 and 5.',
        'Review flashcards 1-8.',
      ],
      sectionIds: [chapters[0].sections[0].id, chapters[3].sections[3].id],
    },
    {
      id: 'ap-zh-session-08',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 8: FRQ 2 Sprint — Email Response (回复电子邮件) & Register Precision',
      durationMinutes: 45,
      focus: 'Write 15-minute formal Email Responses answering every prompt question with consistent 您 register and cultural depth.',
      steps: [
        'Complete FRQ 2 Workshop (Green & Traditional Campus Day email to 林老师) in 15 minutes.',
        'Verify greeting, all 4 sub-answers, 不仅...而且... connectors, and formal closing via Playbook 1.',
        'Review flashcards 9-16.',
      ],
      sectionIds: [chapters[0].sections[3].id, chapters[4].sections[3].id],
    },
    {
      id: 'ap-zh-session-09',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Session 9: FRQ 3 & 4 Speaking Sprint — Conversation & 2-Min Cultural Presentation',
      durationMinutes: 55,
      focus: 'Practice 6 timed 20-second peer conversation turns and an organized 2-minute Cultural Presentation explaining deeper Chinese perspectives.',
      steps: [
        'Complete FRQ 3 Workshop (Hangzhou summer visit with 李华) timing 20 seconds per turn.',
        'Complete FRQ 4 Workshop (2-minute Cultural Presentation on 茶文化 or 光盘行动) after 4 minutes of 3-pillar prep.',
        'Review Playbook 6 and flashcards 17-24.',
      ],
      sectionIds: [chapters[1].sections[2].id, chapters[2].sections[0].id, chapters[5].sections[0].id],
    },
    {
      id: 'ap-zh-session-10',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Session 10: Full 45-MCQ Timed Simulation & 6-Theme Synthesis',
      durationMinutes: 60,
      focus: 'Simulate cross-theme Simplified Chinese reading comprehension, charts, chengyu, and conditional logic across all 36 CED topics.',
      steps: [
        'Complete Practice Form A (45 balanced items across Units 1-6) under timed conditions.',
        'Route missed items directly to linked sections and playbooks for targeted review.',
        'Finish with a spaced pass through all 24 flashcards.',
      ],
      sectionIds: chapters.map((c) => c.sections[0].id),
    },
  ];

  // 9. Spaced Review Plans (6)
  const spacedReviewPlans = CHINESE_UNITS.map((u, idx) => ({
    id: `ap-zh-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-practice ${u.shortLabel} cultural perspectives, chengyu idioms, and register/connector pairs at expanding intervals.`,
  }));

  // 10. Unit Review Routes (6)
  const unitReviewRoutes = CHINESE_UNITS.map((u, idx) => ({
    id: `ap-zh-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Unit ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'ap-zh-ladder-01',
      title: 'Tier 1: Families, Language Identity, Radicals & Chengyu (Units 1-2)',
      description: 'Lock in filial piety, festival homophones, 您/你 register, Putonghua/dialects, 形声字 radicals, gift etiquette, and key chengyu.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id, constructedResponseWorkshops[2].id],
    },
    {
      id: 'ap-zh-ladder-02',
      title: 'Tier 2: Aesthetics, Digital Inclusion & Causal Syntax (Units 3-4)',
      description: 'Master 留白/苏州园林/京剧/国潮, 美中不足 & 与其...不如... tone cues, 移动支付/高铁/适老化, 中西医结合, and 之所以/把/被 syntax.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[1].id],
    },
    {
      id: 'ap-zh-ladder-03',
      title: 'Tier 3: Quality of Life, Global Sustainability & Presentations (Units 5-6)',
      description: 'Integrate 八大菜系/公筷, 静音广场舞, 预约限流, 垃圾分类/光盘行动, 老年大学, 海绵城市, and 只有...才... / 只要...就... logic.',
      chapterIds: [chId(5), chId(6)],
      workshopIds: [constructedResponseWorkshops[3].id],
    },
  ];

  // 12. Practice Forms (3 full-length 45-MCQ simulations)
  const pickBalancedForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 45 && i < items.length * 2; i += 1) {
      const id = items[(offset + i * 5) % items.length].id;
      if (!seen.has(id)) {
        seen.add(id);
        picked.push(id);
      }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'ap-zh-form-a',
      title: 'Practice Form A: Balanced 6-Theme AP Chinese 45-MCQ Simulation',
      description: '45 original UTF-8 Simplified Chinese items spanning all 6 CED Cultural Themes and 36 topics (1.1-6.6).',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-zh-form-b',
      title: 'Practice Form B: Cultural Perspectives, Data Briefs & Tone 45-MCQ',
      description: '45 original items emphasizing festival symbolism, regional diversity, digital inclusion, and evaluative review tone.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-zh-form-c',
      title: 'Practice Form C: Chengyu, Register, 把/被 Syntax & Conditionals 45-MCQ',
      description: '45 original items emphasizing idioms in context, polite correspondence, causal/concessive pairs, and formal news prose.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(2),
    },
  ];

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildChineseStudyLayers };
