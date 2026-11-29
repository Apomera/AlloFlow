#!/usr/bin/env node
'use strict';

// Study layers for AP Japanese Language & Culture Native Learning Library:
// 6 quickReference, 30 glossary, 6 playbooks, 4 unscored official-format FRQ workshops
// (Text Chat, Compare & Contrast Article, Conversation, Cultural Perspective Presentation),
// 24 flashcards (back >= 80c), 6 memoryAids, 24 routes, 10 sessions, 6 spacedPlans,
// 6 unitReviewRoutes, 3 reviewLadders, 3 45-MCQ practiceForms.

const { JAPANESE_UNITS, unitReferences } = require('./ap_japanese_language_blueprint.cjs');

function buildJapaneseStudyLayers(chapters, items) {
  const chId = (u) => `ap-ja-ch-${String(u).padStart(2, '0')}`;
  const unitId = (u) => JAPANESE_UNITS[u - 1].id;

  // 1. Quick Reference (6)
  const quickReference = [
    {
      id: 'ap-ja-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference: Modern Families, Annual Rituals & Uchi/Soto',
      keyFacts: [
        'Dual-income nuclear homes (共働き世帯), 二世帯住宅 (two-gen homes), and 産後パパ育休 shape modern Japanese family life.',
        'Key holidays: Jan 1 お正月 (年越しそば・初詣・おせち・お年玉), Mar 3 ひな祭り, May 5 こどもの日 (鯉のぼり), Aug お盆, Nov 七五三.',
        'Home etiquette: remove shoes at 玄関 (toes toward door), say おじゃまします, bring boxed お土産.',
        'Uchi/Soto family rule: YOUR family to outsiders = 父/母/兄/姉; SOMEONE ELSE\'S family = お父さん/お母さん/お兄さん/お姉さん.',
      ],
      decisionRules: [
        'Never say «私のお母さん» in a formal interview or essay—use humble «母».',
        'Lock greeting pairs: leaving = いってきます↔いってらっしゃい; arriving = ただいま↔おかえりなさい.',
        'Remember Japan celebrates お正月 on Gregorian January 1 (NOT lunar calendar).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-ja-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference: Scripts, Diversity, Keigo & Giving Verbs',
      keyFacts: [
        'Japanese integrates 漢字 (stems), ひらがな (grammar), and カタカナ (loanwords/emphasis); watch 和製英語 (マンション=condo, コンセント=outlet).',
        'Cultural diversity includes Hokkaido Ainu heritage (カムイ, ウポポイ) and Okinawa Ryukyuan heritage (シーサー, 三線, エイサー).',
        'Keigo: 尊敬語 elevates OTHER (いらっしゃる, おっしゃる, 召し上がる); 謙譲語 humbles SELF (参る, 申す, いただく).',
        'Giving/receiving: あげる (outward from me), くれる (inward to me/in-group), もらう (receive from に).',
      ],
      decisionRules: [
        'Check WHO is the subject before picking 尊敬語 vs. 謙譲語 (never use いらっしゃる for yourself!).',
        'Read trailing «その日はちょっと…» as a polite indirect refusal.',
        'Never use 〜てあげる when offering help to a teacher; use 〜ましょうか or お〜しましょうか.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-ja-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference: Aesthetics, Performing Arts & Compare Grammar',
      keyFacts: [
        'わび・さび (imperfect rustic beauty), 物の哀れ (fleeting poignancy like 桜), 一期一会 (tea ceremony), and 金継ぎ (gold ceramic repair).',
        'Theater trio: 能 (Noh wooden masks, slow depth) vs. 歌舞伎 (vibrant 隈取 makeup, 花道) vs. 落語 (solo seated fan & towel).',
        '俳句 = 5-7-5 morae + mandatory 季語 (seasonal word); kimono/yukata ALWAYS fold LEFT over RIGHT (右前).',
        'Compare frames: 共通点 (similarity), Aのに対してB (whereas), 一方で (on the other hand), と言える (conclusion).',
      ],
      decisionRules: [
        'Always insert nominalizer の before に対して after verbs/i-adjectives («使うのに対して»).',
        'In FRQ 2 Compare & Contrast Articles, include BOTH similarities AND differences plus your reasoned preference.',
        'Connect cultural products (金継ぎ, 茶道, 俳句) to underlying Japanese perspectives.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-ja-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference: Shinkansen, Disaster Tech, Robotics & Voice',
      keyFacts: [
        '新幹線 (sub-minute punctuality + seismic braking), IC cards (Suica/PASMO), and 介護ロボット assisting caregivers amid 人手不足.',
        '緊急地震速報 detects initial P-waves seconds before destructive S-waves; 免震 base-isolation bearings absorb shaking.',
        'Frontier science: JAXA はやぶさ2 asteroid sample return, Nobel iPS細胞, LINE/DX balanced with preserved cash options.',
        'Grammar: 〜によると (according to source) vs. 〜によって (passive creator "by" OR "depending on"); 受身 〜られる vs. 使役 〜させる.',
      ],
      decisionRules: [
        'Always use 〜によると (NEVER 〜によって) when citing a survey, newspaper, or weather report.',
        'Distinguish P-wave rapid warning (seconds ahead) from impossible multi-week earthquake prediction.',
        'Frame Japanese care robotics as partnering WITH human empathy rather than replacing nurses.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-ja-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference: School, Washoku, Onsen, Hospitality & Conditionals',
      keyFacts: [
        'School civic life: daily student classroom cleaning (掃除), 部活動 clubs, and lunch duty (給食).',
        'UNESCO 和食 centers on 一汁三菜 (1 soup, 3 seasonal dishes), お弁当, and multifunctional 24-hour コンビニ.',
        '温泉・銭湯 rules: wash & rinse thoroughly BEFORE entering soaking water; NEVER dip towels or soap in tub.',
        '働き方改革 (telework/leave) and zero-tip おもてなし hospitality (express gratitude verbally, never leave table tips).',
      ],
      decisionRules: [
        'NEVER pair 〜と with requests/invitations («〜てください / 〜ませんか»); use 〜たら instead!',
        'Use 〜なら in Text Chat to give tailored advice picking up your partner\'s stated plan.',
        'Avoid stereotyping 和食 solely as restaurant sushi or viewing student cleaning as punishment.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-ja-qr-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Unit 6 Quick Reference: Aging, Mottainai, Disaster Drills & Formal Style',
      keyFacts: [
        '少子高齢化 & rural 過疎化 addressed via 地方創生, telework, childcare aid, and renovated 古民家 hubs.',
        'もったいない ethos drives meticulous ゴミ分別 (rinse/peel/flatten PET bottles), 風呂敷 cloth wraps, and フードロス cuts.',
        '防災 readiness: Sept 1 drills, ローリングストック rotated pantry, and 自助・共助・公助 (self, neighbor, public aid).',
        '多文化共生 & やさしい日本語 (clear accessible Japanese) + 里山 biodiversity + クールビズ summer energy saving.',
      ],
      decisionRules: [
        'Maintain 100% consistent register (です・ます OR だ・である) throughout any Japanese article.',
        'Separate 〜にもかかわらず ("despite") cleanly from 〜のおかげで ("thanks to").',
        'Weave traditional ethos (もったいない) with modern practice (ローリングストック, ゴミ分別) in speeches.',
      ],
      references: unitReferences(6),
    },
  ];

  // 2. Glossary (30 terms — 5 per CED Unit)
  const glossarySpecs = [
    [1, '核家族・二世帯住宅', 'Urban nuclear family households (核家族) and modern two-generation homes (二世帯住宅) with separate kitchens/entrances balancing privacy and family support.'],
    [1, '共働き・産後パパ育休', 'Dual-income households (now Japan\'s majority) supported by expanding paid parental and paternity leave encouraging shared parenting.'],
    [1, 'お正月・おせち料理・お年玉', 'Japan\'s Gregorian Jan 1 New Year reunion featuring Year-End soba, shrine visits (初詣), symbolic stacked cuisine, and children\'s gift envelopes.'],
    [1, '町内会・玄関マナー', 'Neighborhood civic associations coordinating cleanups/festivals/drills, paired with home entryway etiquette (shoes off, おじゃまします, お土産).'],
    [1, '内と外 (Uchi / Soto)', 'Social in-group/out-group boundary governing humble own-family terms (父/母/兄/姉) vs. honorific other-family terms (お父さん/お母さん).'],
    [2, '標準語・方言 (関西弁)', 'Standard Japanese used in national media and education alongside warm regional varieties such as Kansai-ben and Hakata-ben.'],
    [2, '和製英語 (Wasei-eigo)', 'Japanese-coined katakana words differing from English meanings, such as マンション (condo), コンセント (outlet), and ペットボトル (plastic bottle).'],
    [2, 'アイヌ文化・沖縄文化', 'Northern Hokkaido indigenous Ainu heritage (カムイ, ウポポイ) and southern Ryukyuan/Okinawan heritage (シーサー, 三線, エイサー) enriching Japan\'s diversity.'],
    [2, '敬語 (丁寧語・尊敬語・謙譲語)', 'Three-tier Japanese politeness system: polite です/ます, respectful Sonkeigo elevating others (いらっしゃる/おっしゃる), and humble Kenjōgo lowering self (参る/申す).'],
    [2, '授受動詞 (あげる・くれる・もらう)', 'Directional giving and receiving verbs distinguishing outward giving (あげる), inward receiving/favors for one\'s in-group (くれる), and receiving from a giver (もらう).'],
    [3, 'わび・さび / 物の哀れ', 'Classic Japanese aesthetic philosophies honoring rustic simplicity and weathered patina (wabi-sabi) and tender awareness of fleeting beauty like cherry blossoms (mono no aware).'],
    [3, '一期一会・金継ぎ', 'Tea-ceremony mindfulness treasuring each unrepeatable meeting (一期一会) and golden-lacquer pottery repair celebrating mended scars (金継ぎ).'],
    [3, '能・歌舞伎・落語', 'Three iconic Japanese stage traditions: solemn masked Noh, dynamic Edo Kabuki with 隈取 makeup, and solo seated comic Rakugo using a fan and towel.'],
    [3, '俳句・季語 (Haiku & Kigo)', 'Traditional 5-7-5 mora Japanese poem anchored in nature by a required seasonal word (季語) such as 桜 (spring) or 蝉 (summer).'],
    [3, '和室・着物・浴衣', 'Tatami-and-shōji flexible rooms alongside formal milestone silk kimono and breezy cotton summer yukata (always folded left-over-right!).'],
    [4, '新幹線・ICカード', 'Japan\'s punctual, seismically protected bullet-train network paired seamlessly with tap-and-go urban IC cards (Suica, PASMO, ICOCA).'],
    [4, '介護ロボット (Care Robotics)', 'Wearable assist suits and companion robots engineered to ease physical lifting strain on caregivers amid labor shortages (人手不足).'],
    [4, '緊急地震速報・免震構造', 'Rapid P-wave earthquake alerts issued seconds before S-wave shaking arrives, paired with base-isolation bearings protecting skyscrapers.'],
    [4, 'DX・はやぶさ2・iPS細胞', 'Digital transformation alongside cash traditions, JAXA\'s asteroid sample-return mission, and Nobel-winning induced pluripotent stem-cell medicine.'],
    [4, '〜によると / 〜によって', 'Key formal distinction: 〜によると cites a source ("according to"), whereas 〜によって marks a passive creator ("by") or variation ("depending on").'],
    [5, '部活動・学校掃除', 'After-school sports/cultural clubs fostering teamwork and senpai-kōhai ties, paired with daily student classroom cleaning cultivating shared civic pride.'],
    [5, '和食・一汁三菜・コンビニ', 'UNESCO-recognized seasonal Japanese dietary culture (one soup, three dishes) complemented by everyday bento lunches and multifunctional 24-hour konbini.'],
    [5, '温泉・銭湯マナー', 'Geothermal hot springs and neighborhood bathhouses governed by strict hygiene: wash and rinse completely before soaking, keeping soap and towels out of the tub.'],
    [5, '働き方改革・おもてなし', 'Modern labor reforms curbing overtime and expanding telework, paired with Japan\'s anticipatory zero-tip hospitality culture at ryokan inns and shops.'],
    [5, '条件表現 (と・ば・たら・なら)', 'Four Japanese conditionals: 〜と (automatic results only), 〜ば (hypothetical), 〜たら (versatile, safe with requests), and 〜なら (topic-based advice).'],
    [6, '少子高齢化・地方創生', 'Japan\'s declining birthrate and aging demographics addressed through rural revitalization, remote work, childcare aid, and renovated 古民家 spaces.'],
    [6, 'もったいない・ゴミ分別', 'Deep ethic of respecting resources and avoiding waste, practiced daily through strict municipal recycling, 風呂敷 cloth wraps, and food-loss cuts.'],
    [6, '防災・ローリングストック', 'Everyday disaster preparedness combining Sept 1 drills, 自助・共助・公助 mutual aid, and rotating shelf-stable pantry supplies so kits never expire.'],
    [6, '里山・クールビズ', 'Harmonious managed foothill biodiversity (satoyama) and energy-saving light summer office attire (Cool Biz) lowering seasonal electricity demand.'],
    [6, '多文化共生・やさしい日本語', 'Multicultural coexistence initiatives providing clear, concise, furigana-assisted Easy Japanese so international residents navigate daily life and emergencies safely.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-ja-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-ja-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Eliminating Uchi/Soto Family Term & Greeting-Pair Reversals',
      targetMisconception: 'Using «私のお母さん» in formal Japanese speech, calling someone else\'s dad «父», or reversing いってきます/いってらっしゃい.',
      stages: [
        { stage: 1, title: 'Run the Uchi/Soto Ownership Test', instruction: 'Ask: MY family to an outsider? -> 父/母/兄/姉. SOMEONE ELSE\'S family? -> お父さん/お母さん/お兄さん/お姉さん.' },
        { stage: 2, title: 'Check Speaker Direction on Greetings', instruction: 'Person moving = いってきます (leaving) / ただいま (returning); person staying = いってらっしゃい / おかえりなさい.' },
        { stage: 3, title: 'Anchor Exact Seasonal Dates', instruction: 'Lock Gregorian Jan 1 お正月, Mar 3 ひな祭り, May 5 鯉のぼり, Aug お盆, and Nov 七五三.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-ja-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Separating Sonkeigo vs. Kenjōgo & Directionality of あげる/くれる/もらう',
      targetMisconception: 'Using 尊敬語 (いらっしゃる) for oneself, using あげる when someone gives to you, or misreading 和製英語 false friends.',
      stages: [
        { stage: 1, title: 'Identify Who Performs the Verb', instruction: 'Superior acts -> Sonkeigo (いらっしゃる, おっしゃる, 召し上がる); I act toward superior -> Kenjōgo (参る, 申す, いただく).' },
        { stage: 2, title: 'Draw the Giving/Receiving Arrow', instruction: 'Arrow away from me = あげる; arrow toward me/my family = くれる; subject receives from に = もらう.' },
        { stage: 3, title: 'Audit Indirect Refusals & Katakana', instruction: 'Recognize trailing «ちょっと…» as polite decline and check 和製英語 (マンション, コンセント) against context.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-ja-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Mastering Compare & Contrast Article Architecture & Aesthetic Terms',
      targetMisconception: 'Omitting nominalizer の before に対して, listing only differences with no similarity, or confusing 能, 歌舞伎, and 落語.',
      stages: [
        { stage: 1, title: 'Lock the 4-Part Article Skeleton', instruction: 'Title/Intro -> Shared Ground (共通点) -> 2–3 Contrasts (のに対して / 一方で) -> Reasoned Personal Preference & Close.' },
        { stage: 2, title: 'Check Nominalizer の Before に対して', instruction: 'After plain verbs or i-adjectives always write 〜のに対して («使うのに対して», «静かなのに対して»).' },
        { stage: 3, title: 'Distinguish Key Aesthetic & Stage Icons', instruction: 'Noh = wooden masks; Kabuki = makeup/花道; Rakugo = solo fan/towel; Kintsugi = gold repair; Yukata = left-over-right.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-ja-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Distinguishing 〜によると vs. 〜によって & Passive/Causative Voices',
      targetMisconception: 'Using 〜によって to cite news sources, confusing passive 〜られる with causative 〜させる, or misreading EEW earthquake warnings.',
      stages: [
        { stage: 1, title: 'Split Source vs. Agent/Variation', instruction: 'Survey/report citation = 〜によると; passive creator ("developed by") or variation ("depending on") = 〜によって.' },
        { stage: 2, title: 'Check Passive vs. Causative Morphology', instruction: '受身 〜られる = was done to subject; 使役 〜させる = made/let someone act; 〜させられる = reluctantly made to act.' },
        { stage: 3, title: 'Verify Scientific Realism', instruction: '緊急地震速報 gives seconds of P-wave warning (not weeks ahead), and 介護ロボット supports—never replaces—human nurses.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-ja-pb-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Choosing Natural Conditionals (たら/なら/と) in Text Chat & Hospitality',
      targetMisconception: 'Pairing 〜と with requests («〜てください»), offering cash tips in Japan, or misstating onsen washing order.',
      stages: [
        { stage: 1, title: 'Apply the Request-Safe Conditional Rule', instruction: 'For invitations/requests ALWAYS pick 〜たら; for topic-pickup advice pick 〜なら; keep 〜と strictly for automatic facts.' },
        { stage: 2, title: 'Pace Every 90-Second Text Chat Turn', instruction: 'Aim for 2–3 natural sentences: direct answer + brief personal detail/reason + warm reaction or follow-up question.' },
        { stage: 3, title: 'Anchor Cultural Etiquette', instruction: 'Zero tipping for おもてなし; wash & rinse completely BEFORE entering 温泉; student 掃除 builds civic pride.' },
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-ja-pb-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Keeping Register 100% Consistent & Explaining Cultural Perspectives Deeply',
      targetMisconception: 'Mixing です・ます with だ・である in one essay, confusing 〜にもかかわらず with 〜のおかげで, or giving surface-only Cultural Presentations.',
      stages: [
        { stage: 1, title: 'Audit Every Sentence Ending', instruction: 'Scan every final verb/copula in FRQ 2 to verify 100% consistent です・ます (or 100% だ・である) style.' },
        { stage: 2, title: 'Separate Concession vs. Gratitude Cause', instruction: '〜にもかかわらず = despite an obstacle; 〜のおかげで = thanks to a helpful factor.' },
        { stage: 3, title: 'Build the 2-Minute Perspective Speech', instruction: 'Greeting -> 3–4 concrete details/examples -> WHY it reflects Japanese values (和, もったいない, 季節感) -> Modern relevance & closing.' },
      ],
      references: unitReferences(6),
    },
  ];

  // 4. Four Unscored Official-Format AP Japanese FRQ Workshops (100% unique fields!)
  const constructedResponseWorkshops = [
    {
      id: 'ap-ja-ws-01',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'FRQ 1 Workshop: Text Chat (テキストチャット — 6 Timed 90-Second Turns)',
      taskType: 'Interpersonal Writing: Text Chat',
      estimatedMinutes: 15,
      unscored: true,
      prompt: 'Complete a six-turn typed Japanese Text Chat (90 seconds per message) with your Japanese pen pal 健太 (Kenta, friendly peer register), who is asking about planning a weekend trip together when you visit Kyoto—covering train transit (新幹線/ICカード), trying regional Washoku/matcha sweets, visiting a traditional craft or garden, staying at a 旅館 (ryokan) vs. hotel, and bringing a small local souvenir (お土産) for his family.',
      taskParts: [
        'Turns 1–2 (Greeting, Transit & Food): React warmly to Kenta\'s message, express excitement about riding the 新幹線 with an IC card, and name one Kyoto Washoku or matcha dish you want to try using 〜なら or 〜たら.',
        'Turns 3–4 (Cultural Activity & Lodging): Choose between a Zen garden/tea experience or yukata stroll with a concrete reason, and explain why staying one night at a 旅館 (ryokan) with 温泉 appeals to you.',
        'Turns 5–6 (Souvenir Etiquette & Wrap-Up): Respond thoughtfully about bringing a regional snack お土産 for Kenta\'s family (using honorific ご家族/お母さん!) and close with warm anticipation.',
      ],
      planningFrame: [
        'Register Lock: Peer pen pal 健太 = warm friendly です・ます (or consistent plain style if established); ALWAYS honorific for Kenta\'s family (ご家族・お母さん)!',
        '90-Second Target: 2–3 complete natural sentences per turn (Direct Answer + 1 Specific Detail/Reason + Brief Question/Reaction).',
        'Kana/Kanji Check: Verify katakana loanwords (ホテル, カフェ) and kanji conversion homophones before pressing Send.',
      ],
      successCriteria: [
        'Answers every single question embedded in all 6 chat prompts accurately within 90 seconds per turn.',
        'Uses natural interactive Japanese pragmatics (楽しみですね！, 〜なら〜がおすすめ, 〜たら一緒に…) with clean script conversion.',
        'Maintains consistent peer register while respecting uchi/soto honorifics when mentioning Kenta\'s family.',
      ],
      sampleOutline: [
        '1. Turn 1: 健太さん、メッセージありがとう！来月京都で会えるのをとても楽しみにしています。東京から新幹線で行くつもりなので、Suicaも準備しておきますね！',
        '2. Turn 2: 京都へ行くなら、ぜひ季節の和食と本場の抹茶スイーツを食べてみたいです。健太さんのおすすめの和菓子屋さんはありますか。',
        '3. Turn 3: 伝統的な日本庭園を見ながらお茶を体験できたら最高です！わび・さびの静かな雰囲気を実際に感じてみたいんです。',
        '4. Turn 4: せっかくなので、一泊は旅館に泊まってみたいです。畳の和室でくつろいで、温泉のマナーも守りながらゆっくり休みたいです。',
        '5. Turn 5: 健太さんのご家族には、私の地元の名物のお菓子をお土産に持っていこうと思っています。お母さんたちは甘いものが好きですか。',
        '6. Turn 6: いろいろ計画してくれて本当にありがとう！電車の時間が決まったら、またすぐに連絡しますね。京都で会えるのを楽しみにしています！',
      ],
      commonPitfalls: [
        'Typing tiny 5-word replies («はい、いいですね») that miss opportunities to show vocabulary and grammar range.',
        'Accidentally using humble 母/父 when referring to Kenta\'s parents instead of お母さん/お父さん.',
        'Leaving unedited IME kanji typos (e.g., wrong homophone conversion) when rushing to beat the 90-second timer.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-ja-ws-02',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'FRQ 2 Workshop: Compare & Contrast Article (比較・対照記事 — 300–400 Characters)',
      taskType: 'Presentational Writing: Compare & Contrast Article',
      estimatedMinutes: 20,
      unscored: true,
      prompt: 'Write a cohesive 300–400-character Japanese Compare & Contrast Article for a bilingual student magazine comparing TWO related Japanese cultural options: Traditional Ryokan Inns (日本の伝統的な旅館) vs. Modern Western-Style Hotels (現代的なホテル) — OR Paper Books/Manga (紙の本) vs. E-Books (電子書籍). Present at least one clear similarity (共通点), two to three specific contrasts (相違点), your own reasoned preference, and a concise conclusion.',
      taskParts: [
        'Part A (Title & Introduction): Give a crisp Japanese title, introduce both items clearly, and state that each offers distinct value in contemporary Japan.',
        'Part B (Similarity + 2–3 Contrasts): Name one authentic similarity (どちらも〜という共通点があります), then contrast concrete features (e.g., tatami/onsen/seasonal kaiseki vs. private beds/flexible check-in/international access) using 〜のに対して and 一方で.',
        'Part C (Personal Preference & Conclusion): State your own preference clearly with a specific reason (私個人としては〜の方が魅力的だと思います) and close with a balanced takeaway in 100% consistent です・ます (or だ・である) style.',
      ],
      planningFrame: [
        'Minutes 0–3 (T-Chart): Jot 1 shared point + 3 crisp contrasts + personal choice + lock です・ます style.',
        'Minutes 3–17 (Drafting): 4 clean paragraphs (Intro -> Similarity -> Contrasts with のに対して/一方で -> Preference & Conclusion) totaling ~350 Japanese characters.',
        'Minutes 17–20 (Register & Kanji Audit): Verify EVERY sentence ends consistently in です・ます, check の before に対して, and confirm accurate kanji.',
      ],
      successCriteria: [
        'Clearly develops BOTH similarities AND differences rather than summarizing only one option or ignoring shared ground.',
        'Maintains 100% consistent written register (です・ます OR だ・である) from start to finish with zero register mixing.',
        'Uses accurate Japanese comparative connectors (共通点, のに対して, 一方で, だけでなく〜も) and concrete cultural details.',
      ],
      sampleOutline: [
        '1. Title & Intro: 「旅館とホテル：二つの宿泊体験」日本を旅行するとき、伝統的な旅館と現代的なホテルのどちらに泊まるか迷う人が多いです。',
        '2. Similarity: どちらも心のこもったおもてなしで旅行者を温かく迎えてくれるという共通点があります。',
        '3. Contrasts: しかし、ホテルがベッドのある洋室で自由な食事時間を選べるのに対して、旅館は畳の和室や浴衣、温泉、季節の和食を通して日本文化を深く体験できるのが特徴です。一方で、ホテルは駅近でビジネスや短期旅行に便利です。',
        '4. Preference & Close: 私自身は、非日常の文化と「わび・さび」の静けさを味わえる旅館の方が好きです。旅行の目的に合わせて使い分けることで、旅がいっそう豊かになると言えます。',
      ],
      commonPitfalls: [
        'Mixing です・ます and だ・である sentences inside the same article.',
        'Forgetting to state a clear similarity (共通点) OR forgetting to express your own reasoned preference.',
        'Omitting nominalizer の before に対して («選べるに対して» instead of «選べるのに対して»).',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-ja-ws-03',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'FRQ 3 Workshop: Simulated Conversation (会話 — 4 Timed 20-Second Turns)',
      taskType: 'Interpersonal Speaking: Conversation',
      estimatedMinutes: 15,
      unscored: true,
      prompt: 'Rehearse a four-turn spoken Japanese conversation (20 seconds per turn) with your Japanese high school club advisor 田中先生 (Teacher Tanaka — polite です・ます + appropriate Keigo awareness), who is inviting you to participate in the school\'s upcoming Cultural Festival (文化祭) booth showcasing recycling (もったいない) and traditional furoshiki wrapping.',
      taskParts: [
        'Turn 1 (Polite Greeting & Acceptance): Greet 田中先生 respectfully, express delight at joining the Cultural Festival booth, and mention your interest in もったいない / 風呂敷.',
        'Turn 2 (Specific Role & Reason): Answer which task you prefer (e.g., demonstrating furoshiki cloth wrapping or creating bilingual signs in やさしい日本語) and explain why.',
        'Turn 3 (Scheduling & Indirect Politeness): Address a scheduling conflict on Thursday gracefully (using polite softening like «木曜日はちょっと部活があって…») and propose an alternative day clearly.',
        'Turn 4 (Closing Appreciation): Thank 田中先生 warmly for the guidance (ありがとうございます / よろしくお願いします) and express enthusiasm for making the festival a success.',
      ],
      planningFrame: [
        'Register Lock: Teacher 田中先生 = consistent polite です・ます + polite request/offer forms (〜ましょうか / いかがでしょうか); humble own-family terms if mentioned.',
        '20-Second Pacing: Direct courteous reply (5s) -> 1 concrete detail or reason (10s) -> Polite bridge/question (5s).',
        'Pragmatic Polish: Include ぜひ参加したいです, 申し訳ありませんが木曜日はちょっと…, and よろしくお願いいたします.',
      ],
      successCriteria: [
        'Sustains natural spoken Japanese across all 4 timed 20-second turns with accurate teacher-student politeness.',
        'Handles a polite scheduling refusal smoothly using Japanese indirectness rather than abrupt bluntness.',
        'Integrates concrete cultural vocabulary (文化祭, もったいない, 風呂敷, やさしい日本語) effortlessly.',
      ],
      sampleOutline: [
        '1. Turn 1: 田中先生、こんにちは！文化祭のブースにお誘いいただきありがとうございます。私は日本の「もったいない」の考え方にとても興味があるので、ぜひ参加したいです。',
        '2. Turn 2: 私は風呂敷の包み方を実演する係を担当したいです。布一枚でお弁当や本を包める工夫は、初めて見る人にもきっと喜ばれると思うからです。',
        '3. Turn 3: 申し訳ありませんが、木曜日の放課後はちょっと部活動があって参加が難しいです。もしよろしければ、水曜日か金曜日の放課後に準備を手伝ってもよろしいでしょうか。',
        '4. Turn 4: ありがとうございます！当日は留学生や地域の方にも楽しんでいただけるよう、やさしい日本語の案内も用意しておきます。これからよろしくお願いいたします。',
      ],
      commonPitfalls: [
        'Dropping into casual plain forms («うん、いいよ») when speaking to a Japanese teacher.',
        'Using 〜てあげます to offer help to a teacher instead of polite 〜ましょうか or お手伝いします.',
        'Stopping after 5 seconds and leaving long silent gaps before the beep.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-ja-ws-04',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'FRQ 4 Workshop: Cultural Perspective Presentation (文化紹介プレゼンテーション — 2 Min)',
      taskType: 'Presentational Speaking: Cultural Perspective Presentation',
      estimatedMinutes: 20,
      unscored: true,
      prompt: 'Prepare (4 minutes) and deliver (2 minutes) an organized spoken Cultural Perspective Presentation in Japanese on ONE distinct Japanese cultural product or practice—such as Japanese Convenience Stores (日本のコンビニ), Seasonal Festivals like Oshōgatsu (お正月), Wabi-Sabi & Kintsugi (わび・さびと金継ぎ), or Everyday Mottainai & Disaster Preparedness (もったいないと防災). Present 4–5 rich details AND explain the deeper Japanese cultural perspectives behind them.',
      taskParts: [
        'Part A (Opening & Topic Framing, ~20s): Greet listeners politely (みなさん、こんにちは。今日は〜について発表します。), introduce the chosen Japanese product/practice clearly, and hook interest.',
        'Part B (Concrete Products & Practices, ~65s): Detail 3–4 authentic, accurate examples using crisp signposts (まず, 次に, さらに, 例えば) without repeating generic filler.',
        'Part C (Cultural Perspectives & Closing, ~35s): Explain WHY this practice matters in Japanese society (e.g., おもてなし, 季節感, 公共心, or もったいない), connect to modern life, and close cleanly (これで発表を終わります。聞いてくださってありがとうございました。).',
      ],
      planningFrame: [
        'Minute 0–1 (Lock Topic): Pick ONE high-depth topic (e.g., 日本のコンビニ OR もったいないとゴミ分別) with 4 concrete facts.',
        'Minute 1–3 (4-Box Speech Card): Box 1 Greeting -> Box 2 Three Concrete Examples (まず・次に・さらに) -> Box 3 Deeper Japanese Cultural Perspective (背景にある考え方) -> Box 4 Personal Reflection & Formal Close.',
        'Minute 3–4 (Rehearse Opening & Transitions): Practice smooth polite です・ます delivery and clear pronunciation.',
      ],
      successCriteria: [
        'Fills close to the full 2 minutes smoothly with logical flow from introduction through rich examples to deeper cultural perspective.',
        'Explains BOTH observable facts (products/practices) AND underlying Japanese values/perspectives (why they matter).',
        'Maintains consistent polite です・ます presentational register with crisp pronunciation and discourse markers.',
      ],
      sampleOutline: [
        '1. Opening: みなさん、こんにちは。今日は日本人の毎日の生活を支える「コンビニ（コンビニエンスストア）」について紹介します。',
        '2. Practice 1 (Food & Seasons): まず、日本のコンビニでは、おにぎりや季節限定のお弁当など、新鮮でおいしい食べ物を二十四時間手軽に買うことができます。',
        '3. Practice 2 (Services & Tech): 次に、買い物だけでなく、荷物の発送、電気代の支払い、コンサートチケットの発券、さらにコピー機やATMまで一か所で済ませられるのが大きな特徴です。',
        '4. Perspective (Omotenashi & Safety): さらに重要なのは、背景にある「おもてなし」と「地域防災」の考え方です。清潔な店内や丁寧な接客に加え、災害時には水道水やトイレを提供する地域の拠点にもなっています。',
        '5. Closing: このように、コンビニは単なるお店ではなく、効率と気配りを大切にする現代日本社会の縮図だと言えます。これで発表を終わります。ありがとうございました。',
      ],
      commonPitfalls: [
        'Reciting a brief list of surface facts without explaining the underlying Japanese cultural PERSPECTIVE.',
        'Running out of material at the 60-second mark for lack of a 3-example + perspective outline.',
        'Forgetting a polite Japanese presentation opening and closing.',
      ],
      references: unitReferences(6),
    },
  ];

  // 5. Flashcards (24 — 4 per Cultural Theme, unique fronts/backs, every back >= 80 chars)
  const flashcardSpecs = [
    [1, '[Two-Gen Living (Nisetai & Soup Distance)] 日本の「二世帯住宅」と「スープの冷めない距離」は、現代家族のどんな願いを表していますか。', '親世帯と子世帯が日常生活のプライバシーを尊重しながらも、子育て支援や高齢の親の見守りなど、いざという時にすぐ助け合える程よい距離感を保ちたいという願いを表しています。 (Balancing daily privacy with nearby family childcare and eldercare support.)'],
    [1, '[Oshogatsu Jan 1 Traditions (New Year)] 日本の「お正月（1月1日）」を代表する四つの伝統習慣とその意味は何ですか。', '大みそかの「年越しそば（長寿と厄払い）」、元旦の「初詣（新年の祈願）」、縁起物を詰めた「おせち料理」、子どもへ贈る「お年玉」が家族団らんを彩ります。 (Year-end soba, first shrine visit hatsumode, symbolic osechi, and otoshidama envelopes.)'],
    [1, '[Home Greeting Pairs (Ittekimasu & Tadaima)] 日本の家庭で使われる挨拶ペア「いってきます／いってらっしゃい」と「ただいま／おかえり」の使い分けは？', '外出する人が「いってきます」、見送る人が「いってらっしゃい」と言い、帰宅した人が「ただいま」、迎える家族が「おかえりなさい」と応じる温かい日常の礼儀です。 (Person departing/returning pairs warmly with family staying home in daily greetings.)'],
    [1, '[Uchi-Soto Family Terms (Chichi vs Otousan)] 日本語の「内と外（うち・そと）」に基づき、自分の家族と相手の家族はどう呼び分けますか。', '先生や目上の人など「外」の人に自分の家族を話すときは謙遜して「父・母・兄・姉」を使い、相手の家族を呼ぶときは敬意を込めて「お父さん・お母さん・お兄さん・お姉さん」を使います。 (Humble in-group terms for own relatives to outsiders; honorific forms for others\' families.)'],
    [2, '[Three Japanese Scripts (Kanji, Hiragana, Katakana)] 日本語の文章で「漢字・ひらがな・カタカナ」の三種類の文字はそれぞれどんな役割を果たしますか。', '漢字は単語の中心的な意味を表し、ひらがなは助詞や動詞・形容詞の活用など文法機能を担い、カタカナは外来語、擬音語、専門語や強調表現を視覚的に区別します。 (Content stems, grammatical endings/particles, and loanwords/emphasis work together seamlessly.)'],
    [2, '[Wasei-Eigo False Friends (Manshon & Konsento)] 和製英語の「マンション」「コンセント」「アルバイト」は英語とどう意味が違いますか。', '「マンション」は集合住宅（コンドミニアム）、「コンセント」は壁の電源差込口、「アルバイト（ドイツ語由来）」は学生などのパートタイム仕事を指すため文脈判断が不可欠です。 (Manshon = condo, konsento = wall outlet, and arubaito = part-time student job.)'],
    [2, '[Ainu & Okinawan Diversity (Kamuy & Sanshin)] 北海道のアイヌ文化と沖縄の琉球文化は、日本の文化的多様性をどのように示していますか。', 'アイヌ文化は自然の精霊「カムイ」への敬意や口承文芸ユーカラを受け継ぎ、沖縄文化はシーサーや三線、エイサーなど南国海洋交易の歴史を伝え、日本が単一文化でないことを示します。 (Hokkaido indigenous Ainu and southern Ryukyuan traditions prove Japan\'s rich cultural diversity.)'],
    [2, '[Keigo & Giving Verbs (Sonkeigo vs Kenjougo)] 「尊敬語」と「謙譲語」、そして「あげる・くれる・もらう」を見分ける最も確実なコツは何ですか。', '敬語は動作主が目上なら尊敬語（いらっしゃる・おっしゃる）、自分なら謙譲語（参る・申す）を使い、授受動詞は自分側へ向かう行為には必ず「くれる」を使います。 (Elevate superiors with Sonkeigo, humble self with Kenjougo, and use kureru for favors to you.)'],
    [3, '[Wabi-Sabi & Kintsugi Aesthetics (Gold Repair)] 「わび・さび」と「金継ぎ（きんつぎ）」に共通する日本独自の美意識とは何ですか。', '豪華さや完全無欠さよりも、素朴な自然の移ろいや不完全さに趣を見いだし、割れた器さえ漆と金粉で丁寧に修復して歴史ごと愛でる深い美意識と再生の精神が共通しています。 (Honoring natural patina, subtle asymmetry, and gold-mended ceramic scars over throwaway perfection.)'],
    [3, '[Three Stage Arts (Noh, Kabuki, Rakugo)] 日本の伝統芸能「能」「歌舞伎」「落語」の三つは舞台表現がどのように異なりますか。', '能は木彫りの能面と静謐な舞で幽玄を表し、歌舞伎は華やかな衣装や隈取・花道で躍動的に魅せ、落語は一人で座布団に座り扇子と手ぬぐいだけで多彩な人物を滑稽に演じ分けます。 (Masked restrained Noh, dynamic painted Kabuki, and solo seated fan-and-towel comic Rakugo.)'],
    [3, '[Haiku Rules & Kimono Collar (Kigo & Migimae)] 伝統的な「俳句」の基本構造と、「着物・浴衣」を着る際に絶対守るべき襟合わせの規則は？', '俳句は5・7・5の音数に季節を示す「季語」を必ず織り込み、着物や浴衣は生きた人は必ず左前の布を上に重ねる「右前（y字）」で着付け、逆の左前は葬儀専用のため避けます。 (5-7-5 morae plus mandatory seasonal kigo; fold living kimono/yukata strictly left-over-right.)'],
    [3, '[Compare-Contrast Grammar (No Ni Taishite)] 比較・対照記事で「〜のに対して」を使う際の文法注意点と四段落構成のポイントは何ですか。', '動詞やい形容詞の後ろには名詞化の「の」を入れて「使うのに対して」とし、導入→共通点→相違点（一方で・に対して）→自分の好みと結論の四段落を統一文体で書きます。 (Insert nominalizer no before ni taishite and follow a four-part consistent-register essay flow.)'],
    [4, '[Shinkansen Safety & Care Robotics (Kaigo)] 日本の「新幹線」の信頼性と、「介護ロボット」が超高齢社会で目指す役割は何ですか。', '新幹線は平均遅延一分未満の定時運行と地震時自動ブレーキで安全を支え、介護ロボットやアシストスーツは職員の重労働を和らげ、人間らしい温かい対話の時間を増やすことを目指します。 (Punctual earthquake-braking rail and assist suits relieving caregiver strain amid labor shortages.)'],
    [4, '[Earthquake Early Warning & Base Isolation (Menshin)] 日本の「緊急地震速報」と高層ビルの「免震構造」はそれぞれどう人命を守りますか。', '緊急地震速報は速い初期微動（P波）を捉えて本震（S波）の数秒前に警報を届け、免震構造は建物下の積層ゴム装置で地面の激しい揺れを吸収し倒壊や家具転倒を防ぎます。 (P-wave alerts warn seconds before S-waves while rubber bearings absorb violent ground shaking.)'],
    [4, '[Japanese Frontier Science (Hayabusa2 & iPS Cells)] 日本の科学分野で世界的に知られる「はやぶさ2」と「iPS細胞」はそれぞれどんな成果ですか。', 'JAXAの探査機「はやぶさ2」は小惑星リュウグウから試料を採取して地球へ帰還させ、山中伸弥教授らのiPS細胞は再生医療と創薬に画期的な可能性を拓きました。 (JAXA asteroid sample return and Nobel regenerative stem cells showcase global basic-science leadership.)'],
    [4, '[Source vs Agent Particles (Ni Yoru To vs Ni Yotte)] ニュースやグラフ読解で頻出する「〜によると」と「〜によって」の意味の違いは何ですか。', '「〜によると」は調査や報道など情報源の引用（According to）に専用され、「〜によって」は受身文の動作主（開発された主体）や「地域・人による違い」を表す二用法を持ちます。 (Use ni yoru to for cited reports and ni yotte for passive creators or regional variation.)'],
    [5, '[School Cleaning & UNESCO Washoku (Ichiju Sansai)] 日本の学校で行われる「掃除の時間」と「和食の一汁三菜」にはどんな文化的価値が表れていますか。', '生徒全員で行う学校掃除は公共空間への責任感と協力を育て、ユネスコ無形文化遺産の和食は旬の食材を生かしたご飯・汁物・三菜の栄養バランスと自然への感謝を体現します。 (Daily student cleaning builds civic pride while seasonal one-soup-three-dish meals nourish health.)'],
    [5, '[Onsen Bathing Etiquette (Wash Before Soaking)] 日本の「温泉」や「銭湯」で初めて入浴する人が必ず守るべき三つのマナーは何ですか。', '第一に洗い場で体を石けんで洗って泡を完全に流してから湯船に入ること、第二にタオルを湯船に絶対浸けないこと、第三に長い髪は湯に浸からないよう束ねて静かにくつろぐことです。 (Wash and rinse thoroughly outside the tub, keep towels and soap out, and tie up long hair.)'],
    [5, '[Zero-Tip Omotenashi & Work Style Reform] 日本の「おもてなし」と欧米のチップ習慣の違い、および「働き方改革」の目的は何ですか。', 'おもてなしはチップを期待せず相手の快適さを先回りして気配りする精神であり、働き方改革は長時間残業を是正し、有給休暇取得やテレワーク推進で仕事と生活の調和を図ります。 (Anticipatory Japanese hospitality expects warm thanks (no tips), while reforms expand telework and leave.)'],
    [5, '[Conditionals in Text Chat (Tara, To, Nara)] 日本語の条件表現「〜たら」「〜と」「〜なら」をテキストチャットで正しく使い分けるコツは？', '依頼や誘い（〜てください・〜ませんか）には必ず「〜たら」を使い、「〜と」は自然・機械の必然結果のみに限定し、相手の話題を受けて助言するときは「〜なら」を使うのが最も自然です。 (Use tara for requests/invitations, to strictly for automatic facts, and nara for topic-based advice.)'],
    [6, '[Aging Demographics & Regional Revival (Chihou Sousei)] 日本の「少子高齢化・過疎化」に対し、地方自治体や若者はどのような「地方創生」を進めていますか。', '子育て支援や移住奨励に加え、空き家となった古民家をカフェやテレワーク拠点に再生し、地域おこし協力隊の若者が地元農業や体験型観光を発信して地域の魅力を再発見しています。 (Childcare aid, renovated kominka cafes, and youth corps revitalize depopulated rural Japanese towns.)'],
    [6, '[Mottainai Sorting & Food Loss (Furoshiki)] 「もったいない」の精神が現代日本の「ゴミ分別」「風呂敷」「フードロス対策」にどう生きていますか。', 'ペットボトルを洗ってラベルとキャップを外す丁寧な分別、繰り返し使える布の風呂敷、消費期限間近の食品値引きなど、物の価値を最後まで生かし切る循環型の暮らしに息づいています。 (Rinsed peeled PET bottles, reusable furoshiki cloth wraps, and shelf discounts cut daily waste.)'],
    [6, '[Rolling Stock & Three Disaster Pillars (Bousai)] 日本の防災教育が重視する「ローリングストック」と「自助・共助・公助」とは何ですか。', 'ローリングストックは普段食べる保存食を消費しながら買い足して非常食を常に新鮮に保つ知恵であり、自助（自分の備え）・共助（近所の助け合い）・公助（公的救助）の連携を支えます。 (Rotating pantry supplies keeps kits fresh while self-help, neighbor aid, and public rescue work together.)'],
    [6, '[Easy Japanese Inclusion & Essay Register Lock] 多文化共生社会の「やさしい日本語」と、比較・対照記事で絶対守るべき「文体統一」ルールは？', 'やさしい日本語は短い丁寧文と身近な語彙・ふりがなで誰もが生活・防災情報を理解できる工夫であり、記事執筆では冒頭から結末まで「です・ます」か「だ・である」の片方を貫きます。 (Yasashii Nihongo widens civic access, and formal articles keep consistent desu/masu or da/de aru endings.)'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-ja-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (6 — 1 per Cultural Theme)
  const memoryAidSpecs = [
    [1, '内(父/母) vs 外(お父さん/お母さん) + 1月1日お正月 (Unit 1)', 'Own family to outsiders = 父/母/兄/姉; someone else\'s family = お父さん/お母さん; Japan Oshōgatsu = Jan 1 (年越しそば, 初詣, おせち).'],
    [2, '尊敬(他↑) / 謙譲(自↓) + くれる(自分へ) + 和製英語 (Unit 2)', 'いらっしゃいます/おっしゃる = OTHER; 参ります/申す = SELF; favors TO me = くれる; watch マンション (condo) & コンセント (outlet).'],
    [3, '能(面)・歌舞伎(化粧)・落語(扇子) + のに対して (Unit 3)', 'Lock the 3 stage arts, 5-7-5+季語 haiku, kimono LEFT-over-RIGHT, and ALWAYS put の before に対して after verbs («使うのに対して»).'],
    [4, 'によると(情報源) vs によって(主体/違い) + P波速報 (Unit 4)', 'Source citation = 〜によると; passive creator or variation = 〜によって; 緊急地震速報 warns via P-waves seconds before S-waves!'],
    [5, 'たら(依頼OK) / なら(助言) / と(自然結果のみ) + 温泉マナー (Unit 5)', 'NEVER pair 〜と with 〜てください; wash BEFORE soaking in 温泉; おもてなし = zero tipping; student 掃除 = shared civic care.'],
    [6, '文体統一(です・ます) + もったいない + ローリングストック (Unit 6)', 'Keep articles 100% consistent in です・ます OR だ・である; link もったいない, ゴミ分別, ローリングストック, and やさしい日本語.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-ja-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Apply this anchor during ${JAPANESE_UNITS[unit - 1].shortLabel} interpretive and presentational tasks.`,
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
        id: `ap-ja-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, review the Japanese cultural & pragmatic matrices, and complete ${matchingItems.length} aligned AP Japanese items.`,
      });
    }
  }

  // 8. Study Session Plans (10 — 6 theme sprints + 4 FRQ/exam sprints)
  const studySessionPlans = [
    ...JAPANESE_UNITS.map((u, idx) => ({
      id: `ap-ja-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} — ${u.shortLabel} Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} across all 4 sections and ${u.targetItems} authentic Japanese interpretive MCQs.`,
      steps: [
        `Read all 4 sections of ${chapters[idx].title} and review the 4-node cultural concept diagram.`,
        'Complete all 4 inline AP Japanese knowledge checks before viewing rationales.',
        `Drill ${u.targetItems} unit-aligned comprehension, cultural-perspective, and keigo/grammar items.`,
        'Review the unit quick-reference card and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-ja-session-07',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 7: FRQ 1 Sprint — Text Chat (テキストチャット) & Conditionals Mastery',
      durationMinutes: 45,
      focus: 'Practice 6 timed 90-second interactive Japanese chat turns using natural 〜たら/〜なら, kana/kanji accuracy, and uchi/soto honorifics.',
      steps: [
        'Complete FRQ 1 Workshop (Kyoto trip planning Text Chat with 健太) timing 90 seconds per turn.',
        'Audit 〜たら/〜なら usage, ご家族/お母さん honorifics, and IME kanji accuracy via Playbooks 1 and 5.',
        'Review flashcards 1-8.',
      ],
      sectionIds: [chapters[0].sections[3].id, chapters[4].sections[3].id],
    },
    {
      id: 'ap-ja-session-08',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Session 8: FRQ 2 Sprint — Compare & Contrast Article (比較・対照記事)',
      durationMinutes: 50,
      focus: 'Write a 300–400-character structured Japanese comparison essay covering similarities, contrasts (のに対して/一方で), preference, and consistent style.',
      steps: [
        'Complete FRQ 2 Workshop (旅館 vs. ホテル) under a strict 20-minute timer.',
        'Run a 3-minute audit checking 100% consistent です・ます endings and の before に対して via Playbooks 3 and 6.',
        'Review flashcards 9-16.',
      ],
      sectionIds: [chapters[2].sections[3].id, chapters[5].sections[3].id],
    },
    {
      id: 'ap-ja-session-09',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Session 9: FRQ 3 & 4 Speaking Sprint — Conversation & 2-Min Cultural Presentation',
      durationMinutes: 55,
      focus: 'Rehearse 4 timed 20-second teacher-student conversation turns (Keigo + indirect refusal) and a 2-minute Cultural Perspective Presentation.',
      steps: [
        'Complete FRQ 3 Workshop (Cultural Festival booth with 田中先生) timing 20 seconds per turn.',
        'Complete FRQ 4 Workshop (2-minute presentation on コンビニ or もったいないと防災) after 4 minutes of prep.',
        'Review Playbooks 2 and 6 plus flashcards 17-24.',
      ],
      sectionIds: [chapters[1].sections[2].id, chapters[4].sections[0].id, chapters[5].sections[0].id],
    },
    {
      id: 'ap-ja-session-10',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Session 10: Full 45-MCQ Timed Simulation & 6-Theme Japanese Synthesis',
      durationMinutes: 60,
      focus: 'Simulate cross-theme Japanese reading comprehension, keigo, giving/receiving verbs, charts, and cultural perspectives across all 36 topics.',
      steps: [
        'Complete Practice Form A (45 balanced items across Units 1-6) under timed conditions.',
        'Route any missed items directly to linked sections and remediation playbooks.',
        'Finish with a spaced recall sweep through all 24 flashcards.',
      ],
      sectionIds: chapters.map((c) => c.sections[0].id),
    },
  ];

  // 9. Spaced Review Plans (6)
  const spacedReviewPlans = JAPANESE_UNITS.map((u, idx) => ({
    id: `ap-ja-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-practice ${u.shortLabel} Japanese cultural perspectives, keigo/uchi-soto rules, and grammar patterns at expanding intervals.`,
  }));

  // 10. Unit Review Routes (6)
  const unitReviewRoutes = JAPANESE_UNITS.map((u, idx) => ({
    id: `ap-ja-unit-route-${String(idx + 1).padStart(2, '0')}`,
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
      id: 'ap-ja-ladder-01',
      title: 'Tier 1: Families, Uchi/Soto, Keigo & Giving/Receiving Foundations (Units 1-2)',
      description: 'Lock in 二世帯住宅/お正月, 玄関 & greeting pairs, uchi/soto family terms, 和製英語, Ainu/Okinawa diversity, Keigo, and あげる/くれる/もらう.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[2].id],
    },
    {
      id: 'ap-ja-ladder-02',
      title: 'Tier 2: Aesthetics, Stage Arts, Tech & Voice Grammar (Units 3-4)',
      description: 'Master わび・さび/金継ぎ, 能・歌舞伎・落語, 俳句/浴衣, のに対して comparisons, 新幹線/介護ロボット, 緊急地震速報, and によると vs. によって.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[1].id],
    },
    {
      id: 'ap-ja-ladder-03',
      title: 'Tier 3: Quality of Life, Mottainai Resilience & Presentations (Units 5-6)',
      description: 'Integrate 部活/掃除/和食, 温泉マナー, おもてなし, 〜たら/〜なら Text Chat, 少子高齢化/もったいない, ローリングストック, and やさしい日本語.',
      chapterIds: [chId(5), chId(6)],
      workshopIds: [constructedResponseWorkshops[0].id, constructedResponseWorkshops[3].id],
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
      id: 'ap-ja-form-a',
      title: 'Practice Form A: Balanced 6-Theme AP Japanese 45-MCQ Simulation',
      description: '45 original UTF-8 Japanese items spanning all 6 CED Cultural Themes and 36 topics (1.1-6.6).',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-ja-form-b',
      title: 'Practice Form B: Japanese Cultural Perspectives, Aesthetics & Society 45-MCQ',
      description: '45 original items emphasizing annual rituals, Ainu/Okinawa heritage, wabi-sabi/kintsugi, onsen etiquette, and disaster resilience.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-ja-form-c',
      title: 'Practice Form C: Keigo, Uchi/Soto, Conditionals & Formal Prose 45-MCQ',
      description: '45 original items emphasizing Sonkeigo/Kenjōgo, あげる/くれる/もらう, 〜によると/〜によって, 〜たら/〜なら, and article synthesis.',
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

module.exports = { buildJapaneseStudyLayers };
