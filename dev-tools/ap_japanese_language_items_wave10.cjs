#!/usr/bin/env node
'use strict';

// 80 Original Text-Accessible UTF-8 Japanese (hiragana/katakana/kanji) Items for AP Japanese Language & Culture (Wave 10: 220 -> 300).
// Exact distribution bringing all 6 CED Cultural Themes to [50, 50, 50, 50, 50, 50] and all 36 topics to >= 8/topic:
//   Unit 1 (+13 -> 50): 1.1:2, 1.2:2, 1.3:2, 1.4:2, 1.5:3, 1.6:2
//   Unit 2 (+13 -> 50): 2.1:2, 2.2:2, 2.3:2, 2.4:2, 2.5:3, 2.6:2
//   Unit 3 (+13 -> 50): 3.1:2, 3.2:2, 3.3:2, 3.4:2, 3.5:3, 3.6:2
//   Unit 4 (+13 -> 50): 4.1:2, 4.2:2, 4.3:2, 4.4:2, 4.5:3, 4.6:2
//   Unit 5 (+14 -> 50): 5.1:2, 5.2:2, 5.3:2, 5.4:3, 5.5:3, 5.6:2
//   Unit 6 (+14 -> 50): 6.1:2, 6.2:2, 6.3:2, 6.4:3, 6.5:3, 6.6:2
// Clean UTF-8 Japanese scripts, romaji/English rationales >= 120 chars, >= 11-word wrongReasons, 0 mojibake.

