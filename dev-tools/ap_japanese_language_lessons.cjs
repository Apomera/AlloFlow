#!/usr/bin/env node
'use strict';

// 6 Chapters (Cultural Themes) x 4 rich sections = 24 sections, 24 balanced inline KCs
// (strictly 0.0% tied-or-longer rate, 0 warningCodes), and 6 concept diagrams + placements
// for AP Japanese Language & Culture Native Learning Library.

const { unitReferences } = require('./ap_japanese_language_blueprint.cjs');

const JAPANESE_CHAPTER_SPECS = [
  // ===================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES =====================
  {
    unit: 1,
    summary: 'Explore evolving Japanese family patterns (核家族・二世帯住宅), parental leave, annual rituals (お正月・お盆), neighborhood associations (町内会), home etiquette, and uchi/soto family terms.',
    objective: 'Interpret authentic Japanese texts about family and community life while accurately distinguishing uchi (in-group) and soto (out-group) politeness.',
    sections: [
      {
        heading: '1.1-1.2 Nuclear Families, 二世帯住宅 & Work-Family Balance (育休)',
        keyTerms: ['核家族 (nuclear family)', '二世帯住宅 (two-gen home)', '共働き (dual-income)', '育児休業 / 育休', '家事分担 (sharing chores)'],
        content: 'Japanese family households have shifted markedly from traditional three-generation extended homes toward urban nuclear families (核家族, kakukazoku) and dual-income couples (共働き世帯, tomobataraki setai), which now outnumber single-earner households. Many families bridge independence and elder/child support through 二世帯住宅 (nisetai jūtaku, two-generation homes with separate kitchens/entrances under one roof) or "soup-distance" living nearby (スープの冷めない距離). To address declining birthrates and support working parents, Japan has expanded 育児休業 (育休, ikukyū—paid parental leave including dedicated paternity leave 産後パパ育休) and workplace initiatives encouraging fathers to share childcare and housework actively.',
        examples: [
          '二世帯住宅: parents and adult children live on separate floors with independent entrances—preserving daily privacy while aiding childcare and elder wellness.',
          '産後パパ育休 (paternity leave): Japanese companies increasingly track and publish male parental-leave uptake to normalize shared parenting.',
          'スープの冷めない距離 ("close enough that soup stays warm"): popular Japanese idiom for living near parents without sacrificing independence.',
        ],
        nonExamples: [
          'Assuming single-income households with stay-at-home mothers still form the majority in Japan today.',
          'Confusing 二世帯住宅 (separate living quarters in one building) with a single shared dorm room.',
          'Assuming Japanese fathers are legally barred from taking paid childcare leave.',
        ],
        misconception: 'Assuming Japanese fathers never take parental leave; recent legal reforms (産後パパ育休) and shifting generational values have sharply raised male parental-leave participation across Japan.',
        dataRows: [
          ['核家族 & 共働き', 'Dual-income nuclear households are now Japan\'s majority', 'Stereotyping Japan solely around 1970s single-earner norms'],
          ['二世帯住宅', 'Separate entrances/kitchens balance privacy & mutual aid', 'Assuming multigenerational homes lack personal privacy'],
          ['育休 (Parental Leave)', 'Paid leave increasingly utilized by both mothers and fathers', 'Claiming paternity leave does not exist in Japan'],
        ],
        retrieval: [
          'What does the Japanese expression スープの冷めない距離 mean, and how does it relate to modern family living?',
          'How do 二世帯住宅 and 産後パパ育休 support dual-income (共働き) Japanese families?',
        ],
        transfer: 'In AP Japanese Compare & Contrast Articles about family life, citing 共働き世帯 and 二世帯住宅 demonstrates up-to-date cultural literacy.',
        check: {
          prompt: '[Unit 1.1 Two-Generation Homes (Nisetai)] 日本で親世帯と子世帯が玄関やキッチンを分けて同じ建物に暮らす「二世帯住宅」の最大の利点は何ですか。',
          choices: [
            'プライバシーと助け合いの両立',
            '建物の電気代と水道代が完全に無料になること',
            '一階から十階までエレベーターなしで登れること',
            '家族が一年中一度も顔を合わせずに暮らせること',
          ],
          answerIndex: 0,
          rationale: '二世帯住宅 (nisetai jūtaku, two-generation houses) provide separate kitchens or entrances to protect daily privacy while keeping parents and grandchildren close for mutual support.',
        },
      },
      {
        heading: '1.3 Annual Family Events (お正月, お盆, 七五三, ひな祭り)',
        keyTerms: ['お正月 (New Year)', 'おせち料理 / お年玉', 'お盆 (Obon)', '七五三 (Shichi-Go-San)', '初詣 (first shrine visit)'],
        content: 'Japanese family calendars pulse with seasonal milestone traditions (年中行事, nenjū gyōji). お正月 (Oshōgatsu, New Year) is Japan\'s most cherished family reunion: cleaning the home (大掃除), eating 年越しそば (New Year\'s Eve buckwheat noodles for long life), making 初詣 (hatsumōde, first shrine/temple visit), sharing symbolic おせち料理 (stacked lacquered bento dishes), and giving children お年玉 (otoshidama, crisp cash gifts in small envelopes). In mid-August, families return to ancestral hometowns (帰省, kisei) for お盆 (Obon) to honor ancestors and dance 盆踊り. Childhood growth is celebrated through ひな祭り (Girls\' Day, March 3), こどもの日 (Children\'s Day, May 5 with carp streamers 鯉のぼり), and 七五三 (Shichi-Go-San in November for ages 3, 5, and 7).',
        examples: [
          'おせち料理 symbolism: black soybeans (黒豆, mame) wish diligent health, shrimp (えび) with curved backs symbolize longevity, and herring roe (数の子) symbolizes prosperity.',
          '年越しそば (toshikoshi soba): thin, long buckwheat noodles eaten on Dec 31 wishing a long life and clean cutting away of the old year\'s hardships.',
          'こどもの日 (May 5): families fly colorful 鯉のぼり (koinobori, carp streamers) inspired by the legend of a carp swimming up a waterfall to become a dragon.',
        ],
        nonExamples: [
          'Confusing お盆 (August ancestral reunion) with お正月 (January 1 New Year celebrations).',
          'Assuming Japan celebrates New Year on the lunar calendar rather than January 1 (since the Meiji era).',
          'Confusing 鯉のぼり (May 5 carp streamers) with ひな人形 (March 3 tiered dolls).',
        ],
        misconception: 'Assuming Japan celebrates New Year on the lunar calendar like China and Korea; Japan adopted the Gregorian calendar in 1873, so お正月 is celebrated nationwide on January 1!',
        dataRows: [
          ['お正月 (Jan 1)', '年越しそば, 初詣, おせち料理, お年玉 family reunion', 'Confusing Gregorian Jan 1 with lunar New Year'],
          ['お盆 (Mid-August)', 'Hometown return (帰省), ancestral respect, 盆踊り', 'Mixing up Obon with spring cherry-blossom viewing'],
          ['ひな祭り / こどもの日 / 七五三', 'Dolls (Mar 3), carp streamers (May 5), ages 3/5/7 (Nov)', 'Swapping March 3 and May 5 cultural symbols'],
        ],
        retrieval: [
          'Name three traditional customs of Japanese お正月 (New Year) and explain the cultural wish behind each.',
          'How do ひな祭り, こどもの日, and 七五三 celebrate children\'s growth across the year?',
        ],
        transfer: 'Knowing exact dates and symbols (Jan 1 お正月, Mar 3 ひな祭り, May 5 鯉のぼり, Aug お盆) unlocks AP Japanese Cultural Presentations and Listening/Reading sets.',
        check: {
          prompt: '[Unit 1.3 New Year Soba (Toshikoshi)] 日本の大みそか（12月31日）に家族で「年越しそば」を食べる習慣には、どのような願いが込められていますか。',
          choices: [
            '細く長い健康と一年の厄を断つ願い',
            '冬休みの宿題を一時間で終わらせる願い',
            '夏祭りの盆踊りを早く開催してほしい願い',
            '来年の桜が十二月に咲くように祈る願い',
          ],
          answerIndex: 0,
          rationale: 'Eating 年越しそば (toshikoshi soba) on December 31 symbolizes wishing for a long, healthy life (like long noodles) and cleanly cutting away the past year\'s troubles (since buckwheat noodles snap easily).',
        },
      },
      {
        heading: '1.4-1.5 Neighborhoods (町内会), Local Festivals (祭り) & Home Etiquette',
        keyTerms: ['町内会 (neighborhood assoc.)', 'お祭り (local festival)', '玄関 (genkan entryway)', 'お土産 (souvenir gift)', '挨拶 (aisatsu greetings)'],
        content: 'Japanese community cohesion grows from everyday neighborhood ties (町内会, chōnaikai)—residents coordinating trash-station upkeep, emergency disaster drills (防災訓練), and vibrant summer お祭り (local festivals with portable shrines 御輿 and drums 太鼓). Inside Japanese homes, clear spatial boundaries and warm greetings express consideration (気配り): removing outdoor shoes at the sunken 玄関 (genkan) and turning toes politely toward the door, saying おじゃまします ("excuse me for intruding") upon entering, bringing a small boxed snack お土産 (omiyage) from one\'s region, and opening/closing meals with いただきます and ごちそうさまでした.',
        examples: [
          '玄関 etiquette: step out of shoes onto the raised wooden floor without letting stockinged feet touch the lower stone entryway, then neatly point shoe toes outward.',
          'Seasonal greetings (挨拶): saying ただいま ("I\'m home") / おかえり ("welcome back") and いってきます / いってらっしゃい anchors daily family warmth.',
          'お土産 culture: travelers bring individually wrapped local snacks (such as Kyoto matcha sweets) back for family, classmates, and coworkers.',
        ],
        nonExamples: [
          'Walking past the 玄関 (genkan) into a tatami room wearing outdoor street sneakers.',
          'Forgetting to say おじゃまします when entering a Japanese friend\'s home.',
          'Confusing ただいま (said by the person arriving home) with おかえり (said by the person welcoming them home).',
        ],
        misconception: 'Swapping paired Japanese household greetings; remember: the person LEAVING says いってきます and RETURNING says ただいま, while the person STAYING HOME replies いってらっしゃい and おかえりなさい!',
        dataRows: [
          ['町内会 (Neighborhood)', 'Organizes local cleanup, disaster drills, and summer festivals', 'Assuming urban Japanese neighborhoods have zero civic ties'],
          ['玄関 & 家訪問', 'Remove shoes cleanly, say おじゃまします, bring お土産', 'Stepping inside with shoes or skipping greetings'],
          ['挨拶ペア (Greeting Pairs)', 'いってきます↔いってらっしゃい | ただいま↔おかえり', 'Reversing speaker and listener roles in greetings'],
        ],
        retrieval: [
          'Give both halves of Japan\'s leaving-home and returning-home greeting pairs.',
          'Explain why removing shoes at the 玄関 and bringing お土産 matter in Japanese home visits.',
        ],
        transfer: 'On AP Japanese Conversations set during a homestay, using おじゃまします, いただきます, and お土産 immediately demonstrates authentic cultural fluency.',
        check: {
          prompt: '[Unit 1.5 Home Entry Greeting (Genkan)] 日本人の友達の家に招かれて玄関から上がるとき、挨拶として最も自然な表現はどれですか。',
          choices: [
            'おじゃまします',
            'いってらっしゃいませ',
            'ごちそうさまでした',
            'おつかれさまでした',
          ],
          answerIndex: 0,
          rationale: 'おじゃまします (ojama shimasu, "excuse me for intruding") is the standard courteous greeting when stepping into someone else\'s home in Japan.',
        },
      },
      {
        heading: '1.6 Uchi/Soto (内と外) & Family Terms (父/母 vs. お父さん/お母さん)',
        keyTerms: ['内と外 (uchi / soto)', '父・母 (my father/mother)', 'お父さん・お母さん', '兄・姉・弟・妹', 'ご主人・奥さん'],
        content: 'One of the highest-yield grammar and cultural rules in AP Japanese is 内と外 (uchi/soto, in-group vs. out-group) applied to family terms. When speaking TO an outsider (such as a teacher, interviewer, or host outside your family) ABOUT your own family members, you MUST use humble plain family terms: 父 (chichi, my father), 母 (haha, my mother), 兄 (ani, my older brother), 姉 (ane, my older sister), 弟 (otōto), 妹 (imōto), 祖父 (sofu), 祖母 (sobo). Conversely, when addressing your own elders directly OR referring politely to SOMEONE ELSE\'S family, use honorific forms: お父さん, お母さん, お兄さん, お姉さん, おじいさん, おばあさん!',
        examples: [
          'To a teacher about YOUR mother: «母は料理が上手です。» (Use humble 母 — NEVER «私のお母さんは...» in formal speech!)',
          'To a friend about THEIR mother: «山田さんのお母さんはお元気ですか。» (Use honorific お母さん for someone else\'s mother!)',
          'Speaking directly TO your own father at home: «お父さん、今日何時に帰る？» (Address your own father respectfully as お父さん!)',
        ],
        nonExamples: [
          'Saying «私の兄さん» or «私のお父さんは会社員です» during a formal AP Japanese interview or article.',
          'Calling a teacher\'s mother «先生の母» instead of «先生のお母様 / お母さん».',
          'Forgetting that 弟さん / 妹さん add さん when politely asking about someone else\'s younger siblings.',
        ],
        misconception: 'Thinking 父 and 母 are cold or disrespectful; using humble 父/母 when introducing your own parents to outsiders is actually the POLITE Japanese norm rooted in uchi/soto humility!',
        dataRows: [
          ['My family (to outsiders)', '父, 母, 兄, 姉, 弟, 妹, 祖父, 祖母 (humble uchi)', 'Using お父さん/お母さん in formal essays about own parents'],
          ['Someone else\'s family', 'お父さん, お母さん, お兄さん, お姉さん, 弟さん, 妹さん', 'Using humble 父/母 for another person\'s parents'],
          ['Direct address at home', 'お父さん, お母さん, おじいちゃん, おばあちゃん', 'Calling your own mom «母» at the breakfast table'],
        ],
        retrieval: [
          'Choose the correct word for: (1) telling a professor about YOUR older sister, and (2) asking a classmate about THEIR older sister.',
          'Why does uchi/soto (内と外) humility govern how Japanese speakers refer to their own relatives?',
        ],
        transfer: 'Double-check every family noun on AP Japanese Text Chat, Conversation, and Compare & Contrast essays: own family to outsiders = 父/母/兄/姉; someone else\'s family = お父さん/お母さん/お兄さん/お姉さん!',
        check: {
          prompt: '[Unit 1.6 Humble Family Terms (Uchi-Soto)] 面接や先生との会話で、自分の母親について話すときに最も適切な呼び方はどれですか。',
          choices: [
            '母（はは）',
            'お母様（おかあさま）',
            '奥様（おくさま）',
            'おばあ様（おばあさま）',
          ],
          answerIndex: 0,
          rationale: 'Under Japanese uchi/soto (内と外) norms, you use the humble in-group term 母 (haha) when referring to your own mother in formal conversation with outsiders like teachers or interviewers.',
        },
      },
    ],
  },

  // ===================== UNIT 2: LANGUAGE & CULTURE ON IDENTITY =====================
  {
    unit: 2,
    summary: 'Study Standard Japanese and regional dialects (方言), the three writing scripts and gairaigo, Ainu and Okinawan heritage, group harmony and indirectness, keigo levels, and proverbs/giving-receiving verbs.',
    objective: 'Analyze how script choices, regional dialects, honorifics (敬語), and indirect pragmatics shape personal and group identity in Japan.',
    sections: [
      {
        heading: '2.1-2.2 Standard Japanese, Dialects (方言) & Three Scripts (かな・漢字・外来語)',
        keyTerms: ['標準語 (Standard Japanese)', '方言 / 関西弁 (dialects)', 'ひらがな・カタカナ・漢字', '外来語 (loanwords)', '和製英語 (wasei-eigo)'],
        content: 'Japanese combines national Standard Japanese (標準語, hyōjungo, based historically on Tokyo speech) with expressive regional dialects (方言, hōgen) such as Kansai-ben (関西弁: «おおきに» thank you, «なんでやねん»), Tohoku-ben, and Hakata-ben, which convey warmth, humor, and hometown pride. In writing, Japanese uniquely weaves THREE scripts into a single sentence: Kanji (漢字) for core lexical stems, Hiragana (ひらがな) for grammatical particles and verb/adjective inflections, and Katakana (カタカナ) for foreign loanwords (外来語, gairaigo), scientific names, emphasis, and sound effects (オノマトペ). Watch out for 和製英語 (wasei-eigo)—Japanese-coined katakana words that differ from English meanings, like マンション (condominium, not giant mansion), スマート (slim/stylish, not necessarily brainy), and アルバイト (part-time job, from German Arbeit)!',
        examples: [
          'Three scripts in one sentence: «わたしは毎日カフェで日本語を勉強します。» (Kanji stems + Hiragana grammar + Katakana カフェ!)',
          '和製英語 traps: マンション = apartment/condo; コンセント = wall electrical outlet; ノートパソコン = laptop; バイキング = buffet!',
          'Dialect warmth: Kansai-ben is celebrated nationwide in comedy (漫才), food culture, and friendly everyday warmth.',
        ],
        nonExamples: [
          'Translating マンション as a billionaire\'s countryside estate rather than a concrete apartment/condo.',
          'Assuming Katakana is only for brand names rather than loanwords, onomatopoeia, and stylistic emphasis.',
          'Assuming Japanese dialects have disappeared under Standard Japanese television.',
        ],
        misconception: 'Translating katakana 和製英語 literally back into English; マンション means condo, コンセント means electrical outlet, and ペットボトル means plastic drink bottle!',
        dataRows: [
          ['3 Scripts Together', '漢字 (meaning stems) + ひらがな (grammar) + カタカナ (loans)', 'Thinking Japanese uses only one script per document'],
          ['和製英語 False Friends', 'マンション=condo, コンセント=outlet, アルバイト=part-time', 'Guessing English dictionary meanings blindly'],
          ['標準語 & 方言', 'Formal/national clarity vs. regional warmth (関西弁, 博多弁)', 'Treating regional dialects as incorrect grammar'],
        ],
        retrieval: [
          'Give the real Japanese meaning of three 和製英語 words: マンション, コンセント, and アルバイト.',
          'Explain the distinct functional roles of ひらがな, カタカナ, and 漢字 inside a single Japanese sentence.',
        ],
        transfer: 'On AP Japanese Reading, whenever you see an unfamiliar Katakana word, sound it out syllabically AND verify whether it is a 和製英語 false friend from context!',
        check: {
          prompt: '[Unit 2.2 Wasei-Eigo Loanwords (Manshon)] 日本語のカタカナ語（和製英語）「マンション」は、日常会話で主にどのような建物を指しますか。',
          choices: [
            '鉄筋コンクリート製の集合住宅',
            '広大な庭園付きの大豪邸の別荘',
            '駅の地下にある大型ショッピング街',
            '地方の温泉地にある伝統的な木造旅館',
          ],
          answerIndex: 0,
          rationale: 'マンション (manshon) is classic 和製英語 (Japanese-coined loanword) referring to a modern reinforced-concrete apartment or condominium building, NOT an enormous estate mansion.',
        },
      },
      {
        heading: '2.3 Regional & Indigenous Heritage (アイヌ文化・沖縄文化) & Multicultural Japan',
        keyTerms: ['アイヌ文化 (Ainu)', 'ウポポイ (Upopoy)', '琉球・沖縄文化 (Okinawa)', '三線 (sanshin)', '多文化社会 (multicultural)'],
        content: 'Japan\'s cultural tapestry extends well beyond Honshu\'s major cities. In northern Hokkaido, the indigenous Ainu people (アイヌ民族) preserve distinctive geometric embroidery, traditional woodcarving, oral epics (ユーカラ), the mouth harp ムックリ, and deep reverence for nature spirits (カムイ)—showcased at the National Ainu Museum Upopoy (ウポポイ). In the far south, Okinawa (former Ryukyu Kingdom, 琉球王国) reflects maritime ties with East and Southeast Asia through red-tiled roofs guarded by シーサー (shisa lion-dogs), the three-stringed 三線 (sanshin), lively エイサー drum dances, and vibrant dyed 紅型 (bingata) textiles. Meanwhile, growing numbers of international residents and multilingual youth enrich modern Japanese neighborhoods.',
        examples: [
          'Ainu worldview: カムイ (kamuy) expresses spiritual gratitude toward animals, rivers, and forests sustaining human life sustainably.',
          'Okinawan identity: distinct Ryukyuan greetings like めんそーれ ("welcome!") and iconic dishes like ゴーヤーチャンプルー highlight subtropical heritage.',
          'National revitalization: museums, language classes, and youth artists actively transmit Ainu and Ryukyuan languages and crafts.',
        ],
        nonExamples: [
          'Describing Japan as 100% culturally and linguistically homogeneous from Hokkaido to Okinawa.',
          'Confusing Ainu heritage (northern Hokkaido) with Ryukyuan/Okinawan heritage (subtropical southern islands).',
          'Assuming indigenous Ainu traditions exist only in ancient history with no living contemporary community.',
        ],
        misconception: 'Treating Japan as completely monocultural; recognizing indigenous Ainu culture in Hokkaido, Ryukyuan heritage in Okinawa, and growing multicultural communities shows sophisticated AP cultural awareness.',
        dataRows: [
          ['アイヌ文化 (Hokkaido)', 'カムイ reverence for nature, ユーカラ epics, ウポポイ museum', 'Assuming Hokkaido has no indigenous cultural heritage'],
          ['沖縄・琉球文化', 'シーサー, 三線, エイサー dance, 紅型 textiles, めんそーれ', 'Conflating Okinawan heritage with mainland Tokyo customs'],
          ['現代の多文化化', 'Rising international residents & bilingual community support', 'Portraying modern Japan as completely homogeneous'],
        ],
        retrieval: [
          'Compare two cultural products or practices of Hokkaido\'s Ainu heritage with two from Okinawa\'s Ryukyuan heritage.',
          'Why does highlighting Ainu and Okinawan traditions strengthen cultural nuance on AP Japanese?',
        ],
        transfer: 'Whenever an AP prompt touches on Japanese regional identity or heritage preservation, naming ウポポイ (Ainu) or 沖縄の三線・エイサー shows standout depth.',
        check: {
          prompt: '[Unit 2.3 Ainu Heritage (Kamuy)] 北海道の先住民族であるアイヌの人々の伝統文化において、自然や動植物に宿る尊い存在を何と呼びますか。',
          choices: [
            'カムイ',
            'シーサー',
            'わびさび',
            'おもてなし',
          ],
          answerIndex: 0,
          rationale: 'In indigenous Ainu culture of Hokkaido, カムイ (kamuy) refers to spiritual beings dwelling in nature, animals, fire, and water—honored with gratitude and sustainable respect.',
        },
      },
      {
        heading: '2.4-2.5 Group Harmony (和), Indirectness & Three Keigo Levels (敬語)',
        keyTerms: ['和 (harmony)', '先輩・後輩 (senpai/kōhai)', '遠回しな断り (indirect refusal)', '尊敬語 (respectful)', '謙譲語 (humble)'],
        content: 'Japanese interpersonal communication prioritizes 和 (wa, social harmony), mutual consideration, and clear vertical/horizontal awareness—exemplified by school and workplace 先輩・後輩 (senpai/kōhai, senior-junior mentorship) and indirect refusals («ちょっと難しいかもしれません» / «その日はちょっと...» instead of a blunt «いいえ、行けません»). Grammatically, social distance is encoded through three Keigo (敬語) layers: 丁寧語 (teineigo, polite です/ます used generally), 尊敬語 (sonkeigo, elevating the OTHER person\'s actions: いらっしゃる, おっしゃる, 召し上がる, なさる), and 謙譲語 (kenjōgo, humbling ONE\'S OWN actions toward a superior: 参る, 申す, いただく, いたす).',
        examples: [
          'Indirect refusal (曖昧な断り): «あ、土曜日はちょっと用事があって...» -> Clearly means "I cannot attend Saturday," softened politely to protect harmony!',
          'Sonkeigo (elevating a teacher): «先生は何時にいらっしゃいますか。» (When will the teacher arrive? — いらっしゃる = honorific 行く/来る/いる!)',
          'Kenjōgo (humbling yourself): «明日、私が先生の研究室へ参ります。» (Tomorrow I will humbly go to the professor\'s office — 参る = humble 行く/来る!)',
        ],
        nonExamples: [
          'Using 尊敬語 (いらっしゃいます) to describe YOUR OWN arrival («私が明日いらっしゃいます» is a major Keigo error!).',
          'Using 謙譲語 (参ります) to ask when a professor will arrive («先生は何時に参りますか» lowers the professor!).',
          'Reading «ちょっと考えておきます» ("I\'ll think it over a bit") as a guaranteed enthusiastic "yes."',
        ],
        misconception: 'Mixing up 尊敬語 (elevates the OTHER person) and 謙譲語 (humbles YOURSELF); always check WHO is the subject of the verb before picking いらっしゃる vs. 参る or おっしゃる vs. 申す!',
        dataRows: [
          ['尊敬語 (Elevate Other)', 'いらっしゃる (go/come/be), おっしゃる (say), 召し上がる (eat)', 'Using 尊敬語 for your own actions'],
          ['謙譲語 (Humble Self)', '参る (go/come), 申す (say), いただく (eat/receive), いたす (do)', 'Using 謙譲語 for a teacher or boss'],
          ['遠回しな断り', '「ちょっと…」「難しいかもしれません」= polite refusal', 'Taking trailing 「ちょっと…」 as "yes"'],
        ],
        retrieval: [
          'Match the Sonkeigo and Kenjōgo pairs for 行く/来る, 言う, and 食べる.',
          'How do you recognize a polite Japanese refusal even when the speaker never says the word いいえ?',
        ],
        transfer: 'On AP Japanese Listening/Reading, whenever a character trails off with «うーん、その日はちょっと…» or «また今度ぜひ…», recognize immediately that they are politely declining!',
        check: {
          prompt: '[Unit 2.5 Respectful Sonkeigo (Ossharu)] 大学教授に「明日の講演会で何を話されますか」と丁寧に尋ねるとき、「言う」の尊敬語として正しい動詞はどれですか。',
          choices: [
            'おっしゃる',
            '申す（もうす）',
            'いただく',
            '参る（まいる）',
          ],
          answerIndex: 0,
          rationale: 'おっしゃる (ossharu) is the respectful Sonkeigo form of 言う used to elevate a superior\'s speech, whereas 申す (mōsu) is humble Kenjōgo used for oneself.',
        },
      },
      {
        heading: '2.6 Proverbs (ことわざ), Yojijukugo & Giving/Receiving (あげる/くれる/もらう)',
        keyTerms: ['七転び八起き (perseverance)', '一石二鳥 (two birds)', '郷に入っては郷に従え', 'あげる / くれる / もらう', '〜てあげる / 〜てくれる / 〜てもらう'],
        content: 'Japanese cultural wisdom shines through vivid proverbs (ことわざ, kotowaza) and four-kanji compounds (四字熟語): 七転び八起き (nanakorobi yaoki, fall seven times, rise eight—resilience), 郷に入っては郷に従え (when in Rome, follow local ways), 猿も木から落ちる (even monkeys fall from trees—experts make mistakes), and 一石二鳥 (isseki nichō, one stone, two birds). Grammatically, AP Japanese heavily tests directionality of giving and receiving: あげる (I/in-group give to outsider), くれる (outsider gives to ME/my in-group—NEVER use あげる when someone gives to you!), and もらう (receiver receives from giver). Attached to 〜て verbs, 〜てくれる expresses heartfelt gratitude for a favor done for you («友達が駅まで迎えに来てくれました»).',
        examples: [
          'Direction rule: «ホストマザーが私にお弁当を作ってくれました。» (Outsider did a favor for ME -> MUST be 〜てくれました, NEVER 〜てあげました!)',
          'Receiving perspective: «私は先輩に漢字の書き方を教えてもらいました。» (I received the favor of being taught kanji by my senpai!)',
          '七転び八起き: encouraging a friend after a tough club tournament—keep getting up with resilient spirit.',
        ],
        nonExamples: [
          'Saying «先生が私に本をあげました» instead of «先生が私に本をくださいました / くれました».',
          'Using 〜てあげます casually to a teacher or elder («先生、荷物を持ってあげましょうか» sounds condescending; use «お持ちしましょうか»!).',
          'Confusing 猿も木から落ちる ("even experts slip up") with giving up permanently.',
        ],
        misconception: 'Using 〜てあげます when offering help to a teacher or superior; 〜てあげる carries a subtle "doing a favor downward" nuance—use 〜ましょうか or humble お〜しましょうか with superiors!',
        dataRows: [
          ['くれる / 〜てくれる', 'Someone gives/does a favor FOR ME or my in-group', 'Using あげる when someone gives to you'],
          ['もらう / 〜てもらう', 'Subject receives an item or favor FROM someone (に)', 'Forgetting particle に marks the giver'],
          ['ことわざ & 四字熟語', '七転び八起き (resilience), 一石二鳥 (double benefit)', 'Translating proverbs strictly literally'],
        ],
        retrieval: [
          'Explain why «先生が私に辞書をあげました» is ungrammatical in Japanese and correct it politely.',
          'State the figurative meaning of 猿も木から落ちる and 七転び八起き.',
        ],
        transfer: 'On AP Japanese Reading/Grammar items, ALWAYS draw a quick mental arrow for あげる (outward from me) vs. くれる (inward to me) vs. もらう (subject receives from に)!',
        check: {
          prompt: '[Unit 2.6 Giving-Receiving Direction (Kureru)] 「昨日、ホストファミリーのお母さんが私のために温かい味噌汁を作って＿＿＿。」空欄に入る最も自然な表現はどれですか。',
          choices: [
            'くれました',
            'あげました',
            'やりました',
            'さしあげました',
          ],
          answerIndex: 0,
          rationale: 'When someone else performs a kind action directed toward the speaker (私のために), Japanese requires 〜てくれる (くれました) to express direction toward the in-group and warm gratitude.',
        },
      },
    ],
  },

  // ===================== UNIT 3: INFLUENCES OF BEAUTY AND ART =====================
  {
    unit: 3,
    summary: 'Examine Japanese aesthetic philosophies (わび・さび, 物の哀れ), traditional arts (茶道・華道・金継ぎ), classical theater (歌舞伎・能・落語), haiku and anime/manga, traditional/modern architecture, and comparison grammar.',
    objective: 'Interpret Japanese aesthetic values across classical arts and contemporary pop culture while writing balanced compare-and-contrast analysis.',
    sections: [
      {
        heading: '3.1-3.2 Wabi-Sabi, Mono no Aware, Tea Ceremony (茶道) & Kintsugi (金継ぎ)',
        keyTerms: ['わび・さび (wabi-sabi)', '物の哀れ (mono no aware)', '茶道 / 一期一会', '華道 / 生け花', '金継ぎ (kintsugi)'],
        content: 'Japanese aesthetics famously find profound beauty in imperfection, impermanence, and quiet simplicity. わび・さび (wabi-sabi) cherishes rustic restraint, weathered natural textures, and asymmetric hand-thrown tea bowls over flashy perfection. 物の哀れ (mono no aware) captures tender empathy for fleeting beauty—exemplified by short-lived spring cherry blossoms (桜, sakura) enjoyed during 花見 (hanami). These values come alive in 茶道 (sadō, the Way of Tea, guided by 一期一会 ichigo ichie—"one lifetime, one unrepeatable encounter"), 華道/生け花 (ikebana, sculpting empty space and asymmetry with branches), and 金継ぎ (kintsugi, mending cracked pottery with lacquer dusted in gold so scars become part of the vessel\'s honored history rather than hidden flaws).',
        examples: [
          '一期一会 (ichigo ichie): reminding tea host and guests to treasure every single gathering with wholehearted care because that exact moment will never recur.',
          '金継ぎ (kintsugi): repairing a broken ceramic bowl with golden lacquer seams celebrates resilience, repair, and sustainable care instead of throwing it away.',
          '桜 & 物の哀れ: cherry blossoms bloom intensely for only a week before drifting away like snow, heightening gratitude for each fleeting spring.',
        ],
        nonExamples: [
          'Equating わび・さび with gilded palace luxury and symmetrical marble opulence.',
          'Throwing away a cherished cracked bowl rather than honoring repair as in 金継ぎ.',
          'Viewing 茶道 solely as a quick caffeine break rather than mindful hospitality and aesthetics.',
        ],
        misconception: 'Thinking 金継ぎ tries to hide breaks invisibly; on the contrary, 金継ぎ highlights the mended seams in luminous gold to honor imperfection and the object\'s lived journey!',
        dataRows: [
          ['わび・さび', 'Beauty in rustic simplicity, asymmetry, and natural patina', 'Equating with glossy symmetrical luxury'],
          ['一期一会 (茶道)', 'Treasuring each unique meeting with wholehearted presence', 'Treating tea ceremony as casual fast refreshment'],
          ['金継ぎ (Kintsugi)', 'Mending cracked ceramics with gold lacquer to honor history', 'Assuming cracks must be hidden or discarded'],
        ],
        retrieval: [
          'How do わび・さび and 金継ぎ challenge modern throwaway consumer perfectionism?',
          'Explain the link between 一期一会 and the spirit of Japanese 茶道 (tea ceremony).',
        ],
        transfer: 'Pairing 金継ぎ or わび・さび with modern sustainability (もったいない) makes a brilliantly cohesive AP Japanese Cultural Perspective Presentation!',
        check: {
          prompt: '[Unit 3.2 Golden Pottery Repair (Kintsugi)] 割れた陶器を漆と金粉で丁寧に修復し、傷跡を新たな美しさとして生かす日本の伝統技法は何と呼ばれますか。',
          choices: [
            '金継ぎ（きんつぎ）',
            '盆踊り（ぼんおどり）',
            '初詣（はつもうで）',
            '花見（はなみ）',
          ],
          answerIndex: 0,
          rationale: '金継ぎ (kintsugi, "golden joinery") repairs broken pottery with urushi lacquer and gold powder, celebrating imperfections and object longevity in harmony with wabi-sabi.',
        },
      },
      {
        heading: '3.3 Classical Performing Arts (歌舞伎, 能, 落語) & Instruments (琴/三味線)',
        keyTerms: ['歌舞伎 (Kabuki)', '能 (Noh)', '落語 (Rakugo)', '琴・三味線・尺八', '伝統芸能 (traditional arts)'],
        content: 'Japan sustains centuries-old living stage arts alongside modern theater. 能 (Noh, 14th century) features slow, meditative movement, wooden masks (能面), minimal cypress stages, and subtle yūgen (幽玄, mysterious depth). 歌舞伎 (Kabuki, Edo period) dazzles with vibrant costumes, dramatic stylized poses (見得, mie), bold 隈取 (kumadori) makeup, revolving stages (回り舞台), and the 花道 (hanamichi) walkway extending right through the audience. 落語 (Rakugo) showcases a lone seated storyteller wearing kimono who uses ONLY a folding fan (扇子) and hand towel (手ぬぐい) to play multiple comic characters—turning the fan into chopsticks, a letter, or a pipe! Traditional music centers on the 13-string 琴 (koto), 3-string 三味線 (shamisen), bamboo 尺八 (shakuhachi), and thunderous 和太鼓 (taiko drums).',
        examples: [
          '落語 minimalism: by turning their head slightly left or right and shifting voice pitch, one storyteller brings an entire Edo neighborhood to hilarious life.',
          '歌舞伎 innovations: Edo-period Kabuki invented the revolving stage (回り舞台) and trapdoors decades before European theaters, and modern Kabuki even adapts popular manga/anime stories!',
          '和太鼓 (taiko) clubs: high school and university taiko ensembles energize school festivals and international cultural tours.',
        ],
        nonExamples: [
          'Assuming 能 (Noh) uses flashy neon costumes and rapid slapstick comedy like 落語.',
          'Expecting a 落語 performer to stand up and use elaborate theatrical scenery instead of one cushion (座布団), fan, and towel.',
          'Confusing 歌舞伎 (lively Edo drama with makeup) with 能 (restrained medieval masked drama).',
        ],
        misconception: 'Confusing 能 (Noh) and 歌舞伎 (Kabuki); remember: 能 = solemn medieval wooden masks (能面) & slow restraint, whereas 歌舞伎 = vibrant Edo makeup (隈取), bold 見得 poses, and dynamic stagecraft!',
        dataRows: [
          ['能 (Noh)', 'Restrained meditative drama with carved wooden masks (能面)', 'Confusing with lively Edo Kabuki makeup'],
          ['歌舞伎 (Kabuki)', 'Vibrant costumes, 隈取 makeup, 花道 walkway, bold 見得', 'Assuming Kabuki never adapts modern themes'],
          ['落語 (Rakugo)', 'Solo seated comic storytelling with just a fan & towel', 'Expecting large casts and elaborate scenery'],
        ],
        retrieval: [
          'Contrast three visual or stylistic differences between 能 (Noh) and 歌舞伎 (Kabuki).',
          'What two simple props does a 落語 (Rakugo) storyteller use, and how do they portray multiple characters?',
        ],
        transfer: 'Knowing the exact contrasts between 能, 歌舞伎, and 落語 equips you for both Reading/Listening sets and Compare & Contrast Articles on traditional vs. modern entertainment!',
        check: {
          prompt: '[Unit 3.3 Solo Comic Theater (Rakugo)] 着物を着て座布団に座り、扇子と手ぬぐいだけを使って一人で何役も演じ分ける日本の伝統的な話芸はどれですか。',
          choices: [
            '落語（らくご）',
            '茶道（さどう）',
            '生け花（いけばな）',
            '和太鼓（わだいこ）',
          ],
          answerIndex: 0,
          rationale: '落語 (rakugo) is traditional Japanese seated solo comic storytelling where one performer uses only a folding fan (扇子) and hand towel (手ぬぐい) to enact multiple characters.',
        },
      },
      {
        heading: '3.4-3.5 Haiku (俳句), Anime/Manga, Traditional Homes (和室) & Kimono',
        keyTerms: ['俳句 (5-7-5 & 季語)', '漫画・アニメ', '和室・畳・障子', '着物・浴衣 (kimono/yukata)', '現代建築 (architecture)'],
        content: 'Japanese literary and material aesthetics bridge timeless poetic form with contemporary global creativity. 俳句 (haiku)—the world\'s shortest poetic form in strict 5-7-5 morae—includes a 季語 (kigo, seasonal word such as 桜 spring, 蝉 cicada summer, 月 autumn, 雪 winter) to freeze one vivid sensory instant. Today, Japanese 漫画 (manga) and アニメ (anime) draw on rich narrative depth, ecological themes, and everyday humanism to engage global fans and inspire Japanese language study worldwide. In architecture and dress, traditional 和室 (washitsu rooms) use woven rush 畳 (tatami mats), sliding 障子 (shōji paper screens) diffusing soft light, and versatile futons, while people enjoy formal 着物 (kimono) at Coming-of-Age Day (成人式) and breezy cotton 浴衣 (yukata) at summer fireworks festivals (花火大会).',
        examples: [
          '俳句 5-7-5 + 季語: Bashō\'s classic «古池や / 蛙飛び込む / 水の音» (5-7-5; 蛙 frog = spring kigo) captures stillness broken by a single splash.',
          '浴衣 vs. 着物: lightweight cotton 浴衣 (yukata) are worn casually at summer festivals and hot-spring inns, whereas silk 着物 mark formal milestones like 成人式 and weddings.',
          '和室 flexibility: rolling up a futon in the morning turns a bedroom effortlessly into a living or study room—maximizing compact urban space!',
        ],
        nonExamples: [
          'Forgetting that classical 俳句 requires a 季語 (seasonal word) in addition to the 5-7-5 syllable rhythm.',
          'Thinking Japanese anime and manga are made exclusively for young children rather than spanning every age and genre.',
          'Wearing a kimono or yukata folded RIGHT side over LEFT (right-over-left is reserved strictly for funerals; living wearers ALWAYS fold LEFT over RIGHT!).',
        ],
        misconception: 'Folding a yukata or kimono right-over-left; ALWAYS wrap the LEFT side over the RIGHT (右前, migimae—like the letter "y") because right-over-left is used exclusively for dressing the deceased!',
        dataRows: [
          ['俳句 (Haiku)', '5-7-5 morae + mandatory 季語 (seasonal word)', 'Ignoring 季語 seasonal anchoring'],
          ['着物 vs. 浴衣', 'Formal silk milestones vs. casual cotton summer/onsen wear', 'Folding right-over-left (funeral taboo!)'],
          ['和室 (畳・障子)', 'Multi-purpose space with tatami aroma & soft natural light', 'Assuming every modern Japanese home lacks beds/chairs'],
        ],
        retrieval: [
          'What two structural rules define traditional Japanese 俳句 (haiku)?',
          'Contrast when Japanese people typically wear 浴衣 (yukata) versus formal 着物 (kimono), and state the collar-folding rule.',
        ],
        transfer: 'Comparing traditional arts (俳句 / 歌舞伎) with modern pop culture (アニメ / 漫画) is a classic AP Japanese Compare & Contrast Article prompt—note BOTH differences AND shared themes like seasonal beauty!',
        check: {
          prompt: '[Unit 3.4 Classical Haiku Rules (Kigo)] 日本の伝統的な定型詩「俳句」の基本ルールとして、5・7・5の音数に加えて原則として入れなければならない要素は何ですか。',
          choices: [
            '季節を表す言葉（季語）',
            'カタカナの外来語を三つ以上',
            'すべての行末の完全な英語の韻',
            '登場人物の詳しい生年月日情報',
          ],
          answerIndex: 0,
          rationale: 'Classical Japanese haiku (俳句) combines a 5-7-5 mora structure with a 季語 (kigo, seasonal reference word) that grounds the poem vividly in spring, summer, autumn, or winter.',
        },
      },
      {
        heading: '3.6 Aesthetic Evaluation & Compare-Contrast Grammar (一方で, に対して, 共通点)',
        keyTerms: ['〜に対して (whereas)', '一方で (on the other hand)', '共通点・相違点', '〜だけでなく〜も', '〜と言える (can be said)'],
        content: 'AP Japanese FRQ 2 (Compare & Contrast Article) and Reading passages hinge on crisp comparative and evaluative grammar. Contrast two subjects cleanly with Aに対してB ("in contrast to A, B...": «伝統的な和室は畳を使うのに対して、洋室はフローリングが多い») or 一方で ("on the other hand": «紙の漫画には手触りの良さがある。一方で、電子書籍は持ち運びに便利だ»). Highlight shared ground with 共通点 (kyōtsūten, similarities) and どちらも〜 ("both..."), build cumulative emphasis with 〜だけでなく〜も ("not only...but also..."), and offer poised objective evaluations using 〜と言える ("it can be said that...") or 〜という良さがある ("has the merit of...").',
        examples: [
          'Paired contrast: «歌舞伎が華やかな衣装や化粧で魅せるのに対して、能は静かな動きと能面で深い余韻を表現する。»',
          'Shared bridge: «どちらも日本の長い歴史の中で磨かれてきたという共通点がある。»',
          'Nuanced conclusion: «伝統を守りつつ現代の感性を取り入れることで、日本の芸術は世界へ広がっていると言える。»',
        ],
        nonExamples: [
          'Writing a Compare & Contrast Article that describes Topic A for 10 lines and barely mentions Topic B without stating a similarity OR personal preference.',
          'Using casual spoken fillers («なんか〜じゃん») inside a formal Compare & Contrast Article.',
          'Forgetting the nominalizer の before に対して when contrasting two verb/adjective clauses («使うのに対して», NOT «使うに対して»).',
        ],
        misconception: 'Writing «使うに対して» without nominalizer の; when contrasting two clauses with に対して, insert の after plain verbs/i-adjectives («使うのに対して», «静かなのに対して»)!',
        dataRows: [
          ['Aのに対して、B', 'Contrasts two distinct practices or features sharply', 'Omitting nominalizer の after verbs'],
          ['共通点 & どちらも', 'Unites both subjects around shared cultural values', 'Listing only differences with zero synthesis'],
          ['一方で & と言える', 'Balances pros/cons and delivers poised essay conclusions', 'Using abrupt casual speech in formal articles'],
        ],
        retrieval: [
          'Write one Japanese sentence contrasting 着物 and 浴衣 using 〜のに対して, and one linking them using どちらも.',
          'What four sections guarantee top structure in an AP Japanese Compare & Contrast Article?',
        ],
        transfer: 'Use the 4-paragraph Compare & Contrast blueprint every time: Intro -> Similarity (共通点) -> Differences (一方で / に対して) -> Personal Preference & Conclusion (私は〜の方が好きだ / と言える)!',
        check: {
          prompt: '[Unit 3.6 Contrastive Connector (Ni Taishite)] 「能は静かで落ち着いた動きを重視する＿＿＿、歌舞伎は華やかな衣装や力強い表現が特徴だ。」対比を表すのに最も適切な接続表現はどれですか。',
          choices: [
            'のに対して',
            'のおかげで（理由）',
            'ためだけに',
            'ばかりか',
          ],
          answerIndex: 0,
          rationale: '〜のに対して (no ni taishite, "whereas / in contrast to") cleanly contrasts Noh\'s quiet restraint with Kabuki\'s vibrant spectacle while properly attaching の to the plain verb 重視する.',
        },
      },
    ],
  },

  // ===================== UNIT 4: SCIENCE AND TECHNOLOGY =====================
  {
    unit: 4,
    summary: 'Examine the Shinkansen and IC transit cards, care robotics for an aging workforce, earthquake early warning and seismic design, DX/LINE/cashless life, JAXA and AI ethics, and passive/causative grammar.',
    objective: 'Analyze how Japanese engineering, disaster technology, robotics, and digital life interact with human safety and social needs.',
    sections: [
      {
        heading: '4.1-4.2 Shinkansen (新幹線), IC Cards & Care Robotics (介護ロボット)',
        keyTerms: ['新幹線 (Shinkansen)', 'ICカード (Suica/PASMO)', '定時運行 (punctuality)', '介護ロボット (care robot)', '人手不足 (labor shortage)'],
        content: 'Japan\'s reputation for human-centered engineering shines in both rail transit and robotics. Since 1964, the Shinkansen (新幹線) bullet-train network has carried billions of riders with legendary punctuality (average delay under one minute), whisper-quiet comfort, and automatic earthquake braking—paired seamlessly in cities with tap-and-go IC cards (Suica, PASMO, ICOCA) working on trains, buses, and convenience stores alike. Simultaneously, facing severe labor shortages (人手不足) in an aging society, Japanese engineers develop 介護ロボット (kaigo robotto, caregiving assistance robots)—wearable power-assist suits protecting nurses\' backs when lifting patients, and gentle companion robots like PARO easing loneliness in eldercare homes.',
        examples: [
          '7-minute miracle (7分間の奇跡): Tokyo Station Shinkansen cleaning teams sanitize an entire 16-car train in seven minutes with courteous choreography before the next departure.',
          'Care robotics goal: assisting human caregivers with heavy lifting and overnight monitoring so staff have MORE time for warm human conversation—not replacing empathy.',
          'IC card versatility: one tap pays subway fare, buys water at a vending machine, and settles a convenience-store snack instantly.',
        ],
        nonExamples: [
          'Claiming care robots aim to replace all human nurses and eliminate emotional warmth in eldercare.',
          'Assuming Shinkansen trains ignore earthquake risks rather than using early-seismic automatic brakes (UrEDAS).',
          'Assuming Suica/PASMO cards work strictly on a single train line and nowhere else.',
        ],
        misconception: 'Assuming Japanese care robots replace human warmth; Japanese eldercare philosophy designs robots specifically to relieve physical strain (lifting/monitoring) so human caregivers can give richer emotional care.',
        dataRows: [
          ['新幹線 (Shinkansen)', 'High speed + sub-minute punctuality + seismic braking', 'Ignoring safety systems behind rail speed'],
          ['ICカード (Suica等)', 'Tap-and-go transit plus vending & konbini convenience', 'Treating transit cards as single-line paper tickets'],
          ['介護ロボット', 'Relieves physical strain & aids labor shortages alongside humans', 'Assuming robots eliminate human caregivers'],
        ],
        retrieval: [
          'How do wearable assist suits and companion robots support BOTH caregivers and elderly residents in Japan?',
          'Name two reasons the Shinkansen has maintained an extraordinary safety and punctuality record since 1964.',
        ],
        transfer: 'Connecting Unit 4 robotics (介護ロボット) directly to Unit 6 demographic aging (少子高齢化・人手不足) shows impressive cross-theme AP synthesis!',
        check: {
          prompt: '[Unit 4.2 Eldercare Robotics (Kaigo)] 日本の高齢者施設で導入が進む「介護ロボット」やアシストスーツの最も重要な目的は何ですか。',
          choices: [
            '介護職員の身体的負担を軽減すること',
            '人間の看護師や医師を全員解雇すること',
            '高齢者に毎日プログラミングを教えること',
            '施設の暖房や照明をすべて手動に変えること',
          ],
          answerIndex: 0,
          rationale: 'Care robots and wearable assist suits (介護ロボット・アシストスーツ) ease heavy lifting strain on caregivers amidst labor shortages (人手不足), freeing staff for warm personal care.',
        },
      },
      {
        heading: '4.3 Earthquake Early Warning (緊急地震速報) & Seismic Engineering (免震)',
        keyTerms: ['緊急地震速報 (EEW)', '免震・耐震 (seismic)', '津波避難 (tsunami)', 'ハザードマップ', '防災技術 (disaster tech)'],
        content: 'Situated along the Pacific Ring of Fire, Japan leads the world in earthquake and tsunami technology. The Japan Meteorological Agency\'s 緊急地震速報 (Kinkyū Jishin Sokuhō, Earthquake Early Warning) detects fast initial P-waves seconds before destructive S-waves arrive—broadcasting instant phone alerts, halting Shinkansen trains, pausing elevators at the nearest floor, and giving students crucial seconds to shelter under desks. Modern skyscrapers and historic preservations alike employ 耐震 (reinforced strength), 制震 (vibration dampers), and 免震 (base isolation bearings absorbing ground motion), complemented by neighborhood ハザードマップ (hazard maps) and multilingual disaster apps for international residents.',
        examples: [
          'P-wave vs. S-wave physics: detecting rapid primary P-waves near the epicenter transmits electronic alerts faster than slower, stronger shaking S-waves travel.',
          '免震 (menshin, base isolation): rubber-and-steel bearings beneath a building decouple it from violent ground sway so interiors stay remarkably steady.',
          'Inclusive alerts: multilingual disaster apps (like Safety Tips) broadcast earthquake and tsunami instructions in Japanese, English, Chinese, Korean, and Easy Japanese (やさしい日本語).',
        ],
        nonExamples: [
          'Thinking 緊急地震速報 can predict earthquakes weeks in advance (it issues rapid alerts seconds AFTER rupture begins, before main shaking arrives!).',
          'Assuming tall Japanese towers collapse easily rather than flexing safely via dampers and base isolation.',
          'Forgetting international tourists and residents when planning multilingual disaster alerts.',
        ],
        misconception: 'Thinking Japan\'s Earthquake Early Warning predicts quakes days ahead; scientifically, it detects initial P-waves immediately after an earthquake begins to deliver life-saving seconds of warning before S-wave shaking arrives!',
        dataRows: [
          ['緊急地震速報 (EEW)', 'Seconds of advance alert between P-waves and S-waves', 'Confusing rapid P-wave warning with multi-day prediction'],
          ['免震構造 (Base Isolation)', 'Bearings absorb seismic energy so towers sway safely', 'Assuming rigid brittle concrete is safer than flexible engineering'],
          ['やさしい日本語防災', 'Clear multilingual alerts protect all residents & tourists', 'Broadcasting emergency notices only in dense kanji'],
        ],
        retrieval: [
          'Explain the scientific difference between earthquake "prediction" days ahead and Japan\'s 緊急地震速報.',
          'How does 免震 (base-isolation) engineering protect skyscrapers during major tremors?',
        ],
        transfer: 'Pairing disaster engineering (Unit 4: 緊急地震速報・免震) with community readiness (Unit 6: 防災訓練・防災バッグ) builds airtight answers across multiple themes.',
        check: {
          prompt: '[Unit 4.3 Earthquake Alerts (P-Wave EEW)] 日本の「緊急地震速報」が大きな揺れの直前に携帯電話や新幹線へ警報を届けられる科学的な仕組みはどれですか。',
          choices: [
            '初期の速い揺れを検知し本震前に知らせる',
            '一か月前の天気予報から地震の日時を予言する',
            '人工衛星で地下の岩盤を完全に固定してしまう',
            '海の水温を測って必ず一週間前に警報を出す',
          ],
          answerIndex: 0,
          rationale: 'Earthquake Early Warning (緊急地震速報) detects rapid initial P-waves near the epicenter and transmits electronic alerts seconds before slower, stronger S-wave shaking arrives.',
        },
      },
      {
        heading: '4.4-4.5 Digitalization (DX), LINE, JAXA Space Science & AI Ethics',
        keyTerms: ['デジタル化 / DX', 'キャッシュレス決済', 'LINE (messaging)', 'JAXA (space agency)', 'AI倫理 (AI ethics)'],
        content: 'Contemporary Japan balances beloved analog traditions (such as personal seals 印鑑/ハンコ and paper notebooks) with accelerating digital transformation (DX, デジタルトランスフォーメーション). Everyday communication among families, school clubs, and coworkers centers on LINE messaging, while QR and IC card キャッシュレス決済 (cashless payments) have surged alongside preserved cash options. In frontier science, Japan\'s space agency JAXA earned global acclaim for the Hayabusa2 (はやぶさ2) asteroid sample-return mission and lunar lander SLIM, while researchers advance regenerative medicine (iPS cells, iPS細胞), hydrogen/solar energy, and human-centered AI guidelines protecting copyright, student critical thinking, and privacy.',
        examples: [
          'Hayabusa2 (はやぶさ2): JAXA spacecraft landed on asteroid Ryugu and returned pristine asteroid samples safely to Earth, illuminating solar-system origins.',
          'iPS cells (iPS細胞): Nobel laureate Shinya Yamanaka\'s breakthrough opened new horizons for regenerative medicine and personalized drug testing.',
          'DX & 脱ハンコ (moving beyond physical seals): municipalities and companies digitize forms online while preserving ceremonial seals for personal milestones.',
        ],
        nonExamples: [
          'Assuming Japan is either purely futuristic sci-fi OR completely anti-digital (modern Japan blends both analog craft and high-tech!).',
          'Claiming cash has disappeared completely from Japanese shrines, ramen shops, or rural markets.',
          'Ignoring copyright and academic-integrity debates surrounding generative AI in Japanese schools.',
        ],
        misconception: 'Stereotyping Japan as either 100% cyberpunk robots or 100% fax machines; modern Japan thoughtfully blends digital convenience (LINE, IC cards, JAXA) with valued tactile traditions.',
        dataRows: [
          ['DX & キャッシュレス', 'Expanding IC/QR payments and digital forms alongside cash', 'Stereotyping Japan as all-cash or all-cyberpunk'],
          ['JAXA & iPS細胞', 'Hayabusa2 asteroid return & Nobel regenerative medicine', 'Overlooking Japan\'s global basic-science leadership'],
          ['AIと教育倫理', 'Supports language/research while safeguarding originality', 'Treating generative AI as error-free authorship'],
        ],
        retrieval: [
          'Cite two landmark Japanese scientific achievements (such as はやぶさ2 or iPS細胞) and explain their global impact.',
          'How does modern Japan balance digital transformation (DX) with valued analog habits?',
        ],
        transfer: 'Mentioning real-world Japanese science icons (はやぶさ2, iPS細胞, 介護ロボット) gives Unit 4 speaking and writing responses immediate authenticity.',
        check: {
          prompt: '[Unit 4.5 JAXA Asteroid Mission (Hayabusa2)] 日本の宇宙航空研究開発機構（JAXA）の探査機「はやぶさ2」が世界で高く評価された歴史的な成果は何ですか。',
          choices: [
            '小惑星から試料を採取し地球へ持ち帰った',
            '火星に一万人が住める大型都市を建設した',
            '太陽の表面に初めて有人宇宙船を着陸させた',
            '太平洋の海底から古代の陶器を引き揚げた',
          ],
          answerIndex: 0,
          rationale: 'JAXA\'s Hayabusa2 (はやぶさ2) successfully touched down on asteroid Ryugu, collected subsurface samples, and returned the capsule safely to Earth for global scientific study.',
        },
      },
      {
        heading: '4.6 Schedules/Charts, Passive (受身) & Causative (使役) Grammar',
        keyTerms: ['受身形 (passive)', '使役形 (causative)', '使役受身 (made to)', '〜によって (by / depending on)', '〜によると (according to)'],
        content: 'Scientific briefs, transit notices, and news passages in AP Japanese rely heavily on passive (受身, ukemi), causative (使役, shieki), and source-attribution grammar. Distinguish two easily confused particles: 〜によると ("according to [source]": «気象庁の発表によると、明日は大雨が降るそうだ») versus 〜によって ("by [agent of formal passive]" OR "depending on": «このロボットは日本の大学によって開発された» / «地域によってゴミの分別ルールが違う»). For verb voices, passive 〜られる marks what happened to the subject (開発された = was developed), causative 〜させる expresses making/letting someone act (参加させる = let/make participate), and causative-passive 〜させられる expresses being made/forced to do something reluctantly!',
        examples: [
          '〜によると (Source): «最新の調査によると、キャッシュレス決済の利用率が年々上がっている。» ("According to the latest survey...")',
          '〜によって (2 meanings!): (1) Formal passive agent («山中教授によって発見された» = discovered BY Prof. Yamanaka); (2) Variation («人によって意見が違う» = varies DEPENDING ON the person).',
          'Causative-passive nuance: «子供のころ、母に毎日ピアノを練習させられた。» (I was made to practice piano every day by my mother!)',
        ],
        nonExamples: [
          'Writing «新聞によって、明日は雨だそうです» when citing a news source (MUST be 新聞によると!).',
          'Confusing passive 食べられた ("was eaten") with causative 食べさせた ("made/let eat").',
          'Assuming 〜によって always means "because of" when «季節によって» means "depending on the season."',
        ],
        misconception: 'Confusing 〜によると ("according to a report/source") with 〜によって ("by [creator/cause] / depending on"); lock in: news/survey citation ALWAYS takes 〜によると!',
        dataRows: [
          ['〜によると', 'Cites an information source ("according to...")', 'Swapping with 〜によって for news citations'],
          ['〜によって', 'Passive creator ("invented by") OR "depending on"', 'Reading only one of its two core meanings'],
          ['受身 vs. 使役', '〜られる (passive: was done) vs. 〜させる (make/let do)', 'Mixing up who acts and who receives the action'],
        ],
        retrieval: [
          'Distinguish the exact meaning of 〜によると and both uses of 〜によって with one short Japanese sentence each.',
          'Transform 開発する (develop) into past passive ("was developed by") and explain the required agent particle.',
        ],
        transfer: 'In AP Japanese chart/news MCQs, scan immediately for 〜によると (source attribution) and 〜によって (agent/variation)—they unlock sentence structure in seconds!',
        check: {
          prompt: '[Unit 4.6 Source Citation (Ni Yoru To)] 「最新のアンケート調査＿＿＿、高校生の八割以上が通学にICカードを利用していることが分かった。」情報源を示す適切な表現はどれですか。',
          choices: [
            'によると',
            'にもかかわらず',
            'のおかげで（良い理由）',
            'のかわりに',
          ],
          answerIndex: 0,
          rationale: '〜によると (ni yoru to, "according to...") introduces the cited source of statistics, news, or survey findings cleanly in Japanese informational prose.',
        },
      },
    ],
  },

  // ===================== UNIT 5: QUALITY OF LIFE =====================
  {
    unit: 5,
    summary: 'Examine Japanese school life and club culture (部活動), Washoku and bento/konbini convenience, onsen wellness and healthcare, work-style reform (働き方改革), omotenashi hospitality, and conditional/chat grammar.',
    objective: 'Evaluate everyday well-being, education, foodways, and hospitality in Japan while using natural Text-Chat and conditional grammar.',
    sections: [
      {
        heading: '5.1-5.2 School Life (部活動・掃除), Washoku (和食) & Bento/Konbini Culture',
        keyTerms: ['部活動 (school clubs)', '当番・掃除 (student cleaning)', '和食 (UNESCO Washoku)', 'お弁当 (bento)', 'コンビニ (konbini)'],
        content: 'Japanese schools nurture both academics and community stewardship: students clean their own classrooms and hallways together daily (掃除の時間), serve school lunches (給食) in teams, and build lifelong camaraderie through after-school 部活動 (bukatsudō—sports and cultural clubs like archery 弓道, brass band 吹奏楽, or tea club) alongside preparing for high school/university entrance exams (受験). In food culture, 和食 (Washoku—traditional Japanese dietary culture, UNESCO Intangible Cultural Heritage) centers on 一汁三菜 (one soup, three dishes), seasonal ingredients (旬, shun), balanced nutrition, and grateful mealtime greetings (いただきます / ごちそうさまでした), complemented in busy modern life by lovingly packed お弁当 (bento) and ultra-convenient 24-hour コンビニ (konbini) offering fresh onigiri, parcel shipping, bill payment, and disaster relief support.',
        examples: [
          '学校掃除 (student cleaning): cleaning classrooms together teaches shared pride, responsibility, and respect for communal spaces—not punishment.',
          '一汁三菜 (ichijū sansai): steamed rice, miso soup, one main dish (fish/tofu), and two seasonal vegetable sides balance flavor and nutrition.',
          'コンビニ versatility: neighborhood convenience stores serve fresh seasonal snacks, print concert tickets, receive deliveries, and offer emergency water/restrooms.',
        ],
        nonExamples: [
          'Assuming Japanese students clean classrooms because schools cannot afford custodial staff or as disciplinary punishment.',
          'Equating all 和食 solely with luxury restaurant sushi rather than everyday seasonal home meals (一汁三菜).',
          'Thinking Japanese convenience stores sell only candy and soda.',
        ],
        misconception: 'Assuming student classroom cleaning (掃除) is punishment; in Japanese education it is an intentional daily practice cultivating civic responsibility, teamwork, and gratitude for shared spaces.',
        dataRows: [
          ['学校掃除 & 部活', 'Builds shared responsibility, teamwork, and senpai-kōhai bonds', 'Viewing student cleaning as punishment'],
          ['和食 (一汁三菜)', 'Seasonal balance (旬), rice, soup, and three modest dishes', 'Reducing Japanese cuisine strictly to sushi'],
          ['コンビニ (Konbini)', 'Fresh meals, parcel pickup, bill pay, and community hub', 'Equating with simple highway gas-station snacks'],
        ],
        retrieval: [
          'Explain the educational purpose behind daily student classroom cleaning (掃除) in Japanese schools.',
          'What does 一汁三菜 mean, and why was 和食 inscribed by UNESCO as Intangible Cultural Heritage?',
        ],
        transfer: 'Comparing Japanese school clubs (部活動) and classroom cleaning (掃除) with American high school life is one of the most versatile topics on AP Japanese FRQs!',
        check: {
          prompt: '[Unit 5.1 School Cleaning Ethos (Souji)] 日本の小中学校で生徒自身が毎日教室や廊下を掃除する「掃除の時間」には、どのような教育的意義がありますか。',
          choices: [
            '公共の場を大切にする責任感と協力心を育む',
            '生徒にプロの清掃会社を起業する資格を与える',
            '数学や国語の授業時間を半分以下に削減する',
            '試験で成績が悪かった生徒だけに罰を与える',
          ],
          answerIndex: 0,
          rationale: 'Daily student cleaning (掃除の時間) fosters shared stewardship of public spaces, teamwork, and gratitude—a core civic dimension of Japanese school culture.',
        },
      },
      {
        heading: '5.3 Hot Springs (温泉), Public Baths (銭湯), Longevity & Healthcare',
        keyTerms: ['温泉 (onsen hot springs)', '銭湯 (sentō bathhouse)', '入浴マナー (bath etiquette)', '長寿 (longevity)', '国民皆保険 (universal health)'],
        content: 'Bathing culture and preventive healthcare anchor Japan\'s world-renowned longevity (長寿, chōju). Volcanic geography gifts Japan thousands of natural geothermal 温泉 (onsen) and neighborhood 銭湯 (sentō, community bathhouses) where people relax muscles, warm up in winter, and converse across generations ("裸の付き合い"). Strict bathing etiquette keeps shared waters crystal-clean: ALWAYS wash and rinse thoroughly at the seated shower stations BEFORE entering the soaking tub, never bring soap or a towel into the bathwater, and tie up long hair. Alongside balanced diet, daily walking, and universal health insurance (国民皆保険), regular annual health screenings (健康診断) catch illnesses early.',
        examples: [
          '温泉 etiquette rule #1: scrub cleanly at the seated shower area first, rinse off all soap completely, and keep your small modesty towel folded on your head or tub edge—NEVER submerged in the hot spring!',
          '健康診断 (annual checkups): schools and employers organize routine yearly screenings supporting preventive care.',
          '銭湯 revival: young designers renovate historic Tokyo and Kyoto neighborhood bathhouses with craft soda bars and art murals.',
        ],
        nonExamples: [
          'Hopping straight into a steaming 温泉 tub to wash off sweat and soap inside the shared bathwater.',
          'Submerging a bath towel inside the communal hot-spring pool.',
          'Assuming Japan\'s longevity stems from a single secret food rather than combined diet, walking, bathing relaxation, and accessible healthcare.',
        ],
        misconception: 'Thinking you wash with soap INSIDE a Japanese bathtub or onsen; the tub is strictly for clean soaking and relaxation AFTER washing and rinsing thoroughly outside the tub!',
        dataRows: [
          ['温泉・銭湯マナー', 'Wash & rinse thoroughly first; keep soap & towels out of tub', 'Soaping up or dipping towels inside soaking water'],
          ['長寿の要因', 'Balanced 和食, daily walking, universal care, annual checkups', 'Attributing longevity to one single miracle food'],
          ['銭湯のコミュニティ', 'Intergenerational neighborhood relaxation and social bond', 'Assuming public baths have zero modern youth appeal'],
        ],
        retrieval: [
          'List three essential etiquette rules every visitor must follow at a Japanese 温泉 (hot spring) or 銭湯.',
          'Identify three everyday lifestyle or healthcare factors contributing to Japan\'s high life expectancy.',
        ],
        transfer: 'Explaining 温泉入浴マナー clearly (体を洗ってから湯船に入る・タオルを湯に入れない) is a high-frequency Listening/Reading and Cultural Presentation gem!',
        check: {
          prompt: '[Unit 5.3 Hot-Spring Bathing (Onsen)] 日本の温泉や銭湯を利用するとき、湯船（浴槽）に入る前に必ず守らなければならないマナーはどれですか。',
          choices: [
            '洗い場で体を洗ってから静かに湯船に入る',
            '石けんをつけたまま勢いよく湯船に飛び込む',
            '濡れたタオルを湯船の中に沈めてよく絞る',
            '水着と運動靴を履いたまま温泉に浸かる',
          ],
          answerIndex: 0,
          rationale: 'Because Japanese hot springs and public baths are shared soaking tubs, bathers must always wash and rinse completely at the shower area first, and keep soap and towels out of the bathwater.',
        },
      },
      {
        heading: '5.4-5.5 Work Style Reform (働き方改革), Omotenashi & Regional Tourism',
        keyTerms: ['働き方改革 (work reform)', 'テレワーク (telework)', 'アルバイト (part-time job)', 'おもてなし (omotenashi)', '旅館 (traditional inn)'],
        content: 'Modern Japanese work and travel reflect dynamic evolution. To curb overwork and boost family time, Japan\'s 働き方改革 (hatarakikata kaikaku, Work Style Reform) caps excessive overtime, encourages taking paid vacation (有給休暇), and expands テレワーク (telework) and flextime—while university students gain independence and Keigo practice through part-time jobs (アルバイト) at cafes, tutoring centers, or convenience stores. In hospitality, Japan is celebrated for おもてなし (omotenashi)—anticipating guests\' unspoken needs gracefully with zero tipping expected, showcased at traditional 旅館 (ryokan inns with tatami rooms, kaiseki seasonal dinners, and yukata). As major hubs like Kyoto manage overtourism (オーバーツーリズム), regions promote quiet countryside travel and historic craft towns.',
        examples: [
          'おもてなし with zero tipping: attentive wrapping, seasonal tea service, and courteous bows come from professional pride—leaving cash tips on tables can actually confuse staff!',
          'オーバーツーリズム対策: Kyoto adds express tourist buses, digital luggage-forwarding (手ぶら観光), and etiquette signs so residents\' daily bus commutes stay comfortable.',
          'アルバイト growth: many students learn formal Keigo («いらっしゃいませ», «少々お待ちください») firsthand at cafe or bookstore part-time jobs.',
        ],
        nonExamples: [
          'Leaving a 20% cash tip on a Japanese restaurant table assuming waitstaff rely on tips.',
          'Assuming every Japanese worker still works strictly at one lifetime office desk with zero remote options.',
          'Ignoring local residential privacy when photographing narrow historic neighborhoods in Kyoto.',
        ],
        misconception: 'Thinking tipping extra cash shows extra respect in Japan; Japan has NO tipping culture—courteous gratitude («ごちそうさまでした», «ありがとうございます») is the authentic way to honor おもてなし!',
        dataRows: [
          ['働き方改革', 'Caps overtime, promotes paid leave (有休) & telework', 'Assuming Japanese work culture never changes'],
          ['おもてなし', 'Anticipating guest comfort warmly without expecting tips', 'Leaving cash tips on restaurant tables'],
          ['観光と地域共生', 'Balances visitor welcome with resident bus/street comfort', 'Ignoring overtourism impacts on local towns'],
        ],
        retrieval: [
          'How does Japanese おもてなし hospitality differ from American restaurant tipping norms?',
          'Name two goals of Japan\'s 働き方改革 (Work Style Reform) and one way cities address overtourism.',
        ],
        transfer: 'In AP Japanese Compare & Contrast Articles about travel (e.g., 旅館 vs. ホテル) or student jobs, citing おもてなし and アルバイトでの敬語学習 elevates cultural authenticity immediately.',
        check: {
          prompt: '[Unit 5.5 Zero-Tip Hospitality (Omotenashi)] 日本のレストランや旅館で、チップを払わなくても相手の気持ちを一歩先回りして丁寧に迎えるホスピタリティ精神を何と言いますか。',
          choices: [
            'おもてなし',
            'もったいない',
            'なつかしい',
            'うらやましい',
          ],
          answerIndex: 0,
          rationale: 'おもてなし (omotenashi) embodies wholehearted, anticipatory Japanese hospitality offered out of sincere care and craft pride—with no expectation of monetary tipping.',
        },
      },
      {
        heading: '5.6 Text-Chat Pragmatics & Conditional Nuance (と / ば / たら / なら)',
        keyTerms: ['テキストチャット (Text Chat)', '〜たら (if/when)', '〜ば (hypothetical)', '〜と (natural result)', '〜なら (given that)'],
        content: 'AP Japanese FRQ 1 (Text Chat) requires crisp, natural, audience-appropriate replies within 90 seconds per turn—matching friendly plain/polite style to a peer or polite です/ます to a teacher, answering EVERY prompt question, and adding one brief warm reaction or follow-up. Mastering Japan\'s four conditionals sharpens both reading accuracy and chat fluency: 〜と expresses automatic natural/machine results («このボタンを押すと、お湯が出ます»); 〜ば expresses general hypothetical conditions («練習すれば、上手になります»); 〜たら is the most versatile "if/when [completed]" allowing commands/requests («駅に着いたら、電話してください»); and 〜なら picks up a topic the partner just mentioned («京都へ行くなら、秋がおすすめですよ»).',
        examples: [
          '〜たら + request (ALWAYS safe for invitations/requests!): «時間があったら、一緒に美術館へ行きませんか。» (NEVER use 〜と with requests/invitations!)',
          '〜なら (topic-based advice in Text Chat!): Partner says «来月日本へ旅行します» -> You reply: «日本へ行くなら、新幹線に乗るのがおすすめですよ！»',
          '〜と (inevitable/habitual result): «春になると、公園の桜がきれいに咲きます。» (When spring comes, cherry blossoms bloom.)',
        ],
        nonExamples: [
          'Using 〜と before a request or invitation («駅に着くと、電話してください» is ungrammatical; use 着いたら!).',
          'Answering a 90-second Text Chat turn with a single word («はい。») instead of 2–3 natural sentences.',
          'Using stiff essay endings («〜である») in a friendly Text Chat with a high school pen pal.',
        ],
        misconception: 'Using 〜と before commands, requests, or invitations («〜てください / 〜ませんか»); remember: 〜と ONLY connects to automatic/habitual outcomes—ALWAYS use 〜たら for requests and plans!',
        dataRows: [
          ['〜たら', 'Versatile "if/when"; works cleanly with requests & invitations', 'Using 〜と before 〜てください / 〜ませんか'],
          ['〜と', 'Automatic natural, mechanical, or habitual consequences', 'Pairing with speaker wishes or commands'],
          ['〜なら', 'Contextual advice ("if you\'re going to X, then...")', 'Missing topic-pickup cue in Text Chat'],
        ],
        retrieval: [
          'Fix the ungrammatical Japanese sentence: «京都に着くと、メッセージを送ってください。»',
          'Write a natural 2-sentence Text Chat reply using 〜なら when a friend writes «今度おいしい和食を食べてみたいです».',
        ],
        transfer: 'In AP Japanese Text Chat, 〜なら ("if it\'s [what you just said]...") and 〜たら ("if/when...") are your two most natural, high-scoring conversational tools!',
        check: {
          prompt: '[Unit 5.6 Text-Chat Conditional (Nara)] 友達から「今度、初めて日本料理を作ってみたいんだ」とチャットが来ました。「もしそれなら…」と助言するときの最も自然な表現はどれですか。',
          choices: [
            '日本料理なら、おにぎりや味噌汁がおすすめだよ。',
            '日本料理を作ると、おにぎりや味噌汁を作ってください。',
            '日本料理を作ったと、必ず雨が降るにちがいないよ。',
            '日本料理を作るにもかかわらず、名前を忘れてしまった。',
          ],
          answerIndex: 0,
          rationale: '〜なら (nara, "if/given that you\'re going to...") picks up the partner\'s stated topic smoothly to offer helpful tailored advice, whereas 〜と cannot pair with requests like 作ってください.',
        },
      },
    ],
  },

  // ===================== UNIT 6: GLOBAL CHALLENGES =====================
  {
    unit: 6,
    summary: 'Examine Japan\'s aging/low-birthrate society (少子高齢化), mottainai sustainability and waste sorting, community disaster resilience (防災), energy and satoyama conservation, multicultural coexistence (多文化共生), and formal article style.',
    objective: 'Evaluate Japan\'s demographic, ecological, disaster, and multicultural challenges while distinguishing formal article register (だ・である) and concessive logic.',
    sections: [
      {
        heading: '6.1-6.2 Aging Society (少子高齢化), Mottainai & Waste Sorting (ゴミ分別)',
        keyTerms: ['少子高齢化 (aging/low birth)', '過疎化 (rural depopulation)', 'もったいない (mottainai)', 'ゴミ分別 (waste sorting)', 'フードロス (food loss)'],
        content: 'Two defining societal themes across contemporary Japan are demographic shift and resource stewardship. 少子高齢化 (shōshi kōreika—declining birthrate paired with one of the world\'s highest proportions of residents 65+) accelerates rural depopulation (過疎化, kasoka) and abandoned homes (空き家), spurring regional revitalization (地方創生) through remote-work relocation incentives, renovated old farmhouses (古民家カフェ), and childcare subsidies. Environmentally, Japan\'s traditional value もったいない (mottainai—deep regret over wasting any object\'s value) underpins meticulous municipal ゴミ分別 (waste sorting: burnable 燃えるゴミ, non-burnable 燃えないゴミ, plastics, PET bottles with caps/labels removed, cans/glass), reusable cloth wraps (風呂敷, furoshiki), and convenience-store discounts fighting food loss (フードロス削減).',
        examples: [
          'PET bottle prep (ペットボトル分別): Japanese households rinse plastic bottles, peel off the plastic label, separate the cap, and flatten the bottle before recycling day!',
          '風呂敷 (furoshiki): reusable square cloth wraps carry bento boxes or gifts elegantly with zero disposable wrapping paper.',
          '地域おこし協力隊 (Regional Revitalization Corps): young urbanites move to rural towns for 1–3 years to boost local agriculture, eco-tourism, and digital shops.',
        ],
        nonExamples: [
          'Tossing unwashed PET bottles with caps and labels still attached into burnable kitchen trash.',
          'Assuming rural Japanese towns sit passively without youth-led revitalization cafes, arts festivals, or telework hubs.',
          'Translating もったいない simply as cheapness rather than deep respect for resources and craftsmanship.',
        ],
        misconception: 'Translating もったいない as stinginess; もったいない expresses gratitude and sorrow whenever an object\'s usefulness or maker\'s care goes wasted—inspiring the 3Rs (Reduce, Reuse, Recycle) plus Respect!',
        dataRows: [
          ['少子高齢化 & 過疎化', 'Addressed via childcare aid, robotics, & 地方創生 revival', 'Viewing rural Japan as lacking all innovation'],
          ['もったいない & 風呂敷', 'Respect for materials driving reuse, repair, and zero waste', 'Misreading as mere frugality or stinginess'],
          ['ゴミ分別 & フードロス', 'Strict municipal sorting + near-expiry discounts cut waste', 'Assuming all Japanese towns share identical bin days'],
        ],
        retrieval: [
          'Explain the three steps Japanese households commonly take before recycling a plastic PET bottle.',
          'How do 古民家 (renovated old houses) and remote work help counter rural 過疎化 (depopulation)?',
        ],
        transfer: 'Linking traditional もったいない (Unit 6) with 金継ぎ pottery repair (Unit 3) and お弁当 leftovers (Unit 5) creates an unforgettable AP Japanese Cultural Presentation!',
        check: {
          prompt: '[Unit 6.2 Resource Ethos (Mottainai)] 物の命や作り手の工夫を大切にし、無駄にすることを惜しむ日本の伝統的な環境価値観を表す言葉はどれですか。',
          choices: [
            'もったいない',
            'いらっしゃいませ',
            'おやすみなさい',
            'はじめまして',
          ],
          answerIndex: 0,
          rationale: 'もったいない (mottainai) expresses heartfelt regret at wasting resources or craftsmanship, inspiring Japan\'s strong reuse, repair, furoshiki wrapping, and food-loss reduction habits.',
        },
      },
      {
        heading: '6.3 Disaster Preparedness (防災), Drills & Community Resilience',
        keyTerms: ['防災訓練 (evacuation drill)', '防災バッグ (emergency kit)', '避難所 (evacuation shelter)', 'ローリングストック', '自助・共助・公助'],
        content: 'Because Japan faces earthquakes, typhoons, and volcanic activity, everyday disaster preparedness (防災, bōsai) is woven into schools, homes, and neighborhoods—highlighted nationwide every September 1 on 防災の日 (Disaster Prevention Day). Families keep a 防災バッグ (emergency go-bag with water, flashlight, portable radio, whistle, and chargers) and practice ローリングストック (rolling stock: eating and restocking everyday shelf-stable foods regularly so emergency supplies never expire). Schools hold regular 避難訓練 (evacuation drills) teaching calm order («お・は・し・も»: don\'t push, don\'t run, don\'t chatter, don\'t go back), while communities emphasize three pillars: 自助 (self-help), 共助 (neighborly mutual aid), and 公助 (public rescue).',
        examples: [
          'ローリングストック (rolling stock): keeping extra cans, retort curry, and bottled water that the family rotates naturally during busy weeknights—avoiding expired emergency rations!',
          '防災の日 (September 1): marks the anniversary of the 1923 Great Kanto Earthquake with nationwide school and city evacuation drills.',
          '「お・は・し・も」 school drill acronym: 押さない (don\'t push), 走らない (don\'t run), しゃべらない (don\'t talk), 戻らない (don\'t go back).',
        ],
        nonExamples: [
          'Buying emergency rations once and letting them expire untouched in a closet for ten years.',
          'Relying 100% on government rescuers (公助) during the first critical hours without household prep (自助) or neighbor check-ins (共助).',
          'Running or pushing through narrow school stairways during an earthquake evacuation drill.',
        ],
        misconception: 'Assuming 公助 (government rescue) arrives instantly at every house after a major quake; Japanese disaster education stresses 自助 (personal readiness) and 共助 (helping elderly neighbors) during the crucial first 72 hours!',
        dataRows: [
          ['ローリングストック', 'Eat & replenish everyday pantry staples so supplies stay fresh', 'Forgetting emergency food until it expires'],
          ['自助・共助・公助', 'Self-prep + neighbor aid + public emergency response', 'Relying solely on outside rescue for 72 hours'],
          ['防災の日 (Sept 1)', 'Annual nationwide evacuation drills & shelter checks', 'Treating drills as pointless routine'],
        ],
        retrieval: [
          'Explain how ローリングストック (rolling stock) improves household disaster readiness while cutting food waste.',
          'What do the three pillars 自助, 共助, and 公助 mean in Japanese disaster response?',
        ],
        transfer: 'Notice how ローリングストック cleverly links Disaster Preparedness (防災) AND Food-Loss Reduction (もったいない/フードロス) in a single concrete example!',
        check: {
          prompt: '[Unit 6.3 Pantry Rotation (Rolling Stock)] 非常食を普段の食事で少しずつ食べながら買い足して常に新しい備蓄を保つ日本の防災習慣を何と言いますか。',
          choices: [
            'ローリングストック',
            'テレワーク勤務の普及',
            'オーバーツーリズム',
            'キャッシュレス',
          ],
          answerIndex: 0,
          rationale: 'ローリングストック (rolling stock) rotates everyday shelf-stable foods through normal meals and restocks them regularly, keeping household disaster kits fresh while preventing expired food waste.',
        },
      },
      {
        heading: '6.4-6.5 Energy, Satoyama Conservation (里山) & Multicultural Coexistence (多文化共生)',
        keyTerms: ['再生可能エネルギー', '里山 (satoyama)', 'クールビズ (Cool Biz)', '多文化共生 (coexistence)', 'やさしい日本語 (Easy Japanese)'],
        content: 'Japan\'s sustainability and global engagement unite ecological wisdom with inclusive communities. In energy and nature, Japan promotes solar, offshore wind, geothermal power, energy-saving summer office attire (クールビズ, Cool Biz, setting AC to 28°C without ties/jackets), and 里山 (satoyama)—harmonious foothill landscapes where sustainable village forestry, rice terraces, and ponds nurture rich biodiversity. Socially, as international students, workers, and families grow across Japanese towns, municipalities advance 多文化共生 (tabunka kyōsei, multicultural coexistence)—offering multilingual city portals, volunteer Japanese classes, and やさしい日本語 (Easy Japanese using clear everyday words and furigana) so newcomers thrive safely in daily life and emergencies.',
        examples: [
          'クールビズ (Cool Biz): government-backed campaign normalizing light collarless shirts in summer offices to cut air-conditioning electricity nationwide.',
          '里山 (satoyama): traditional Japanese mosaic of managed woods, streams, and paddies supporting fireflies, frogs, and local harvests sustainably.',
          'やさしい日本語 (Easy Japanese): rewriting dense official city letters and disaster notices into short, clear sentences with kanji readings so every resident understands swiftly.',
        ],
        nonExamples: [
          'Confusing 里山 (sustainably tended human-nature borderlands) with untouched fenced-off urban concrete.',
          'Thinking やさしい日本語 means talking down rudely rather than clear, respectful accessible communication.',
          'Assuming Cool Biz requires wearing heavy wool-blend suits at 28°C office temperatures.',
        ],
        misconception: 'Thinking やさしい日本語 ("Easy Japanese") is baby talk; it is a respected Japanese civic communication standard using short polite sentences and everyday vocabulary so newcomers, seniors, and children understand vital info immediately!',
        dataRows: [
          ['里山 (Satoyama)', 'Harmonious village-forest-paddy mosaic protecting biodiversity', 'Assuming conservation excludes human stewardship'],
          ['クールビズ (Cool Biz)', 'Light summer office attire reducing AC power demand', 'Mandating heavy suits in hot humid summers'],
          ['多文化共生 & やさしい日本語', 'Inclusive civic support & clear accessible communication', 'Assuming newcomers must decode dense bureaucratic kanji alone'],
        ],
        retrieval: [
          'How does やさしい日本語 (Easy Japanese) support 多文化共生 (multicultural coexistence) in daily life and emergencies?',
          'Explain what 里山 (satoyama) is and how it reflects Japanese perspectives on humanity and nature.',
        ],
        transfer: 'Pairing やさしい日本語 with 多文化共生 and 防災 creates a deeply humane, modern Unit 6 perspective that stands out in AP Japanese essays and presentations.',
        check: {
          prompt: '[Unit 6.5 Easy Japanese Inclusion (Yasashii)] 自治体や学校が外国人住民にも分かりやすい短い文と身近な語彙で生活情報や防災案内を伝える取り組みを何と言いますか。',
          choices: [
            'やさしい日本語',
            '古文と漢文の暗唱',
            '最上級のビジネス敬語',
            '専門的な医学ラテン語',
          ],
          answerIndex: 0,
          rationale: 'やさしい日本語 (Yasashii Nihongo, Easy Japanese) uses concise polite sentences, everyday words, and clear furigana to ensure vital civic and disaster information reaches all residents.',
        },
      },
      {
        heading: '6.6 Formal Article Style (だ・である) & Concessive/Synthesis Grammar',
        keyTerms: ['だ・である体 (plain formal)', '〜にもかかわらず (despite)', '〜だけでなく〜も', '〜べきだ (should)', '今後 (from now on)'],
        content: 'Japanese newspapers, essays, and Compare & Contrast Articles require recognizing both polite です・ます style and formal journalistic だ・である style (NEVER mix です/ます and だ/である randomly inside the same article—pick ONE register consistently!). High-level Unit 6 reading passages rely on crisp formal connectors: 〜にもかかわらず ("despite / in spite of": «雨にもかかわらず、多くのボランティアが集まった»), 〜だけでなく〜も ("not only...but also..."), 〜一方で ("on the other hand"), 〜べきだ ("ought to / should": «地域社会全体で取り組むべきだ»), and 今後 ("from now on / in the future").',
        examples: [
          'Consistency check: in AP Japanese FRQ 2 (Compare & Contrast Article), using polite です・ます consistently throughout is 100% accepted and clean—just NEVER flip mid-paragraph to だ・である!',
          '〜にもかかわらず (Strong concession): «少子化が進んでいるにもかかわらず、地域の祭りを受け継ごうとする若者が増えている。»',
          'Forward conclusion: «今後は、伝統的な『もったいない』の心と最新技術の両方を生かしていくべきだ。»',
        ],
        nonExamples: [
          'Writing Sentence 1 ending in «〜です», Sentence 2 in «〜である», and Sentence 3 back in «〜ます» inside the same essay.',
          'Confusing 〜にもかかわらず ("in spite of") with 〜のおかげで ("thanks to").',
          'Using 〜べきだ bluntly toward a host mother in casual conversation (it sounds preachily assertive; reserve for editorial/essay proposals!).',
        ],
        misconception: 'Mixing です・ます and だ・である in the same Compare & Contrast Article; AP Japanese writing rubrics look for consistent register—lock in ONE speech style (typically です・ます) from title to final period!',
        dataRows: [
          ['文体統一 (Style Lock)', 'Stay 100% consistent in です・ます OR だ・である', 'Switching randomly between です and だ mid-essay'],
          ['〜にもかかわらず', 'Strong formal concession ("despite / even though")', 'Confusing with positive causal 〜のおかげで'],
          ['今後 & 〜べきだ', 'Editorial forward-looking recommendation framing', 'Using preachy 〜べきだ in casual friend chats'],
        ],
        retrieval: [
          'Explain why mixing 〜です and 〜である in the same AP Japanese Compare & Contrast Article hurts writing quality.',
          'Contrast the logical meaning of 〜にもかかわらず versus 〜のおかげで.',
        ],
        transfer: 'Spend the final 2 minutes of FRQ 2 (Compare & Contrast Article) auditing EVERY sentence ending to confirm 100% consistent です・ます (or だ・である) style!',
        check: {
          prompt: '[Unit 6.6 Formal Concession (Kakawarazu)] 「台風による強い雨風＿＿＿、地元の消防団と住民は協力して避難所の準備を整えた。」逆接（「〜なのに」）を表す硬い接続表現はどれですか。',
          choices: [
            'にもかかわらず',
            'のおかげで（感謝の理由）',
            'にしたがって',
            'をはじめとして',
          ],
          answerIndex: 0,
          rationale: '〜にもかかわらず (ni mo kakawarazu, "despite / in spite of") expresses formal concession—highlighting residents\' preparedness despite strong typhoon wind and rain.',
        },
      },
    ],
  },
];

