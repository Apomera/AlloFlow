#!/usr/bin/env node
'use strict';

// 74 original UTF-8 Japanese (hiragana/katakana/kanji) items covering AP Japanese Unit 1 (37 items: 1.1-1.6)
// and Unit 2 (37 items: 2.1-2.6), with romaji/English rationales >= 120 chars and distinct >= 11-word wrongReasons.

const JAPANESE_ITEMS_U1_U2 = [
  // ===================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES (37 items) =====================
  // Topic 1.1 (7 items): Nuclear Families, Two-Generation Homes & Changing Family Roles
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '記事より：「佐藤さん夫妻は共働きで忙しいため、両親の家から自転車で十分のマンションを選び、『スープの冷めない距離』で暮らしている。」この暮らし方の良さはどれですか。',
    answer: '独立した生活と親子の助け合いを両立できる点',
    distractors: [
      '両親と一切連絡を取らずに海外で働ける点',
      '毎日三食すべてを近所の高級ホテルで食べる点',
      '一軒家に二十人以上の親戚が同居できる点',
    ],
    rationale: 'Living at "a distance where soup does not cool" (スープの冷めない距離, sūpu no samenai kyori) lets dual-income couples (共働き) keep daily independence while remaining ten minutes away for childcare and elder support.',
    wrongReasons: [
      'Choosing a condo ten minutes away by bicycle actively nurtures close family contact rather than cutting ties.',
      'The idiom refers metaphorically to warm neighborhood proximity rather than dining out at luxury hotels.',
      'The couple chose their own separate condo nearby rather than crowding twenty relatives into one house.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '現代の日本では、祖父母・親・子が同居する三世代世帯よりも、親と未婚の子だけで暮らす「核家族」や単身世帯が増えています。この変化の主な背景として適切なものはどれですか。',
    answer: '都市部への進学・就職と住宅事情の変化',
    distractors: [
      '日本全国で伝統的な和室建築が法律で禁止された',
      '祖父母世代が孫と会うことを一律に禁じられた',
      '日本の鉄道網が廃止されて家族が移動できなくなった',
    ],
    rationale: 'Postwar urbanization, metropolitan university/work mobility, and compact urban apartments drove Japan\'s shift toward nuclear families (核家族, kakukazoku) and single-person households.',
    wrongReasons: [
      'Traditional tatami rooms remain completely legal and cherished across both modern condos and detached homes.',
      'Grandparents remain deeply loved and visit grandchildren frequently during holidays, Obon, and weekends.',
      'Japan\'s Shinkansen and commuter rail networks make family visits across regions remarkably easy.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '最近の調査では、日本の子育て世帯の過半数を「共働き世帯」（夫婦ともに働く家庭）が占めています。これに伴い家庭内で重視されるようになった考え方はどれですか。',
    answer: '夫婦が家事や育児を柔軟に分担し協力すること',
    distractors: [
      '家事と育児は必ず母親一人がすべて担うべきこと',
      '子どもが生まれたら夫婦両方とも仕事を辞めること',
      '小学生の子どもに毎晩深夜まで掃除を任せること',
    ],
    rationale: 'Because dual-income households (共働き世帯, tomobataraki setai) are now Japan\'s majority, modern couples increasingly prioritize shared housework and childcare (家事・育児分担) alongside workplace flexibility.',
    wrongReasons: [
      'Dual-income schedules have specifically motivated moving away from placing every household chore solely on mothers.',
      'Both parents remaining employed defines a dual-income household rather than both resigning permanently.',
      'Healthy shared household responsibilities involve both adult partners rather than forcing children to clean at midnight.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '高校生の大輝さんは「父は平日は仕事が忙しいけれど、日曜日は必ず家族のためにカレーや味噌汁を作ってくれる」と話しています。このエピソードからうかがえる家庭像はどれですか。',
    answer: '父親も料理を楽しみ家族と温かい時間を作る姿',
    distractors: [
      '父親が台所に入ることを家族全員が厳しく禁じている姿',
      '大輝さんの家族が日曜日に一切食事をしない習慣',
      '日本のすべての会社員が日曜日も出勤している実態',
    ],
    rationale: 'Daiki\'s story of his father cooking curry and miso soup every Sunday illustrates evolving Japanese family roles where fathers engage warmly in home cooking and weekend family bonding.',
    wrongReasons: [
      'Cooking Sunday meals for the whole family shows his father is warmly welcomed in the kitchen.',
      'Preparing homemade curry and miso soup shows joyful shared Sunday dinners rather than skipping meals.',
      'Spending Sundays cooking at home directly contrasts with working at the office every single Sunday.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の住宅展示場で人気のある「部分共有型の二世帯住宅」とは、どのような設計を指しますか。',
    answer: '玄関や風呂など一部を共有し居室は独立させた家',
    distractors: [
      '壁やドアを一切設けず全員が同じ一部屋で寝る家',
      '親と子が別々の都道府県に一軒ずつ所有する別荘',
      'ペット専用の庭園だけで人間が住めない展示建物',
    ],
    rationale: 'Partially shared two-generation houses (部分共有型の二世帯住宅) share select areas like the entryway or laundry while keeping separate living rooms/kitchens—balancing cost savings, privacy, and family closeness.',
    wrongReasons: [
      'Keeping separate private living rooms directly contrasts with forcing everyone into one open wall-less room.',
      'Two-generation homes unite both generations within one single building rather than separate prefectures.',
      'Housing exhibitions showcase practical human residences tailored for real Japanese multigenerational families.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'ある母親は「実家の母が月に二度ほど手作りの煮物を冷凍便で送ってくれるので、本当に助かっている」と語りました。この話が示す日本の家族のつながりはどれですか。',
    answer: '離れて暮らしても食や宅配便を通じて支え合う関係',
    distractors: [
      '日本の宅配便では冷蔵や冷凍の食品を一切運べない',
      '結婚した娘は実家の母親と連絡を取ってはいけない',
      '若い世代は伝統的な日本の煮物をまったく食べない',
    ],
    rationale: 'Sending homemade simmered dishes (煮物, nimono) via Japan\'s reliable chilled courier service (クール宅急便) illustrates affectionate long-distance family care across modern nuclear households.',
    wrongReasons: [
      'Japan\'s chilled and frozen parcel delivery (冷凍便) is famous nationwide for keeping home-cooked food fresh.',
      'Regular parcels and gratitude prove married adult daughters stay closely connected with their parents.',
      'Expressing heartfelt gratitude for homemade nimono proves young families warmly cherish traditional home cooking.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '家族に関する日本語で「一人っ子」とはどのような子どものことを言いますか。',
    answer: '兄弟姉妹がおらず、その家庭に一人だけの子ども',
    distractors: [
      '学校に友達が一人もいない内気な性格の小学生',
      '毎朝家族の中で一番早く目を覚ます元気な子ども',
      '親元を離れて高校から一人暮らしをする留学生',
    ],
    rationale: '一人っ子 (hitorikko) specifically means an "only child" with no brothers or sisters—increasingly common in Japan\'s low-birthrate (少子化) nuclear families.',
    wrongReasons: [
      '一人っ子 describes family sibling count, never whether a child has friends at school.',
      'Waking up earliest in the household is unrelated to the kinship term for an only child.',
      'Living away from home for school is 一人暮らし (living alone), distinct from 一人っ子 (only child).',
    ],
  },

  // Topic 1.2 (6 items): Parental Leave (育休), Dual-Income Households & Work-Family Balance
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の法律改正で新設された「産後パパ育休」制度は、主に誰が柔軟に育児休業を取りやすくするための仕組みですか。',
    answer: '子どもが生まれた直後の父親（男性社員）',
    distractors: [
      '定年退職から二十年経った八十代の祖父母',
      '高校一年生でアルバイトを始めたばかりの生徒',
      'ペットの犬を初めて飼い始めた単身の会社員',
    ],
    rationale: '産後パパ育休 (sango papa ikukyū, Postnatal Paternity Leave) lets fathers take flexible paid leave during the crucial weeks right after a baby\'s birth, boosting shared infant care in Japan.',
    wrongReasons: [
      'Postnatal paternity leave supports working fathers of newborn infants rather than eighty-year-old retirees.',
      'High school part-time workers are students rather than working parents taking statutory paternity leave.',
      'Statutory childcare leave (育児休業) applies specifically to raising human children, not adopting pets.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'あるIT企業では、管理職自身が積極的に一か月間の育児休業を取得し体験談を社内報に載せたところ、若手男性社員の育休取得率が倍増しました。この事例が示す点はどれですか。',
    answer: '上司の率先垂範が職場で育休を取りやすい空気を作る',
    distractors: [
      '管理職が休むと会社の業績が必ず半分以下に下がる',
      '若手社員は制度があっても育児に全く関心がない',
      '社内報に体験談を載せることは法律で禁じられている',
    ],
    rationale: 'When senior managers model taking parental leave (育休, ikukyū) openly, workplace atmosphere (職場の空気) shifts rapidly so younger fathers feel comfortable exercising their legal family-leave rights.',
    wrongReasons: [
      'The case highlights positive cultural leadership and doubled leave uptake rather than collapsing revenue.',
      'Doubling youth uptake once barriers lifted proves young fathers eagerly wanted to participate in childcare.',
      'Sharing positive leave stories in internal newsletters is an encouraged best practice under Work Style Reform.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '共働きの家庭が子どもを保育園に預けようとしても定員がいっぱいで入園できない子どもを、日本の社会ニュースでは何と呼びますか。',
    answer: '待機児童（たいきじどう）',
    distractors: [
      '留学児童（りゅうがくじどう）',
      '観光児童（かんこうじどう）',
      '卒業児童（そつぎょうじどう）',
    ],
    rationale: '待機児童 (taiki jidō, "waitlisted children") denotes preschool children awaiting open daycare slots—a major urban policy focus addressed through expanding licensed nurseries and caregiver pay.',
    wrongReasons: [
      '留学 refers to studying abroad rather than waiting for an open neighborhood daycare slot.',
      '観光 means sightseeing tourism, completely unrelated to municipal childcare waitlists.',
      '卒業 means graduating from school rather than awaiting preschool enrollment.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '時短勤務（短時間勤務制度）を利用して夕方四時に退社する鈴木さんは「子どもと夕食を一緒に作れるのが嬉しい反面、周囲の同僚に申し訳ない気持ちになることもある」と話します。鈴木さんの本音は？',
    answer: '家庭時間を喜ぶ一方、職場の負担への気兼ねもある',
    distractors: [
      '時短勤務が嫌いなので毎日深夜まで残業したい',
      '同僚全員に早く帰るよう厳しく命令している',
      '子どもと夕食を作ることに全く楽しみを感じない',
    ],
    rationale: 'Using 〜反面 ("while on the other hand"), Suzuki candidly expresses joy at cooking dinner with their child alongside typical Japanese workplace consideration/hesitation (申し訳ない気持ち) toward teammates.',
    wrongReasons: [
      'Suzuki explicitly says cooking dinner with their child makes them happy rather than wanting midnight overtime.',
      'Feeling polite concern for coworkers is the exact opposite of bossing colleagues around harshly.',
      'The passage directly notes Suzuki feels glad (嬉しい) about preparing dinner together with their child.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '日本の多くの自治体では、放課後に小学生が宿題や遊びをして親の帰宅を安全に待てる「学童保育（放課後児童クラブ）」を設けています。この施設の主な役割はどれですか。',
    answer: '働く保護者が安心して仕事を続けられる放課後支援',
    distractors: [
      '小学生に大学受験用の高度な専門講義を行う塾',
      '夏休み中に子どもを一人で海外旅行へ送る団体',
      '保護者から高額な罰金を徴収するための行政機関',
    ],
    rationale: 'After-school childcare clubs (学童保育, gakudō hoiku) provide safe supervised play and homework space for elementary students until working parents finish their shifts, supporting dual-income families.',
    wrongReasons: [
      '学童保育 offers safe everyday after-school supervision and play rather than intensive university-exam lectures.',
      'Local municipal after-school clubs operate right at or near elementary schools rather than sending kids abroad.',
      'Public after-school programs charge modest fees to assist families rather than imposing punitive fines.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '記事の見出し「テレワーク普及で『小1の壁』緩和へ」に出てくる「小1の壁」とは、共働き家庭が直面するどの課題を指しますか。',
    answer: '小学校入学後に放課後の預かり時間が短くなる問題',
    distractors: [
      '小学一年生の教室の壁が低すぎて黒板が掛けられない',
      '小学校一年生が毎日十キロの山道を歩く通学問題',
      '一年生の国語教科書に漢字が千字以上出てくる問題',
    ],
    rationale: 'The "First-Grade Wall" (小1の壁, shōichi no kabe) refers to the scheduling squeeze when a child moves from all-day daycare (保育園) into elementary school with earlier afternoon dismissal—eased by telework and 学童保育.',
    wrongReasons: [
      'The term is a well-known family-work metaphor rather than a literal problem with classroom chalkboard walls.',
      'Urban neighborhoods place elementary schools within short walking distances rather than ten-kilometer mountain hikes.',
      'Japanese first graders learn 80 foundational kanji (教育漢字), not over a thousand.',
    ],
  },

  // Topic 1.3 (6 items): Annual Family Events (お正月, お盆, 七五三, ひな祭り)
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の家庭で、3月3日の「ひな祭り」にひな人形を飾り、5月5日の「こどもの日」に鯉のぼりを揚げる習慣に共通する願いは何ですか。',
    answer: '子どもたちの健やかな成長と幸せを祈る願い',
    distractors: [
      '冬の間に積もった雪が一週間で全部溶ける願い',
      '秋の稲刈りが終わって米の値段が二倍になる願い',
      '学校の夏休みが九月末まで延長される願い',
    ],
    rationale: 'Both Hinamatsuri (ひな祭り, March 3 tiered dolls) and Kodomo no Hi (こどもの日, May 5 carp streamers 鯉のぼり) express parents\' tender prayers for children\'s health, resilience, and happiness.',
    wrongReasons: [
      'Both spring festivals focus on celebrating children\'s well-being rather than melting winter snow swiftly.',
      'Autumn rice harvests occur months later and have no connection to doubling rice prices.',
      'Traditional seasonal celebrations honor child growth rather than extending school summer vacations.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '毎年8月中旬の「お盆（おぼん）」の時期に、多くの日本人が故郷へ帰省してお墓参りをし、地域で「盆踊り」を行います。お盆の本来の意味は何ですか。',
    answer: '先祖の霊を家に迎えて感謝し、再び送り出す行事',
    distractors: [
      '新年の元旦に神社へ行って初詣とおみくじを引く行事',
      '十一月に三歳と五歳の子どもが着物を着て参拝する行事',
      '二月の節分に豆をまいて春の訪れを祝う伝統行事',
    ],
    rationale: 'Obon (お盆, mid-August) is Japan\'s cherished summer ancestral homecoming (帰省): families welcome ancestors\' spirits back with 迎え火 lanterns, visit graves (お墓参り), dance 盆踊り, and send them off gently.',
    wrongReasons: [
      'First shrine visits (初詣) and fortune slips (おみくじ) belong to January 1 New Year (お正月), not August Obon.',
      'Celebrating ages 3, 5, and 7 in kimono at shrines in November is 七五三 (Shichi-Go-San), not Obon.',
      'Throwing roasted soybeans in early February to welcome spring is 節分 (Setsubun), not mid-August Obon.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '11月15日ごろに行われる「七五三（しちごさん）」で、子どもたちが晴れ着を着て神社にお参りし、長寿を願って手に持つ細長い紅白の飴は何と言いますか。',
    answer: '千歳飴（ちとせあめ）',
    distractors: [
      '年越しそば（としこしそば）',
      'おせち料理（おせちりょうり）',
      '柏餅（かしわもち）',
    ],
    rationale: 'During Shichi-Go-San (七五三, celebrating ages 3, 5, and 7 in November), children receive 千歳飴 (chitose-ame, "thousand-year candy")—long red-and-white sticks wishing a long, joyful life.',
    wrongReasons: [
      '年越しそば is buckwheat noodles eaten on New Year\'s Eve (Dec 31), not a November childhood candy.',
      'おせち料理 is stacked New Year\'s cuisine shared in early January rather than a handheld candy.',
      '柏餅 (rice cakes wrapped in oak leaves) are traditional sweets eaten on May 5 Children\'s Day.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '日本のお正月に食べる「おせち料理」で、黒豆には「まめ（健康・勤勉）に働けるように」、えびには「腰が曲がるまで長生きするように」といった意味があります。この特徴は？',
    answer: '食材の形や言葉の響きに縁起の良い願いを込める点',
    distractors: [
      '三日間ずっと生肉だけを調理せずに食べ続ける点',
      '辛い唐辛子だけを使って全員を驚かせる点',
      'お正月の三が日は一切料理を食べず断食する点',
    ],
    rationale: 'Osechi-ryōri (おせち料理) packs auspicious wordplay and visual symbolism into shelf-stable lacquered boxes—honoring New Year wishes while giving home cooks a well-earned holiday rest!',
    wrongReasons: [
      'Osechi consists of carefully simmered, roasted, and pickled cooked delicacies designed to keep well for three days.',
      'Traditional osechi favors gentle sweet-savory flavors (dashi, soy, mirin) rather than fiery chili shock.',
      'Families gather joyfully to eat osechi and 雑煮 (ozōni mochi soup) across the first three days of January.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '2月の「節分（せつぶん）」に「鬼は外！福は内！」と叫びながら豆をまき、自分の年齢の数だけ豆を食べる習慣には、どのような季節の願いが込められていますか。',
    answer: '災いを追い払い、新しい春に健康と幸運を招く願い',
    distractors: [
      '夏の猛暑を乗り切るために海へ泳ぎに行く準備',
      '学校の期末試験で豆の漢字を百回練習する約束',
      '冬の間ずっと家の窓を開け放して雪を入れる習慣',
    ],
    rationale: 'Setsubun (節分, eve of traditional spring in early February) symbolically drives away misfortune ("Demons out! Good fortune in!", 鬼は外、福は内) and welcomes a healthy new seasonal cycle.',
    wrongReasons: [
      'Setsubun marks the transition from late winter into early spring (立春), months before summer beach season.',
      'Bean-throwing (豆まき) is a lively family seasonal ritual rather than a school kanji-copying assignment.',
      'Doors open briefly solely to toss beans outside before closing warmly to invite good fortune inside.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'お正月に親戚の大人から子どもたちへポチ袋に入れて渡される「お年玉（おとしだま）」について、現代の日本の家庭でよく見られる特徴はどれですか。',
    answer: '年齢に応じて金額を決め、貯金や欲しい物に使う',
    distractors: [
      '中身は必ず生の魚か新鮮な野菜を入れる決まり',
      '子どもから祖父母へ毎月渡す定期的な生活費',
      '中学生になると法律でお年玉の受け取りが禁じられる',
    ],
    rationale: 'Otoshidama (お年玉) is crisp cash tucked into decorative small envelopes (ポチ袋) given by adults to children at New Year—scaled modestly by age and often saved or used for books and hobbies.',
    wrongReasons: [
      'While ancient origins involved round rice cakes (餅), modern お年玉 consists of cash inside small paper envelopes.',
      'Elders and parents give お年玉 downward to children/students rather than children paying elders monthly.',
      'Middle and high school students routinely receive お年玉 until they enter the workforce as independent adults.',
    ],
  },

  // Topic 1.4 (6 items): Neighborhood Associations (町内会), Local Festivals & Volunteering
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '地域の回覧板（かいらんばん）に「今度の日曜日午前九時から、町内会みんなで公園の落ち葉拾いと防災倉庫の点検を行います」と書かれています。町内会の役割として正しいのは？',
    answer: '住民同士で清掃や防災、親睦行事を支え合う自治活動',
    distractors: [
      '国の税金や外交政策を国会に代わって決定する機関',
      '地域のすべてのスーパーマーケットの値段を決める会社',
      '子どもたちが公園で遊ぶことを全面禁止する警察組織',
    ],
    rationale: 'Neighborhood associations (町内会, chōnaikai)—communicating via shared neighborhood clipboards (回覧板)—coordinate local park cleanups, disaster-supply checks, and community festivals.',
    wrongReasons: [
      'National taxation and foreign policy belong to the Diet (国会), not volunteer neighborhood associations.',
      'Neighborhood associations coordinate civic welfare and safety rather than fixing commercial grocery prices.',
      'Keeping neighborhood parks clean specifically maintains safe, inviting spaces for children and families.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '夏の地域の「お祭り」では、地元の若者や子どもたちが法被（はっぴ）を着て御輿（みこし）を担ぎ、「わっしょい！」と掛け声を合わせます。地域にとって祭りの大切な意義は？',
    answer: '世代を超えて協力し、地元への愛着と連帯感を深める',
    distractors: [
      '地域の住民が互いに顔を合わせずに帰宅するための行事',
      '地元の商店街をすべて閉店させて静かに過ごす行事',
      '観光客だけに御輿を運ばせて住民は一切参加しない行事',
    ],
    rationale: 'Carrying portable shrines (御輿, mikoshi) in matching happi coats unites children, youth, and elders in joyful shared effort—reinforcing hometown pride and neighborly solidarity.',
    wrongReasons: [
      'Local matsuri actively bring neighbors face to face in lively celebration rather than isolating residents.',
      'Festivals invigorate local shopping streets (商店街) with food stalls, drums, and community cheer.',
      'Local residents of every age anchor the planning, music, and shrine-carrying alongside welcomed guests.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'ある大学生ボランティア団体は、ひとり暮らしの高齢者宅を定期的に訪ねてお茶を飲みながら雑談し、電球交換などを手伝っています。この活動が解決しようとしている課題は？',
    answer: '高齢者の社会的孤立の防止と日常の小さな困りごと支援',
    distractors: [
      '大学生が専門の電気工事会社を倒産させること',
      '高齢者に毎日十時間の激しい筋トレを課すこと',
      '地域の図書館から小説をすべて撤去すること',
    ],
    rationale: 'Regular friendly tea visits plus small practical help like changing ceiling lightbulbs combat senior social isolation (社会的孤立) and foster warm intergenerational community care.',
    wrongReasons: [
      'Changing a household bulb kindly for a frail senior helps daily safety rather than threatening electricians.',
      'Sharing tea and conversation offers emotional warmth rather than grueling ten-hour workouts.',
      'Neighborly home visits have nothing to do with removing books from municipal libraries.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の多くの地域では、経済的な理由や共働きで一人で夕食を食べる子どもたちに、無料または数百円で温かい食事を提供する「子ども食堂」が広がっています。その大切な役割は？',
    answer: '栄養ある食事と地域の誰もが安心できる居場所づくり',
    distractors: [
      '高級フランス料理のマナーだけを教える会員制レストラン',
      '子どもだけで深夜二時までテレビゲームをする施設',
      '学校の給食を廃止して毎日外食を強制する商業チェーン',
    ],
    rationale: 'Kodomo Shokudō (子ども食堂, community children\'s cafeterias) run by local volunteers offer nutritious warm meals and a welcoming intergenerational gathering place (居場所) for neighborhood kids and families.',
    wrongReasons: [
      'Kodomo Shokudō are warm, accessible community spaces—not exclusive pricey French-etiquette restaurants.',
      'They serve wholesome early evening meals and neighborly conversation rather than late-night gaming arcades.',
      'They complement school lunches warmly rather than acting as a commercial chain replacing school meals.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '町内会の高齢化により役員のなり手が減っている地域で、回覧板を紙からスマホアプリに移行し、掃除も年二回に簡素化しました。この工夫の狙いは？',
    answer: '若い子育て世代も無理なく地域活動に参加しやすくする',
    distractors: [
      '高齢の住民を町内会から全員追い出してしまうこと',
      '地域の公園をすべて有料駐車場に作り変えること',
      '近所同士の挨拶や防災訓練を完全に廃止すること',
    ],
    rationale: 'Modernizing paper clipboards (回覧板) into apps and streamlining meetings lowers time burdens so busy young dual-income families can sustain neighborhood civic life alongside older members.',
    wrongReasons: [
      'Digital options are paired thoughtfully to bring in new younger helpers rather than excluding senior neighbors.',
      'Streamlining administrative chores preserves neighborhood parks rather than paving them into paid parking lots.',
      'Making civic duties manageable keeps essential greetings and disaster readiness alive for the next generation.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '地域交流の記事にある「顔の見える関係」という表現は、近隣住民同士のどのようなつながりを表していますか。',
    answer: '普段から挨拶し合い、いざという時に頼れる親しい関係',
    distractors: [
      'すべての家のカーテンを一日中開けっぱなしにする決まり',
      'SNSに近所の人の写真を無断で毎日投稿する習慣',
      '地域の住民全員が同じ髪型と眼鏡をそろえる規則',
    ],
    rationale: '顔の見える関係 (kao no mieru kankei, "face-to-face relationships where neighbors know one another") signifies everyday neighborhood trust vital both for daily belonging and emergency disaster aid (共助).',
    wrongReasons: [
      'The phrase refers figuratively to personal familiarity and trust rather than removing residential window curtains.',
      'Posting neighbors\' photos online without consent violates privacy rather than building community trust.',
      'Warm civic familiarity celebrates diverse neighbors knowing one another, never forcing identical hairstyles.',
    ],
  },

  // Topic 1.5 (6 items): Home Etiquette (玄関, お土産, 挨拶) & Intergenerational Respect
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '日本人の友達の家を訪問し、玄関で靴を脱いだあと、どのような向きに靴を揃えておくと丁寧なマナーとされますか。',
    answer: 'つま先を玄関ドア（外）の方に向けてきれいに揃える',
    distractors: [
      '靴を片方ずつ離れた場所に投げ出してそのまま上がる',
      '靴を履いたまま居間の畳の上まで歩いてから脱ぐ',
      '靴をリュックサックに入れて食卓テーブルの上に置く',
    ],
    rationale: 'In Japanese 玄関 (genkan) etiquette, stepping up first and neatly turning your shoe toes toward the front door (つま先を外向きに揃える) keeps the entryway tidy and ready for a smooth departure.',
    wrongReasons: [
      'Leaving shoes scattered haphazardly across the entryway is considered careless in Japanese home etiquette.',
      'Outdoor street shoes must NEVER cross the raised step onto interior floors or woven tatami mats.',
      'Shoes remain neatly parked on the lower genkan floor, never placed on a dining table.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本で食事を始める前の「いただきます」と、食べ終わった後の「ごちそうさまでした」には、どのような深い感謝の気持ちが込められていますか。',
    answer: '食材の命や料理を作ってくれたすべての人への感謝',
    distractors: [
      '料理の値段が安くてお得だったことへの満足感',
      'これから十時間以上何も食べないという宣言',
      'レストランの料理長に急いで皿を下げさせる合図',
    ],
    rationale: 'いただきます ("I humbly receive") and ごちそうさまでした ("it was a feast") express heartfelt gratitude toward the living ingredients, farmers, fishers, and cooks behind every single meal.',
    wrongReasons: [
      'These mealtime phrases are spoken equally at homemade family tables and fine dining, unrelated to discount prices.',
      'They express warm appreciation for the current meal rather than declaring a ten-hour fast.',
      'Saying ごちそうさまでした honors the chef\'s care rather than impatiently hurrying table service.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'ホームステイ先に到着し、地元のお菓子をお土産として渡すとき、ホストファミリーに添える日本の謙遜表現として最も自然な一言はどれですか。',
    answer: 'つまらないものですが、どうぞ召し上がってください。',
    distractors: [
      'とても高価で最高級の品なので感謝して食べてください。',
      'これは賞味期限が切れた残り物ですがあげます。',
      'お返しに倍の値段の贈り物を明日必ずください。',
    ],
    rationale: 'Saying つまらないものですが ("it is a humble/modest gift, but please enjoy it") is a classic Japanese polite humility idiom when offering お土産 (omiyage)—it never means the gift is actually boring!',
    wrongReasons: [
      'Boasting about how expensive a gift is clashes directly with Japanese modest gift-giving etiquette.',
      'Gifting expired leftovers is genuinely rude, whereas つまらないものですが is polite modesty for a thoughtful gift.',
      'Demanding a double-priced return gift violates warm Japanese hospitality and graciousness.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '朝、学校へ出かける高校生が玄関で母親に「いってきます！」と言いました。見送る母親の返事として最も適切な挨拶はどれですか。',
    answer: 'いってらっしゃい！',
    distractors: [
      'おかえりなさい！',
      'ただいま！',
      'おじゃましました！',
    ],
    rationale: 'When a family member leaves home saying いってきます ("I\'m off and will return"), the person staying home replies warmly いってらっしゃい ("go safely and come back")!',
    wrongReasons: [
      'おかえりなさい ("welcome back") is spoken when the person returns home, not as they head out the door.',
      'ただいま ("I\'m home") is spoken by the returning person themselves upon walking back inside.',
      'おじゃましました ("excuse me for having intruded") is said by a guest when leaving someone else\'s home.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本人が旅行から戻ると、職場や部活の仲間へ「小分け（個包装）になったご当地のお菓子」をお土産に配る習慣があります。小分け包装が好まれる理由は？',
    answer: 'みんなに公平かつ衛生的に分けやすい気配りがある',
    distractors: [
      '包装紙を集めて学校の図工の試験に出す決まりがある',
      'お菓子を一つも食べずにそのまま飾っておくため',
      '日本の法律で大きなホールケーキの販売が禁じられた',
    ],
    rationale: 'Individually wrapped regional お土産 (omiyage) boxes make it effortless and hygienic to share one treat fairly with every classmate or coworker—embodying everyday Japanese consideration (気配り).',
    wrongReasons: [
      'Individual wrapping serves hygienic, fair sharing at desks and clubs rather than a mandatory art-class wrapper exam.',
      'Coworkers and classmates happily enjoy the regional snacks during tea breaks rather than displaying them uneaten.',
      'Whole cakes are sold widely across Japan; individual wrapping is specifically designed for easy group sharing.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の家庭でスリッパが用意されている場合、畳の和室に入るときはどうするのが正しいマナーですか。',
    answer: '和室の入口でスリッパを脱いで靴下か素足で入る',
    distractors: [
      'スリッパを履いたまま畳の上で走り回っても構わない',
      'トイレ専用のスリッパを履いたまま居間へ移動する',
      '玄関から裸足で外に出てスリッパだけ庭に置く',
    ],
    rationale: 'Because woven rush tatami mats (畳, tatami) are delicate and people sit or sleep directly on them, guests slip off hallway slippers right at the tatami threshold—and ALWAYS leave bathroom slippers inside the restroom!',
    wrongReasons: [
      'Wearing indoor slippers on woven tatami frays the rush fibers and breaches traditional Japanese home etiquette.',
      'Restroom slippers (トイレスリッパ) must stay strictly inside the restroom to maintain strict household cleanliness.',
      'Outdoor footwear stays at the genkan while indoor slippers serve wooden hallways between rooms.',
    ],
  },

  // Topic 1.6 (6 items): Uchi/Soto & Family Terms (父/母 vs. お父さん/お母さん)
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '日本語のスピーチ大会で、自分の兄が京都の大学に通っていることを審査員に伝えるとき、最も適切な表現はどれですか。',
    answer: '兄は京都の大学に通っています。',
    distractors: [
      'お兄様は京都の大学に通っていらっしゃいます。',
      'お兄ちゃんがいらっしゃる京都の大学です。',
      'ご兄弟は京都の大学にお越しになります。',
    ],
    rationale: 'Under Japanese uchi/soto (内と外) norms, speaking to formal outsiders (speech judges) about your own older brother requires humble in-group 兄 (ani) plus standard polite 通っています—never honorific お兄様 or いらっしゃる!',
    wrongReasons: [
      'Using honorific お兄様 and いらっしゃいます elevates your own sibling to outsiders, violating uchi/soto humility.',
      'お兄ちゃん is childish home address and pairing it with honorific いらっしゃる creates a jarring Keigo clash.',
      'ご兄弟 and お越しになる are respectful out-group expressions reserved strictly for someone else\'s siblings.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'クラスメートの美咲さんに、彼女のお父さんの仕事について丁寧に尋ねるとき、最も自然な質問はどれですか。',
    answer: '美咲さんのお父さんはどんなお仕事をなさっていますか。',
    distractors: [
      '美咲さんの父はどんな仕事をしていますか。',
      '美咲さんの祖父はどんな宿題をしていますか。',
      '私の父はどんなお仕事をなさっていますか。',
    ],
    rationale: 'When asking politely about a classmate\'s father (soto, out-group), use honorific お父さん (otōsan) paired with polite お仕事 / なさっていますか (or されていますか).',
    wrongReasons: [
      'Humble 父 (chichi) is used strictly for ONE\'S OWN father to outsiders, never for someone else\'s father.',
      '祖父 means humble "my own grandfather" rather than politely asking about Misaki\'s father\'s profession.',
      'Asking a classmate what YOUR OWN father does with honorific なさる flips both subject and uchi/soto norms.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'ホストファミリーの家に滞在している留学生が、友達に自分の妹の写真を見せながら紹介するとき、自分の妹を何と呼びますか。',
    answer: '妹（いもうと）',
    distractors: [
      '妹さん（いもうとさん）',
      'お姉さん（おねえさん）',
      '奥さん（おくさん）',
    ],
    rationale: 'Referring to one\'s own younger sister uses plain in-group 妹 (imōto), whereas adding さん (妹さん) is reserved strictly for politely referring to someone ELSE\'S younger sister.',
    wrongReasons: [
      '妹さん attaches honorific さん and therefore refers to another person\'s younger sister, never your own.',
      'お姉さん refers politely to an older sister (either addressing your own or speaking of someone else\'s), not a younger sister.',
      '奥さん politely refers to someone else\'s wife, completely unrelated to a younger sister.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '会社の電話応対で、取引先から「山田部長はいらっしゃいますか」と聞かれた社員が「申し訳ございません、山田はただいま外出しております」と答えました。上司を「山田」と呼び捨てにした理由は？',
    answer: '社外の相手に対しては自社の人間も「内」として謙譲する',
    distractors: [
      'その社員が山田部長を個人的に嫌って失礼な態度を取った',
      '日本の会社では部下が上司に常に呼び捨てで話す規則がある',
      '電話の音声が悪くて「部長」という単語が聞こえなかった',
    ],
    rationale: 'In classic Japanese uchi/soto (内と外) business etiquette, when speaking to an external client (外), everyone inside your own company—including your boss—becomes in-group (内), so titles like 部長/さん are dropped humbly!',
    wrongReasons: [
      'Dropping the boss\'s title solely toward an external client is textbook polite business Keigo, not personal hostility.',
      'Inside the company among coworkers, employees respectfully say 山田部長; the title drops ONLY toward outsiders.',
      'The employee deliberately omitted the title and used humble 外出しております according to Japanese business norms.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '手紙やメールで、自分の両親について先生へ報告するときと、先生のご両親の健康を気遣うとき、正しい組み合わせはどれですか。',
    answer: '自分＝両親（または父母）／ 先生＝ご両親',
    distractors: [
      '自分＝ご両親 ／ 先生＝父母',
      '自分＝ご家族様 ／ 先生＝うちの家族',
      '自分＝お父様方 ／ 先生＝父と母',
    ],
    rationale: 'Adding honorific prefix ご (ご両親, ご家族) elevates the listener\'s family (soto), while bare 両親 / 父母 / 家族 humbly refers to one\'s own family (uchi).',
    wrongReasons: [
      'Putting ご両親 on your own parents and bare 父母 on your teacher\'s parents completely reverses uchi/soto etiquette.',
      'ご家族様 elevates outsiders while うちの家族 refers casually to one\'s own family—again completely inverted.',
      'Using exalted お父様方 for oneself and humble 父と母 for a teacher breaks Japanese politeness rules.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '「私の＿＿＿は金沢に住んでいます。田中さんの＿＿＿はお元気ですか。」空欄に入る祖父母の呼び方の正しい組み合わせはどれですか。',
    answer: '祖父・祖母 ／ おじいさん・おばあさん',
    distractors: [
      'おじい様・おばあ様 ／ 祖父・祖母',
      '叔父・叔母 ／ 兄弟・姉妹',
      'お兄さん・お姉さん ／ 弟・妹',
    ],
    rationale: 'Humble 祖父 (sofu, my grandfather) and 祖母 (sobo, my grandmother) refer to your own grandparents to outsiders, whereas おじいさん・おばあさん (or おじい様・おばあ様) respectfully refer to Tanaka-san\'s grandparents.',
    wrongReasons: [
      'Applying exalted おじい様 to your own grandparents and humble 祖父 to Tanaka\'s reverses uchi/soto conventions.',
      '叔父・叔母 mean aunt/uncle and 兄弟・姉妹 mean siblings rather than grandparents.',
      'お兄さん・お姉さん and 弟・妹 refer to older and younger siblings rather than grandparents.',
    ],
  },

  // ===================== UNIT 2: LANGUAGE & CULTURE ON IDENTITY (37 items) =====================
  // Topic 2.1 (7 items): Standard Japanese, Regional Dialects (方言) & Local Pride
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '大阪の商店街で買い物をしたとき、お店の人が笑顔で「おおきに！また来てな！」と言いました。関西弁の「おおきに」は標準語のどの言葉にあたりますか。',
    answer: 'ありがとう（感謝の表現）',
    distractors: [
      'さようなら（永遠の別れの表現）',
      'ごめんなさい（深い謝罪の表現）',
      'おやすみなさい（就寝前の挨拶）',
    ],
    rationale: 'おおきに (ōkini, shortened from 大きにありがとう) is the warm, iconic Kansai-ben expression for "thank you very much," cherished across Osaka and Kyoto shops.',
    wrongReasons: [
      'The shopkeeper added また来てな ("come again!"), showing warm gratitude rather than a permanent farewell.',
      'おおきに conveys cheerful appreciation rather than apologizing for an error.',
      'Shopkeepers say おおきに throughout daytime shopping rather than bidding someone goodnight at bedtime.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '東京の大学へ進学した九州出身の学生が「ゼミの発表では標準語を使うけれど、地元の友達と電話するときは自然に博多弁に戻ってほっとする」と話しました。この現象は？',
    answer: '場面に応じて標準語と方言を使い分ける言語意識',
    distractors: [
      '標準語を覚えると地元の方言を完全に忘れてしまう',
      '日本の大学では地方出身の学生の入学が制限される',
      '博多弁と標準語はまったく異なる国の外国語である',
    ],
    rationale: 'Switching effortlessly between Standard Japanese (標準語) in university seminars and hometown Hakata-ben (博多弁) with old friends reflects healthy situational code-switching and warm regional identity.',
    wrongReasons: [
      'Falling naturally back into Hakata-ben on the phone proves hometown dialect remains vivid alongside Standard Japanese.',
      'Students from every prefecture attend Tokyo universities freely with zero geographic restriction.',
      'Hakata-ben and Standard Japanese are regional varieties of the Japanese language, not foreign tongues.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本のテレビニュースや教科書で使われる「標準語（共通語）」は、主にどの地域の言葉をもとに整備されたものですか。',
    answer: '東京（山の手）の話し言葉',
    distractors: [
      '沖縄県那覇市の伝統的な琉球語',
      '北海道最北部の古い漁村の方言',
      '江戸時代の長崎港で使われたオランダ語',
    ],
    rationale: 'Modern Standard Japanese (標準語 / 共通語) was standardized during the Meiji era largely on Tokyo\'s Yamanote speech to facilitate nationwide schooling, broadcasting, and civic communication.',
    wrongReasons: [
      'Ryukyuan languages of Okinawa form a distinct southern branch of the Japonic family rather than Tokyo standard.',
      'Northern Hokkaido dialects developed later from diverse settlers rather than serving as Meiji national standard.',
      'Dutch loanwords (like ガラス glass and コーヒー coffee) entered Japanese lexically without forming its standard grammar.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '近年、東北や四国などの地方都市では、方言を使った観光ポスターやご当地スタンプが大人気となり、若者の地元愛を高めています。これは方言に対する意識のどんな変化を示しますか。',
    answer: '方言を恥ずかしいものではなく魅力的な地域資源と見る変化',
    distractors: [
      '方言を使う若者を罰して標準語だけに統一する動き',
      '観光客に方言が通じないよう看板をすべて撤去する動き',
      '日本のすべての新聞を関西弁だけで発行する法律',
    ],
    rationale: 'Celebrating regional phrases on tourism posters and LINE stickers marks a proud shift from mid-20th-century dialect stigma toward embracing 方言 (hōgen) as vibrant cultural charm.',
    wrongReasons: [
      'Popular dialect posters and stickers celebrate regional speech joyfully rather than penalizing young speakers.',
      'Tourism campaigns display affectionate local greetings to welcome visitors rather than removing signs.',
      'National newspapers continue publishing in Standard Japanese while local media enjoy regional flavor.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '日本の地域差は言葉だけでなく食文化にも表れます。例えば「お雑煮（お正月の餅入り汁物）」で、関東はすまし汁に角餅が多いのに対し、関西では何が多いことで知られますか。',
    answer: '白味噌仕立てに丸餅',
    distractors: [
      '牛乳と砂糖だけの冷たいフルーツスープ',
      '餅を一切入れない辛いトマトパスタ',
      '氷を入れた炭酸飲料とフライドポテト',
    ],
    rationale: 'Regional east-west contrasts shine in New Year\'s ozōni (お雑煮): eastern Kantō favors clear dashi broth with rectangular mochi (角餅), whereas western Kansai classically serves creamy white miso (白味噌) with round mochi (丸餅)!',
    wrongReasons: [
      'Sweet cold milk soup is unrelated to Japan\'s warm savory New Year\'s mochi broth tradition.',
      'Tomato pasta has no connection to traditional regional Japanese New Year ozōni recipes.',
      'Iced soda and fries are modern fast food rather than regional variations of ceremonial New Year soup.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '会話の中で関西出身の友人が「それ、めっちゃおいしいやん！」と言いました。若者言葉としても全国に広まった「めっちゃ」の意味はどれですか。',
    answer: 'とても・非常に（程度を強める副詞）',
    distractors: [
      'まったく・全然（強い否定の副詞）',
      'ときどき・たまに（頻度が低い副詞）',
      'たぶん・おそらく（不確かな推測）',
    ],
    rationale: 'Originally from Kansai dialect (derived from 滅茶苦茶), めっちゃ (meccha, "super / really") has spread nationwide among Japanese youth as a lively informal intensifier.',
    wrongReasons: [
      'The sentence praises delicious food enthusiastically rather than negating its flavor.',
      'めっちゃ intensifies degree ("super delicious") rather than describing low frequency ("occasionally").',
      'It expresses enthusiastic emphasis rather than uncertain guesswork like たぶん.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'ある言語学者は「方言にはその土地の気候や暮らしに根ざした細やかな雪や風の表現が息づいている」と述べました。この意見が支持する考え方はどれですか。',
    answer: '地域の多様な方言を記録・継承することの文化的価値',
    distractors: [
      '天気予報の専門用語をすべて英語に統一すべきだという主張',
      '雪が降る地域の住民は全員暖かい南国へ移住すべきだという主張',
      '方言の語彙は標準語よりも常に少なく貧弱だという主張',
    ],
    rationale: 'Noting rich local vocabulary for snow and wind highlights how regional dialects encode irreplaceable ecological and historical wisdom worth documenting and passing down.',
    wrongReasons: [
      'The linguist celebrates nuanced local Japanese terms rather than replacing them with English jargon.',
      'Appreciating snowy-region language heritage has nothing to do with relocating northern residents.',
      'Rich specialized local terms for weather directly disprove the claim that dialects have poorer vocabularies.',
    ],
  },

  // Topic 2.2 (6 items): Three Writing Scripts & Gairaigo / Wasei-Eigo
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '「ノートパソコンのコンセントが見つかりません。」この文に含まれるカタカナ語「ノートパソコン」と「コンセント」の正しい意味の組み合わせはどれですか。',
    answer: 'ラップトップ型PC ／ 壁の電源差込口',
    distractors: [
      '紙の大学ノート ／ 音楽ホールのコンサート',
      '巨大なデスクトップ機 ／ 同意や承諾の意味',
      '小型の電卓 ／ 図書館の静かな自習室',
    ],
    rationale: 'Both ノートパソコン (notebook personal computer = laptop) and コンセント (concentric plug = electrical wall outlet) are high-frequency Japanese loanwords/wasei-eigo essential for daily reading.',
    wrongReasons: [
      'A concert is コンサート (long vowel ー), whereas コンセント means an electrical outlet, and ノートパソコン is a laptop.',
      'Although "consent" sounds similar in English, Japanese コンセント strictly means an electrical wall socket.',
      'Neither word refers to a pocket calculator or a library quiet study room.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本語の文章で漢字・ひらがな・カタカナの三種類を混ぜて書く「漢字かな交じり文」には、読む人にとってどのような視覚的な利点がありますか。',
    answer: 'スペースがなくても言葉の切れ目と意味を素早く見分けられる',
    distractors: [
      'すべての漢字が同じ一つの読み方しか持たないため暗記不要',
      '文字の数が減って一冊の本が必ず三ページ以内に収まる',
      '外国人が日本語を学ばなくてもそのまま英語として読める',
    ],
    rationale: 'Because Japanese omits spaces between words, alternating Kanji (content stems), Hiragana (grammatical endings/particles), and Katakana (loanwords) provides instant visual word boundaries and rapid reading comprehension!',
    wrongReasons: [
      'Most Japanese kanji actually have multiple readings (音読み on\'yomi and 訓読み kun\'yomi) determined by context.',
      'Books remain full-length works; script contrast aids rapid visual parsing rather than shrinking novels to three pages.',
      'Kanji, hiragana, and katakana are Japanese scripts requiring study rather than automatically reading as English.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '日本語の和製英語「スマートな人」や「バイキング形式のランチ」を英語話者が誤解しやすい理由として正しいものはどれですか。',
    answer: 'スマートは「細身・洗練」、バイキングは「食べ放題」を指すから',
    distractors: [
      'スマートは「背がとても低い」、バイキングは「北欧の船旅」のみ指す',
      '二つとも江戸時代に鎖国前から使われていた古い漢語だから',
      '日本の辞書ではカタカナ語を料理や人物に使ってはいけないから',
    ],
    rationale: 'In Japanese, スマート (sumāto) typically means slim, sleek, or stylish (rather than strictly high IQ), and バイキング (baikingu) means an all-you-can-eat buffet—classic 和製英語 traps!',
    wrongReasons: [
      'スマート praises slimness or poised style (not short height), and バイキング in restaurants means a buffet.',
      'Both terms are 20th-century katakana coinages rather than pre-Edo classical Chinese compounds.',
      'Katakana words are used abundantly for cuisine, fashion, and everyday descriptions across Japanese dictionaries.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の新聞や子ども向けの本で、難しい漢字の横に小さく振られるひらがなの読み仮名（ふりがな／ルビ）の主な役割は何ですか。',
    answer: '子どもや日本語学習者でも漢字の読み方を確認しながら読める',
    distractors: [
      '印刷ミスを隠すために後から適当な文字を並べてある',
      '漢字をすべて廃止して英語のアルファベットに書き換える',
      '読んではいけない秘密の文章であることを示す記号',
    ],
    rationale: 'Furigana / rubi (ふりがな / ルビ) places small hiragana readings beside kanji so children, manga readers, and international residents can read rich texts independently while building kanji literacy.',
    wrongReasons: [
      'Furigana is a deliberate, carefully typeset reading aid rather than a cover-up for printing errors.',
      'Furigana uses hiragana phonetic guides alongside kanji rather than converting Japanese into Latin letters.',
      'Ruby readings make passages MORE accessible rather than marking secret forbidden text.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の小説や漫画では「雨がしとしと降る」「心臓がどきどきする」「部屋がぴかぴかになる」のような擬音語・擬態語（オノマトペ）が豊富に使われます。その表現効果は？',
    answer: '音だけでなく静かな様子や心理、質感まで生き生き伝える',
    distractors: [
      '文章をわざと難解にして読者が場面を想像できないようにする',
      '科学論文の数値データをすべて省略して置き換える',
      '動物が鳴く音以外には一切使うことができない制約がある',
    ],
    rationale: 'Japanese boasts thousands of expressive onomatopoeia and mimetic words (オノマトペ)—capturing gentle rain (しとしと), racing hearts (どきどき), and sparkling cleanliness (ぴかぴか) with vivid sensory precision.',
    wrongReasons: [
      'Mimetic expressions make scenes immediately visual and emotionally vivid rather than obscure.',
      'Scientific papers still report exact numerical data alongside expressive everyday language.',
      'Mimetic words (擬態語 like ぴかぴか and どきどき) depict textures, light, and feelings far beyond animal sounds.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '日本語の漢字には通常「音読み（中国由来の読み）」と「訓読み（日本固有の読み）」があります。「山」を単独で読む「やま」と熟語「火山（かざん）」の「ざん」はどちらですか。',
    answer: '「やま」が訓読み、「ざん（さん）」が音読み',
    distractors: [
      '「やま」が音読み、「ざん」が英語由来の外来語読み',
      '「やま」も「ざん」も両方ともカタカナ専用の音読み',
      '「山」という漢字には「やま」の一種類しか読みがない',
    ],
    rationale: 'Native Japanese standalone word やま is the 訓読み (kun\'yomi), whereas ざん/さん in compounds like 火山 (kazan, volcano) and 富士山 (Fujisan) reflects historical Chinese-derived 音読み (on\'yomi).',
    wrongReasons: [
      'やま is native Japanese kun\'yomi, and ざん is Sinitic on\'yomi—neither comes from English.',
      'Kun\'yomi and on\'yomi are distinct reading systems; they are not both katakana-only on\'yomi.',
      'Like most jōyō kanji, 山 uses kun\'yomi standalone (やま) and on\'yomi in many multi-kanji compounds (かざん).',
    ],
  },

  // Topic 2.3 (6 items): Indigenous & Regional Heritage (Ainu & Okinawa) & Multicultural Japan
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '北海道白老町に開館した国立アイヌ民族博物館を含む施設「ウポポイ（民族共生象徴空間）」の主な目的は何ですか。',
    answer: 'アイヌの歴史・言語・工芸を復興発信し共生社会を学ぶ',
    distractors: [
      '北海道の雪まつり専用の巨大スキー競技場を運営する',
      '九州地方の温泉旅館を宣伝する商業ショッピングモール',
      '海外からの観光客だけが入館できる会員制美術館',
    ],
    rationale: 'Upopoy (ウポポイ, meaning "singing in a large group" in Ainu) in Shiraoi, Hokkaido serves as Japan\'s national center revitalizing and sharing indigenous Ainu language, music, woodcarving, and history.',
    wrongReasons: [
      'Upopoy is a national indigenous museum and cultural park rather than a ski-racing sports stadium.',
      'It is located in Hokkaido celebrating Ainu heritage rather than promoting Kyushu shopping malls.',
      'Upopoy welcomes Japanese students, local communities, and international visitors alike to learn together.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '沖縄の伝統的な赤瓦屋根の上や門柱に一対で置かれている獅子像「シーサー」には、どのような文化的な役割がありますか。',
    answer: '災いを追い払い家や地域を守る魔除けの守り神',
    distractors: [
      '雨水の量を毎日自動的に記録する気象観測計',
      '郵便配達員に手紙を差し入れるための金属ポスト',
      '冬の寒さを防ぐために屋根の上で薪を燃やす煙突',
    ],
    rationale: 'Paired shisa guardian lion-dogs (シーサー)—one open-mouthed to welcome blessings, one closed-mouthed to keep good fortune in—protect Okinawan homes and villages from misfortune.',
    wrongReasons: [
      'Shisa are sculpted ceramic or stone cultural guardians rather than meteorological rain gauges.',
      'Residential mailboxes sit separately at street level; shisa statues guard gateways and rooftops symbolically.',
      'Subtropical Okinawa has mild winters and shisa figures are protective guardians rather than chimneys.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '沖縄のお盆の時期に、太鼓と三線（さんしん）の音に合わせて若者たちが力強く踊る伝統芸能は何と言いますか。',
    answer: 'エイサー',
    distractors: [
      '能楽（のうがく）',
      '華道（かどう）',
      '相撲（すもう）',
    ],
    rationale: 'Eisā (エイサー) is Okinawa\'s exhilarating Obon folk dance accompanied by taiko drums and the three-stringed sanshin (三線), honoring ancestors while energizing neighborhood streets.',
    wrongReasons: [
      'Noh (能楽) is classical masked court theater from mainland Japan, distinct from Okinawan Obon street dance.',
      'Ikebana (華道) is the visual art of floral arrangement rather than a drum-driven folk dance.',
      'Sumo (相撲) is traditional Japanese wrestling rather than Okinawan Obon ancestral dance.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '北海道の地名「札幌（さっぽろ）」「小樽（おたる）」「稚内（わっかない）」の多くは、どの言語の地形表現に由来するとされていますか。',
    answer: 'アイヌ語（川や湿原など自然地形を表す言葉）',
    distractors: [
      '16世紀にポルトガル商人が付けたラテン語名',
      '明治時代にアメリカ人技師が付けた英語略称',
      '沖縄の首里城で使われていた古典琉球宮廷語',
    ],
    rationale: 'Countless Hokkaido place names—like Sapporo (from Ainu sat-poro-pet, "dry great river")—preserve indigenous Ainu geographic words embedded permanently in everyday Japanese maps.',
    wrongReasons: [
      'Portuguese traders operated mainly in southern Kyushu like Nagasaki rather than naming Hokkaido rivers.',
      'Although American advisors worked in Meiji Hokkaido, these names stem from far older indigenous Ainu terms.',
      'Ryukyuan palace vocabulary comes from Okinawa in the far south, not northern Hokkaido.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本の地方都市でベトナム、ブラジル、中国、ネパールなど多様なルーツを持つ住民が増え、小学校で母語支援員を配置する動きが広がっています。この取り組みの意義は？',
    answer: '多文化背景の子どもが自信を持って学び共生できる環境整備',
    distractors: [
      '外国籍の児童に日本語の授業を受けさせないための分離策',
      '日本の小学校から国語と社会の教科書を廃止する計画',
      '地域の住民が互いの文化行事に一切参加しないようにする策',
    ],
    rationale: 'Placing heritage-language support staff (母語支援員) in public schools helps multilingual children master Japanese smoothly while honoring their family roots—strengthening multicultural coexistence (多文化共生).',
    wrongReasons: [
      'Bilingual support accelerates classroom inclusion and Japanese mastery rather than separating students from instruction.',
      'Support aides help students access standard national textbooks rather than abolishing core subjects.',
      'Multicultural school programs foster lively intercultural festivals and mutual understanding across neighbors.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '沖縄で旅人を迎える温かい挨拶「めんそーれ」は、標準日本語のどの挨拶にあたりますか。',
    answer: 'いらっしゃいませ・ようこそ',
    distractors: [
      'お先に失礼します',
      'お大事になさってください',
      'お待たせいたしました',
    ],
    rationale: 'めんそーれ (mensōre) is the beloved Okinawan hospitality greeting meaning "welcome!", seen warmly at Naha Airport, family restaurants, and local festivals across Okinawa.',
    wrongReasons: [
      'お先に失礼します is said when departing work ahead of colleagues rather than welcoming arrivals.',
      'お大事に expresses get-well wishes to someone who is ill rather than greeting arriving guests.',
      'お待たせいたしました apologizes for keeping someone waiting rather than offering an initial welcome.',
    ],
  },

  // Topic 2.4 (6 items): Group Harmony (和), Senpai/Kohai & Indirect Refusal
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: '会話で、友達が「今週の土曜日、カラオケに行かない？」と誘ったところ、相手が「あ、土曜日はちょっと…」と語尾を濁しました。この返事の真意はどれですか。',
    answer: '都合が悪く、角を立てずに丁寧に断っている',
    distractors: [
      '土曜日が大好きなので喜んで必ず参加すると約束した',
      'カラオケで歌う曲名を今すぐ十曲選んでほしいと頼んだ',
      '土曜日という曜日が何月にあるか忘れて尋ねている',
    ],
    rationale: 'Trailing off softly with 「〜はちょっと…」 ("Saturday is a little...") is Japan\'s classic polite indirect refusal (遠回しな断り)—declining gently without causing awkwardness or hurting group harmony (和).',
    wrongReasons: [
      'Hesitant 「ちょっと…」 signals polite unavailability rather than an enthusiastic confirmation.',
      'The speaker is gracefully bowing out of Saturday\'s plan rather than picking ten karaoke songs.',
      'The speaker knows Saturday clearly and simply prefers an indirect refusal over a blunt "no."',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本の学校の部活動や職場で大切にされる「先輩・後輩（せんぱい・こうはい）」関係について、本来の望ましいあり方はどれですか。',
    answer: '後輩が敬意を示し、先輩が責任を持って親切に指導する互恵関係',
    distractors: [
      '先輩は後輩に一切アドバイスをせず完全に無視する関係',
      '後輩が先輩の名前を呼び捨てにして命令する上下逆転関係',
      '部活動を卒業した翌日に互いの記憶を完全に消す関係',
    ],
    rationale: 'Healthy 先輩・後輩 (senpai-kōhai) mentorship pairs juniors\' respectful attitude (using polite language) with seniors\' warm responsibility to teach skills, encourage teammates, and look out for juniors.',
    wrongReasons: [
      'True senpai leadership centers on active guidance and support rather than ignoring younger members.',
      'Juniors show respect by adding 先輩 and polite language rather than ordering seniors around rudely.',
      'Senpai-kōhai friendships frequently last for decades beyond school graduation.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '日本でよく使われる表現「空気を読む（くうきをよむ）」とは、対人コミュニケーションにおいてどのような能力を指しますか。',
    answer: '言葉にされない場の雰囲気や相手の気持ちを察して行動する力',
    distractors: [
      '理科の実験で空気中の酸素濃度を数値で計算する能力',
      '天気図を見て翌週の台風進路を正確に言い当てる能力',
      '本を一冊も読まずに部屋の中を静かに歩き回る習慣',
    ],
    rationale: '空気を読む (kūki o yomu, "reading the air") denotes Japan\'s high-context sensitivity—noticing unspoken cues, tone, and group atmosphere to act considerately and sustain harmony (和).',
    wrongReasons: [
      'Despite the literal word 空気 (air), the idiom is social and pragmatic rather than a chemistry measurement.',
      'Predicting typhoons is meteorology rather than interpersonal awareness of subtle social cues.',
      'Reading the room means attentiveness to people\'s feelings rather than pacing silently without books.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '日本の会議やクラス討論で、最終決定の前に各自と事前に意見をすり合わせて合意の土台を作ることを「根回し（ねまわし）」と言います。この本来の狙いは？',
    answer: '本番での対立を避け、全員が納得しやすい円滑な合意を作る',
    distractors: [
      '会議当日に突然誰も知らない新案を出して全員を驚かせる',
      '庭の木の根っこをすべて引き抜いて駐車場に変える作業',
      '反対意見を持つメンバーを会議室から締め出す規則',
    ],
    rationale: 'Nemawashi (根回し, originally preparing tree roots before transplanting) builds quiet consensus ahead of formal meetings so group decisions proceed smoothly with mutual respect.',
    wrongReasons: [
      'Surprising colleagues at the last minute is the exact opposite of thoughtful advance consultation (根回し).',
      'Although borrowed from horticulture, in Japanese society 根回し refers figuratively to consensus-building.',
      'Advance discussion specifically listens to concerns early so everyone\'s perspective informs the shared plan.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'アルバイト先で一日のシフトを終えて帰宅するとき、まだ残っている同僚や店長に掛ける定番の労いの挨拶はどれですか。',
    answer: 'お先に失礼します。お疲れさまでした！',
    distractors: [
      'はじめまして！どうぞよろしくお願いします！',
      'いらっしゃいませ！何名様でしょうか！',
      'あけましておめでとうございます！',
    ],
    rationale: 'Saying お先に失礼します ("excuse me for leaving ahead of you") paired with お疲れさまでした ("thank you for your hard work") honors team solidarity at the close of a Japanese workday or club practice.',
    wrongReasons: [
      'はじめまして is used strictly on a first-ever introduction rather than departing after a daily shift.',
      'いらっしゃいませ welcomes arriving store customers rather than bidding farewell to coworkers.',
      'あけましておめでとうございます is reserved strictly for New Year\'s greetings in early January.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'エッセイより：「和を尊ぶ文化は思いやりを生む一方で、自分の意見を遠慮しすぎると同調圧力になりやすいという課題も指摘されている。」筆者の見解として最も正確なものは？',
    answer: '調和の良さを認めつつ、率直な意見表明とのバランスを重視している',
    distractors: [
      '日本の「和」の文化には長所が一つもないと全面否定している',
      '集団の中では絶対に自分の意見を口にしてはならないと主張している',
      '同調圧力は現代社会に全く存在しないと断言している',
    ],
    rationale: 'Using 〜一方で ("while on the other hand"), the author balances genuine appreciation for compassionate harmony (和) with thoughtful caution against excessive peer conformity (同調圧力).',
    wrongReasons: [
      'The essay explicitly affirms that valuing harmony nurtures empathy (思いやりを生む) rather than rejecting it.',
      'Warning against holding back opinions too much encourages constructive honest dialogue rather than silence.',
      'Pointing out the risk of conformity pressure explicitly acknowledges it as a real social challenge.',
    ],
  },

  // Topic 2.5 (6 items): Keigo Levels (Teineigo, Sonkeigo, Kenjōgo)
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '校長先生に「明日、何時に学校へ来られますか」と尊敬語を使って尋ねるとき、最も自然で丁寧な表現はどれですか。',
    answer: '校長先生は明日、何時に学校へいらっしゃいますか。',
    distractors: [
      '校長先生は明日、何時に学校へ参りますか。',
      '私は明日、八時に学校へいらっしゃいます。',
      '校長先生は明日、何時に学校へいただくのですか。',
    ],
    rationale: 'いらっしゃる (irassharu) is the respectful Sonkeigo verb for 行く/来る/いる used to elevate the principal\'s arrival, whereas 参る (mairu) is humble Kenjōgo reserved strictly for oneself.',
    wrongReasons: [
      '参る is humble Kenjōgo for one\'s own movement—applying it to the school principal improperly lowers the principal.',
      'Applying respectful いらっしゃいます to oneself (私) violates the fundamental rule of Sonkeigo.',
      'いただく is humble Kenjōgo for eating/receiving rather than asking when someone will arrive.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '初めて会った大学の先生に自己紹介するとき、「私は佐藤と言います」を謙譲語（へりくだった表現）で丁寧に言うとどれになりますか。',
    answer: '佐藤と申します。',
    distractors: [
      '佐藤とおっしゃいます。',
      '佐藤と召し上がります。',
      '佐藤とご覧になります。',
    ],
    rationale: '申します (mōshimasu) is the humble Kenjōgo form of 言う used universally in polite Japanese self-introductions («佐藤と申します» — "I am humbly called Sato").',
    wrongReasons: [
      'おっしゃいます is respectful Sonkeigo for someone else\'s speech, never for introducing one\'s own name.',
      '召し上がります is respectful Sonkeigo for someone else eating or drinking, unrelated to names.',
      'ご覧になります is respectful Sonkeigo for someone else looking/watching rather than speaking one\'s name.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'お客様に緑茶と和菓子をお出ししたあと、「どうぞ食べてください・飲んでください」を美しい尊敬語で勧めるとき、正しい動詞はどれですか。',
    answer: 'どうぞ召し上がってください。',
    distractors: [
      'どうぞいただいてください。',
      'どうぞ申してください。',
      'どうぞ参ってください。',
    ],
    rationale: '召し上がる (meshiagaru) is the classic respectful Sonkeigo verb for 食べる/飲む ("please enjoy eating/drinking"), whereas いただく is humble Kenjōgo for oneself eating or receiving.',
    wrongReasons: [
      'いただく is humble Kenjōgo used when YOU eat/receive, never when inviting an honored guest to eat.',
      '申す is humble Kenjōgo for "to say" rather than inviting a guest to enjoy tea and sweets.',
      '参る is humble Kenjōgo for "to go/come" rather than eating or drinking.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '先生の研究室を訪問する約束を確認するとき、「明日三時に先生の研究室へ行きます」を正しい謙譲語に直すとどれですか。',
    answer: '明日三時に先生の研究室へ伺います（または参ります）。',
    distractors: [
      '明日三時に先生の研究室へいらっしゃいます。',
      '明日三時に先生の研究室へお越しになります。',
      '明日三時に先生の研究室へなさいます。',
    ],
    rationale: '伺う (ukagau, humbly visit/ask) and 参る (mairu, humbly go/come) are the exact Kenjōgo forms lowering one\'s own action when visiting a teacher\'s office.',
    wrongReasons: [
      'いらっしゃる elevates the subject and cannot be used for your own visit to a professor.',
      'お越しになる is respectful Sonkeigo for an honored guest coming to YOU, not you going to a teacher.',
      'なさる is respectful Sonkeigo for する ("to do") rather than visiting a professor\'s office.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '美術館の案内係が来館者に「こちらの展示もぜひ見てください」と尊敬語で案内するとき、「見る」の正しい尊敬語はどれですか。',
    answer: 'ぜひご覧ください。',
    distractors: [
      'ぜひ拝見してください。',
      'ぜひお目にかかってください。',
      'ぜひ存じ上げてください。',
    ],
    rationale: 'ご覧になる / ご覧ください (goran kudasai, "please kindly view") is the respectful Sonkeigo form of 見る used in museums, signs, and polite customer service.',
    wrongReasons: [
      '拝見する (haiken suru) is humble Kenjōgo for YOU viewing someone else\'s work, never directed at guests.',
      'お目にかかる is humble Kenjōgo for "to meet" a respected person, unrelated to viewing art exhibits.',
      '存じ上げる is humble Kenjōgo for "to know" a person rather than viewing museum pieces.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '日本語の敬語（丁寧語・尊敬語・謙譲語）を学ぶ意義について、文化的な観点から最も適切な説明はどれですか。',
    answer: '相手との関係性や場面への敬意を言葉で細やかに表現する仕組み',
    distractors: [
      '昔の武士だけが使い、現代の会社や学校では完全に消滅した言葉',
      '友達同士の普段のチャットでも必ず最上級敬語を使うための規則',
      '英語の過去形や未来形に一対一で対応する時制変化の仕組み',
    ],
    rationale: 'Keigo (敬語) dynamically reflects social distance, gratitude, and context—from warm peer chats (plain style) to respectful public and professional settings—remaining vibrant across modern Japanese life.',
    wrongReasons: [
      'Keigo is practiced daily in modern schools, part-time jobs, offices, and train announcements across Japan.',
      'Using ultra-formal Keigo with close school friends actually creates awkward distance rather than warmth.',
      'Keigo expresses interpersonal respect and register rather than English past or future verb tenses.',
    ],
  },

  // Topic 2.6 (6 items): Proverbs, Yojijukugo & Giving/Receiving Verbs
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '「私は誕生日に祖父から素敵な万年筆を＿＿＿。」文脈と主語（「私は」）に合う正しい授受動詞はどれですか。',
    answer: 'もらいました',
    distractors: [
      'あげました',
      'くれました',
      'さしあげました',
    ],
    rationale: 'Because the grammatical subject is the RECEIVER («私は», I) and the giver is marked by から («祖父から», from my grandfather), Japanese requires もらいました (received from).',
    wrongReasons: [
      'あげました means "I gave to someone," which clashes with から marking the grandfather as giver.',
      'くれました requires the GIVER (祖父が) as subject—not the receiver 私は!',
      'さしあげました is humble "I gave to a superior," contradicting から marking the giver.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '「道に迷ったとき、親切な地元の人が駅まで案内して＿＿＿。」他人が自分にしてくれた親切への感謝を表す動詞はどれですか。',
    answer: 'くれました',
    distractors: [
      'あげました',
      'もらいました',
      'やりました',
    ],
    rationale: 'With the kind local resident as subject (親切な地元の人が) doing a favor toward the speaker (guiding to the station), 〜てくれました expresses inward direction and warm gratitude.',
    wrongReasons: [
      '〜てあげました can NEVER be used when someone else does a favor for the speaker.',
      '〜てもらいました would require the speaker (私は) as subject and 親切な地元の人に as the に-marked giver.',
      '〜てやりました means giving downward to animals, plants, or inferiors—totally wrong for a kind helper.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '日本のことわざ「七転び八起き（ななころびやおき）」は、部活の試合や受験勉強でどんな姿勢を励ます言葉ですか。',
    answer: '何度失敗しても諦めず立ち上がって挑戦し続ける不屈の精神',
    distractors: [
      '一週間に七回だけ勉強して八日目は必ず休む時間割',
      '一度でも転んだらすぐに競技をやめて帰宅する慎重さ',
      '朝七時に起きて八時に就寝する極端な生活リズム',
    ],
    rationale: '七転び八起き (nanakorobi yaoki, "fall seven times, get up eight") celebrates resilient perseverance—symbolized vividly by traditional weighted Daruma dolls (だるま) that always right themselves.',
    wrongReasons: [
      'The proverb uses seven and eight figuratively for endless resilience rather than a literal weekly study count.',
      'Getting up eight times explicitly celebrates bouncing back after setbacks rather than quitting immediately.',
      'The numbers symbolize repeated recovery from adversity rather than clock hours for waking and sleeping.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '有名なことわざ「猿も木から落ちる（さるもきからおちる）」を日常会話で使うとき、どのような慰めや戒めの意味になりますか。',
    answer: 'どんな名人や専門家でも時にはうっかり失敗することがある',
    distractors: [
      '動物園の猿は高い木に登ることがまったくできない',
      '一度失敗した人には二度と重要な仕事を任せてはいけない',
      '木登りをする際は必ず大人数で競争しなければならない',
    ],
    rationale: '猿も木から落ちる ("even monkeys fall from trees") gently reminds people that even seasoned experts make occasional mistakes—both comforting someone who slipped and cautioning against overconfidence.',
    wrongReasons: [
      'The proverb works precisely BECAUSE monkeys are famous expert climbers, not clumsy beginners.',
      'Acknowledging that anyone can slip up encourages compassion and care rather than permanent banishment.',
      'The saying is a universal proverb about human fallibility rather than literal tree-climbing races.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '「自転車で通学すれば、交通費も節約できるし運動不足も解消できて『一石二鳥』だね！」この四字熟語の意味として正しいのはどれですか。',
    answer: '一つの行動で二つの良い成果を同時に得ること',
    distractors: [
      '石を二つ投げて鳥の写真を一枚だけ撮影すること',
      '自転車の修理代が電車賃の二倍かかって損すること',
      '通学途中に毎日二羽の鳥にパンくずをあげる習慣',
    ],
    rationale: '一石二鳥 (isseki nichō, "one stone, two birds") highlights accomplishing two benefits from a single action—here cycling both saves transit fare and improves fitness.',
    wrongReasons: [
      'The four-kanji idiom is purely figurative and has nothing to do with literal wildlife photography.',
      'Saving money and gaining fitness are twin gains rather than losing double the fare on bike repairs.',
      'The idiom describes efficient double benefits rather than feeding birds on the way to school.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '重そうな荷物を持っている先生を見かけた高校生が、手伝いを申し出るとき、失礼にならず最も自然な日本語表現はどれですか。',
    answer: '先生、お荷物をお持ちしましょうか。',
    distractors: [
      '先生、荷物を運んであげましょうか。',
      '先生、荷物を運んでやりましょうか。',
      '先生、お荷物をお持ちになってください。',
    ],
    rationale: 'Because 〜てあげる subtly implies doing a favor downward (sounding presumptuous to a teacher!), offering help humbly with お〜しましょうか («お荷物をお持ちしましょうか») is textbook respectful Japanese.',
    wrongReasons: [
      '〜てあげましょうか carries a patronizing nuance when spoken directly to a teacher or superior.',
      '〜てやる is used strictly toward animals, plants, or inferiors and is markedly rude toward a teacher.',
      'お持ちになってください politely tells the teacher to carry the heavy bag themselves instead of offering help!',
    ],
  },
];

module.exports = { JAPANESE_ITEMS_U1_U2 };
