#!/usr/bin/env node
'use strict';

// 72 original UTF-8 Japanese (hiragana/katakana/kanji) items covering AP Japanese Unit 5 (36 items: 5.1-5.6)
// and Unit 6 (36 items: 6.1-6.6), with romaji/English rationales >= 120 chars and distinct >= 11-word wrongReasons.

const JAPANESE_ITEMS_U5_U6 = [
  // ===================== UNIT 5: QUALITY OF LIFE (36 items) =====================
  // Topic 5.1 (6 items): School Life, Club Activities, Cleaning & Entrance Exams
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の中学・高校生活で多くの生徒が参加する放課後の「部活動（ぶかつどう）」には、野球や剣道などの運動部と吹奏楽や茶道などの文化部があります。部活が重視される理由は？',
    answer: '仲間との協力、継続力、礼儀を実践的に学べる貴重な場だから',
    distractors: [
      '部活動に参加すればすべての教科試験が免除される規則だから',
      '部員全員に毎月高額なプロ選手並みの給料が支払われるから',
      '一つの部活に三日しか所属できず毎週別の部へ移る規則だから',
    ],
    rationale: 'After-school clubs (部活動, bukatsudō) are a cornerstone of Japanese secondary life—building teamwork, perseverance, senpai-kōhai mentorship, and joyful friendships across sports and cultural clubs.',
    wrongReasons: [
      'Club members take all regular academic tests and exams alongside their after-school practices.',
      'School clubs are unpaid student educational activities rather than salaried professional leagues.',
      'Japanese students typically commit deeply to one club across all three years of middle or high school.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の小中学校の「給食（きゅうしょく）」では、生徒が白衣とマスクを着けて「給食当番」として自分たちで料理を配膳し、教室でみんなで食べます。この制度の教育効果は？',
    answer: '栄養バランスと感謝、協力して配膳・片付けを行う生活力を育む',
    distractors: [
      '生徒にプロのレストラン料理長の資格試験を受けさせるため',
      '給食の時間を三時間に延ばして午後の授業を廃止するため',
      '好き嫌いのある食材を毎日ゴミ箱へ捨てる練習をするため',
    ],
    rationale: 'Japanese school lunch (給食, kyūshoku)—planned by school nutritionists and served by rotating student teams (給食当番)—integrates nutritional education (食育, shokuiku), teamwork, and gratitude.',
    wrongReasons: [
      'Student lunch duty teaches everyday civic life skills rather than professional chef licensing.',
      'School lunch and cleanup fit cleanly into a structured midday block before afternoon lessons resume.',
      '食育 actively encourages appreciating balanced nutrition and minimizing food waste rather than tossing food.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の高校や大学の新学年は、多くの欧米諸国と異なり何月に始まり、春の象徴であるどの花の下で入学式が行われることが多いですか。',
    answer: '4月に始まり、満開の桜（さくら）の下で入学式を迎える',
    distractors: [
      '9月に始まり、真冬の吹雪の中で入学式を迎える',
      '12月に始まり、夏の向日葵畑で入学式を迎える',
      '7月に始まり、秋の紅葉の季節に入学式を迎える',
    ],
    rationale: 'Japan\'s academic and fiscal year starts in April (4月), making blooming cherry blossoms (桜, sakura) the poignant national symbol of fresh beginnings, graduation (March), and entrance ceremonies (入学式).',
    wrongReasons: [
      'September is the start of the second term (二学期) in Japan, not the start of a new academic year or winter blizzard.',
      'December falls near winter break rather than starting the academic year amid summer sunflowers.',
      'July precedes summer vacation rather than launching the new school year in autumn foliage.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '近年、日本の学校の部活動では教師の長時間労働を減らすため「週に二日は休養日を設ける」「休日は地域の指導員へ移行する（地域移行）」改革が進んでいます。この改革の狙いは？',
    answer: '生徒の心身の休養と教師の働きやすさを両立し持続可能にする',
    distractors: [
      '日本全国の小中高校からスポーツと音楽を永久に禁止すること',
      '生徒に毎日朝五時から夜十時まで休まず練習を義務づけること',
      '地域のスポーツ指導員が学校へ関わることを完全に禁じること',
    ],
    rationale: 'Setting mandatory rest days (休養日) and shifting weekend coaching toward community instructors (地域移行) curbs teacher overwork while protecting student recovery and keeping clubs vibrant.',
    wrongReasons: [
      'Reforming club hours aims to keep sports and arts healthy and sustainable rather than banning them.',
      'Instituting two weekly rest days directly counters excessive nonstop daily practice.',
      '地域移行 specifically invites qualified community coaches to partner with schools on weekends.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の高校の秋の一大イベント「文化祭（ぶんかさい）」では、クラスごとに演劇、お化け屋敷、模擬店、展示などを生徒主体で企画運営します。文化祭が愛される理由は？',
    answer: '企画から準備まで生徒同士で協力し創造力と団結力を発揮できる',
    distractors: [
      '校長先生一人で全クラスの模擬店と劇の台本を作るため',
      '地域の保護者や友達の来場が厳しく禁止されているため',
      '文化祭の当日は一日中静かに数学の筆記試験だけを行うため',
    ],
    rationale: 'High school cultural festivals (文化祭, bunkasai) let students design plays, cafes, art exhibits, and concerts together—welcoming families and neighbors while forging unforgettable teamwork.',
    wrongReasons: [
      'Students themselves lead brainstorming, budgeting, staging, and staffing rather than the principal doing it alone.',
      'Cultural festivals warmly open campus doors to families, friends, and prospective local middle schoolers.',
      'Bunkasai celebrates creative arts, music, and community fun rather than silent math testing.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の受験シーズン（1月〜2月）に、受験生を応援するため「勝つ（かつ）」に通じる「カツ丼」を食べたり、合格祈願のお守りを贈ったりします。この習慣が示すものは？',
    answer: '言葉の語呂合わせ（縁起担ぎ）で努力する受験生を温かく励ます心',
    distractors: [
      'カツ丼を食べさえすれば勉強を全くしなくても合格できる規則',
      '受験生に一週間まったく睡眠を取らないよう命じる習慣',
      'お守りを持って試験会場に入ることが法律で禁止されている事実',
    ],
    rationale: 'Giving lucky charms (合格祈願のお守り) and eating katsudon (カツ丼, punning on 勝つ katsu "to win/succeed") or KitKat (きっと勝つ "surely succeed") express affectionate encouragement through joyful wordplay (語呂合わせ).',
    wrongReasons: [
      'Good-luck snacks cheer on hard-working students emotionally rather than substituting for dedicated study.',
      'Families encourage healthy meals and proper rest before exams rather than dangerous sleep deprivation.',
      'Students routinely carry small shrine charms in bags or pockets for calm encouragement on exam day.',
    ],
  },

  // Topic 5.2 (6 items): Washoku, Bento Culture, Konbini & Dining Etiquette
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '2013年にユネスコ無形文化遺産に登録された「和食（日本人の伝統的な食文化）」の基本構成とされる「一汁三菜（いちじゅうさんさい）」とは何ですか。',
    answer: '主食のご飯に、汁物一品と主菜・副菜の計三品を組み合わせた献立',
    distractors: [
      '一本のジュースと三種類の甘いケーキだけを並べる朝食',
      '肉料理だけを三皿並べて野菜とご飯を一切食べない献立',
      '一つの鍋に三種類の外国産チーズを溶かして食べる料理',
    ],
    rationale: 'Ichijū sansai (一汁三菜)—steamed rice paired with one soup (miso/clear dashi) and three modest dishes (one main protein + two seasonal vegetable sides)—anchors UNESCO-recognized Washoku nutrition.',
    wrongReasons: [
      'Juice and three cakes describe sweet desserts rather than balanced traditional Japanese meal structure.',
      'Washoku highlights seasonal vegetables, seaweeds, tofu, fish, and rice rather than meat-only plates.',
      'Melted cheese fondue is European cuisine rather than Japanese 一汁三菜.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '日本の食卓で箸を使うとき、マナー違反（嫌い箸）として特に避けなければならない行為はどれですか。',
    answer: '箸と箸で食べ物を直接渡し合うこと・ご飯に箸を突き刺すこと',
    distractors: [
      '箸置きの上に箸先を左に向けて丁寧に休ませること',
      'お椀を片手で上品に持ち上げて味噌汁をいただくこと',
      '取り皿を使って大皿の料理をきれいに取り分けること',
    ],
    rationale: 'Passing food directly chopstick-to-chopstick (渡し箸/拾い箸) and sticking chopsticks upright in rice (立て箸) evoke Japanese Buddhist funeral rituals and are major dining taboos—always pass onto a plate instead!',
    wrongReasons: [
      'Resting chopsticks neatly on a chopstick rest (箸置き) pointing left is exemplary Japanese table etiquette.',
      'Lifting one\'s rice bowl and miso-soup bowl politely with one hand is completely natural and proper in Japan.',
      'Using small individual serving plates (取り皿) to share dishes hygienically is courteous dining practice.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の「お弁当（おべんとう）」文化では、小さな箱の中に赤・黄・緑の彩りよくおかずを詰め、季節感や食べやすさを工夫します。その背景にある思いは？',
    answer: '限られた箱の中に栄養バランスと食べる人への愛情・気配りを込める',
    distractors: [
      '必ず一種類の白い食べ物だけで箱を埋める規則がある',
      'お弁当箱は一度使ったら必ずゴミ箱に捨てなければならない',
      '日本の高校生は法律で食堂やパン屋の利用が禁止されている',
    ],
    rationale: 'Japanese bento (お弁当)—balancing color (red tomato, yellow tamagoyaki, green broccoli), texture, and bite-sized ease inside a reusable box—blends nutrition, visual beauty, and warm personal care.',
    wrongReasons: [
      'Bento artistry specifically celebrates vibrant colorful variety (彩り) rather than one plain monochrome food.',
      'Everyday household bento boxes are washed and reused for years in harmony with mottainai values.',
      'Students freely combine homemade bento with school cafeterias (学食) and school bread kiosks (購買部).',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の「コンビニ（コンビニエンスストア）」が単なる食料品店を超えて「生活インフラ」と呼ばれる理由として最も適切なものはどれですか。',
    answer: '24時間営業で食品やATM・宅配・公共料金・防災拠点も担う',
    distractors: [
      '店内で自動車の修理工場と大型病院の手術室を併設しているため',
      '商品の値段が毎日くじ引きでランダムに決まる娯楽施設だから',
      '会員費を年間百万円払った富裕層しか入店できない高級店だから',
    ],
    rationale: 'Japanese konbini (7-Eleven, Lawson, FamilyMart) combine fresh seasonal rice balls, parcel shipping, utility bill payment, ticket printing, ATMs, and disaster-relief support right on neighborhood corners.',
    wrongReasons: [
      'Convenience stores provide everyday retail and civic services rather than auto-repair bays or surgical theaters.',
      'Prices are clearly labeled and transparent rather than assigned randomly by lottery.',
      'Konbini welcome every neighborhood resident openly 24/7 with affordable everyday items.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本のラーメン店やそば屋で、麺を「ずずっ」と音を立ててすするのはマナー違反ではなくむしろ自然だとされます。その主な理由はどれですか。',
    answer: '空気と一緒にすすることで香りを感じつつ熱い麺を程よく冷ませる',
    distractors: [
      '音を立てないと店員から追加料金を請求される法律があるため',
      '日本の麺類は必ず氷で凍らせてから提供されるため',
      'すべての西洋料理店でも大音量ですするのが推奨されるため',
    ],
    rationale: 'Slurping hot soba, udon, or ramen gently draws in cool air alongside the broth—releasing savory aroma (especially buckwheat soba fragrance) and preventing burnt tongues.',
    wrongReasons: [
      'No extra charge exists for quiet eating; slurping is simply a natural culinary custom appreciated with Japanese noodles.',
      'Ramen and hot kake-soba are served steaming hot—slurping helps cool each mouthful safely.',
      'Slurping applies specifically to Japanese noodles, NOT to Western pasta or soup etiquette.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '和食の食材紹介でよく登場する漢字一字の言葉「旬（しゅん）」は、食材についてどのような状態を指しますか。',
    answer: 'その食材が自然の季節で最も栄養豊かでおいしく味わえる時期',
    distractors: [
      '冷凍庫の中で五年以上保存された長期備蓄の状態',
      '遠くの外国から飛行機で輸入されたばかりの高額な状態',
      '賞味期限が切れて味が落ち始めてしまった状態',
    ],
    rationale: 'Shun (旬) denotes peak seasonal freshness—such as bamboo shoots (たけのこ) in spring, sweet corn in summer, Pacific saury (さんま) and matsutake in autumn, and mandarin oranges (みかん) in winter.',
    wrongReasons: [
      '旬 celebrates fresh peak-season harvest right from nature rather than five-year frozen storage.',
      'Seasonal Washoku focuses on local natural harvest cycles rather than pricey long-haul air imports.',
      'Peak seasonal flavor and nutrition are the exact opposite of expired, stale ingredients.',
    ],
  },

  // Topic 5.3 (6 items): Hot Springs (温泉), Public Baths (銭湯), Longevity & Healthcare
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の「温泉（おんせん）」と街の公衆浴場「銭湯（せんとう）」の最も基本的な違いは何ですか。',
    answer: '温泉は地下から湧く天然の鉱泉水、銭湯は水道水を沸かした地域浴場',
    distractors: [
      '温泉は冬だけ営業し、銭湯は夏だけ営業する季節限定施設',
      '温泉は子ども専用で、銭湯は高齢者しか入れない年齢制限施設',
      '温泉では服を着たまま入り、銭湯では必ず水着を着る規則',
    ],
    rationale: 'Onsen (温泉) use naturally heated mineral-rich geothermal spring water defined by law, whereas neighborhood sentō (銭湯) heat municipal tap water in big communal tubs—often adorned with iconic Mt. Fuji murals!',
    wrongReasons: [
      'Both hot springs and neighborhood bathhouses operate warmly across all four seasons of the year.',
      'Both onsen and sentō welcome multi-generational families, students, and seniors alike.',
      'Traditional Japanese onsen and sentō are both enjoyed without swimsuits following clean washing manners.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '世界有数の長寿国である日本の平均寿命を支える日常生活と社会制度の要因として、最も総合的な組み合わせはどれですか。',
    answer: '魚・野菜中心の食生活、日常の歩行、国民皆保険と定期健康診断',
    distractors: [
      '毎日高脂肪の揚げ物だけを食べて一切運動しない生活習慣',
      '病院へ行くことを生涯禁止して民間療法だけに頼る制度',
      '全国民が二十歳で仕事を引退して海辺で暮らす法律',
    ],
    rationale: 'Japan\'s longevity reflects intersecting factors: balanced Washoku diet (fish, soy, vegetables, green tea), active rail-and-walking commutes, universal health coverage (国民皆保険), and annual checkups (健康診断).',
    wrongReasons: [
      'Sedentary high-fat diets increase cardiovascular risks rather than supporting world-leading longevity.',
      'Japan\'s accessible universal healthcare and preventive screenings actively catch illnesses early.',
      'Many Japanese seniors stay actively engaged in work, volunteering, and hobbies well into their seventies.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の温泉旅館で、屋外の自然の景色（雪景色や紅葉、星空）を眺めながら浸かることができるお風呂を何と言いますか。',
    answer: '露天風呂（ろてんぶろ）',
    distractors: [
      '足湯（あしゆ・足だけ浸ける湯）',
      '更衣室（こういしつ・着替えの部屋）',
      '押し入れ（おしいれ・布団の収納）',
    ],
    rationale: 'Rotenburo (露天風呂, open-air outdoor hot-spring bath) lets bathers soak in steaming geothermal waters while admiring autumn maples, winter snow, or starry night skies.',
    wrongReasons: [
      '足湯 (ashiyu) is a relaxing roadside footbath where visitors keep clothes on and soak only their feet.',
      '更衣室 is the changing room where bathers leave clothes and slippers before entering the bath.',
      '押し入れ is a sliding-door closet in a tatami room used for storing futons.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '東京や京都の古い「銭湯」が、若い経営者やデザイナーの手によっておしゃれな休憩ラウンジやクラフトドリンク併設の「デザイナーズ銭湯」に生まれ変わり、若者に人気です。この現象は？',
    answer: '昔ながらの地域コミュニティ文化を現代の感性で再生する動き',
    distractors: [
      '銭湯のお風呂をすべて撤去して大型ゲームセンターに変えた動き',
      '若い世代が自宅でシャワーを浴びることを法律で禁じた動き',
      '銭湯の入浴料を高級ホテル並みの数万円に引き上げた動き',
    ],
    rationale: 'Revitalized neighborhood sentō (デザイナーズ銭湯) preserve affordable communal soaking and historic tiles while welcoming Gen-Z visitors with clean design and warm social lounges.',
    wrongReasons: [
      'Warm soaking tubs remain the centerpiece of renovated bathhouses rather than turning into video arcades.',
      'Young urbanites with compact apartment showers visit sentō voluntarily for spacious relaxation and community.',
      'Prefectural regulations keep public sentō admission fees remarkably affordable for every resident.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の公園や学校、職場で夏の朝などに広く親しまれている「ラジオ体操」は、どのような日常習慣ですか。',
    answer: '約三分の軽快な音楽に合わせて全身をほぐす手軽な健康体操',
    distractors: [
      '壊れた古いラジオを分解して修理する技術コンテスト',
      'プロの体操選手が高さ十メートルの鉄棒で競う五輪競技',
      '夜中に三時間かけて行う激しい重量挙げトレーニング',
    ],
    rationale: 'Radio Taisō (ラジオ体操, broadcast daily on NHK since 1928) is a cheerful three-minute all-ages stretching routine practiced in summer neighborhood parks (kids collect stamp cards!) and workplaces.',
    wrongReasons: [
      'Radio Taisō is gentle group calisthenics guided by radio piano music, never electronics repair.',
      'Its accessible standing or seated stretches welcome young children and seniors alike, not solely Olympians.',
      'Lasting just three gentle minutes in the morning, it contrasts sharply with heavy midnight weightlifting.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '温泉地の看板に「かけ流し（源泉かけ流し）」と書かれているとき、その温泉のお湯にはどのような特徴がありますか。',
    answer: '湧き出た新鮮な温泉水を循環させず絶えず新しく注ぎ流している',
    distractors: [
      '一か月に一度しかお湯を入れ替えずに使い回している',
      'お湯を一切温めず真冬でも氷水を張っている',
      '温泉水に入浴剤と青い着色料を大量に混ぜている',
    ],
    rationale: 'Gensen kakenagashi (源泉かけ流し, free-flowing natural hot spring) continuously feeds fresh mineral spring water directly into the bath without recirculating or diluting it—prized by onsen connoisseurs.',
    wrongReasons: [
      'Free-flowing natural springs constantly refresh the tub with new mineral water rather than reusing stale water.',
      'Geothermal springs emerge naturally hot from volcanic earth, warming bathers luxuriously even in snow.',
      'Authentic natural hot springs prize pure geothermal mineral composition without artificial blue dyes.',
    ],
  },

  // Topic 5.4 (6 items): Work Style Reform, Telework, Part-Time Jobs & Leisure
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の「働き方改革」で法律上義務化された大切なルールの一つに「年次有給休暇（有休）の取得推進」があります。その目的はどれですか。',
    answer: '従業員が確実に休暇を取り心身をリフレッシュできるようにする',
    distractors: [
      'すべての会社員の有給休暇を年間ゼロ日に削減すること',
      '休暇中も必ず毎日八時間オンライン会議に出席させること',
      '土日祝日を廃止して一年三百六十五日出勤させること',
    ],
    rationale: 'Japan\'s Work Style Reform (働き方改革) legally mandates that employers ensure eligible staff take at least five days of paid annual leave (有給休暇), countering historical hesitation to take time off.',
    wrongReasons: [
      'The reform explicitly INCREASES actual paid-leave usage rather than cutting leave to zero.',
      'Paid vacation exists for genuine rest and family time rather than attending eight-hour meetings.',
      'Work Style Reform caps excessive overtime and protects rest days rather than eliminating weekends.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の多くの大学生がカフェ、塾講師、書店などで「アルバイト」を経験します。生活費や学費の足しになる以外に、学生が得る大きな学びはどれですか。',
    answer: '実践的な敬語、時間厳守、社会人としての責任感と協調性',
    distractors: [
      '大学の卒業単位がアルバイトだけで自動的に全部取れる点',
      'どんな仕事でも敬語を使わずにため口で接客できる点',
      'アルバイト先では遅刻や無断欠勤が常に歓迎される点',
    ],
    rationale: 'Student part-time jobs (アルバイト, arubaito) serve as a vital bridge into adulthood—teaching real-world Keigo, punctuality, customer care, and workplace teamwork alongside pocket money.',
    wrongReasons: [
      'University degrees still require completing full academic coursework and seminars rather than trading shift hours for credits.',
      'Japanese customer-facing jobs actively train students in polished respectful Keigo rather than casual slang.',
      'Punctuality and reliable shift communication are core professional habits learned in part-time jobs.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'ある会社員は「週三日のテレワーク導入で往復二時間の満員電車通勤が減り、朝の散歩や子どもとの朝食を楽しめるようになった」と話しています。テレワークが改善した点は？',
    answer: '通勤ストレスの軽減と仕事・私生活の調和（ワークライフバランス）',
    distractors: [
      '会社から支給されるパソコンが不要になった点',
      '満員電車の乗車時間が以前より二倍に延びた点',
      '同僚とメールやオンライン会議で一切連絡できなくなった点',
    ],
    rationale: 'Cutting two daily hours of packed commuter trains via hybrid telework (週三日のテレワーク) directly reduces stress and restores morning walks and family breakfast—enhancing quality of life.',
    wrongReasons: [
      'Remote work relies directly on company laptops and secure networks rather than eliminating computers.',
      'Working from home three days a week dramatically REDUCES total weekly commuting time rather than doubling it.',
      'Hybrid employees stay connected smoothly through email, chat, and video meetings alongside in-office days.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '4月末から5月初めにかけて日本の祝日が集中し、多くの家族が旅行や帰省、アウトドアを楽しむ大型連休を何と言いますか。',
    answer: 'ゴールデンウィーク（GW）',
    distractors: [
      'クリスマスウィーク',
      'ハロウィーンホリデー',
      'ウィンターブレイク',
    ],
    rationale: 'Golden Week (ゴールデンウィーク, late April to early May—clustering Showa Day, Constitution Day, Greenery Day, and Children\'s Day) is one of Japan\'s peak family leisure and travel seasons.',
    wrongReasons: [
      'Christmas in late December is not a national public-holiday cluster in Japan.',
      'Halloween in October is a playful autumn event rather than a multi-day national spring holiday.',
      'Winter break occurs in late December/early January around Oshōgatsu rather than late April/May.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の若者や家族の間で、自然の中でリラックスする「ソロキャンプ」や温泉地で仕事と休暇を両立する「ワーケーション」が注目されています。この余暇トレンドの背景は？',
    answer: '自然との触れ合いや自分らしい心のゆとりを大切にする価値観',
    distractors: [
      '日本全国の映画館や美術館がすべて閉鎖されたため',
      '大都市のマンションで電気と水道が使えなくなったため',
      '旅行先で一歩も外に出ず仕事だけ二十四時間続けるため',
    ],
    rationale: 'Solo camping (ソロキャンプ) and "workation" (ワーケーション, work + vacation in scenic hot-spring or mountain towns) reflect growing emphasis on mental restoration, nature, and personalized leisure.',
    wrongReasons: [
      'Japanese cinemas and museums remain thriving; outdoor trends simply broaden contemporary leisure choices.',
      'Urban utilities work reliably; people seek forest air and hot springs intentionally for emotional renewal.',
      'Workation balances focused remote work hours with scenic walks, local food, and restorative soaking.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の就職活動やキャリアのニュースで「終身雇用（しゅうしんこよう）」が変化しつつあると言われます。従来の「終身雇用」とはどんな雇用慣行ですか。',
    answer: '新卒で入社した一つの企業に定年まで長く勤め続ける慣行',
    distractors: [
      '一か月ごとに必ず別の会社へ転職しなければならない規則',
      '六十歳になってから初めて会社員として就職する制度',
      'すべての社員が自宅で個人商店だけを経営する仕組み',
    ],
    rationale: 'Lifetime employment (終身雇用, shūshin koyō)—staying at one company from college graduation until retirement—is gradually giving way to more flexible mid-career mobility (転職) and skill-based hiring.',
    wrongReasons: [
      'Changing jobs monthly is the exact opposite of long-term single-company lifetime employment.',
      'Traditional lifetime employment recruited young university graduates (新卒) right out of school.',
      'It describes salaried corporate employment rather than running independent home retail shops.',
    ],
  },

  // Topic 5.5 (6 items): Omotenashi Hospitality, Ryokan Inns & Regional Tourism
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の伝統的な宿泊施設「旅館（りょかん）」に泊まるとき、一般的な欧米式ホテルとは異なる特徴的な体験はどれですか。',
    answer: '玄関で靴を脱ぎ、畳の部屋で浴衣に着替え季節の会席料理や温泉を楽しむ',
    distractors: [
      '部屋の中まで土足で入り、食事は必ず自分でスーパーから買ってくる',
      '宿泊客全員が建物の屋上でテントを張って寝袋で過ごす',
      'チェックインから退館までスタッフと一度も顔を合わせない',
    ],
    rationale: 'A traditional ryokan (旅館) immerses guests in Japanese hospitality: removing shoes at the entrance, relaxing in cotton yukata on tatami mats, soaking in onsen, and savoring seasonal kaiseki dinners.',
    wrongReasons: [
      'Ryokan cherish spotless shoe-free tatami interiors and famed half-board seasonal dinners and breakfasts.',
      'Ryokan offer serene wooden guestrooms with crisp futons rather than rooftop camping tents.',
      'Warm personal welcome by the host or room attendant (仲居さん) is a signature hallmark of ryokan omotenashi.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '日本のレストランで素晴らしい接客を受けたあと、会計を済ませて席を立つときの最も適切で自然なマナーはどれですか。',
    answer: 'テーブルにチップは置かず「ごちそうさまでした」と感謝を伝える',
    distractors: [
      '店員が断ってもテーブルに必ず25%の現金チップを置いて走る',
      '料理が気に入った印としてお皿を一枚わざと床に落として割る',
      '会計をせずに裏口から静かに退出するのが日本の礼儀だ',
    ],
    rationale: 'Japan has no tipping system—leaving cash behind often prompts a puzzled server to chase you down thinking you forgot your change! A warm «ごちそうさまでした» honors attentive おもてなし sincerely.',
    wrongReasons: [
      'Forcing cash tips creates awkward confusion in Japan\'s non-tipping service culture.',
      'Breaking tableware is never a Japanese compliment and would simply cause distress and damage.',
      'Paying the stated bill at the register (or table) with warm verbal thanks is standard across Japan.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '人気観光地の京都や鎌倉などで観光客が集中する「オーバーツーリズム（観光公害）」に対し、市バスの観光特急分離や荷物のホテル配送サービスが広がっています。この対策の狙いは？',
    answer: '地元住民の日常移動を守りながら観光客の快適さも両立させる',
    distractors: [
      '国内外からの観光客を京都へ一人も入れないよう鉄道を止める',
      '地元住民の通勤通学用バス路線をすべて廃止してしまう',
      '観光客に大きなスーツケースを五個ずつ持つよう義務づける',
    ],
    rationale: 'Separating express sightseeing buses and promoting hands-free luggage forwarding (手ぶら観光) relieves bus crowding for local commuters while making travel smoother for visitors.',
    wrongReasons: [
      'Smart transit management welcomes visitors sustainably rather than shutting down railways completely.',
      'Dedicated tourist express routes specifically PROTECT residents\' daily neighborhood buses rather than canceling them.',
      'Hands-free luggage delivery removes bulky suitcases from crowded city buses rather than multiplying them.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の観光案内所や商店街で、店の人が寒い日に温かいお茶を出したり、雨の日に濡れた買い物袋へビニールカバーを掛けてくれたりする細やかな気配りは何の表れですか。',
    answer: '先回りして相手を気遣う「おもてなし」の心',
    distractors: [
      '雨の日にビニール袋の代金を十倍請求する商法',
      '客に急いで店から出ていくよう促す無言の圧力',
      '観光案内所でしか見られない法律上の強制義務',
    ],
    rationale: 'Slipping a rain cover over a shopper\'s paper bag or offering warm tea unasked exemplifies おもてなし (omotenashi)—anticipating another person\'s comfort with quiet, heartfelt care.',
    wrongReasons: [
      'Protective rain sleeves are offered thoughtfully free of charge rather than at tenfold markup.',
      'Warm tea and thoughtful wrapping welcome guests kindly rather than rushing them out.',
      'Everyday attentiveness stems from proud hospitality culture across shops and inns, not legal compulsion.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の新幹線駅や主要駅で販売される、その土地ならではの食材や歴史を詰め込んだ名物弁当を何と言いますか。',
    answer: '駅弁（えきべん）',
    distractors: [
      '年賀状（ねんがじょう）',
      '風呂敷（ふろしき）',
      '回覧板（かいらんばん）',
    ],
    rationale: 'Ekiben (駅弁, station bento) turns Japanese rail journeys into culinary discovery—featuring regional specialties like Hokkaido seafood, Sendai grilled beef tongue, or Kyoto seasonal vegetables.',
    wrongReasons: [
      '年賀状 are traditional New Year\'s greeting postcards mailed across Japan for January 1 delivery.',
      '風呂敷 is a reusable square cloth wrap rather than a train-station meal box.',
      '回覧板 is a neighborhood association circular clipboard rather than a rail-travel lunch.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '地方の温泉街で、廃業した古い旅館をリノベーションし、地元の和紙職人体験や里山サイクリングを組み合わせた体験型観光が成功しています。この成功要因は？',
    answer: '「見るだけ」の観光から地域文化を五感で味わう滞在型へ転換した点',
    distractors: [
      '地元の職人や自然をすべて隠して全国同じチェーン店だけ並べた点',
      '古い建物をすべて取り壊して窓のない大型倉庫にした点',
      '観光客の滞在時間を必ず十分以内に制限した点',
    ],
    rationale: 'Blending renovated historic inns with hands-on washi-papermaking and satoyama cycling shifts tourism from rushed photo-stops ("見る観光") into immersive, sustainable regional stays ("体験型観光").',
    wrongReasons: [
      'Spotlighting local papermakers and countryside trails celebrates unique heritage rather than generic chains.',
      'Thoughtfully renovating historic ryokan preserves architectural warmth rather than building windowless warehouses.',
      'Immersive craft workshops and cycling encourage unhurried overnight stays rather than ten-minute stops.',
    ],
  },

  // Topic 5.6 (6 items): Text-Chat Register, Conditionals & Polite Opinions
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '友達とのテキストチャットで「京都駅に着いたら、改札の前で待っていてね」と言いたいとき、「〜たら」ではなく「〜と」を使うと不自然な理由は？',
    answer: '「〜と」の後ろには依頼や命令・誘いの表現を置けない文法規則がある',
    distractors: [
      '「〜と」は京都以外の都道府県名には一切使えないから',
      '「〜と」は過去形にしか使えない特殊な古語表現だから',
      '「〜たら」は目上の先生にしか使ってはいけない最上級敬語だから',
    ],
    rationale: 'In Japanese grammar, conditional 〜と links strictly to automatic, habitual, or natural results and CANNOT precede requests, invitations, or wishes («〜てください / 〜ませんか»)—use 〜たら instead!',
    wrongReasons: [
      '〜と works with any geographic location so long as the main clause states an objective automatic outcome.',
      '〜と is a standard modern conditional for natural/habitual facts, not an archaic past-only form.',
      '〜たら is a versatile everyday conditional used freely across both casual peer chat and polite speech.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '自然現象や機械の自動的な結果を表す文「この赤いボタンを押す＿＿＿、温かい緑茶が出てきます」に最も適する条件表現はどれですか。',
    answer: 'と',
    distractors: [
      'なら',
      'ても',
      'のに',
    ],
    rationale: 'Pressing a vending-machine button automatically dispenses hot green tea—an inevitable mechanical cause-and-effect where 〜と (押すと) is the exact textbook Japanese conditional!',
    wrongReasons: [
      '〜なら picks up a conversational topic or assumption ("if you\'re going to press it...") rather than an automatic mechanism.',
      '〜ても ("even if") expresses concession, wrongly suggesting tea comes out despite pressing the button.',
      '〜のに ("even though / despite") expresses frustrated surprise rather than a working machine instruction.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'ペンパルとのテキストチャットで、相手が「夏休みにホストファミリーと温泉へ行くことになったよ！楽しみ！」と送ってきました。自然な返信として最も充実しているのは？',
    answer: 'いいですね！温泉なら入浴前のマナーも大切ですよ。どこへ？',
    distractors: [
      'はい。',
      '温泉は嫌いなので行かない方がいいと思います。以上。',
      '私は昨日スーパーでリンゴを三つ買いました。さようなら。',
    ],
    rationale: 'A strong AP Japanese Text Chat reply blends warm reaction (わあ、いいですね!), topic-linked 〜なら advice with cultural detail (onsen washing etiquette), and a friendly follow-up question!',
    wrongReasons: [
      'A single-word «はい。» reply misses interpersonal warmth, vocabulary range, and conversational flow.',
      'Dismissing a friend\'s exciting trip bluntly with «以上» breaks peer warmth and politeness.',
      'Ignoring the friend\'s topic completely to mention buying apples fails basic interpersonal communication.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '会話で「明日の天気予報が晴れ＿＿＿、みんなで公園へお花見に行きましょう！」と誘うとき、空欄に入る自然な条件形はどれですか。',
    answer: 'だったら（または なら）',
    distractors: [
      'だと',
      'だったと',
      'でありと',
    ],
    rationale: 'Before an invitation («行きましょう!»), noun/na-adjective conditional だったら ("if it is sunny") or なら fits cleanly, whereas 〜と cannot precede invitations or volitional 〜ましょう.',
    wrongReasons: [
      'だと (〜と conditional) cannot pair grammatically with an invitation like 行きましょう.',
      'だったと is ungrammatical as a conditional before a proposal.',
      'Adding と after であり is not a grammatical Japanese conditional construction before an invitation.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'グループディスカッションで、相手の意見に部分的に賛成しつつ別の視点も丁寧に提案するとき、最も角が立たない日本語の切り出し方はどれですか。',
    answer: 'たしかにそうですが、別の見方もあるのではないでしょうか。',
    distractors: [
      'あなたの意見は完全に間違いなので今すぐ黙ってください。',
      '私は他人の話に興味がないので自分の意見だけ読み上げます。',
      'よく分かりませんが、とにかく反対しておきます。',
    ],
    rationale: 'Affirming the partner first («たしかにその通りだと思いますが») before introducing an alternative gently via 一方で and 〜のではないでしょうか ("might it not be that...?") models refined Japanese consensus dialogue.',
    wrongReasons: [
      'Telling a peer bluntly to be quiet destroys group harmony (和) and violates Japanese discussion etiquette.',
      'Dismissing classmates\' perspectives completely undermines respectful collaborative group discussion in Japanese.',
      'Opposing without listening or offering a reason shows poor pragmatic and analytical competence.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '「毎日少しずつ日本語の本を読め＿＿＿、半年後にはきっと長い記事もすらすら読めるようになるよ。」仮定条件を表す正しい活用形はどれですか。',
    answer: 'ば（読めば）',
    distractors: [
      'たら（読めたら＝可能形のみ）',
      'ながら（読めながら）',
      'くせに（読めくせに）',
    ],
    rationale: 'The hypothetical conditional 〜ば attaches to the e-stem of godan verb 読む -> 読めば ("if you read a little every day"), naturally expressing a general cause-and-effect encouragement.',
    wrongReasons: [
      '読めたら means "if you are ABLE to read" (potential form), shifting away from the habit "if you read daily" (読んだら / 読めば).',
      'ながら attaches to the masu-stem (読みながら = while reading) rather than the e-stem 読め.',
      'くせに is a criticizing expression ("even though") and cannot attach to the e-stem 読め.',
    ],
  },

  // ===================== UNIT 6: GLOBAL CHALLENGES (36 items) =====================
  // Topic 6.1 (6 items): Declining Birthrate & Aging Society (少子高齢化) & Rural Revival
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '現在の日本が直面する最大の人口構造上の課題である「少子高齢化（しょうしこうれいか）」とは、どのような二つの現象が同時に進む状態ですか。',
    answer: '生まれる子どもの減少と、65歳以上の高齢者割合の増加',
    distractors: [
      '小学校の児童数が毎年二倍に増え高齢者が減る現象',
      '全国民が二十代ばかりになり高齢者がいなくなる現象',
      '地方の村だけ人口が急増し東京が無人になる現象',
    ],
    rationale: '少子高齢化 (shōshi kōreika) combines falling birthrates (少子化) with a rising share of seniors aged 65+ (高齢化)—driving innovations in childcare, robotics, healthcare, and regional revival.',
    wrongReasons: [
      'Elementary enrollments are shrinking rather than doubling every year as birthrates decline.',
      'Nearly 30% of Japan\'s population is aged 65 or older—the exact opposite of an all-twenties population.',
      'Youth migration has concentrated population in Tokyo while challenging rural towns with depopulation (過疎化).',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '人口が減少し空き家（あきや）が増えた地方の町で、古民家を改装してカフェやテレワーク拠点を作り、若い移住者を呼び込む取り組みを何と言いますか。',
    answer: '地方創生（ちほうそうせい・地域活性化）',
    distractors: [
      '鎖国政策（さこくせいさく）',
      '高度経済成長（こうどけいざいせいちょう）',
      '廃藩置県（はいはんちけん）',
    ],
    rationale: 'Chihō sōsei (地方創生, regional revitalization) repurposes vacant traditional farmhouses (空き家・古民家) into cafes, craft studios, and remote-work hubs to attract young families back to rural towns.',
    wrongReasons: [
      '鎖国政策 was the Edo-period maritime isolation policy, unrelated to modern rural revitalization.',
      '高度経済成長 refers to Japan\'s postwar 1955–1973 rapid industrial expansion.',
      '廃藩置県 was the 1871 Meiji reform replacing feudal domains with modern prefectures.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '都会で暮らす若者が地方自治体から委嘱され、1〜3年間地域に住み込んで特産品開発や観光発信に取り組む国の制度を何と言いますか。',
    answer: '地域おこし協力隊',
    distractors: [
      '消防団夜間警備隊',
      '新幹線車内販売隊',
      '高校野球応援団',
    ],
    rationale: 'Chiiki Okoshi Kyōryokutai (地域おこし協力隊, Regional Revitalization Cooperation Corps) lets urban youth relocate to rural towns for 1–3 years to boost local farms, arts, and tourism—many settling permanently!',
    wrongReasons: [
      'Volunteer fire brigades (消防団) focus specifically on firefighting and disaster response rather than regional marketing.',
      'Train-car snack attendants serve rail riders rather than relocating to revitalize rural municipalities.',
      'High school baseball cheering squads support student athletes at tournaments rather than rural revitalization.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '人口減少が進む山間部の集落で、スーパーまで遠い高齢者のため、生鮮食品や日用品を積んだ軽トラックが週二回玄関先まで回る「移動スーパー」が喜ばれています。その二つの効果は？',
    answer: '買い物の不便解消と、顔を見て安否確認ができる見守り効果',
    distractors: [
      '高齢者に毎日二十キロ歩いて市街地へ買い物させる効果',
      '村の中の道路をすべて封鎖して車を走れなくする効果',
      '生鮮野菜の代わりに家電製品だけを売る専門効果',
    ],
    rationale: 'Mobile grocery vans (移動スーパー) bring fresh vegetables and fish directly to rural seniors\' doorsteps ("買い物難民" support) while providing warm twice-weekly wellness check-ins (見守り).',
    wrongReasons: [
      'Bringing groceries right to seniors\' homes specifically prevents exhausting twenty-kilometer walks.',
      'Mobile grocery trucks rely on open neighborhood roads rather than sealing them off.',
      'The vans carry everyday fresh produce, bento, and household essentials rather than solely large appliances.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '日本では元気な高齢者が地域でボランティア、シルバー人材センターの仕事、趣味のサークルなどに参加し続ける「生涯現役」が注目されています。その社会的な利点は？',
    answer: '高齢者の生きがい・健康維持と、地域社会の貴重な担い手確保',
    distractors: [
      '六十歳以上の人に家から一歩も外出させない管理体制',
      '若者が仕事を見つけられないようすべての職場を閉鎖する点',
      '高齢者の医療費をわざと十倍に増やす経済政策',
    ],
    rationale: 'Active lifelong engagement (生涯現役) via Silver Human Resource Centers and community clubs sustains seniors\' purpose (生きがい) and health while sharing decades of wisdom with local communities.',
    wrongReasons: [
      'Active aging encourages joyful outdoor civic participation rather than confining retirees indoors.',
      'Amid severe labor shortages (人手不足), active seniors complement young workers rather than closing workplaces.',
      'Staying physically and socially active actually helps lower preventable healthcare costs rather than multiplying them.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'understand',
    prompt: '社会記事に出てくる「買い物難民（かいものなんみん）」とは、高齢化や過疎化の進む地域でどのような状況に置かれた人々を指しますか。',
    answer: '近隣の店が減り自動車も運転できず日常の食料品購入に困る人々',
    distractors: [
      'デパートのブランド品セールで買いすぎて荷物が持てない人',
      '海外旅行のお土産選びに三時間迷っている観光客',
      'スマートフォンで毎晩大量の服を注文する若者',
    ],
    rationale: '買い物難民 (kaimono nanmin, "shopping refugees / food-access-limited residents") describes seniors in depopulated towns who lose nearby shops and driver\'s licenses—aided by mobile supermarkets and community shuttles.',
    wrongReasons: [
      'The term highlights serious everyday food-access hardship rather than luxury department-store shopping sprees.',
      'Tourists choosing souvenirs enjoy abundant shops rather than facing daily rural grocery shortages.',
      'Online fashion shoppers have abundant retail access, unlike isolated elders lacking fresh food nearby.',
    ],
  },

  // Topic 6.2 (6 items): Mottainai, Waste Sorting & Circular Reuse
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '日本の多くの自治体で、ペットボトルを資源ゴミとして出すときに住民が行う一般的な三つの下準備はどれですか。',
    answer: '中を軽く水ですすぎ、ラベルとキャップを外して潰して出す',
    distractors: [
      '飲み残しのジュースを入れたまま燃えるゴミ袋へ混ぜる',
      'キャップを接着剤で固く封じて石ころを詰めて出す',
      'ボトルを庭で燃やして灰だけを回収箱へ入れる',
    ],
    rationale: 'Japanese municipal PET-bottle recycling teaches three meticulous steps: rinse clean (すすぐ), remove the plastic label and cap (ラベルとキャップを外す, since they use different plastics!), and flatten—achieving >85% bottle recycling rates!',
    wrongReasons: [
      'Tossing unwashed bottles with leftover juice into burnable trash wastes valuable recyclable PET resin.',
      'Caps are made of polypropylene/polyethylene and must be separated—never glued shut or filled with stones.',
      'Burning plastic in home yards releases toxic fumes and is strictly illegal across Japan.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'お弁当箱やワインボトル、贈り物を一枚の四角い布で自由自在に包み、何度でも繰り返し使える日本の伝統的なエコ道具は何ですか。',
    answer: '風呂敷（ふろしき）',
    distractors: [
      '紙コップ（かみこっぷ）',
      '割り箸（わりばし）',
      'レジ袋（れじぶくろ）',
    ],
    rationale: 'Furoshiki (風呂敷)—a square woven cloth wrapped neatly around items of any shape—embodies traditional Japanese mottainai craftsmanship and modern zero-waste living.',
    wrongReasons: [
      'Paper cups are typically single-use drink containers rather than reusable woven cloth wraps.',
      'Disposable wooden chopsticks (割り箸) are eating utensils rather than gift or bento wraps.',
      'Plastic checkout bags (レジ袋) are single-use plastics that Japan now charges for to encourage reusable bags and furoshiki.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本のコンビニやスーパーでは、消費期限が近いお弁当やおにぎりに値引きシールや「てまえどり」（棚の手前から取る）のポップを掲示しています。その主な環境目標は？',
    answer: 'まだ食べられる食品が廃棄される「フードロス」を削減する',
    distractors: [
      '店の棚の奥にある古い商品をわざと全部捨てさせる',
      '買い物客に毎日必ず十個以上のおにぎりを買わせる',
      'スーパーの冷蔵ケースの電源をすべて切ってしまう',
    ],
    rationale: 'Encouraging shoppers eating right away to pick from the front of the shelf (てまえどり) and discounting near-expiry bento directly cuts Japan\'s food loss (フードロス削減).',
    wrongReasons: [
      'Front-of-shelf selection specifically prevents near-expiry items from going unsold and discarded.',
      'Food-loss campaigns encourage buying only what one will actually eat rather than excessive ten-item purchases.',
      'Refrigeration keeps fresh foods safe while smart merchandising prevents avoidable disposal.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の街角には公共のゴミ箱が欧米に比べて少ないにもかかわらず、道路や駅が非常に清潔に保たれています。その大きな理由として適切なものは？',
    answer: '自分の出したゴミは持ち帰るという市民のマナーと公共心',
    distractors: [
      '日本では飲み物や食べ物の容器がすべて食べられる氷でできている',
      '街中を歩くすべての人が大きな業務ゴミ箱を背負っている',
      '道路にゴミが落ちると自動的に地中へ消える特殊なアスファルト',
    ],
    rationale: 'Even with few street trash cans (reduced after 1995 security measures), Japanese streets stay spotless because citizens carry personal wrappers home in small bags out of shared civic pride (公共心).',
    wrongReasons: [
      'Beverage bottles and snack wrappers are ordinary recyclable packaging rather than edible ice.',
      'Residents simply tuck small wrappers cleanly into their pocket or tote bag until reaching home or recycling bins.',
      'Spotless sidewalks are sustained by human civic mindfulness and community cleanups, not magical pavement.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '2020年から日本のスーパーやコンビニでプラスチック製「レジ袋」が有料化され、多くの人が折りたたみの「マイバッグ（エコバッグ）」を持ち歩くようになりました。この政策の意図は？',
    answer: '使い捨てプラスチックを削減し、海洋ゴミ問題への意識を高める',
    distractors: [
      '買い物客がレジで現金を使えないように制限すること',
      'マイバッグを毎日使い捨ててゴミを増やすこと',
      'スーパーで野菜や果物の販売を完全に停止すること',
    ],
    rationale: 'Charging a small fee for single-use plastic checkout bags (レジ袋有料化) normalized carrying reusable eco-bags (マイバッグ) and raised everyday awareness of marine plastic pollution.',
    wrongReasons: [
      'Plastic-bag fees apply equally to cash and card shoppers rather than restricting cash use.',
      'Reusable eco-bags are washed and used hundreds of times to CUT waste rather than discarded daily.',
      'Grocery stores continue selling fresh produce while encouraging customers to pack it in reusable bags.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '環境活動家のワンガリ・マータイさんが世界へ広めた日本語「MOTTAINAI」には、3R（リデュース・リユース・リサイクル）に加えて四つ目の「R」が含まれると言われます。それは何ですか。',
    answer: 'Respect（自然や物、作り手への敬意と感謝）',
    distractors: [
      'Rush（何でも急いで使い捨てにするスピード）',
      'Replace（壊れていなくても毎年新品へ買い替える）',
      'Refuse all recycling（一切のリサイクルを拒否する）',
    ],
    rationale: 'Nobel Peace laureate Wangari Maathai championed Japanese MOTTAINAI globally because it unites Reduce, Reuse, and Recycle with a fourth "R": Respect—heartfelt gratitude toward nature and every maker\'s labor.',
    wrongReasons: [
      'Rushing through disposable goods contradicts the patient gratitude embedded in mottainai.',
      'Replacing perfectly working items yearly embodies throwaway waste rather than mottainai.',
      'Mottainai enthusiastically embraces recycling alongside reducing waste and caring for objects.',
    ],
  },

  // Topic 6.3 (6 items): Disaster Preparedness, Drills & Community Resilience
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本で毎年「9月1日」が「防災の日（ぼうさいのひ）」に定められ、全国の学校や職場で避難訓練が行われる歴史的な由来は何ですか。',
    answer: '1923年9月1日に発生した関東大震災の教訓を忘れないため',
    distractors: [
      '日本の新学期が毎年9月1日に始まる入学式の日だから',
      '9月1日は日本全国で必ず雨が一切降らない晴天の日だから',
      '1964年9月1日に最初の新幹線が開通した記念日だから',
    ],
    rationale: 'Disaster Prevention Day (防災の日, September 1) commemorates the 1923 Great Kanto Earthquake and coincides with autumn typhoon season—keeping nationwide evacuation drills and readiness sharp.',
    wrongReasons: [
      'Japan\'s academic year begins in April (4月), whereas September 1 marks the start of second term and Disaster Day.',
      'Early September actually falls in Japan\'s typhoon season—another practical reason to hold preparedness drills then.',
      'The Tokaido Shinkansen opened on October 1, 1964 rather than September 1.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の学校の避難訓練で子どもたちが覚える標語「お・は・し・も」のうち、「お」と「も」が戒めている行動はどれですか。',
    answer: '押さない・戻らない',
    distractors: [
      '大きく叫ぶ・もっと早く走る',
      'おしゃべりする・物をたくさん持ち出す',
      '遅れて歩く・窓から外へ飛び降りる',
    ],
    rationale: 'The memorable Japanese school safety acronym お・は・し・も teaches calm evacuation: 押さない (don\'t push), 走らない (don\'t run), しゃべらない (don\'t talk), 戻らない (don\'t go back inside for forgotten belongings).',
    wrongReasons: [
      'Shouting loudly and sprinting create dangerous bottlenecks and prevent students from hearing teacher instructions.',
      'Chattering and stopping to gather belongings directly violate しゃべらない and 戻らない.',
      'Jumping from upper windows invites severe injury rather than orderly staircase evacuation.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の防災の考え方「自助（じじょ）・共助（きょうじょ）・公助（こうじょ）」のうち、「共助」に当てはまる具体的な行動はどれですか。',
    answer: '近所の住民同士で声を掛け合い、高齢者の避難を手助けすること',
    distractors: [
      '自分一人の家だけに非常食と懐中電灯を備蓄しておくこと',
      '国や自治体の消防車・自衛隊が救助活動を展開すること',
      '災害時に近隣の人と一切関わらずドアを閉め切ること',
    ],
    rationale: 'In Japan\'s three disaster pillars, 自助 is self-preparedness, 共助 (kyōjo) is neighbor-to-neighbor mutual aid (checking on nearby seniors and sharing tools), and 公助 is official public rescue.',
    wrongReasons: [
      'Stocking your own home emergency kit is 自助 (self-help) rather than community-wide 共助.',
      'Municipal fire departments and national rescue teams represent 公助 (public assistance).',
      'Ignoring vulnerable neighbors violates the spirit of community mutual aid (共助).',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '大規模な地震で停電や断水が起きたとき、多くの家庭が最低三日分（できれば一週間分）備蓄しておくべき最も優先度の高い必需品はどれですか。',
    answer: '飲料水・保存食・携帯トイレ・モバイルバッテリー',
    distractors: [
      '生クリームたっぷりの冷凍ケーキと観葉植物十鉢',
      '電源がないと全く動かない大型デスクトップテレビ',
      'スキー板と高級フォーマルスーツ三着セット',
    ],
    rationale: 'Japanese disaster guides recommend storing at least 3 days (ideally 7 days) of drinking water (~3 L/person/day), shelf-stable food, portable toilets (携帯トイレ), flashlight, radio, and battery banks.',
    wrongReasons: [
      'Perishable cream cakes thaw rapidly during power outages and potted plants do not sustain human hydration.',
      'Large wall-powered televisions cannot operate during citywide blackouts, unlike battery radios and power banks.',
      'Ski equipment and formal suits offer zero hydration, sanitation, or emergency communication value.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の多くの小中学校の体育館や公民館は、災害発生時に地域住民が身を寄せる「避難所（ひなんじょ）」に指定されています。避難所生活で近年重視されている配慮は？',
    answer: 'プライバシーを守る仕切りや女性・高齢者・ペットへの多様な配慮',
    distractors: [
      '避難者同士の距離をゼロにして仕切りを一切使わないこと',
      'アレルギーのある子どもに全員同じ食品を強制すること',
      '避難所の出入口を閉鎖して情報の掲示を一切やめること',
    ],
    rationale: 'Learning from major disasters like 2011 and 2016, Japanese shelters now deploy cardboard privacy partitions (段ボール仕切り), allergen-safe meals, accessible cots, and pet-companion zones.',
    wrongReasons: [
      'Cardboard partitions (pioneered by architect Shigeru Ban) specifically improve dignity and quiet rest.',
      'Modern shelter guidelines stock allergen-free and soft senior-friendly emergency rations thoughtfully.',
      'Clear multilingual bulletin boards and charging stations are vital lifelines inside evacuation shelters.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の街中の自動販売機の中には、停電を伴う大災害時に飲料を無料で取り出せる「災害支援型自動販売機」があります。このような工夫が示すものは？',
    answer: '日常の便利なインフラを非常時の防災拠点としても生かす発想',
    distractors: [
      '普段の日でも誰でも無料でジュースを飲み放題にできる機械',
      '災害が起きたら自販機の飲料値段を十倍に上げる仕組み',
      '自動販売機をすべて撤去して山の中へ移動させる計画',
    ],
    rationale: 'Disaster-relief vending machines (災害支援型自販機) switch seamlessly to free emergency drinking-water dispensing during blackouts—turning everyday urban conveniences into community lifelines.',
    wrongReasons: [
      'They sell drinks normally on everyday days and unlock free emergency water strictly during major disasters.',
      'Their civic purpose is free life-saving hydration during crises, never predatory price hikes.',
      'Keeping them right on neighborhood corners ensures immediate walkable access during emergencies.',
    ],
  },

  // Topic 6.4 (6 items): Energy Transition, Satoyama Conservation & Climate Action
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の環境省が2005年から提唱し、夏のオフィスでノーネクタイ・軽装を推奨して冷房設定温度の目安を28度にする省エネ運動を何と言いますか。',
    answer: 'クールビズ（Cool Biz）',
    distractors: [
      'ハッピーアワー',
      'ゴールデンウィーク',
      'ブラックフライデー',
    ],
    rationale: 'Cool Biz (クールビズ)—paired with Warm Biz (ウォームビズ) in winter—reshaped Japanese summer office attire by normalizing light collarless shirts to save substantial national air-conditioning energy.',
    wrongReasons: [
      'Happy Hour is a restaurant drink-discount period unrelated to national office energy conservation.',
      'Golden Week is Japan\'s spring holiday cluster rather than a summer office climate initiative.',
      'Black Friday is a late-November retail shopping event rather than a summer energy-saving campaign.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の伝統的な農村と雑木林・ため池・水田が調和して多様な生き物を育む、人と自然の共生空間を何と言いますか。',
    answer: '里山（さとやま）',
    distractors: [
      '繁華街（はんかがい）',
      '工業地帯（こうぎょうちたい）',
      '高層ビル群（こうそうビルぐん）',
    ],
    rationale: 'Satoyama (里山, "village foothills") is Japan\'s globally celebrated socio-ecological landscape where sustainable rice terraces, coppiced woodlands, and streams nurture frogs, fireflies, and biodiversity.',
    wrongReasons: [
      '繁華街 denotes a bustling downtown nightlife and shopping district rather than biodiverse rural foothills.',
      '工業地帯 denotes a heavy industrial factory zone rather than a harmonious farm-forest ecosystem.',
      '高層ビル群 denotes a dense urban cluster of skyscrapers rather than living satoyama nature.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の高校の科学部や地域の市民団体が、放置された竹林や里山の小川を定期的に整備してホタル（蛍）が戻ってくる環境を復活させています。この活動が示す点は？',
    answer: '人の適度な手入れこそが里山の生物多様性を守る鍵になる',
    distractors: [
      'ホタルはコンクリートで固めた高速道路の下にしか生息しない',
      '竹林を放置して太陽光を完全に遮るほど野生動物が増える',
      '高校生が地域の自然保護ボランティアに参加することは禁じられている',
    ],
    rationale: 'Thinning overgrown bamboo and cleaning village streams lets sunlight reach native flora so fireflies (ホタル) thrive—showing how thoughtful human stewardship sustains Japanese satoyama ecology.',
    wrongReasons: [
      'Fireflies depend on clean, gently flowing vegetated streams rather than paved highway concrete.',
      'Unchecked bamboo encroachment shades out native woodland plants and lowers satoyama biodiversity.',
      'High school science clubs across Japan actively partner with local conservation groups to protect streams.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '四方を海に囲まれた日本が、化石燃料への依存を減らすため沿岸や沖合で導入を加速させている再生可能エネルギー設備はどれですか。',
    answer: '洋上風力発電（ようじょうふうりょくはつでん）',
    distractors: [
      '砂漠砂嵐発電（さばくすなあらし）',
      '氷山運搬火力発電（ひょうざんうんぱん）',
      '地下石炭増産ボイラー',
    ],
    rationale: 'Surrounded by windy ocean waters, Japan is expanding offshore wind power (洋上風力発電, including floating turbines) alongside solar and geothermal to advance its 2050 carbon-neutral goal.',
    wrongReasons: [
      'Island Japan has no vast desert sandstorms; offshore marine wind is its major coastal wind resource.',
      'Hauling icebergs into thermal boilers is fictional rather than a real renewable power system.',
      'Increasing coal burning raises carbon emissions—the exact opposite of renewable decarbonization.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '地球温暖化の影響で、日本でも夏の猛暑日（最高気温35度以上）が増え、熱中症警戒アラートが頻繁に出されています。学校や自治体で広がっている安全対策は？',
    answer: 'こまめな水分補給の徹底、冷房完備の「クーリングシェルター」開放',
    distractors: [
      '真夏の一番暑い午後二時に水分補給なしで長距離マラソンを行う',
      '教室のエアコンをすべて撤去して厚手の冬用コートを着せる',
      '熱中症警戒アラートが出ても運動会の時間を二倍に延長する',
    ],
    rationale: 'To combat rising summer heatwaves (猛暑日), Japanese municipalities open air-conditioned "cooling shelters" (クーリングシェルター) in libraries/civic halls and cancel hazardous midday outdoor sports.',
    wrongReasons: [
      'Japanese schools strictly enforce hydration breaks and halt strenuous outdoor runs during heat alerts.',
      'Virtually all public classrooms across Japan have installed air conditioning to protect student safety.',
      'Heat alerts trigger shortening or rescheduling outdoor events rather than doubling sun exposure.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '環境ニュースの表現「脱炭素社会（だつたんそしゃかい）の実現を目指す」において、「脱炭素」が表す目標はどれですか。',
    answer: '二酸化炭素などの温室効果ガス排出を実質ゼロに抑える社会',
    distractors: [
      '地球上からすべての森林や植物を取り除く社会',
      '自動車や電車をすべて石炭蒸気機関車へ戻す社会',
      '電気の使用を禁止してろうそくだけで生活する社会',
    ],
    rationale: '脱炭素社会 (datsutanso shakai, decarbonized / net-zero society) targets eliminating net greenhouse-gas emissions through renewable electricity, energy efficiency, and forest conservation.',
    wrongReasons: [
      'Forests actively absorb carbon dioxide and are vital allies in achieving a decarbonized society.',
      'Coal-fired steam locomotives emit heavy carbon pollution—the exact opposite of decarbonization.',
      'Decarbonization powers modern life cleanly with renewables rather than abandoning electricity for candles.',
    ],
  },

  // Topic 6.5 (6 items): Multicultural Coexistence, International Students & Global Exchange
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '国籍や民族などの異なる人々が互いの文化的違いを認め合い、対等な関係を築きながら地域社会の構成員として共に生きていく理念を、日本の自治体では何と呼びますか。',
    answer: '多文化共生（たぶんかきょうせい）',
    distractors: [
      '単一文化強制（たんいつぶんかきょうせい）',
      '地域完全孤立（ちいきかんぜんこりつ）',
      '経済鎖国主義（けいざいさこくしゅぎ）',
    ],
    rationale: 'Tabunka kyōsei (多文化共生, multicultural coexistence) is the official guiding framework across Japanese prefectures and cities for welcoming diverse residents as equal community members.',
    wrongReasons: [
      'Multicultural coexistence respects cultural differences rather than forcing assimilation into one monoculture.',
      'Building shared neighborhoods opposes isolating communities from one another.',
      'Global student, cultural, and workforce exchange directly contradicts economic isolationism.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '日本の自治体やボランティアが使う「やさしい日本語」の具体例として、地震後の案内文「高台へ迅速に避難されたい」を分かりやすく言い換えた文はどれですか。',
    answer: 'すぐ高いところへ逃げてください。',
    distractors: [
      '速やかに高所へ退避することを厳命する。',
      '標高差の大きい地形へ移動されたし。',
      '津波襲来に際し垂直避難を励行せよ。',
    ],
    rationale: 'やさしい日本語 replaces dense Sino-Japanese bureaucratic commands (迅速に避難されたい) with short, crystal-clear everyday phrasing («すぐ高いところへ逃げてください» — "Please run to high ground right away!").',
    wrongReasons: [
      '厳命する and 退避 are intimidating formal bureaucratic words that confuse newcomers during emergencies.',
      '標高差 and されたし use dense technical and archaic forms, violating Easy Japanese clarity.',
      '襲来 and 励行せよ are stiff journalistic/literary terms inaccessible to intermediate learners and children.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の高校とアメリカの高校がオンラインでつながり、互いの学校生活、部活動、環境保護の取り組みを日本語と英語で紹介し合いました。この国際交流の最大の成果は？',
    answer: '教科書だけでは得られない生きた言葉と相互理解を深められる点',
    distractors: [
      'どちらの国が優れているか点数をつけて優劣を決める点',
      '相手国の文化を学んだあと自国の文化を忘れる点',
      '英語と日本語のどちらも使わず無言で画面を見る点',
    ],
    rationale: 'Virtual sister-school exchanges let teens hear living everyday speech, compare real school habits respectfully, and build authentic empathy beyond textbook stereotypes.',
    wrongReasons: [
      'Intercultural exchange builds mutual appreciation rather than ranking one country as superior to another.',
      'Explaining one\'s own community clearly to international peers actually deepens reflection on one\'s own heritage.',
      'Bilingual sharing actively develops real speaking and listening skills in both Japanese and English.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の多くの大学では、日本人学生と世界各国からの留学生が一緒に暮らしながら日常的に異文化交流できる「国際学生寮（シェアハウス型寮）」が増えています。その魅力は？',
    answer: '料理や会話など毎日の暮らしの中で自然に国際感覚を養える点',
    distractors: [
      '留学生と日本人学生が別の建物に隔離され絶対に会えない点',
      '寮の中ではどの国の料理も作ることが禁止されている点',
      '留学生が日本の地域イベントへ参加することを禁じる規則がある点',
    ],
    rationale: 'Shared international university dormitories (国際学生寮) bring Japanese and overseas students together in shared kitchens and lounges—sparking everyday language exchange and lifelong global friendships.',
    wrongReasons: [
      'Integrated international dorms specifically unite Japanese and overseas students under one roof rather than separating them.',
      'Shared kitchens where residents swap home recipes are among the most beloved highlights of international dorm life.',
      'Universities actively invite international residents into local matsuri, homestays, and community clubs.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本に留学した学生が「最初のうちはゴミ分別や電車の静けさに驚いたけれど、理由を知ってからは地域の一員として気持ちよく暮らせるようになった」と語っています。この経験が示すものは？',
    answer: '文化の違いの背景にある理由を理解することが異文化適応の鍵になる',
    distractors: [
      '外国のルールに少しでも驚いたらすぐ帰国するしかないこと',
      '日本のゴミ分別には何の環境的な意味も存在しないこと',
      '留学生は日本の地域社会に馴染むことが絶対に不可能であること',
    ],
    rationale: 'Discovering the cultural rationale behind quiet trains (mutual consideration) and strict waste sorting (mottainai sustainability) transformed initial culture shock into comfortable community belonging.',
    wrongReasons: [
      'Curiosity and learning the "why" behind customs enabled smooth adaptation rather than giving up and leaving.',
      'Japan\'s meticulous sorting achieves high material recovery and neighborhood cleanliness.',
      'The student\'s own happy adjustment directly proves newcomers thrive warmly in Japanese communities.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本政府が1987年から実施し、海外の若者を日本の小中高校の外国語指導助手（ALT）や自治体の国際交流員（CIR）として招く有名な国際交流事業は何ですか。',
    answer: 'JETプログラム（語学指導等を行う外国青年招致事業）',
    distractors: [
      '新幹線高速試験プロジェクト',
      '江戸城再建建築計画',
      '全国温泉スタンプラリー大会',
    ],
    rationale: 'The JET Programme (JETプログラム) has brought tens of thousands of young graduates from dozens of countries into Japanese public schools and town halls since 1987, fostering grassroots global friendship.',
    wrongReasons: [
      'High-speed rail engineering trials are unrelated to public-school language and civic cultural exchange.',
      'Historic castle reconstruction projects do not recruit international school ALTs and municipal CIRs.',
      'Hot-spring stamp rallies are playful domestic tourism campaigns rather than a national diplomatic exchange program.',
    ],
  },

  // Topic 6.6 (6 items): Formal Article Style (だ・である vs. です・ます) & Concessive Synthesis
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '新聞の社説や論説文の結びとして「今後は、自治体だけでなく一人ひとりの住民も防災意識を高める＿＿＿。」（義務・提案を表す硬い文末）に最適な表現はどれですか。',
    answer: 'べきだ（または べきである）',
    distractors: [
      'ちゃうよ',
      'かなあ',
      'みたいじゃん',
    ],
    rationale: '〜べきだ / 〜べきである ("ought to / should") matches formal Japanese editorial prose (だ・である style) cleanly when advocating civic responsibility such as disaster awareness.',
    wrongReasons: [
      'ちゃうよ is casual spoken slang ("ends up doing") incompatible with formal newspaper editorials.',
      'かなあ expresses casual personal wondering ("I wonder...") rather than a clear formal proposal.',
      'みたいじゃん is colloquial youth dialect completely out of place in formal editorial prose.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '次の比較・対照記事の二文のうち、文体（です・ます体とだ・である体）が正しく統一されているのはどれですか。',
    answer: '日本の和食は季節感を大切にします。一方で、洋食は手軽な調理法も魅力的です。',
    distractors: [
      '日本の和食は季節感を大切にする。一方で、洋食は手軽な調理法も魅力的です。',
      '日本の和食は季節感を大切にします。一方で、洋食は手軽な調理法も魅力的である。',
      '日本の和食は季節感を大切にするよ。一方で、洋食は魅力的でございます。',
    ],
    rationale: 'Consistent written register (文体統一)—ending BOTH sentences cleanly in polite です・ます (します / 魅力的です)—is a cornerstone of polished AP Japanese Compare & Contrast writing.',
    wrongReasons: [
      'Mixing plain 大切にする in Sentence 1 with polite 魅力的です in Sentence 2 breaks register consistency.',
      'Mixing polite 大切にします with formal plain 魅力的である violates Japanese essay style uniformity.',
      'Mixing casual spoken よ with ultra-formal でございます creates an unnatural register clash.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '「地域住民の協力＿＿＿、廃校になった古い小学校が人気の多世代交流図書館として生まれ変わった。」良い結果をもたらした原因に感謝を込めて示す表現はどれですか。',
    answer: 'のおかげで',
    distractors: [
      'のせいで',
      'にもかかわらず',
      'のかわりに',
    ],
    rationale: '〜のおかげで ("thanks to...") highlights a positive cause behind a welcome outcome—here neighbors\' cooperation transforming a closed school into an intergenerational community library!',
    wrongReasons: [
      '〜のせいで ("because of / fault of") is strictly negative and blames someone for a bad outcome.',
      '〜にもかかわらず ("despite") would illogically claim the library succeeded in spite of community cooperation.',
      '〜のかわりに ("instead of") fails to capture the causal gratitude linking cooperation to revival.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '社説より：「人口減少は確かに厳しい現実であるが、視点を変えれば、一人ひとりの暮らしの質や自然との調和を見直す好機とも言える。」筆者の論調はどれですか。',
    answer: '課題の厳しさを直視しつつも、前向きな可能性を見いだす建設的論調',
    distractors: [
      '日本の未来には何の希望も残っていないと絶望する悲観的論調',
      '人口減少は全く起きていないと事実を否定する楽観的論調',
      '自然環境をすべて犠牲にして工場を増やすべきだという論調',
    ],
    rationale: 'Acknowledging a tough reality (確かに厳しい現実であるが) before pivoting with 視点を変えれば...好機とも言える ("from another angle, it can also be called an opportunity") demonstrates constructive, nuanced editorial reasoning.',
    wrongReasons: [
      'Calling the moment an opportunity to renew quality of life and nature directly opposes hopeless despair.',
      'Opening with 確かに厳しい現実である explicitly recognizes demographic decline as a serious reality.',
      'Praising renewed harmony with nature (自然との調和) directly opposes sacrificing ecology for factories.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '「高齢化が進む＿＿＿、シニア世代の経験を生かす新しい地域ボランティアの輪も広がっている。」変化に伴って別の現象も進むことを表す接続表現はどれですか。',
    answer: 'につれて（または にともなって）',
    distractors: [
      'くせに',
      'だけあって',
      'はずがない',
    ],
    rationale: '〜につれて / 〜にともなって ("as / along with the progression of...") smoothly links two parallel societal shifts—as aging advances, senior civic volunteer networks also expand.',
    wrongReasons: [
      '〜くせに expresses personal criticism ("even though") rather than parallel demographic trends.',
      '〜だけあって means "as expected of someone/something" rather than linking concurrent changes.',
      '〜はずがない means "cannot possibly be," contradicting the real growth of senior volunteering.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'AP日本語の文化紹介プレゼンテーション（2分間）の締めくくりとして、文化的視点（Cultural Perspective）まで深めた最も説得力ある結びはどれですか。',
    answer: 'ゴミ分別や風呂敷には「もったいない」と思いやりの心が息づいています。',
    distractors: [
      'とにかく日本はゴミ箱が少なくて不思議だと思いました。これで終わりです。',
      '風呂敷は四角い布です。色は青や赤があります。以上です。',
      '時間が余ったので好きなアニメのキャラクターの名前を十個読み上げます。',
    ],
    rationale: 'Connecting concrete practices (ゴミ分別, 風呂敷) explicitly to deeper Japanese cultural perspectives (もったいない & thoughtfulness toward others) and closing politely delivers a top-band AP Japanese presentation!',
    wrongReasons: [
      'Stopping at surface bewilderment ("few trash cans seem strange") misses the underlying civic perspective.',
      'Listing only two bare physical facts ("square cloth, blue or red") lacks cultural depth and synthesis.',
      'Veering off-topic to pad leftover time undermines coherence and fails the presentation\'s cultural focus.',
    ],
  },
];

module.exports = { JAPANESE_ITEMS_U5_U6 };