function buildJapaneseDiagrams(chapters) {
  const specs = [
    {
      unit: 1,
      title: 'AP Japanese Unit 1: Modern Families, Rituals & Uchi/Soto Architecture',
      summary: 'Connects dual-income/two-generation Japanese households, seasonal rituals (お正月・お盆), neighborhood etiquette, and uchi/soto family terms.',
      nodes: [
        { id: 'u1-n1', label: '共働き & 二世帯住宅', detail: 'Nuclear + two-gen homes, 産後パパ育休 balance.' },
        { id: 'u1-n2', label: '年中行事 (Annual Events)', detail: 'Jan 1 お正月, Mar 3 ひな祭り, May 5 鯉のぼり, Aug お盆.' },
        { id: 'u1-n3', label: '町内会 & 玄関 Etiquette', detail: 'Shoes off, おじゃまします, お土産, greeting pairs.' },
        { id: 'u1-n4', label: '内と外 (Uchi / Soto)', detail: 'Own family to outsiders = 父/母; others = お父さん/お母さん.' },
      ],
      edges: [
        { from: 'u1-n1', to: 'u1-n2', label: 'celebrates via' },
        { from: 'u1-n2', to: 'u1-n3', label: 'anchored in' },
        { from: 'u1-n3', to: 'u1-n4', label: 'expressed through' },
      ],
    },
    {
      unit: 2,
      title: 'AP Japanese Unit 2: Scripts, Heritage Diversity, Keigo & Giving Verbs',
      summary: 'Maps 3 scripts + wasei-eigo, Ainu & Okinawan heritage, indirect harmony, 3 Keigo layers, and あげる/くれる/もらう directionality.',
      nodes: [
        { id: 'u2-n1', label: '3 Scripts & 方言', detail: '漢字+ひらがな+カタカナ; 和製英語 traps; 関西弁 pride.' },
        { id: 'u2-n2', label: 'Ainu & Okinawa Heritage', detail: 'Hokkaido カムイ/ウポポイ & Okinawa シーサー/三線.' },
        { id: 'u2-n3', label: '和, Indirectness & 敬語', detail: '「ちょっと…」 polite refusal; 尊敬語 vs. 謙譲語.' },
        { id: 'u2-n4', label: 'ことわざ & 授受動詞', detail: '七転び八起き; あげる(out) vs. くれる(in) vs. もらう.' },
      ],
      edges: [
        { from: 'u2-n1', to: 'u2-n2', label: 'enriches' },
        { from: 'u2-n2', to: 'u2-n3', label: 'navigated with' },
        { from: 'u2-n3', to: 'u2-n4', label: 'distilled into' },
      ],
    },
    {
      unit: 3,
      title: 'AP Japanese Unit 3: Aesthetics, Stage Arts & Compare-Contrast Craft',
      summary: 'Links wabi-sabi/kintsugi, Noh/Kabuki/Rakugo theater, haiku/anime/kimono, and comparative grammar (のに対して, 一方で).',
      nodes: [
        { id: 'u3-n1', label: 'わび・さび & 金継ぎ', detail: 'Beauty in imperfection, 一期一会 tea, gold repair.' },
        { id: 'u3-n2', label: '能・歌舞伎・落語', detail: 'Noh masks vs. Kabuki makeup vs. Rakugo fan/towel.' },
        { id: 'u3-n3', label: '俳句, アニメ & 和室', detail: '5-7-5 + 季語; 浴衣 vs. 着物 (left-over-right!).' },
        { id: 'u3-n4', label: 'Compare-Contrast Frame', detail: '共通点 + のに対して + 一方で + と言える.' },
      ],
      edges: [
        { from: 'u3-n1', to: 'u3-n2', label: 'embodied onstage in' },
        { from: 'u3-n2', to: 'u3-n3', label: 'echoed across' },
        { from: 'u3-n3', to: 'u3-n4', label: 'analyzed using' },
      ],
    },
    {
      unit: 4,
      title: 'AP Japanese Unit 4: Human-Centered Tech, Disaster Engineering & Voice Grammar',
      summary: 'Connects Shinkansen/IC cards, caregiving robotics, P-wave earthquake alerts, JAXA/DX, and 〜によると vs. 〜によって.',
      nodes: [
        { id: 'u4-n1', label: '新幹線 & 介護ロボット', detail: 'Sub-min punctuality, Suica, assist suits aiding humans.' },
        { id: 'u4-n2', label: '緊急地震速報 & 免震', detail: 'P-wave advance alerts + base-isolated skyscrapers.' },
        { id: 'u4-n3', label: 'DX, JAXA & iPS細胞', detail: 'LINE/cashless + cash; はやぶさ2 & regenerative med.' },
        { id: 'u4-n4', label: 'Voice & Source Grammar', detail: 'によると(source) vs. によって(by/varies); 受身/使役.' },
      ],
      edges: [
        { from: 'u4-n1', to: 'u4-n2', label: 'safeguarded by' },
        { from: 'u4-n2', to: 'u4-n3', label: 'expands into' },
        { from: 'u4-n3', to: 'u4-n4', label: 'reported via' },
      ],
    },
    {
      unit: 5,
      title: 'AP Japanese Unit 5: School, Washoku, Onsen, Hospitality & Conditionals',
      summary: 'Connects student cleaning/clubs, UNESCO Washoku/konbini, onsen manners, work reform/omotenashi, and 〜たら/〜なら/〜と.',
      nodes: [
        { id: 'u5-n1', label: '部活動, 掃除 & 和食', detail: 'Civic school cleaning, 一汁三菜 seasonal nutrition, コンビニ.' },
        { id: 'u5-n2', label: '温泉・銭湯 & 健康長寿', detail: 'Wash before tub, keep towels out; universal checkups.' },
        { id: 'u5-n3', label: '働き方改革 & おもてなし', detail: 'Telework/leave; zero-tip hospitality & ryokan care.' },
        { id: 'u5-n4', label: 'Text-Chat Conditionals', detail: '〜たら (requests!), 〜なら (advice), 〜と (natural only).' },
      ],
      edges: [
        { from: 'u5-n1', to: 'u5-n2', label: 'sustains wellness via' },
        { from: 'u5-n2', to: 'u5-n3', label: 'paired with' },
        { from: 'u5-n3', to: 'u5-n4', label: 'communicated with' },
      ],
    },
    {
      unit: 6,
      title: 'AP Japanese Unit 6: Sustainability, Disaster Resilience & Multicultural Japan',
      summary: 'Synthesizes demographic revival, mottainai/waste sorting, rolling-stock disaster readiness, satoyama/Easy Japanese, and formal register.',
      nodes: [
        { id: 'u6-n1', label: '少子高齢化 & もったいない', detail: '地方創生 revival, PET bottle sorting, 風呂敷 & food loss.' },
        { id: 'u6-n2', label: '防災 & ローリングストック', detail: 'Sept 1 drills, 自助・共助・公助, fresh rotated pantry.' },
        { id: 'u6-n3', label: '里山 & 多文化共生', detail: 'Cool Biz, foothill ecology, やさしい日本語 inclusion.' },
        { id: 'u6-n4', label: 'Formal Essay Precision', detail: 'Consistent です・ます OR だ・である; にもかかわらず.' },
      ],
      edges: [
        { from: 'u6-n1', to: 'u6-n2', label: 'reinforces' },
        { from: 'u6-n2', to: 'u6-n3', label: 'extends to' },
        { from: 'u6-n3', to: 'u6-n4', label: 'argued with' },
      ],
    },
  ];

  const diagrams = specs.map((d) => {
    const ch = chapters[d.unit - 1];
    return {
      id: `ap-ja-diag-${String(d.unit).padStart(2, '0')}`,
      domainId: ch.domainId,
      chapterId: ch.id,
      title: d.title,
      diagramType: 'concept-flow',
      accessibleTextSummary: d.summary,
      nodes: d.nodes,
      edges: d.edges,
      references: unitReferences(d.unit),
    };
  });

  const diagramPlacements = diagrams.map((diag, idx) => ({
    id: `ap-ja-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: diag.id,
    chapterId: diag.chapterId,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-section-summary',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { JAPANESE_CHAPTER_SPECS, buildJapaneseDiagrams };