const JAPANESE_ITEMS_WAVE10 = [
  // ===================== UNIT 1: 家族と社会 (+13 -> 50) =====================
  // Topic 1.1 (+2)
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の住宅で増えている「完全分離型の二世帯住宅」では、玄関・キッチン・お風呂を親世帯と子世帯で別々に設けます。この設計が選ばれる主な理由は？',
    answer: '生活リズムの違いによる負担を減らしつつ、いざという時に助け合えるから',
    distractors: [
      '法律で親子が同じ台所を使うことが厳しく禁止されているから',
      '親と子どもが一生顔を合わせないように壁で完全に遮断したいから',
      '二世帯住宅では水道や電気を契約する必要がない特典があるから',
    ],
    rationale: 'Fully separated two-generation homes (完全分離型二世帯住宅, kanzen bunrigata nisetai jūtaku) give each generation separate kitchens and entrances to respect differing daily schedules while staying right next door for mutual care.',
    wrongReasons: [
      'Japanese housing law permits shared kitchens freely; families choose separation purely for lifestyle comfort.',
      'Families select two-generation homes specifically to stay close and support one another warmly, not to sever contact.',
      'Separate living units actually maintain independent utility meters rather than receiving free water or electricity.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本では1980年代以降、専業主婦世帯よりも共働き世帯が大きく上回るようになり、家事や育児を夫婦で分担する意識が広がっています。この変化が社会に与える影響は？',
    answer: '保育園の整備や時短勤務など、家庭と仕事の両立支援への需要が高まる',
    distractors: [
      '夫婦ともに会社勤めをやめて全員が自給自足の農業へ転向する',
      '家事や子育ては一切しなくてもよいという新しい法律が成立する',
      '保育所や学童保育の必要性が全国で急速に減っていく',
    ],
    rationale: 'As dual-income households (共働き世帯, tomobataraki setai) outnumber single-earner families in Japan, public demand grows strongly for nursery capacity (保育園), flexible schedules, and shared household duties.',
    wrongReasons: [
      'Dual-income families remain active in urban and regional workplaces rather than shifting universally to subsistence farming.',
      'Household and childcare duties remain vital; modern couples simply share them more equitably.',
      'With both parents working, demand for daycare and after-school care (学童保育) increases rather than shrinking.',
    ],
  },
  // Topic 1.2 (+2)
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の改正育児・介護休業法では、父親が子どもの出生直後に柔軟に休める「産後パパ育休」が創設されました。この制度の主な狙いは？',
    answer: '男性の育児休業取得を後押しし、出産直後の母親の負担を軽減すること',
    distractors: [
      '父親が子どもの小学校卒業まで会社への出勤を完全に禁止すること',
      '母親の産前産後休業を廃止して父親だけに育児を任せること',
      '育児休業を取った社員の健康保険資格を自動的に取り消すこと',
    ],
    rationale: 'Japan\'s "postnatal paternity leave" (産後パパ育休, sango papa ikukyū) lets fathers take flexible leave within weeks of birth—raising male leave uptake and easing early postpartum care burdens on mothers.',
    wrongReasons: [
      'Postnatal paternity leave spans up to four weeks within eight weeks of birth, not until elementary graduation.',
      'Mothers retain full maternity and childcare leave rights alongside fathers\' expanded paternity options.',
      'Employees on statutory childcare leave stay protected under social insurance rather than losing health coverage.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '都市部の子育て世帯では、認可保育園に入れない「待機児童」問題に加え、小学校入学後に預け先が減る「小1の壁」も課題となっています。この表現は何を指しますか。',
    answer: '小学校の放課後や長期休みの預け先不足で仕事との両立が難しくなる状況',
    distractors: [
      '小学一年生が校庭のれんが塀を登って遊ぶ危険な遊びのこと',
      '小学校の教科書が急に難しくなって授業についていけないこと',
      '小学一年生から毎日夜十時まで塾に通わなければならない規則',
    ],
    rationale: 'The "First-Grade Wall" (小1の壁, shō-ichi no kabe) describes working parents\' struggle when children leave full-day daycare for elementary school, which ends earlier and requires after-school care (学童保育).',
    wrongReasons: [
      'The phrase is a social-policy metaphor for childcare gaps rather than climbing physical schoolyard walls.',
      'While academic transition matters, 小1の壁 specifically refers to scheduling and supervision gaps for working parents.',
      'First graders attend daytime elementary classes and after-school clubs rather than mandatory late-night cram schools.',
    ],
  },
  // Topic 1.3 (+2)
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の11月15日ごろに行われる「七五三（しちごさん）」では、3歳・5歳・7歳の子どもが晴れ着を着て神社に参拝し、細長い「千歳飴（ちとせあめ）」を持ちます。この行事の意味は？',
    answer: '子どもの健やかな成長への感謝と、これからの長寿・幸福を祈る儀式',
    distractors: [
      '子どもたちが神社で初めて算数の掛け算テストを受ける日',
      '大人だけが参加して冬の暖房器具を神社に奉納する儀式',
      '秋に収穫した新米を一年間まったく食べずに保存する風習',
    ],
    rationale: 'Shichi-Go-San (七五三) celebrates children at ages three, five, and seven visiting shrines in festive attire with long "thousand-year candy" (千歳飴, chitose-ame) symbolizing longevity and healthy growth.',
    wrongReasons: [
      'Shichi-Go-San is a warm family milestone prayer at Shinto shrines rather than a mathematics examination.',
      'Young children ages three, five, and seven are the honored center of the celebration rather than adults alone.',
      'The festival focuses on child health and blessings rather than abstaining from newly harvested autumn rice.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '8月のお盆（おぼん）の時期には、多くの日本人が故郷へ帰省し、先祖の霊を迎える「迎え火」や見送る「送り火」、地域の「盆踊り」を行います。お盆が現代でも大切な理由は？',
    answer: '先祖への感謝を確かめ合い、離れて暮らす親族が再会する心の節目だから',
    distractors: [
      'お盆の期間中は全国の電車と飛行機がすべて運休する決まりだから',
      '先祖の墓参りを避けて家族同士の連絡を絶つ習慣だから',
      'お盆は真冬の雪国だけで行われるスキー競技大会だから',
    ],
    rationale: 'Obon (お盆) combines welcoming and farewell fires (迎え火・送り火), grave visits (お墓参り), and community Bon-Odori dances, anchoring ancestral gratitude and summertime family reunions across Japan.',
    wrongReasons: [
      'Shinkansen trains and flights run at peak capacity during the Obon homecoming rush (帰省ラッシュ).',
      'Visiting ancestral graves and gathering with relatives are the very heart of Obon observance.',
      'Obon takes place in mid-August summer warmth rather than being a winter ski tournament.',
    ],
  },
  // Topic 1.4 (+2)
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の地域社会では、近所の住民が「回覧板（かいらんばん）」を隣の家へ順に回して町内会の清掃日や防災訓練の案内を共有してきました。この仕組みの特徴は？',
    answer: '顔の見える近所付き合いを通じて地域の連絡と安否確認を支えること',
    distractors: [
      '町内会の秘密文書を外国の図書館へ郵送する公式手続き',
      '住民が自分の家の郵便物を隣人に勝手に開封させる規則',
      '回覧板を回すたびに高額な手数料を現金で支払う制度',
    ],
    rationale: 'Neighborhood circular clipboards (回覧板, kairanban) passed door-to-door by residents\' associations (町内会, chōnaikai) circulate cleanup and drill notices while quietly reinforcing neighborly check-ins.',
    wrongReasons: [
      'Kairanban circulates local community bulletins strictly within neighborhood blocks rather than overseas libraries.',
      'It carries shared neighborhood notices, never private personal mail addressed to individual residents.',
      'Passing the clipboard to the next neighbor is an unpaid cooperative civic tradition without cash fees.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '地域の「子ども食堂」では、ボランティアが温かい夕食を無料または少額で提供し、共働き家庭の子どもやひとり暮らしの高齢者も気軽に集まります。子ども食堂が担う役割は？',
    answer: '食事支援にとどまらず、世代を超えて孤立を防ぐ地域の居場所づくり',
    distractors: [
      '高級フランス料理のフルコースを富裕層観光客に提供する事業',
      '学校の給食制度を廃止して全校生徒を飲食店へ通わせる計画',
      '子どもだけで保護者の許可なく夜中にレストランを経営する活動',
    ],
    rationale: 'Community children\'s cafeterias (子ども食堂, kodomo shokudō) run by local volunteers offer affordable hot meals and serve as welcoming multi-generational "third places" (居場所) preventing isolation.',
    wrongReasons: [
      'Kodomo shokudō offers humble, home-style meals free or for a few hundred yen rather than luxury fine dining.',
      'These evening volunteer hubs complement public school lunches rather than replacing school cafeterias.',
      'Adult community volunteers cook and supervise meals safely alongside local families and seniors.',
    ],
  },
  // Topic 1.5 (+3)
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の家庭や旅館を訪問した際、玄関（げんかん）で靴を脱いでからつま先を外側へ向けてきれいにそろえるマナーには、どのような配慮が表れていますか。',
    answer: '家の清潔を保ち、帰る時の動線や次の来客への気配りを示す心遣い',
    distractors: [
      '玄関に靴を置いたまま二度と外に出ないという決意の表明',
      'ホストに自分の靴を洗ってもらうために目立つ位置へ並べる行為',
      '家の中よりも外の方が清潔だという伝統的な迷信の表れ',
    ],
    rationale: 'Removing shoes at the sunken entryway (玄関, genkan) and neatly turning toes toward the door reflects clean uchi/soto boundaries and thoughtful consideration (気配り, kikubari) for hosts and guests.',
    wrongReasons: [
      'Pointing shoes neatly toward the door makes stepping back into them effortless when departing later.',
      'Guests tidy their own footwear quietly rather than expecting hosts to wash their shoes.',
      'Japanese homes treat interior floors as the clean sanctuary separated from outside street dust.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '旅行から戻った同僚が職場に地元の名菓を配りながら「つまらないものですが、どうぞ」と言いました。この謙遜表現の本来の意味は？',
    answer: '大した品ではないと控えめに添える、相手への丁寧な気配りと礼儀',
    distractors: [
      '本当にまずくて価値のないお菓子だから食べない方がよいという警告',
      '職場のみんなが自分の旅行先を嫌っているという皮肉な抗議',
      '明日までに倍の値段のお土産を必ず返してほしいという催促',
    ],
    rationale: 'The classic humble gift phrase つまらないものですが ("it\'s just a trifling thing") expresses Japanese modesty (謙遜, kenson)—lowering one\'s own gift to honor the recipient without implying poor quality.',
    wrongReasons: [
      'Travelers typically select prized regional sweets (お土産) and use modest phrasing strictly out of politeness.',
      'Sharing local souvenirs with coworkers strengthens workplace harmony rather than expressing sarcasm.',
      'Omiyage sharing is a generous gesture of appreciation for colleagues covering work, not a demand for double repayment.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の家庭では食事の前に「いただきます」、食後に「ごちそうさまでした」と手を合わせて挨拶します。この日常習慣の背景にある価値観は？',
    answer: '食材の命や生産者、料理を作ってくれた人への感謝の気持ち',
    distractors: [
      '早く食べ終えた人が勝ちになる競争の開始と終了の合図',
      'レストランの会計を無料にしてもらうための特別な合言葉',
      '食卓での会話を一切禁止する無言のルールの宣言',
    ],
    rationale: 'Saying いただきます ("I humbly receive") and ごちそうさまでした ("it was a feast") expresses gratitude to the living ingredients, farmers, and cooks who prepared the meal.',
    wrongReasons: [
      'Mealtime phrases encourage mindful appreciation rather than racing to finish food first.',
      'Diners say these polite phrases at home and in restaurants alike while still paying normally.',
      'Families and friends chat warmly during meals after opening with いただきます.',
    ],
  },
  // Topic 1.6 (+2)
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '会社の先輩（社外の人ではないが自分より目上）や取引先の相手に向かって、自分の父親について話す時、内と外（ウチ・ソト）の原則に沿った最も適切な呼び方は？',
    answer: '父（ちち）は先週京都へ出張しました',
    distractors: [
      'お父様（おとうさま）は先週京都へ出張なさいました',
      'お父さん（おとうさん）は先週京都へいらっしゃいました',
      'パパは先週京都へおいでになりました',
    ],
    rationale: 'Under Japanese uchi/soto (内と外) honorific rules, one refers to one\'s own family member humbly as 父 (chichi) without honorific verb endings when speaking to outsiders or workplace superiors.',
    wrongReasons: [
      'お父様 and なさいました elevate the person excessively and should be reserved for someone else\'s father, never one\'s own.',
      'Combining お父さん with honorific いらっしゃいました violates uchi/soto humility toward an outsider.',
      'Pairing casual パパ with respectful おいでになりました mixes incompatible registers awkwardly.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '電話で取引先の担当者から「山田部長はいらっしゃいますか」と尋ねられました。同じ部署の上司である山田部長が席を外している時、社外の相手への正しい返答は？',
    answer: '申し訳ございません。山田はただいま席を外しております',
    distractors: [
      '山田部長様はただいま席を外されていらっしゃいます',
      'うちの部長は今トイレに行ったから後でかけてよ',
      '山田さんはお休みになられていますので分かりません',
    ],
    rationale: 'Speaking to an external caller (ソト), even one\'s own boss belongs to the in-group (ウチ): drop titles/honorifics («山田は», not «山田部長様は») and use humble kenjōgo («席を外しております»).',
    wrongReasons: [
      'Applying title + 様 + sonkeigo to one\'s own manager when speaking to a client breaks business uchi/soto etiquette.',
      'Telling a business client casually to call back later with blunt details is thoroughly unprofessional.',
      'Using sonkeigo («お休みになられています») for an in-group colleague and saying "I don\'t know" lacks proper keigo.',
    ],
  },

  // ===================== UNIT 2: 言語と文化のアイデンティティ (+13 -> 50) =====================
  // Topic 2.1 (+2)
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '大阪や京都を中心とする関西地方では「ありがとう」を「おおきに」、「本当？」を「ほんま？」と言うなど関西弁が日常に根付いています。標準語と方言の関係は？',
    answer: '公式の場では標準語を使いつつ、方言は地域の親しみと誇りを支えている',
    distractors: [
      '学校やテレビでは全国で関西弁だけを使うよう法律で定められている',
      '現代の日本の若者は全員が自分の出身地の方言を完全に忘れている',
      '方言を使う人は標準語のニュースをまったく理解することができない',
    ],
    rationale: 'Across Japan, speakers seamlessly balance Standard Japanese (標準語, hyōjungo) in formal contexts with regional dialects like Kansai-ben (関西弁) to express warmth, humor, and local identity.',
    wrongReasons: [
      'National broadcasts and textbooks use Standard Japanese while regional dialects flourish vibrantly alongside it.',
      'Young speakers proudly use regional words like ほんま or なんぼ with family, friends, and online.',
      'Japanese speakers across regions easily understand Standard Japanese broadcasts while enjoying local speech.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '東北地方や九州地方の観光ポスターや鉄道アナウンスに温かい地元の方言が取り入れられ、観光客から好評を得ています。方言活用の文化的効果は？',
    answer: '地域の個性や歓迎の温もりを伝え、住民の地元愛も高める効果がある',
    distractors: [
      '他県からの旅行者を混乱させて観光地から遠ざける狙いがある',
      '標準語の辞書からすべての地域語を削除する運動の一環である',
      '駅員が安全な運行案内を一切行わなくなる原因になっている',
    ],
    rationale: 'Welcoming visitors with friendly Tohoku or Kyushu dialect greetings on posters and local trains highlights authentic regional charm and boosts residents\' pride in local linguistic heritage.',
    wrongReasons: [
      'Friendly dialect welcomes are paired with clear standard signage to delight visitors rather than confuse them.',
      'Celebrating local dialects enriches dictionaries and cultural awareness rather than erasing regional vocabulary.',
      'Safety announcements remain clear in Standard Japanese alongside warm dialect greetings.',
    ],
  },
  // Topic 2.2 (+2)
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '日本語の文章「私は毎朝カフェでコーヒーを飲みます」では、漢字・ひらがな・カタカナの三種類が組み合わさっています。カタカナが主に担う役割は？',
    answer: '外来語（カフェ・コーヒーなど）や擬音語、視覚的な強調を表すこと',
    distractors: [
      '文末の丁寧な助動詞「ます・です」を必ず書き表すこと',
      '古文や和歌に出てくる助詞「は・を・に」をすべて表記すること',
      '数字の計算式だけを表記し、名詞には一切使わないこと',
    ],
    rationale: 'Japanese weaves three scripts functionally: kanji conveys core lexical roots, hiragana handles grammar particles/inflections, and katakana (カタカナ) marks foreign loanwords (外来語 like カフェ, コーヒー), onomatopoeia, and emphasis.',
    wrongReasons: [
      'Polite verb endings like ます and です are written in hiragana rather than katakana.',
      'Grammatical particles such as は, を, and に are consistently written in hiragana.',
      'Katakana is heavily used for everyday nouns borrowed from foreign languages as well as brand and plant names.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '日本語には英語などから独自に造られた「和製英語（わせいえいご）」が多くあります。次のうち「ノートパソコン」や「コンセント（電源の差し込み口）」に当てはまる特徴は？',
    answer: '英語圏の本来の意味や言い方とは異なる、日本独自の用法が定着した語',
    distractors: [
      '江戸時代の鎖国以前から日本で使われていた古代の漢字熟語',
      '英語圏のどこでそのまま使っても必ず同じ意味で通じる単語',
      '日本語の辞書にも載っておらず誰も日常で使わない専門記号',
    ],
    rationale: 'Wasei-eigo (和製英語, Japan-made English coinages) like コンセント (electrical outlet, from "concentric plug") or ノートパソコン (laptop) function as natural Japanese vocabulary whose forms or meanings diverge from standard English.',
    wrongReasons: [
      'Wasei-eigo emerged during modern technological and cultural exchange rather than ancient kanji compounds.',
      'Saying "consent" for a wall outlet puzzles native English speakers because the Japanese meaning diverged.',
      'Words like ノートパソコン and コンセント are universal everyday Japanese household terms found in every dictionary.',
    ],
  },
  // Topic 2.3 (+2)
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '北海道白老町に開館した「ウポポイ（民族共生象徴空間）」では、先住民族アイヌの言語・伝統舞踊・木彫り・自然観を学び体験できます。この施設の設立意義は？',
    answer: 'アイヌ文化の復興と継承を進め、日本社会の多様性への理解を深めること',
    distractors: [
      '北海道からすべての伝統工芸や民族音楽を撤去すること',
      'アイヌ語を研究する大学講座をすべて閉鎖すること',
      '北海道の観光地を近代的な超高層ビル群だけに統一すること',
    ],
    rationale: 'Upopoy (ウポポイ, National Ainu Museum and Park in Shiraoi, Hokkaido) revitalizes Ainu language, oral epics (ユーカラ), dance, and nature reverence (カムイ), affirming Japan\'s indigenous cultural diversity.',
    wrongReasons: [
      'Upopoy actively showcases and transmits Ainu woodcarving, embroidery, and music rather than removing them.',
      'The national center promotes Ainu language preservation and scholarship rather than closing academic study.',
      'Located beside Lake Poroto, Upopoy celebrates natural harmony and heritage rather than skyscrapers.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '沖縄では琉球王国時代の歴史を受け継ぎ、紅型（びんがた）染め、三線（さんしん）の音楽、屋根の上の守り神「シーサー」、独自の言葉（うちなーぐち）が大切にされています。これは何を示しますか。',
    answer: '日本列島には地域ごとの歴史と交易が育んだ豊かな多文化遺産があること',
    distractors: [
      '沖縄の文化は東京の江戸文化と歴史的に完全に同一であること',
      '沖縄では伝統楽器や工芸品がすべて法律で禁止されていること',
      'シーサーは沖縄の海で獲れる食用魚の名前であること',
    ],
    rationale: 'Okinawa\'s Ryukyu Kingdom legacy—bingata textiles (紅型), sanshin lute (三線), shisa guardian lions (シーサー), and Uchinaaguchi—demonstrates rich regional multiculturalism across the Japanese archipelago.',
    wrongReasons: [
      'The Ryukyu Kingdom traded widely with China, Southeast Asia, and Japan, creating a distinct heritage from Edo.',
      'Traditional Okinawan arts and crafts are proudly taught, celebrated, and designated as cultural treasures.',
      'Shisa are mythical lion-dog roof guardians protecting homes from evil spirits rather than edible fish.',
    ],
  },
  // Topic 2.4 (+2)
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '友人に土曜日の映画に誘われた時、日本人は「行きたいんだけど、ちょっと土曜日は予定があって……」と語尾を濁して断ることがよくあります。この間接表現の目的は？',
    answer: '相手の気持ちを傷つけず、人間関係の調和（和）を穏やかに保つため',
    distractors: [
      '土曜日ならいつでも暇だから必ず行くという強い承諾を伝えるため',
      '誘ってくれた友人に二度と話しかけないでほしいと怒るため',
      '相手の質問が日本語として聞こえなかったふりをするため',
    ],
    rationale: 'Soft trailing refusals like ちょっと... (chotto..., "a little...") preserve social harmony (和, wa) and save face by declining gently without uttering a blunt "no" (いいえ).',
    wrongReasons: [
      'Saying ちょっと予定があって... is a clear polite refusal rather than accepting the movie invitation.',
      'Softening the decline specifically keeps the friendship warm rather than expressing anger or cutting ties.',
      'The speaker understood the invitation clearly and responded using standard Japanese indirect pragmatics.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '部活動や職場の「先輩・後輩（せんぱい・こうはい）」関係について、ある留学生は「最初は敬語に緊張したが、先輩がノートを貸してくれたり進路を相談に乗ってくれたりして心強かった」と語りました。この気づきが示す点は？',
    answer: '先輩・後輩関係は上下の礼儀だけでなく、相互の支援と指導の絆でもあること',
    distractors: [
      '先輩は後輩に挨拶を強要するだけで一切助けてくれないこと',
      '後輩は先輩に質問したり相談したりすることが全面的に禁じられていること',
      '日本の学校や職場には年齢や経験による敬語の使い分けが存在しないこと',
    ],
    rationale: 'The exchange student discovers that senpai-kōhai (先輩・後輩) dynamics combine respectful language from juniors with genuine mentorship, academic guidance, and responsibility from seniors.',
    wrongReasons: [
      'Lending notes and advising on future paths directly demonstrate caring mentorship rather than mere strictness.',
      'Seeking advice from experienced senpai is warmly encouraged as a core feature of the relationship.',
      'The student specifically noted adjusting to keigo honorifics used with senpai in clubs and workplaces.',
    ],
  },
  // Topic 2.5 (+3)
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '先生に「もう昼ごはんを食べましたか」と尊敬語（そんけいご）を使って丁寧に尋ねたい場合、最も正しい表現はどれですか。',
    answer: '先生、もう昼ごはんを召し上がりましたか',
    distractors: [
      '先生、もう昼ごはんをいただきましたか',
      '先生、もう昼ごはんを食ったのか',
      '先生、もう昼ごはんを参りましたか',
    ],
    rationale: 'To elevate a teacher\'s action of eating respectfully, use the honorific sonkeigo verb 召し上がる (meshiagaru -> 召し上がりましたか), never humble kenjōgo いただく.',
    wrongReasons: [
      'いただく is humble kenjōgo used for one\'s own eating, so applying it to a teacher lowers the teacher improperly.',
      '食ったのか is rough, masculine casual speech completely inappropriate when addressing a teacher.',
      '参る (mairu) is the humble verb for "to go/come", not an honorific verb for eating lunch.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '大学教授の研究室を訪ね、「明日もう一度レポートをお持ちします」と伝える時、「お持ちします」は敬語のどの種類にあたり、誰の動作を表しますか。',
    answer: '謙譲語（けんじょうご）であり、話し手自身の動作をへりくだって表す',
    distractors: [
      '尊敬語（そんけいご）であり、教授の動作を高めて表す',
      'タメ口（くだけた普通体）であり、親しい友人だけに使う',
      '受身形（うけみけい）であり、レポートを誰かに奪われたことを表す',
    ],
    rationale: 'The pattern お + verb stem + する (お持ちします, o-mochi shimasu) is humble language (謙譲語, kenjōgo), respectfully lowering the speaker\'s own action of bringing the report to the professor.',
    wrongReasons: [
      'Sonkeigo uses お + stem + になる (お持ちになります) to elevate someone else\'s action, not the speaker\'s.',
      'お持ちします is high formal keigo suited to professors and clients, the exact opposite of casual tameguchi.',
      'Passive voice uses 持たれる rather than the humble kenjōgo construction お持ちします.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '丁寧語（ていねいご）の「です・ます」体は、初対面の相手や店員、年上の人との会話で広く使われます。丁寧語の基本的な働きは？',
    answer: '聞き手に対して礼儀正しく丁寧な距離感を保つこと',
    distractors: [
      '自分の動作だけを常に低くして相手に謝罪し続けること',
      '家族や小学生の弟に対しても必ず使わなければならないこと',
      '過去の出来事だけを表し、未来の予定には使えないこと',
    ],
    rationale: 'Polite language (丁寧語, teineigo: です・ます) shows courteous respect directly toward the listener in everyday interactions with new acquaintances, shop staff, and elders.',
    wrongReasons: [
      'Lowering one\'s own action is kenjōgo, whereas teineigo simply adds general politeness toward the listener.',
      'Within close family or with younger siblings, Japanese speakers naturally use plain form (普通体).',
      'です・ます works flexibly across present, future, and past tenses (行きます / 行きました).',
    ],
  },
  // Topic 2.6 (+2)
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '部活の大会で負けて落ち込む後輩に、先輩が「七転び八起き（ななころびやおき）だよ。次の試合に向けてまた練習しよう」と励ましました。このことわざの意味は？',
    answer: '何度失敗しても諦めずに立ち上がり、粘り強く挑戦し続けること',
    distractors: [
      '一日に必ず七回だけ転んで八回目は休むという運動ルール',
      '一度でも試合に負けたらすぐに部活をやめるべきだという教え',
      '朝七時に起きて八時に寝る規則正しい生活リズムのこと',
    ],
    rationale: 'The beloved proverb 七転び八起き (nanakorobi yaoki, "fall down seven times, get up eight") encourages resilient perseverance after setbacks, often paired with tumbling Daruma dolls.',
    wrongReasons: [
      'The numbers seven and eight metaphorically symbolize repeated resilience rather than a literal falling rule.',
      'The senpai explicitly urges practicing for the next match rather than quitting after a loss.',
      'The saying describes emotional resilience in adversity rather than waking and sleeping times.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '「雨が降ってきた時、クラスメートが私に傘を貸して____。」話し手（私）が親切を受けた感謝の視点を表すのに最も自然な補助動詞は？',
    answer: 'くれた',
    distractors: [
      'あげた',
      'さしあげた',
      'やった',
    ],
    rationale: 'In Japanese giving/receiving grammar (授受表現), くれる (貸してくれた, kashite kureta) is required whenever someone else performs a kind action toward the speaker («私に») or the speaker\'s in-group.',
    wrongReasons: [
      'あげる is used when the speaker gives outward to someone else, never when someone gives to «私».',
      'さしあげる is the humble form of あげる for giving outward to a superior, which fails when «私» receives.',
      'やる is used for giving downward to pets or plants, never when a classmate generously lends you an umbrella.',
    ],
  },

  // ===================== UNIT 3: 美と芸術の影響 (+13 -> 50) =====================
  // Topic 3.1 (+2)
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の伝統美学「わび・さび」は、派手な装飾よりも簡素さ、静けさ、長い年月が刻んだ素朴な風合いに美を見いだします。最も「わび・さび」を体現する例は？',
    answer: '苔むした石灯籠と手びねりの素朴な茶碗がある静かな茶室',
    distractors: [
      'ネオンが激しく点滅し大音量の音楽が流れる深夜のゲームセンター',
      '金とダイヤモンドを全面に敷き詰めたまばゆい豪華客船のロビー',
      '傷一つない大量生産の白いプラスチック製使い捨てコップ',
    ],
    rationale: 'Wabi-sabi (わび・さび) prizes rustic simplicity, quietude, and the patina of time—vividly embodied in a moss-covered stone lantern and hand-shaped stoneware tea bowl inside a tranquil tea room.',
    wrongReasons: [
      'Flashing neon and loud arcade noise embody hyper-stimulation, the exact opposite of wabi-sabi stillness.',
      'Dazzling gold-and-diamond luxury contrasts sharply with wabi-sabi\'s restrained simplicity.',
      'Uniform mass-produced disposable plastic lacks the organic imperfection and aged character of wabi-sabi.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '桜の花が満開からわずか一週間ほどで潔く散っていく姿に、日本人は「物の哀れ（もののあわれ）」を感じてきました。この美意識の核心は？',
    answer: '移ろいゆく儚いものだからこそ胸に響く、しみじみとした情緒と愛おしさ',
    distractors: [
      '散った花びらを掃除するのが面倒だという強い不満の気持ち',
      '一年中まったく枯れない造花だけを美しいとする価値観',
      '自然の季節変化には一切関心を持たない無感動な態度',
    ],
    rationale: 'Mono no aware (物の哀れ) is the gentle, poignant empathy for life\'s impermanence—why fleeting cherry blossoms (桜) stir deep bittersweet appreciation precisely because they bloom and scatter swiftly.',
    wrongReasons: [
      'Mono no aware is a tender aesthetic sensitivity to transience rather than annoyance over sweeping petals.',
      'Permanent artificial flowers lack the seasonal impermanence that gives mono no aware its emotional depth.',
      'Acute attentiveness to shifting seasons lies at the very core of Japanese classical aesthetics.',
    ],
  },
  // Topic 3.2 (+2)
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '割れたり欠けたりした陶磁器を漆（うるし）で継ぎ、その継ぎ目に金粉を蒔いて美しく再生する日本の伝統修復技法を「金継ぎ（きんつぎ）」と言います。金継ぎが伝える哲学は？',
    answer: '傷や歴史を隠さず新たな美しさとして受け入れ、物を大切に使い続ける心',
    distractors: [
      '少しでもひびが入った器は即座に捨てて新品を買い替える消費主義',
      '壊れた箇所をまったく見えないように工場で溶かし直す大量製造法',
      '陶磁器をわざと床に落としてすべて粉々に砕く現代パフォーマンス',
    ],
    rationale: 'Kintsugi (金継ぎ, "golden joinery") repairs broken ceramics with urushi lacquer dusted with gold, honoring fractures as part of the vessel\'s history rather than hiding or discarding damaged objects.',
    wrongReasons: [
      'Kintsugi embodies mindful repair and longevity (もったいない), opposing throwaway replacement culture.',
      'Rather than melting pottery down to erase flaws, kintsugi highlights the golden seam openly.',
      'Artisans carefully restore accidentally chipped heirloom bowls rather than smashing ceramics on purpose.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '茶道（さどう）の精神を表す四字熟語「和敬清寂（わけいせいじゃく）」や「一期一会（いちごいちえ）」が大切にされています。「一期一会」の教えとは？',
    answer: 'この出会いは一生に一度きりと思い、その瞬間を誠心誠意もてなすこと',
    distractors: [
      '同じお茶会に毎年必ず同じ客だけを招待しなければならない規則',
      '抹茶は一度に一杯しか飲んではいけないという医学上の制限',
      '初対面の客とは二度と会わないよう連絡先を交換しない決まり',
    ],
    rationale: 'Ichi-go ichi-e (一期一会, "one time, one meeting") teaches tea hosts and guests to treasure every gathering as a singular, unrepeatable moment worthy of wholehearted sincerity.',
    wrongReasons: [
      'Even when meeting familiar friends repeatedly, each gathering is unique and cannot be replayed identically.',
      'The phrase concerns mindful human presence rather than imposing a medical limit on cups of matcha.',
      'Cherishing each meeting deepens human bonds rather than forbidding future contact.',
    ],
  },
  // Topic 3.3 (+2)
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の伝統話芸「落語（らくご）」では、噺家（はなしか）が着物姿で座布団に正座し、扇子（せんす）と手ぬぐいだけを使って複数の登場人物を演じ分け、最後に「オチ」で笑わせます。落語の魅力は？',
    answer: '最小限の小道具と豊かな声色・仕草で観客の想像力を広げる語り芸',
    distractors: [
      '五十人以上の俳優が巨大な豪華セットを走り回る無言劇',
      '観客が笑うことを厳しく禁止した重苦しい悲劇朗読会',
      '最新の映像プロジェクションだけで物語を進める無人の上映会',
    ],
    rationale: 'Rakugo (落語) showcases minimalist storytelling mastery: seated on a cushion (座布団) with just a folding fan (扇子) and hand towel (手ぬぐい), one performer shifts gaze and voice to embody whole towns before delivering a clever punchline (オチ).',
    wrongReasons: [
      'A lone seated storyteller performs every character through voice and gesture rather than a fifty-actor cast.',
      'Comic wit and a clever final punchline (オチ) are designed expressly to delight audiences with laughter.',
      'Live human verbal artistry and audience rapport define rakugo rather than automated projection shows.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'ユネスコ無形文化遺産にも登録されている能（のう）では、演者が「能面（のうめん）」を着け、面の角度をわずかに上下させることで喜びや悲しみの表情を生み出します。この表現の特徴は？',
    answer: '抑えた動きと光影の繊細な変化によって深い内面感情を象徴的に表すこと',
    distractors: [
      '大げさに跳び回りながら一分間に何百語も早口で叫び続けること',
      '面を着けるため観客には喜怒哀楽が一切伝わらないこと',
      '舞台照明をすべて消して真っ暗な中で上演する規則があること',
    ],
    rationale: 'Noh theater (能) uses subtle tilts of carved masks (能面, nōmen)—tilting upward to brighten (照らす) or downward to shade (曇らす)—to evoke profound emotion through disciplined, restrained movement.',
    wrongReasons: [
      'Noh is celebrated for slow, meditative poise rather than frantic jumping or rapid-fire shouting.',
      'Skillful shifts in mask angle and shadow convey remarkably vivid sorrow, joy, and mystery to viewers.',
      'Clear stage illumination lets subtle shadows play across the carved wooden mask.',
    ],
  },
  // Topic 3.4 (+2)
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '松尾芭蕉の有名な俳句「古池や 蛙飛びこむ 水の音」は、五・七・五の十七音から成り、春の季節を表す「季語（きご）」として「蛙（かわず）」が詠み込まれています。季語の役割は？',
    answer: 'わずか十七音の中に季節の情景や空気感を豊かに呼び起こすこと',
    distractors: [
      '俳句の作者の年齢と出身都道府県を必ず記録するための記号',
      '一句の長さを百音以上に延ばして長い小説にするための言葉',
      '自然や季節への言及を俳句から完全に取り除くための決まり',
    ],
    rationale: 'A seasonal word (季語, kigo)—like spring frog (蛙) in Bashō\'s 5-7-5 haiku—condenses an entire season\'s sensory atmosphere into just seventeen morae.',
    wrongReasons: [
      'Kigo anchors the poem in nature\'s seasonal cycle rather than listing the poet\'s age or home prefecture.',
      'Haiku intentionally stays compact at 5-7-5 morae rather than expanding into a hundred-syllable novel.',
      'Seasonal nature imagery is a foundational requirement of traditional haiku rather than being excluded.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本のアニメや漫画は世界中で親しまれ、作品をきっかけに日本語学習を始めたり、物語の舞台となった地方の町を巡る「聖地巡礼（せいちじゅんれい）」を楽しんだりする海外ファンも増えています。これは何をもたらしていますか。',
    answer: 'ポップカルチャーを通じた国際文化交流と地方観光の活性化',
    distractors: [
      '海外で日本語を学ぶ学生数の急激な減少',
      '日本の伝統文化や地方都市に対する世界的な無関心',
      'アニメの舞台となった地域の商店がすべて閉店する現象',
    ],
    rationale: 'Global fans learning Japanese and visiting real-life anime settings ("pop-culture pilgrimage", 聖地巡礼, seichi junrei) demonstrate how manga and anime foster cultural diplomacy and revitalize local towns.',
    wrongReasons: [
      'Manga and anime rank among the strongest motivators drawing international students into Japanese classes.',
      'Pop-culture tourism frequently sparks deeper curiosity about Japanese shrines, food, and regional history.',
      'Local bakeries, rail lines, and inns often see lively economic boosts from respectful visiting fans.',
    ],
  },
  // Topic 3.5 (+3)
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の伝統的な和室（わしつ）は、い草の畳（たたみ）、光をやわらかく通す障子（しょうじ）、空間を仕切る襖（ふすま）で構成され、布団をしまえば居間にも寝室にもなります。和室の利点は？',
    answer: '限られた空間を多目的に使い分け、日本の高温多湿な気候に適応できること',
    distractors: [
      '畳を毎日コンクリートで固めて家具を一切動かせなくすること',
      '障子に黒い鉄板を張って太陽の光を完全に遮断すること',
      '一つの和室は絶対に寝るためだけにしか使えないこと',
    ],
    rationale: 'Traditional Japanese washitsu (和室) rooms use breathable rush tatami (畳), translucent shōji screens (障子), and foldable futons (布団) to adapt gracefully to humid summers and serve flexibly as living, dining, or sleeping spaces.',
    wrongReasons: [
      'Tatami mats are woven from natural rush grass (い草) to absorb humidity rather than being cemented.',
      'Shōji panels use translucent washi paper to diffuse soft natural daylight gently throughout the room.',
      'Storing futons in the closet (押入れ) during the day makes washitsu uniquely multifunctional.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '夏の夜の花火大会や盆踊りでは、多くの若者が涼しい綿素材の「浴衣（ゆかた）」を着て出かけます。成人式や結婚式で着る正装の「着物（振袖など）」と比べた浴衣の特徴は？',
    answer: '軽やかで着付けがしやすく、夏のカジュアルな季節行事を楽しめる和装',
    distractors: [
      '真冬の雪山登山専用の厚手ウール製コートであること',
      '何枚も絹の重ね着が必要で夏の屋外では絶対に着られないこと',
      '公式の国会開会式だけで着用が許されている礼服であること',
    ],
    rationale: 'Yukata (浴衣) is an unlined, breathable cotton summer robe that is far lighter and easier to wear than formal silk kimono (振袖, furisode), making it beloved at summer fireworks (花火大会) and hot-spring inns.',
    wrongReasons: [
      'Yukata is a light cotton summer garment rather than insulated winter mountaineering gear.',
      'Unlike multi-layered formal silk kimono, yukata is a single airy layer designed specifically for warm summer evenings.',
      'Yukata is casual seasonal and resort attire rather than formal parliamentary ceremony dress.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本発のミニマルな日用品ブランドや伝統的な「風呂敷（ふろしき）」は、無駄を省いた機能美と繰り返し使える持続可能性で海外でも高く評価されています。風呂敷の現代的魅力は？',
    answer: '一枚の布で多様な形の物を包める工夫と、使い捨て包装を減らす環境意識',
    distractors: [
      '一度お弁当を包んだら必ず燃やして捨てる使い捨ての紙であること',
      '正方形の小さな箱しか包めず瓶や本にはまったく使えないこと',
      '金属製で非常に重いため持ち運びには不向きであること',
    ],
    rationale: 'Traditional wrapping cloth (風呂敷, furoshiki) exemplifies minimalist Japanese design: a single lightweight reusable cloth folds ingeniously around boxes, books, or bottles, cutting single-use bags and wrapping waste.',
    wrongReasons: [
      'Furoshiki is durable washable fabric reused for years rather than disposable paper burned after one use.',
      'Clever knotting techniques wrap cylindrical bottles, round watermelons, and books effortlessly.',
      'Lightweight cotton or silk furoshiki folds pocket-flat, making it effortless to carry daily.',
    ],
  },
  // Topic 3.6 (+2)
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '文化比較プレゼンの一文：「西洋の油絵が画面全体を豊かな色彩で塗り込める____、日本の水墨画は墨の濃淡と余白を生かして情景を暗示します。」空欄に最適な対比表現は？',
    answer: 'のに対して',
    distractors: [
      'おかげで',
      'せいで',
      'ために',
    ],
    rationale: 'The contrastive connector のに対して (no ni taishite, "whereas / in contrast to") cleanly juxtaposes Western oil painting\'s full-canvas color with Japanese suibokuga (水墨画) ink shading and open space.',
    wrongReasons: [
      'おかげで ("thanks to") expresses a positive cause rather than contrasting two distinct artistic traditions.',
      'せいで ("because of [a negative cause]") assigns blame rather than setting up a balanced aesthetic comparison.',
      'ために expresses purpose or reason ("in order to / because") instead of artistic contrast.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '建築評論の一節：「京都の町家を改装した現代カフェは、古い梁や中庭の趣を大切に生かしている一方で、バリアフリーの段差解消や断熱性も巧みに両立している。」筆者の評価は？',
    answer: '伝統美の保存と現代的な快適さ・アクセシビリティの調和を高く評価している',
    distractors: [
      '古い町家を改装すること自体を文化破壊だとして厳しく批判している',
      '断熱性やバリアフリーに配慮したせいで店の雰囲気が台無しだと嘆いている',
      '歴史的建築には一切手を触れず、誰も入れない廃墟にすべきだと主張している',
    ],
    rationale: 'Using 大切に生かしている ("cherishes and leverages") paired with 一方で...巧みに両立している ("while skillfully combining") expresses high praise for harmonizing historic machiya (町家) charm with modern accessibility and insulation.',
    wrongReasons: [
      'The critic commends the renovation as skillful harmonization rather than condemning it as cultural destruction.',
      'Barrier-free step removal and insulation are praised as smart modern comforts rather than ruining the ambiance.',
      'The excerpt celebrates living adaptive reuse that welcomes visitors safely rather than leaving townhouses abandoned.',
    ],
  },

  // ===================== UNIT 4: 科学技術と私たちの生活 (+13 -> 50) =====================
  // Topic 4.1 (+2)
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '東海道新幹線は1964年の東京オリンピック直前に開業して以来、極めて高い定時性と安全記録を維持し、一日の平均遅延時間は数十秒程度に抑えられています。この実績を支えているのは？',
    answer: '専用軌道の分離設計、自動列車制御システム、そして緻密な点検・清掃体制',
    distractors: [
      '一般の自動車道路と同じ踏切を多数設けて信号待ちをする仕組み',
      '時刻表を一切公開せず、運転士の気分で発車時刻を決める運用',
      '一日に上下線あわせて二本しか列車を走らせない極端な少本数',
    ],
    rationale: 'Shinkansen (新幹線) punctuality and safety rest on grade-separated tracks with zero road crossings, Automatic Train Control (ATC), rigorous overnight inspections, and famous seven-minute turnaround cleaning.',
    wrongReasons: [
      'Shinkansen tracks are completely grade-separated with zero street-level railway crossings to ensure high-speed safety.',
      'Japanese rail timetables operate to the second rather than departing at a driver\'s whim.',
      'The Tokaido Shinkansen dispatches hundreds of high-frequency trains daily—often every few minutes at peak hours.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の通勤・通学客はSuicaやPASMO、ICOCAなどの交通系ICカードを改札機に軽くかざすだけで乗車でき、駅の自動販売機やコンビニの支払いにも使えます。この技術の利点は？',
    answer: '切符購入の手間を省き、混雑する改札を数秒で通過できる高い利便性',
    distractors: [
      '東京と大阪で必ず紙の切符を毎回手書きで購入しなければならないこと',
      '電車以外のコンビニや自販機では一切使えないよう制限されていること',
      '改札を通るたびに暗証番号を十桁入力しなければならないこと',
    ],
    rationale: 'Contactless transit IC cards (交通系ICカード: Suica, PASMO, ICOCA) process taps in fractions of a second across interoperable regional rail networks, buses, vending machines, and convenience stores.',
    wrongReasons: [
      'Mutual nationwide interoperability lets travelers tap one IC card seamlessly across Tokyo, Osaka, and beyond.',
      'The prompt explicitly notes that transit IC cards also serve as quick e-money at kiosks and convenience stores.',
      'Instant contactless FeliCa tapping requires no PIN entry, keeping packed commuter gates flowing smoothly.',
    ],
  },
  // Topic 4.2 (+2)
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '超高齢社会が進む日本では、介護施設で高齢者の立ち上がりを補助する装着型ロボットや、会話・癒やしを提供するコミュニケーションロボットの導入が進んでいます。主な目的は？',
    answer: '介護職員の身体的負担を軽減し、利用者の自立と心の張り合いを支えること',
    distractors: [
      '介護施設の人間スタッフを全員解雇して無人施設にすること',
      '高齢者が家族や地域住民と会話する機会を完全になくすこと',
      'ロボットを操作するために入居者全員にプログラミング試験を課すこと',
    ],
    rationale: 'Assistive care robotics (介護ロボット, kaigo robotto) ease caregivers\' heavy lifting strain while companion robots stimulate conversation and joy—supporting, never replacing, compassionate human care.',
    wrongReasons: [
      'Care robots reduce caregiver back injury and fatigue so staff have more time for warm personal interaction.',
      'Communication robots spark social smiles and conversation rather than isolating seniors from loved ones.',
      'Intuitive voice and sensor interfaces let elderly residents interact naturally without coding knowledge.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '人手不足に直面する日本の飲食店やスーパーでは、配膳ロボット、セルフレジ、モバイル注文が普及しています。一方、高齢者からは「店員と一言交わす有人レジも残してほしい」という声もあります。この議論が示すのは？',
    answer: '自動化による効率化と、人の温かさや使いやすさへの配慮を両立する重要性',
    distractors: [
      '日本の店舗ではすべての機械設備が法律で使用禁止になったこと',
      '高齢者は新しい技術について意見を述べるべきではないということ',
      '自動レジを導入すれば店舗の商品はすべて無料になるということ',
    ],
    rationale: 'Balancing serving robots and self-checkouts with staffed cashier lanes shows Japan\'s ongoing effort to solve labor shortages through automation without losing human warmth (おもてなし) and accessibility.',
    wrongReasons: [
      'Robots and self-checkouts are widely adopted across Japan alongside retained staffed lanes.',
      'Listening to senior shoppers helps retailers design inclusive hybrid service options.',
      'Automation streamlines staffing efficiency while shoppers still pay normal retail prices.',
    ],
  },
  // Topic 4.3 (+2)
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の気象庁が運用する「緊急地震速報（きんきゅうじしんそくほう）」は、強い揺れ（S波）が到達する前に初期微動（P波）を検知してテレビやスマートフォンへ警報を送ります。数秒の予告が命を救う理由は？',
    answer: '机の下に隠れる、火を消す、新幹線やエレベーターを安全停止する時間を生むから',
    distractors: [
      '地震の発生そのものを電波の力で完全に止めて消滅させられるから',
      '地震が起きる一週間前に正確な震度と発生時刻を必ず予言できるから',
      '警報が鳴ったらすぐにエレベーターで最上階へ昇る合図になるから',
    ],
    rationale: 'Japan\'s Earthquake Early Warning (緊急地震速報, kinkyū jishin sokuhō) detects faster P-waves seconds before destructive S-waves arrive—triggering automatic Shinkansen braking and giving people precious seconds to take cover.',
    wrongReasons: [
      'Early warning systems detect earthquakes already underway rather than stopping tectonic plates from moving.',
      'Earthquake prediction weeks in advance remains scientifically impossible; the system provides seconds of real-time notice.',
      'During shaking, people avoid elevators (which auto-stop at the nearest floor) and shelter away from falling objects.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の高層ビルや歴史的建造物の修復では、基礎部分に特殊なゴムやダンパーを挟んで地面の揺れを建物へ伝えにくくする「免震構造（めんしんこうぞう）」が活用されています。この技術の特徴は？',
    answer: '基礎で揺れを吸収し、建物損壊や家具転倒を大きく抑える',
    distractors: [
      '地震が起きた際に建物全体をあえて大きく傾けて倒す仕組み',
      '建物の窓ガラスをすべて取り外して風を通すだけの設計',
      '木造住宅や一階建ての建物にしか適用できない古い手法',
    ],
    rationale: 'Base-isolation seismic engineering (免震構造, menshin kōzō) decouples a structure from ground motion using laminated bearings and dampers, sharply reducing structural damage and indoor furniture toppling.',
    wrongReasons: [
      'Seismic isolation stabilizes buildings during quakes rather than causing structures to tilt or collapse.',
      'Base isolation works at the foundation beneath the building rather than removing windows.',
      'Modern base isolation protects skyscrapers, hospitals, and restored national-treasure halls alike.',
    ],
  },
  // Topic 4.4 (+2)
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の多くの自治体や企業では、長年続いてきた紙の書類と「ハンコ（印鑑）」の押印文化を見直し、オンライン申請や電子署名へ移行する「DX（デジタルトランスフォーメーション）」が進んでいます。この改革の狙いは？',
    answer: '手続きの時間と紙資源を大幅に削減し、リモートワークや住民利便性を高めること',
    distractors: [
      '日本の伝統工芸である印鑑職人の歴史をすべて記憶から消すこと',
      '住民が市役所の手続きをするたびに必ず十回以上窓口へ並ぶようにすること',
      'すべてのデジタルデータを紙に印刷し直して倉庫へ積み上げること',
    ],
    rationale: 'Streamlining paper-and-seal bureaucracy (脱ハンコ) through digital transformation (DX) cuts wait times, saves paper, enables telework, and lets residents file municipal requests online.',
    wrongReasons: [
      'Artisanal hanko seals remain cherished for personal gifts and special ceremonies even as routine paperwork digitizes.',
      'Online e-government portals specifically reduce repeated in-person trips to city hall counters.',
      'DX shifts workflows to secure digital records rather than printing everything back onto stacked paper.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: '日本の学生や家族の間で広く使われるメッセージアプリLINEには、メッセージが読まれたことが分かる「既読（きどく）」機能があります。「既読スルー」を気にして疲れる若者もいるのはなぜですか。',
    answer: 'すぐ返信しなければ失礼になるという暗黙の同調圧力や気遣いを感じやすいから',
    distractors: [
      '既読が付くとスマートフォンの通話料金が十倍に跳ね上がるから',
      'LINEでは文字メッセージを送ることができずスタンプしか使えないから',
      '既読表示はメッセージが相手に届かず消去されたことを意味するから',
    ],
    rationale: 'Seeing a "read" receipt (既読, kidoku) without an immediate reply ("read-ignoring", 既読スルー) can cause social stress among youth sensitive to maintaining prompt interpersonal harmony.',
    wrongReasons: [
      'Read receipts carry no extra phone fee; the tension is purely social and psychological.',
      'Users exchange full text messages, voice calls, and expressive stickers (スタンプ) on LINE.',
      '既読 specifically confirms the recipient opened the message rather than indicating delivery failure.',
    ],
  },
  // Topic 4.5 (+3)
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の宇宙航空研究開発機構（JAXA）の小惑星探査機「はやぶさ2」は、遠い小惑星リュウグウから微粒子サンプルを地球へ持ち帰ることに成功しました。この成果の科学的価値は？',
    answer: '太陽系の誕生や地球の海・生命の起源を解き明かす貴重な手がかりを与えること',
    distractors: [
      '小惑星リュウグウに大型ショッピングモールを建設するための測量',
      '地球上のすべての海水と酸素を宇宙へ運び出す計画の第一歩',
      '宇宙空間では精密ロボット技術が一切機能しないという証明',
    ],
    rationale: 'JAXA\'s Hayabusa2 (はやぶさ2) returned pristine asteroid Ryugu samples containing organic compounds and water-bearing minerals—illuminating how Earth\'s oceans and life\'s building blocks originated.',
    wrongReasons: [
      'Hayabusa2 was a pure planetary-science sample-return mission rather than commercial real-estate surveying.',
      'Analyzing trace water in asteroid minerals studies Earth\'s origins rather than exporting Earth\'s oceans.',
      'Autonomous touchdown and capsule return across millions of kilometers proved extraordinary robotics precision.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '山中伸弥教授らが開発した「iPS細胞（人工多能性幹細胞）」は、体のさまざまな組織の細胞に変化できる性質を持ち、日本の再生医療研究で注目されています。期待されている応用分野は？',
    answer: '難病の仕組み解明、新薬開発、傷ついた網膜や心筋などの再生治療',
    distractors: [
      'スマートフォンのバッテリー容量を百倍にする金属電池の製造',
      '新幹線の車体を軽くするためのアルミニウム合金の溶接技術',
      '古い紙の書籍を電子書籍に変換する高速スキャナーの開発',
    ],
    rationale: 'Nobel laureate Shinya Yamanaka\'s induced pluripotent stem cells (iPS細胞) reprogram adult cells to model rare diseases, screen new drugs safely, and advance regenerative therapies for retinal and cardiac tissue.',
    wrongReasons: [
      'iPS cells are living biological stem cells used in biomedical research rather than metal phone batteries.',
      'Railcar metallurgy belongs to mechanical engineering completely separate from cellular medicine.',
      'Document digitization scanners have no connection to regenerative stem-cell biology.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '日本の大学や自治体では、生成AI（人工知能）を翻訳や資料要約に活用する一方、著作権侵害や個人情報の入力防止、事実確認（ファクトチェック）のガイドラインを整備しています。この姿勢の特徴は？',
    answer: 'AIの利便性を前向きに生かしつつ、倫理・権利・正確性のリスクを管理する姿勢',
    distractors: [
      'AIの出力は常に100%正しいと信じて確認作業を全廃する方針',
      '大学構内からすべてのパソコンとインターネット回線を撤去する決定',
      '学生の個人情報や成績表をそのまま公開AIへ入力することを義務づける規則',
    ],
    rationale: 'Using generative AI for drafting support and translation while enforcing copyright, privacy, and fact-checking guidelines models balanced, responsible innovation governance.',
    wrongReasons: [
      'Requiring fact-checking explicitly recognizes that AI models can hallucinate inaccurate details.',
      'Guidelines promote safe, informed computer and AI literacy rather than removing campus technology.',
      'Privacy rules strictly forbid pasting confidential student records into public AI prompts.',
    ],
  },
  // Topic 4.6 (+2)
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '駅の電光掲示板の案内：「快速（かいそく）電車は各駅停車と異なり、途中の3駅を通過して25分で終点に着きます。なお、強風の影響で現在約4分の遅れが出ています。」どの説明が正しいですか。',
    answer: '快速は一部の駅に止まらず通常25分で着くが、今は強風で約4分遅れている',
    distractors: [
      '快速電車はすべての駅に必ず停車するため各駅停車より時間がかかる',
      '強風のため終点までのすべての電車が本日は完全に運休している',
      '快速電車は通常より4分早く終点へ到着する予定になっている',
    ],
    rationale: 'Reading transit notices carefully distinguishes 快速 (rapid train skipping 3 intermediate stops, 25 min normally) from 各駅停車 (local train), plus notes the current ~4-minute wind delay (約4分の遅れ).',
    wrongReasons: [
      'The notice explicitly states the rapid train skips three intermediate stations unlike the local train.',
      'Trains are still running with a minor four-minute delay rather than being canceled all day.',
      '遅れ means a delay (arriving later), not arriving four minutes ahead of schedule.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '技術ニュースの一文：「この新型太陽光パネルは日本の研究チームによって開発され、雨の日でも効率よく発電できる点が注目されている。」下線部「開発され」の文法形式と働きは？',
    answer: '受身形（うけみけい）で、新型パネルを主語にして客観的に成果を紹介している',
    distractors: [
      '使役形（しえきけい）で、パネルが研究者に命令して働かせたことを表す',
      '可能形（かのうけい）で、まだ一度も開発できていない将来の夢を表す',
      '命令形（めいれいけい）で、読者に今すぐパネルを作るよう命じている',
    ],
    rationale: 'In formal Japanese technical journalism, the passive form 開発され (kaihatsu sare, paired with によって "by") places the new solar panel cleanly in subject position for objective reporting.',
    wrongReasons: [
      'Causative (使役形) would be 開発させ, and an inanimate solar panel cannot command researchers.',
      'Potential form (可能形) is 開発できる, whereas 開発され reports an already completed innovation.',
      'Imperative (命令形) is 開発しろ/せよ, never used to describe news achievements objectively.',
    ],
  },

  // ===================== UNIT 5: 現代生活と生活の質 (+14 -> 50) =====================
  // Topic 5.1 (+2)
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の小中学校や高校では、外部の清掃業者に任せきりにせず、生徒全員が毎日放課後などに教室や廊下を掃除する「掃除の時間」があります。この習慣の教育的な狙いは？',
    answer: '公共の場への責任感、物を大切にする心、仲間との協力を育むこと',
    distractors: [
      '生徒に学校の授業料の代わりに労働賃金を稼がせること',
      '教室の掃除を理由に理科や英語の授業をすべて廃止すること',
      '成績が一番低い生徒だけに一年間ずっと掃除を押し付けること',
    ],
    rationale: 'Daily student cleaning time (掃除の時間, sōji no jikan) instills shared stewardship of public space, gratitude for shared classrooms, and teamwork across every grade level.',
    wrongReasons: [
      'Public elementary and middle schools are tuition-free; cleaning is civic character education, not wage labor.',
      'A brief 15-minute cleaning block fits neatly into the school day without cutting academic classes.',
      'All students rotate through classroom, hallway, and restroom duties equally regardless of test scores.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の大学受験生は、1月の「大学入学共通テスト」に向けて学習する一方、合格祈願のお守りを神社で受けたり、名前が「勝つ」に通じる「カツ丼」を食べたりします。こうした願掛けの役割は？',
    answer: '努力を重ねる受験生が縁起を担いで心を落ち着け、前向きな気持ちを高めること',
    distractors: [
      'カツ丼を食べれば勉強をまったくしなくても必ず満点が取れるという保証',
      '試験会場に神社のお守りを持ち込まないと受験資格が取り消される規則',
      '大学入試を廃止して料理コンテストだけで合否を決める制度',
    ],
    rationale: 'Good-luck charms (合格祈願のお守り) and wordplay meals like katsudon (カツ丼, punning on 勝つ "to win") offer emotional reassurance and family encouragement alongside rigorous exam study.',
    wrongReasons: [
      'Students still study intensely for the Common Test; good-luck customs simply boost morale and calm nerves.',
      'Exam admission depends on registration and test scores, never on carrying religious charms.',
      'University admission evaluates academic testing and applications rather than cooking contests.',
    ],
  },
  // Topic 5.2 (+2)
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'ユネスコ無形文化遺産に登録された「和食（わしょく）」の基本構成である「一汁三菜（いちじゅうさんさい）」とは、どのような食事バランスを指しますか。',
    answer: 'ご飯を中心に、汁物一品と主菜・副菜あわせて三品を組み合わせた構成',
    distractors: [
      '一日の食事をスープ一杯と甘いケーキ三つだけで済ませる構成',
      '一つの大皿に揚げ物だけを三キロ盛り付ける宴会料理の構成',
      '生野菜三種類だけを水と一緒に食べる断食メニューの構成',
    ],
    rationale: 'Ichijū-sansai (一汁三菜, "one soup, three side dishes") pairs steamed rice with miso soup, one protein main dish (主菜), and two seasonal vegetable sides (副菜)—embodying Washoku\'s nutritional balance.',
    wrongReasons: [
      'Washoku focuses on savory seasonal grains, soup, fish/tofu, and vegetables rather than three cakes.',
      'Moderate portions of varied dishes contrast directly with a massive platter of deep-fried food alone.',
      'Cooked rice, warm soup, and balanced protein dishes make ichijū-sansai far richer than a raw-vegetable fast.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本のコンビニエンスストア（コンビニ）は24時間営業の店舗が多く、おにぎりや季節限定スイーツの販売だけでなく、公共料金の支払い、宅配便発送、住民票の印刷までできます。コンビニは現代生活でどんな存在ですか。',
    answer: '食料品から行政・金融サービスまで身近に支える生活インフラ拠点',
    distractors: [
      '高級ブランド時計や自動車だけを展示販売する専門店',
      '現金や電子マネーが使えず物々交換だけで買い物をする場所',
      '平日の昼間二時間しか開いていない予約制の会員クラブ',
    ],
    rationale: 'Japanese convenience stores (コンビニ, konbini) function as neighborhood lifeline infrastructure—combining fresh onigiri and bento with utility bill payment, parcel drop-off, ATMs, and municipal certificate printing.',
    wrongReasons: [
      'Konbini specialize in everyday affordable meals and services rather than luxury watches or cars.',
      'Stores accept cash, IC transit cards, QR apps, and credit cards seamlessly rather than barter.',
      'Most urban konbini welcome anyone around the clock without reservations or membership fees.',
    ],
  },
  // Topic 5.3 (+2)
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の温泉（おんせん）や銭湯（せんとう）を利用する際、湯船（ゆぶね）に入る前に掛け湯をして体をしっかり洗い、タオルは湯船の中につけないのが基本マナーです。このルールの理由は？',
    answer: 'みんなで共有するお湯を清潔に保ち、誰もが気持ちよく入浴できるようにするため',
    distractors: [
      '湯船の中で石けんを使って髪や体を洗うことが推奨されているから',
      'タオルを湯船に沈めると温泉の効能が二倍に増えると考えられているから',
      '水着を着たまま靴を履いて湯船に入るのが伝統的な作法だから',
    ],
    rationale: 'Washing thoroughly at the shower station before soaking and keeping towels out of the shared bath (湯船, yubune) keep onsen and sentō water crystal-clean so everyone relaxes comfortably.',
    wrongReasons: [
      'Soap and shampoo belong strictly at the washing stations outside the tub, never inside the soaking water.',
      'Soaking towels in the bath violates cleanliness etiquette; bathers fold towels on their heads or set them on the rim.',
      'Traditional Japanese baths are entered without swimsuits or footwear after washing clean.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本は世界有数の長寿国として知られ、国民全員が加入する「国民皆保険（こくみんかいほけん）」制度によって医療費の自己負担が原則3割（高齢者は1〜2割）に抑えられています。この制度の利点は？',
    answer: '収入にかかわらず病気の早期受診がしやすく、予防と健康寿命を支えること',
    distractors: [
      '病院を受診するたびに治療費の全額を必ず自費で支払う仕組みであること',
      '大企業の役員だけが健康保険証を持てる限定制度であること',
      '定期健康診断や予防接種を一切受けてはいけない決まりであること',
    ],
    rationale: 'Japan\'s universal health insurance (国民皆保険, kokumin kaihoken) caps patient copays at 10–30%, encouraging early medical visits and annual screenings that support world-leading longevity.',
    wrongReasons: [
      'Universal coverage shares costs through insurance so patients pay only a capped fraction rather than 100% out-of-pocket.',
      'All legal residents—students, freelancers, employees, and retirees—enroll in universal coverage, not just executives.',
      'Annual workplace and municipal health checkups (健康診断) are a cornerstone of Japanese preventive care.',
    ],
  },
  // Topic 5.4 (+3)
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の「働き方改革」では、長時間労働の是正として時間外労働の上限規制や有給休暇の取得義務化が進められ、テレワークやフレックスタイム制を導入する企業も増えました。この改革の主な狙いは？',
    answer: '過労を防ぎつつ、家庭や生活と両立できる職場をつくること',
    distractors: [
      'すべての社員に毎月百時間以上の残業を義務づけること',
      '年次有給休暇を全面的に廃止して休日出勤を増やすこと',
      '自宅でのテレワークや時差出勤を法律で厳しく罰すること',
    ],
    rationale: 'Japan\'s Work Style Reform (働き方改革, hatarakikata kaikaku) caps overtime, mandates taking paid leave (有給休暇), and promotes telework/flextime to prevent overwork and support balanced family and personal life.',
    wrongReasons: [
      'The reform explicitly imposes statutory caps to curb excessive overtime rather than mandating 100-hour overtime.',
      'Employers are now legally required to ensure eligible employees actually take at least five paid vacation days yearly.',
      'Telework and staggered hours are actively encouraged to cut rush-hour strain and improve flexibility.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の大学生の多くは、カフェ、コンビニ、塾講師などの「アルバイト」を経験しながら学業と両立させています。学生がアルバイトから得られると評価される点は？',
    answer: '生活費や学費の足しになるだけでなく、敬語や時間厳守など社会経験を学べること',
    distractors: [
      'アルバイトを始めれば大学の卒業単位がすべて免除されること',
      '大学生のアルバイトでは一切給料が支払われず無償労働であること',
      'アルバイト先ではお客様に対して敬語を使ってはいけないこと',
    ],
    rationale: 'Part-time jobs (アルバイト, arubaito) help Japanese university students earn spending or tuition money while gaining real-world fluency in customer-service keigo, punctuality, and teamwork.',
    wrongReasons: [
      'Students balance part-time shifts alongside attending lectures and earning all required academic credits.',
      'Arubaito positions pay regulated hourly wages rather than being unpaid volunteer labor.',
      'Polite service keigo (いらっしゃいませ, ありがとうございます) is an essential skill practiced daily in part-time jobs.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '近年、仕事と休暇を組み合わせ、温泉地や自然豊かな地方の宿泊先でリモートワークをしながら余暇も楽しむ「ワーケーション」が注目されています。この新しい働き方の利点は？',
    answer: '心身をリフレッシュしながら働き、地方の宿泊施設や地域経済にも活気を生むこと',
    distractors: [
      '旅行先でインターネットを一切使わずに仕事も連絡もすべて放棄すること',
      '大都市のオフィスビルにしか滞在してはいけないという移動制限',
      '平日の観光地をさらに過疎化させて宿泊業の収入を減らすこと',
    ],
    rationale: 'Workation (ワーケーション, combining work + vacation) lets remote workers refresh in hot-spring towns or mountain retreats while bringing weekday visitors and revenue to regional inns and cafés.',
    wrongReasons: [
      'Workation relies on reliable Wi-Fi at rural hubs so professionals stay productive during work hours.',
      'The entire appeal of workation is working flexibly outside dense metropolitan office towers.',
      'Attracting weekday remote workers actively helps rural resorts smooth out off-peak occupancy.',
    ],
  },
  // Topic 5.5 (+3)
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の伝統的な宿泊施設「旅館（りょかん）」では、チェックイン時に温かいお茶と和菓子でお迎えし、夕食には地元食材の会席料理、就寝前には布団敷きなど細やかな「おもてなし」が提供されます。おもてなしの本質は？',
    answer: '見返り（チップ）を求めず、相手の立場を先読みして心を尽くす気配り',
    distractors: [
      '高額なチップを事前に渡した客にだけお茶を出す成果主義サービス',
      '宿泊客に自分で会席料理の調理と後片付けをさせるセルフ式宿',
      '地域の季節食材を使わず全国どこでも同じ冷凍食品を出す効率重視',
    ],
    rationale: 'Japanese omotenashi (おもてなし) at traditional ryokan (旅館) anticipates guests\' comfort gracefully—from welcome tea to seasonal kaiseki dinners—without expecting tips.',
    wrongReasons: [
      'Tipping is not customary in Japan; attentive service is offered wholeheartedly as a point of pride.',
      'Ryokan chefs prepare multi-course seasonal dinners and staff handle room setup for relaxing hospitality.',
      'Showcasing fresh local and seasonal regional ingredients is a hallmark of ryokan cuisine.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '京都や鎌倉などの人気観光地で観光客が集中しすぎる「オーバーツーリズム（観光公害）」が話題となる中、早朝観光の推奨、手ぶら観光の配送、地方の穴場紹介などが進められています。その目的は？',
    answer: '地域住民の穏やかな暮らしと文化財を守りつつ、持続可能な観光を実現すること',
    distractors: [
      '日本国内への外国人旅行者の入国を今後十年間完全に禁止すること',
      '狭い住宅街の路地に大型観光バスを何百台も乗り入れさせること',
      '歴史的な寺院や神社をすべて取り壊して巨大駐車場にすること',
    ],
    rationale: 'To address overtourism (オーバーツーリズム) in Kyoto and Kamakura, promoting early-morning visits, hands-free luggage forwarding, and lesser-known regional towns protects residents\' quality of life and heritage sites.',
    wrongReasons: [
      'Japan continues welcoming travelers warmly while managing crowd timing and regional dispersal responsibly.',
      'Hand-free luggage services and bus routing aim specifically to keep narrow residential lanes peaceful.',
      'Preserving historic temples and shrines is the core reason sustainable visitor management matters.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '香川県の直島（なおしま）など瀬戸内海の島々では、古い民家や自然景観に現代アートを融合させた国際芸術祭が開かれ、国内外から多くの人が訪れています。この地域活性化の特徴は？',
    answer: '芸術と島の自然・住民の暮らしを結び付け、過疎地域の新たな魅力を生み出すこと',
    distractors: [
      '島の美しい海や古い民家をすべて埋め立てて工業団地に変えること',
      '住民を島外へ強制移住させて美術館職員だけの無人島にすること',
      '観光客がフェリーに乗ることを禁じて島へのアクセスを絶つこと',
    ],
    rationale: 'The Setouchi Triennale on Naoshima (直島) and neighboring islands pairs contemporary art installations with restored island houses and sea views, revitalizing depopulating islands culturally and economically.',
    wrongReasons: [
      'The art projects harmonize thoughtfully with existing island architecture and coastal scenery rather than industrializing them.',
      'Local island elders and residents actively welcome visitors and co-host community kitchens and projects.',
      'Regular ferries connect island venues seamlessly so travelers explore art across the Seto Inland Sea.',
    ],
  },
  // Topic 5.6 (+2)
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'AP日本語のテキストチャットで、日本人の友達から「今度の日曜日、新しいカフェに行かない？」と誘われました。「もし雨が降ら____、自転車で行こうよ！」の空欄に最も自然な条件表現は？',
    answer: 'なかったら',
    distractors: [
      'ないのに',
      'ないあいだに',
      'ないせいで',
    ],
    rationale: 'For casual friendly invitations and concrete future proposals («自転車で行こうよ!»), the conditional ～たら (雨が降らなかったら, "if it doesn\'t rain") is the most natural and versatile choice.',
    wrongReasons: [
      '～のに expresses unexpected regret or contrast ("even though"), which does not fit a future rain condition.',
      '～あいだに means "while / during" rather than setting up a conditional plan for Sunday.',
      '～せいで attributes a negative result to a cause rather than proposing a bike ride if weather clears.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '議論の中で自分の意見を丁寧に述べたい時、「私は制服の選択制に賛成です。なぜなら、季節や体調に合わせて服装を選べると思うからです。」という話し方の良さは？',
    answer: '結論を先に述べ、「なぜなら」で根拠を分かりやすく示す点',
    distractors: [
      '賛成か反対かの立場をあえて最後まで絶対に言わない点',
      '反対意見を持つ人に対して失礼な暴言を浴びせて黙らせる点',
      '理由を一切説明せず同じ単語を三回繰り返すだけの点',
    ],
    rationale: 'Stating a clear stance upfront followed by なぜなら...と思うからです ("because I believe that...") models clear, courteous opinion-building ideal for AP Japanese Cultural Perspective and Conversation tasks.',
    wrongReasons: [
      'The speaker states their supportive stance («賛成です») immediately in the very first sentence.',
      'Polite です・ます form and «〜と思うからです» keep the discussion respectful and constructive.',
      'Linking comfort with weather and personal health supplies a concrete, logical supporting reason.',
    ],
  },

  // ===================== UNIT 6: 地球規模の課題 (+14 -> 50) =====================
  // Topic 6.1 (+2)
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本では65歳以上の人口比率が約3割に達する「少子高齢化（しょうしこうれいか）」が進行し、地方の村や町では若者の流出による「過疎化（かそか）」や空き家の増加が課題となっています。この状況に対する地域の取り組みは？',
    answer: '空き家バンクや移住支援、子育て給付の拡充で若い世代を呼び込むこと',
    distractors: [
      '地方の学校や病院をすべて閉鎖して若者の移住を禁止すること',
      '空き家を放置したまま道路や水道をすべて撤去すること',
      '高齢者の外出を禁じて地域社会の交流を止めること',
    ],
    rationale: 'To counter declining birthrates, aging (少子高齢化), and rural depopulation (過疎化), municipalities offer vacant-house registries (空き家バンク), relocation grants, and childcare perks to attract young families.',
    wrongReasons: [
      'Rural towns actively invest in schools, clinics, and relocation incentives to welcome young newcomers.',
      'Vacant-house registries renovate usable homes rather than abandoning community infrastructure.',
      'Rural revitalization relies on energetic collaboration between longtime seniors and arriving families.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '少子高齢化に伴う社会保障費の増大や労働力不足に対し、日本では「生涯現役社会」を目指し、希望する高齢者が65歳以降も経験を活かして働いたり地域活動に参加したりする環境づくりが進んでいます。この考え方の狙いは？',
    answer: '高齢者を支えられる側だけに固定せず、生きがいと社会参加の機会を広げること',
    distractors: [
      'すべての高齢者に体調が悪くても毎日深夜まで重労働を強制すること',
      '若い世代の就職を全面的に禁止して高齢者だけを雇うこと',
      '年金制度を廃止して高齢者の医療費補助をすべて打ち切ること',
    ],
    rationale: 'Promoting a "lifelong active society" (生涯現役社会, shōgai gen-eki shakai) lets healthy seniors who wish to stay engaged contribute skills and find purpose (生きがい, ikigai) while easing workforce shortages.',
    wrongReasons: [
      'Participation is strictly voluntary and tailored to flexible, manageable hours rather than forced heavy night shifts.',
      'Senior mentorship and part-time roles complement youth employment rather than barring young hires.',
      'Active-aging policies coexist with Japan\'s public pension and universal health insurance safety nets.',
    ],
  },
  // Topic 6.2 (+2)
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '徳島県上勝町（かみかつちょう）は「ゼロ・ウェイスト（ごみゼロ）」を掲げ、住民がごみを45種類以上に細かく分別し、使える品を持ち寄る「くるくるショップ」を運営しています。この取り組みが体現する日本の価値観は？',
    answer: 'まだ使える物を最後まで活かし切る「もったいない」と循環型社会の精神',
    distractors: [
      '分別を一切せずにすべての資源を毎日まとめて焼却する習慣',
      '新品だけを買って一度使ったら必ずゴミ箱へ捨てる生活様式',
      '住民がごみを隣町の森へ無断で投棄して処理費を省く方法',
    ],
    rationale: 'Kamikatsu Town\'s (上勝町) zero-waste program—sorting waste into 45+ categories and running a free reuse shop (くるくるショップ)—is a globally celebrated embodiment of mottainai (もったいない) and circular reuse.',
    wrongReasons: [
      'Detailed sorting achieves over 80% recycling rather than burning unsorted resources together.',
      'Reusing household goods through the exchange shop directly rejects single-use throwaway habits.',
      'Zero-waste stewardship emphasizes local accountability and recycling rather than illegal dumping.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の家庭ではペットボトルを出す際、キャップとラベルを外し、中を軽く水ですすいでつぶしてから指定の収集日に出します。このような細かい分別の利点は？',
    answer: '再生資源の純度を高め、新しいボトルや繊維製品へ高品質にリサイクルできること',
    distractors: [
      'ペットボトルをそのまま燃えるゴミに混ぜて焼却温度を下げること',
      'リサイクル工場の作業を増やしてペットボトルの再利用を妨げること',
      '飲料メーカーが今後一切リサイクル素材を使えなくなること',
    ],
    rationale: 'Removing caps/labels, rinsing, and flattening PET bottles (ペットボトル分別) prevents plastic-resin contamination, enabling high-purity "bottle-to-bottle" recycling across Japan.',
    wrongReasons: [
      'Clean PET bottles are collected separately as valuable recyclable resources rather than tossed into burnable trash.',
      'Household pre-sorting actually streamlines processing at recycling plants rather than obstructing it.',
      'High-purity sorted PET enables beverage companies to manufacture new bottles from 100% recycled resin.',
    ],
  },
  // Topic 6.3 (+2)
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の多くの家庭では「ローリングストック（日常備蓄）」という防災法を実践し、缶詰やレトルト食品、飲料水を少し多めに買って普段の食事で消費しながら買い足しています。この方法の利点は？',
    answer: '食品ロスを防ぎつつ、災害時に食べ慣れた食事を確保できる点',
    distractors: [
      '非常食を押し入れの奥に二十年間放置して腐らせてしまうこと',
      '災害が起きてからスーパーへ買いに行けば十分だという考え方',
      '普段の食事では一切水や食べ物を口にしない厳しい訓練のこと',
    ],
    rationale: 'Rolling-stock disaster preparedness (ローリングストック) rotates everyday pantry items like canned foods and water—eliminating expired waste while guaranteeing familiar, comforting meals if an earthquake strikes.',
    wrongReasons: [
      'Rotating foods through regular meals specifically prevents twenty-year forgotten supplies from expiring.',
      'Earthquakes can disrupt store deliveries immediately, making home stockpiles far safer than post-quake shopping.',
      'Rolling stock integrates smoothly into normal daily cooking rather than involving fasting drills.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '9月1日の「防災の日」には、全国の学校、職場、自治体が地震や津波を想定した避難訓練を行い、避難所の場所や家族の安否確認方法（災害用伝言ダイヤル171など）を点検します。定期訓練が大切な理由は？',
    answer: 'いざという時にパニックを抑え、地域全体で迅速・安全に助け合えるから',
    distractors: [
      '一度でも訓練をすれば将来二度と台風や地震が来なくなるから',
      '避難所の場所を住民に秘密にしておく必要があるから',
      '訓練の日は全国の消防署と病院が業務を完全に休止するから',
    ],
    rationale: 'Annual Disaster Prevention Day (防災の日, Sept 1) drills practice evacuation routes and the 171 emergency voice-message board so communities act calmly, swiftly, and cooperatively during real emergencies.',
    wrongReasons: [
      'Drills prepare human readiness and resilience rather than preventing natural geological or weather hazards.',
      'Municipal hazard maps publicize shelter locations openly so every resident and visitor knows where to go.',
      'Firefighters, hospitals, and municipal teams actively participate in drills while keeping emergency care fully staffed.',
    ],
  },
  // Topic 6.4 (+3)
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の伝統的な農村景観「里山（さとやま）」は、人の暮らしと雑木林・田んぼ・小川がほどよく関わり合うことで豊かな生物多様性を育んできました。近年、里山保全活動が重視される理由は？',
    answer: '森や田を適度に手入れし、希少な動植物と自然循環を守れるから',
    distractors: [
      '里山の森をすべて伐採して巨大なコンクリート工場を建てるため',
      '人が一切近づかないように里山全体を高い鉄条網で囲むため',
      '日本の農村には昔から昆虫や野鳥がまったく生息していないから',
    ],
    rationale: 'Satoyama (里山) landscapes—managed woodlands, rice paddies, and streams bordering villages—depend on gentle human stewardship to keep diverse frogs, fireflies, birds, and native flora thriving.',
    wrongReasons: [
      'Satoyama conservation restores living woodlands and paddies rather than paving them over for concrete factories.',
      'Unlike untouched wilderness, satoyama biodiversity flourishes specifically through sustainable human tending.',
      'Healthy satoyama ecosystems shelter remarkably rich populations of fireflies, amphibians, and migratory birds.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本ではまだ食べられるのに捨てられる「食品ロス（フードロス）」を減らすため、コンビニの賞味期限が近い商品を手前から取る「てまえどり」運動や、余剰食品を福祉団体へ届けるフードバンクが広がっています。てまえどりの効果は？',
    answer: 'すぐ食べる客が手前の商品を選ぶことで、店舗の期限切れ廃棄を減らせる',
    distractors: [
      '消費者が棚の一番奥から賞味期限が一番長い商品だけを抜き取る習慣',
      '期限切れの腐った食品をそのまま飲食店で客に出す取り組み',
      'スーパーから新鮮な野菜や弁当の売り場を完全になくす運動',
    ],
    rationale: 'Choosing front-of-shelf items when eating right away (てまえどり, temaedori) prevents perfectly fresh convenience-store sandwiches and milk from expiring unsold—cutting retail food loss (食品ロス).',
    wrongReasons: [
      'Pulling the farthest-back item leaves front products unsold until expiration, which temaedori directly counters.',
      'Temaedori involves buying completely safe, within-date food rather than serving spoiled items.',
      'Stores continue offering full fresh food selections while reducing unnecessary end-of-day waste.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '夏の冷房電力消費を抑えるため、日本では環境省の呼びかけで軽装勤務を勧める「クールビズ（Cool Biz）」が職場に定着し、近年は再生可能エネルギー（太陽光・洋上風力・地熱）の導入拡大も進んでいます。これらの共通目標は？',
    answer: '省エネルギーとクリーン電力の拡大を組み合わせて温室効果ガスを削減すること',
    distractors: [
      '真夏にネクタイと厚手のコートを着て冷房を16度まで強く冷やすこと',
      '火山国の日本に豊富な地熱資源の利用を法律で禁止すること',
      '省エネ対策をやめて石炭火力発電所だけを新しく増設すること',
    ],
    rationale: 'Pairing everyday energy conservation like Cool Biz (クールビズ, lighter summer office attire at 28°C AC) with solar, offshore wind, and geothermal power advances Japan\'s carbon-neutrality goals.',
    wrongReasons: [
      'Cool Biz specifically eliminates ties and jackets in summer so offices run air conditioning moderately.',
      'Japan\'s volcanic geology provides valuable geothermal potential being explored alongside wind and solar.',
      'Climate policy focuses on cutting greenhouse emissions through efficiency and renewables rather than adding coal.',
    ],
  },
  // Topic 6.5 (+3)
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本で暮らす外国人住民が増える中、多くの自治体が「やさしい日本語」で防災情報やごみ出しルールを発信し、地域日本語教室を開いています。「やさしい日本語」の特徴は？',
    answer: '難しい語を避け、短い文とふりがなで伝わりやすくした日本語',
    distractors: [
      '日本語を一切使わず専門的な法律ラテン語だけで書かれた文書',
      'ひらがなを使わず画数の多い旧字体の漢字だけで書く難解な文章',
      '文法を完全に無視して単語を無作為に並べただけの暗号文',
    ],
    rationale: '"Plain / Easy Japanese" (やさしい日本語, yasashii nihongo) uses short sentences, familiar vocabulary, and furigana readings so foreign residents, children, and elders grasp urgent disaster and daily civic info clearly.',
    wrongReasons: [
      'Yasashii Nihongo communicates directly in accessible Japanese rather than obscure Latin legal jargon.',
      'Adding hiragana and furigana—not dense archaic kanji—makes notices readable for diverse residents.',
      'It maintains natural, grammatically clear Japanese structured simply for rapid comprehension.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の大学や高校では、海外からの留学生と日本人学生が寮で一緒に生活しながら互いの言語や料理、価値観を学び合う「国際交流シェアハウス」が増えています。この環境の価値は？',
    answer: '日常の共同生活を通じて先入観を越えた深い異文化理解と友情が育まれること',
    distractors: [
      '留学生と日本人学生が別の建物に分かれて絶対に会話しない仕組み',
      '留学生に自国の文化や母語をすべて忘れるよう強要するルール',
      '異文化交流を妨げるために共同キッチンや談話室を閉鎖すること',
    ],
    rationale: 'Shared international student residences foster multicultural coexistence (多文化共生, tabunka kyōsei) by turning everyday cooking and conversation into genuine intercultural empathy beyond stereotypes.',
    wrongReasons: [
      'Living under one roof intentionally sparks daily dialogue rather than segregating students in separate buildings.',
      'Mutual exchange celebrates everyone\'s home language and culinary heritage rather than erasing them.',
      'Shared kitchens and lounges are the vibrant social heart where cross-cultural friendships form.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '多文化共生のシンポジウムで、ある自治体職員は「外国人住民を『支援されるお客様』としてだけでなく、地域祭りの担い手や防災リーダーとして一緒に町をつくる仲間と考えたい」と述べました。この発言の核心は？',
    answer: '一方向の支援を超え、多様な住民が対等に参画し合う地域社会を目指す視点',
    distractors: [
      '外国人住民への多言語情報提供や生活相談窓口をすべて廃止する提案',
      '地域の祭りや防災活動から外国人住民を排除すべきだという主張',
      '地域社会の課題は行政職員だけで解決し住民は関わるなという意見',
    ],
    rationale: 'Viewing foreign residents as equal co-creators of neighborhood festivals and disaster teams—not passive recipients—captures the mature ideal of inclusive multicultural coexistence (多文化共生).',
    wrongReasons: [
      'True partnership builds upon accessible multilingual support rather than dismantling helpful consultation desks.',
      'The official explicitly invites foreign residents into festival and disaster leadership rather than excluding them.',
      'Empowering diverse residents to co-lead local civic life directly contrasts with top-down exclusion.',
    ],
  },
  // Topic 6.6 (+2)
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '新聞の社説や学術レポートで主に使われる「だ・である」体（常体）と、手紙やスピーチで使われる「です・ます」体（敬体）の使い分けについて、AP日本語の文章作成で大切な原則は？',
    answer: '文章のジャンルと読み手に応じて文体を選び、一つの文章内で統一すること',
    distractors: [
      '一文ごとに「だ」と「です」を交互に混ぜて書くのが最も美しいこと',
      '新聞の社説では必ずくだけた若者スラングと絵文字を使うこと',
      '親しい友人へのテキストチャットでは必ず固い「である」体を使うこと',
    ],
    rationale: 'A vital AP Japanese writing principle is register consistency (文体の統一): select either formal editorial だ・である or polite です・ます to match genre and audience, and maintain it consistently throughout.',
    wrongReasons: [
      'Mixing だ・である and です・ます arbitrarily sentence by sentence is a classic stylistic error penalized in writing.',
      'Newspaper editorials use formal written だ・である style rather than casual teen slang or emojis.',
      'Texting a close friend calls for natural plain conversational form or light polite form, not stiff academic である.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '社説の一文：「再生可能エネルギーの普及が進んでいる____、依然として電力の安定供給や送電網の整備など解決すべき課題が残っている。」硬い論説文に最も適した逆接表現は？',
    answer: 'にもかかわらず',
    distractors: [
      'んだもん',
      'だからこそ絶対に',
      'おかげで完全に',
    ],
    rationale: 'The formal concessive conjunction にもかかわらず (ni mo kakawarazu, "despite / notwithstanding") fits newspaper editorials seamlessly, acknowledging renewable growth while emphasizing remaining grid challenges.',
    wrongReasons: [
      'んだもん is childish spoken justification completely incompatible with formal newspaper editorial style.',
      'だからこそ絶対に ("precisely because of that, definitely") expresses strong reinforcement rather than concession.',
      'おかげで完全に ("thanks to that, completely") contradicts the sentence\'s point that major grid challenges remain.',
    ],
  },
];

module.exports = { JAPANESE_ITEMS_WAVE10 };
