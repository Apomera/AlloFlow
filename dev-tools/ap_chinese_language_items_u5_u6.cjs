#!/usr/bin/env node
'use strict';

// 72 original UTF-8 Simplified Chinese items covering AP Chinese Unit 5 (36 items: 5.1-5.6)
// and Unit 6 (36 items: 6.1-6.6), with pinyin/English rationales >= 120 chars and distinct >= 11-word wrongReasons.

const CHINESE_ITEMS_U5_U6 = [
  // ===================== UNIT 5: QUALITY OF LIFE (36 items) =====================
  // Topic 5.1 (6 items): School Life, Gaokao & Academic Balance
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '一所中学的新学期课表增设了厨艺劳动、校园合唱团和每日一小时阳光体育课，同时严控书面作业总量。这些调整主要响应了哪项教育改革方向？',
    answer: '减轻过重课业负担，促进学生全面素质发展',
    distractors: [
      '取消全部语文数学主科以改成纯烹饪职业学校',
      '要求初中生每天熬夜写作业到凌晨两点钟',
      '禁止学校在课后开放任何操场与艺术教室',
    ],
    rationale: 'Adding cooking life-skills (劳动课), choir, and daily athletics while capping written homework directly embodies 减负 (easing overload) and 素质教育 (holistic student development).',
    wrongReasons: [
      'Adding balanced electives enriches core curriculum rather than converting an academic middle school into a culinary institute.',
      'Capping written homework specifically protects healthy student sleep rather than encouraging 2 a.m. cramming.',
      'Opening choir and daily outdoor sports expands—not restricts—student access to athletic fields and arts rooms.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '每年六月初的高考（全国普通高等学校招生统一考试）期间，许多城市考点周边会暂停夜间施工、设立“爱心送考”志愿车队。这一社会景象体现了什么？',
    answer: '全社会对教育机会公平与考生努力的高度重视',
    distractors: [
      '城市居民借高考机会停止所有日常工作休假一周',
      '考场附近禁止任何家长或老师陪伴考生前往',
      '只有大城市重点中学的学生才有资格参加高考',
    ],
    rationale: 'Pausing nighttime construction near exam sites and organizing free volunteer "kindness rides" (爱心送考) during June\'s Gaokao (高考) reflect deep civic solidarity supporting young test-takers nationwide.',
    wrongReasons: [
      'Cities continue normal workdays while quietly pausing noisy construction specifically near test centers.',
      'Parents and teachers routinely accompany students warmly to exam gates to offer encouragement.',
      'Gaokao is a nationwide examination open equally to eligible urban and rural high school graduates alike.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '高三学生陈晨在日记里写：“虽然模拟考压力不小，但每天傍晚和同桌在操场慢跑二十分钟，不仅睡得更香，白天做题思路也更清晰了。”陈晨的体会说明了什么？',
    answer: '规律体育锻炼有助于缓解学业压力并提升效率',
    distractors: [
      '高三备考阶段跑步纯属浪费宝贵的复习时间',
      '只要每天跑步就完全不需要复习任何学科知识',
      '晚上熬夜喝浓茶比傍晚适度运动更有利于睡眠',
    ],
    rationale: 'Chenchen\'s reflection shows that a 20-minute evening jog improves both sleep quality and daytime mental sharpness—countering the myth that exercise steals study time during exam prep.',
    wrongReasons: [
      'Chenchen explicitly notes that jogging makes daytime problem-solving clearer rather than wasting study time.',
      'Moderate exercise complements focused studying rather than replacing academic review altogether.',
      'Jogging promoted restful sleep, whereas late-night strong tea typically disrupts healthy rest.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '中国中小学普遍在上午和下午课间安排“眼保健操”，引导学生在音乐提示下按摩眼周穴位。学校坚持这一日常习惯的直接目的是？',
    answer: '放松眼部肌肉疲劳，预防青少年近视加深',
    distractors: [
      '训练学生成为专业的古典民族乐器演奏家',
      '让学生在教室里闭眼午睡两个小时以上',
      '在语文课上替代汉字听写与朗读练习环节',
    ],
    rationale: 'Daily classroom eye exercises (眼保健操, yǎnbǎojiàncāo) combine traditional acupressure principles with short screen/book breaks to relieve eye strain and curb youth nearsightedness (预防近视).',
    wrongReasons: [
      'The gentle music simply paces a five-minute acupressure routine rather than training concert musicians.',
      'Eye exercises last roughly five minutes between classes rather than a two-hour classroom nap.',
      'Scheduled during recess breaks, eye exercises support visual health without replacing language instruction.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '越来越多中国高中开设生涯规划选修课，邀请工程师、护士、厨师和环保研究员走进校园分享职业日常。这门课主要帮助高中生？',
    answer: '提前了解多元职业路径，结合兴趣理性选科',
    distractors: [
      '规定全班同学将来必须全部报考医学护理专业',
      '要求高一学生立刻退学进入工厂全职工作',
      '证明只有坐在写字楼里的工作才受社会尊重',
    ],
    rationale: 'High school career-planning courses (生涯规划课) invite diverse professionals—engineers, nurses, chefs, and environmental scientists—so teens align subject choices with genuine interests and aptitudes.',
    wrongReasons: [
      'Inviting four very different professions broadens career awareness rather than funneling everyone into nursing.',
      'Career exploration prepares teens thoughtfully for college or vocational paths after graduation, not dropping out.',
      'Showcasing chefs, nurses, and field researchers affirms respect for hands-on and service professions alike.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '班主任寄语：“学习要讲究‘劳逸结合’，一味疲劳战术往往事倍功半。”句中“事倍功半”的意思是？',
    answer: '花两倍力气却只得到一半效果，效率低下',
    distractors: [
      '花一半时间就能收获双倍优异的学习成果',
      '每周只需要上课半天就可以考出满分成绩',
      '所有学科作业都应该由两位同学平分完成',
    ],
    rationale: '事倍功半 (shìbèi gōngbàn, "twice the effort, half the result") warns against exhausted cramming, contrasting directly with 事半功倍 ("half the effort, twice the result") achieved through balanced rest (劳逸结合).',
    wrongReasons: [
      'Half the effort for double the result is the opposite idiom 事半功倍—watch the exact order of 倍 and 半!',
      'The teacher advocates balanced study-and-rest habits rather than cutting school attendance to half a day.',
      'The idiom evaluates individual study efficiency rather than splitting homework illegally between two classmates.',
    ],
  },

  // Topic 5.2 (6 items): Regional Cuisines (八大菜系), Tea Culture & Dining Etiquette
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中国传统“八大菜系”各具地域风味，其中以“麻辣鲜香”著称的川菜与讲究“清淡爽滑、保留食材原味”的粤菜，分别源自哪两个省份？',
    answer: '四川省与广东省',
    distractors: [
      '黑龙江省与吉林省',
      '青海省与宁夏回族自治区',
      '河北省与山西省',
    ],
    rationale: '川菜 (Chuāncài) originates in Sichuan Province (四川, famous for numbing-spicy Sichuan peppercorns and chili), while 粤菜 (Yuècài, Cantonese cuisine) hails from Guangdong Province (广东), prizing fresh natural flavors.',
    wrongReasons: [
      'Heilongjiang and Jilin in the northeast are known for hearty stews (东北菜) rather than Sichuan or Cantonese cuisine.',
      'Qinghai and Ningxia feature northwestern wheat, beef, and lamb traditions rather than 川菜 and 粤菜.',
      'Hebei and Shanxi represent northern wheat and vinegar traditions rather than Sichuan and Guangdong cuisines.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在广州或香港体验“早茶（饮茶）”时，长辈或朋友为你斟满茶后，许多食客会用食指和中指在桌面上轻轻叩击两三下（“叩手礼”）。这个动作表达什么？',
    answer: '无声而礼貌地向斟茶者表示感谢',
    distractors: [
      '催促服务员立刻把茶壶端走更换冰咖啡',
      '表示这杯茶味道太苦自己完全不想饮用',
      '提醒同桌宾客聚餐时间已经结束该结账',
    ],
    rationale: 'Tapping two fingers gently on the table—叩手礼 (kòushǒulǐ, symbolizing a graceful bow)—is a beloved Cantonese and Chinese tea-table gesture thanking someone silently for pouring tea without interrupting conversation.',
    wrongReasons: [
      'The gentle finger tap expresses warm gratitude for poured tea rather than demanding iced coffee instead.',
      'Tapping expresses appreciation rather than criticizing the tea\'s flavor.',
      'Diners tap throughout a leisurely dim-sum meal whenever tea is refilled rather than signaling the check.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在中国餐桌礼仪中，切忌把一双筷子直直地竖插在米饭碗正中央。避免这种动作最主要的文化原因是？',
    answer: '形似祭祀先人时插在香炉里的香烛，寓意不吉',
    distractors: [
      '因为木制筷子碰到热米饭会立刻弯曲折断',
      '因为这样会让米饭冷却速度变慢三倍以上',
      '因为中国餐厅规定只能用勺子吃米饭不能用筷子',
    ],
    rationale: 'Planting chopsticks upright in a bowl of rice visually resembles incense sticks offered at ancestral shrines (上香), making it a major dining taboo; place chopsticks neatly on a chopstick rest (筷架) or across the bowl rim instead.',
    wrongReasons: [
      'Bamboo and wooden chopsticks handle hot rice effortlessly; the taboo is purely cultural and symbolic.',
      'Chopstick orientation has no significant effect on rice cooling speed.',
      'Chopsticks are the primary traditional utensil for eating rice across Chinese households and restaurants.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '中国人待客常说“寒夜客来茶当酒”，并有“以茶待客”的千年习俗。客人一进门主人立刻沏上一杯热茶，主要体现什么？',
    answer: '热情好客、尊重宾客与营造融洽交流氛围',
    distractors: [
      '暗示客人喝完这杯茶后必须五分钟内告辞',
      '因为中国家庭从来不准备任何水果或点心',
      '表明主人希望客人帮自己清洗家中茶具',
    ],
    rationale: 'Welcoming visitors promptly with freshly brewed hot tea (以茶待客, yǐ chá dàikè) embodies Chinese hospitality, warmth, and unhurried fellowship—echoed in the classic Song line "on a cold night a guest arrives, tea serves as wine."',
    wrongReasons: [
      'Offering fresh hot tea warmly invites guests to relax and chat rather than rushing them out the door.',
      'Hosts frequently pair welcome tea with seasonal fruit, sunflower seeds, or pastries for guests.',
      'Serving tea is the host\'s courteous act of care rather than asking guests to do kitchen chores.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '如今许多年轻人喜爱把传统乌龙茶、抹茶与鲜奶、新鲜水果结合的“新中式茶饮”，同时部分门店采用低糖配方与可降解纸吸管。这一消费趋势反映出？',
    answer: '传统茶文化在贴近年轻人口味的同时融入健康环保理念',
    distractors: [
      '年轻人已经彻底拒绝品尝任何含茶叶成分的饮品',
      '新中式茶饮店故意增加糖分以损害消费者健康',
      '传统茶农因为新茶饮兴起而完全失去了销售渠道',
    ],
    rationale: 'Modern "new Chinese tea" shops (新中式茶饮) bridge heritage tea leaves (oolong, jasmine, green tea) with youthful tastes, lower-sugar health awareness, and biodegradable packaging.',
    wrongReasons: [
      'Brewed oolong, jasmine, and green teas form the core flavor base of modern Chinese tea beverages.',
      'Offering customizable low-sugar and zero-sugar options explicitly promotes healthier daily choices.',
      'Booming demand for authentic single-origin tea bases has expanded markets for regional Chinese tea farmers.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '俗语“民以食为天”在中国饮食文化中广为流传，这句话最准确地概括了食物在人们心目中的什么地位？',
    answer: '饮食是关系民生福祉与生活幸福的头等大事',
    distractors: [
      '人们每天必须仰望天空才能决定晚餐吃什么',
      '只有昂贵的珍稀山珍海味才配称为真正美食',
      '普通百姓除了吃饭以外无需关心教育或艺术',
    ],
    rationale: '民以食为天 (mín yǐ shí wéi tiān, "to the people, food is heaven") underscores how central nourishing food, culinary craft, and shared meals are to everyday well-being and social harmony.',
    wrongReasons: [
      '天 ("heaven/supreme priority") is a classical metaphor for utmost importance, not literally staring at the sky.',
      'The saying honors wholesome everyday staple food and family cooking, never exclusively luxury delicacies.',
      'Valuing food security and culinary joy coexists richly with China\'s deep devotion to education and the arts.',
    ],
  },

  // Topic 5.3 (6 items): Wellness, Tai Chi, Square Dancing & Public Parks
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '清晨六点半，北京天坛公园或成都人民公园里，常见市民打太极拳、踢毽子、练空竹，还有老人蘸清水在石板地上写大字（“地书”）。这一画面最生动展现了？',
    answer: '城市公园作为免费公共健身与社交空间的活力',
    distractors: [
      '中国城市公园只面向专业奥运运动员收费开放',
      '老人在公园石板上倒墨汁破坏环境卫生设施',
      '市民因为家中没有椅子被迫凌晨到公园站立',
    ],
    rationale: 'Morning park culture—Tai Chi (太极拳), shuttlecock (踢毽子), diabolo (空竹), and water calligraphy (地书)—turns public parks into free, joyful hubs for fitness, artistry, and neighborhood friendship.',
    wrongReasons: [
      'Municipal parks welcome ordinary residents of all ages freely every morning rather than exclusively Olympic athletes.',
      'Water calligraphy (地书) uses ONLY clean water that evaporates completely—leaving zero ink stain or mess!',
      'Residents gather eagerly at dawn for fresh air, gentle exercise, and lively social companionship.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '太极拳动作缓慢柔和、讲究呼吸配合与重心平衡，被联合国教科文组织列入人类非物质文化遗产。它深受不同年龄层喜爱的主要原因是？',
    answer: '低冲击且内外兼修，有助舒缓压力与增强平衡力',
    distractors: [
      '必须配备昂贵金属护具并在专业拳击台比拼力量',
      '只能由二十岁以下体格强壮的年轻人学习练习',
      '练习时要求全程屏住呼吸以最快速度冲刺奔跑',
    ],
    rationale: 'Tai Chi (太极拳, Tàijíquán, UNESCO Intangible Cultural Heritage) integrates mindful breathing, gentle flowing posture, and balance—offering low-impact wellness accessible to youth and seniors alike.',
    wrongReasons: [
      'Tai Chi requires no pricey armor or boxing ring; people practice comfortably in everyday attire in any park.',
      'Its gentle low-impact rhythm makes Tai Chi especially celebrated across middle-aged and older adults as well as youth.',
      'Steady natural breathing and unhurried grace—never breath-holding sprints—define authentic Tai Chi.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '许多中国上班族和学生习惯在午饭后小憩二三十分钟（“午休”），部分学校还为小学生配备了可平躺的折叠午睡课桌椅。这一生活习惯体现了什么健康观？',
    answer: '顺应人体节律，借短暂休整恢复下午精力',
    distractors: [
      '表明人们夜间从不睡觉，全靠中午补足睡眠',
      '说明中国学校上午完全不上课，只安排吃饭休息',
      '认为下午工作效率与身体精力状态毫无关系',
    ],
    rationale: 'The midday rest (午休, wǔxiū)—supported even by fold-flat student nap desks in many primary schools—reflects practical wellness wisdom: a short post-lunch recharge sharpens afternoon focus and health.',
    wrongReasons: [
      'A brief 20- to 30-minute midday recharge complements normal nighttime sleep rather than replacing it.',
      'Chinese schools hold full morning classes before a structured lunch and brief restorative rest period.',
      'Investing in short midday rest rests directly on recognizing how much energy affects afternoon learning and work.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '公园里练习“地书”的陈大爷用海绵大笔蘸清水写唐诗，太阳一照水迹慢慢蒸发干透。网友称赞这项活动是“最环保的街头艺术”，原因是？',
    answer: '零纸张墨水消耗，兼具书法审美与手臂锻炼',
    distractors: [
      '需要每天消耗上百张昂贵手工宣纸和黑墨汁',
      '在地面刻下永久深痕以供千年后考古学家发掘',
      '必须使用化学清洁剂才能把石板上的字洗掉',
    ],
    rationale: 'Water calligraphy (地书, dìshū) uses only a sponge brush and clean water on sunlit park flagstones, combining calligraphic joy and gentle shoulder exercise with zero paper waste or ink residue.',
    wrongReasons: [
      'Using clean water on stone tiles eliminates all paper and ink consumption rather than burning through Xuan paper.',
      'Water evaporates gently in sunlight within minutes, leaving the public stone paving completely untouched.',
      'Because only plain water is used, zero chemical cleaners are ever needed to restore the pavement.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一位社区医生在健康讲座中建议年轻人：“养生不是退休以后的事，少喝高糖饮料、少熬夜、多走楼梯，就是最实在的日常养生。”医生主要想打破什么误区？',
    answer: '以为养生只属于老年人而忽视青年日常保健',
    distractors: [
      '以为每天多喝清水和早睡对年轻人毫无益处',
      '以为年轻人必须每天购买名贵人参鹿茸进补',
      '以为爬楼梯比乘电梯更浪费城市电力资源',
    ],
    rationale: 'Emphasizing low-sugar drinks, regular sleep, and taking the stairs reframes 养生 (yǎngshēng, nurturing health) as practical daily self-care for young adults too—not merely an elderly pursuit.',
    wrongReasons: [
      'The doctor actively champions simple healthy habits like good sleep rather than claiming they lack benefit.',
      'The speaker highlights free everyday habits (sleep, stairs) rather than expensive herbal tonics.',
      'Taking stairs uses zero electricity and boosts fitness—the exact opposite of wasting power.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'understand',
    prompt: '文章提到：“随着城市‘口袋公园’（利用街角闲置小块地建成的微型绿地）越来越多，居民‘推窗见绿、出门入园’成了现实。”“口袋公园”最突出的特点是？',
    answer: '小巧灵活地嵌入社区街角，方便居民就近休憩',
    distractors: [
      '面积比国家森林公园大十倍，位于偏远深山中',
      '专门出售各式布料口袋和环保购物袋的夜市',
      '只允许游客乘坐观光直升机从高空俯瞰欣赏',
    ],
    rationale: '"Pocket parks" (口袋公园, kǒudài gōngyuán) transform tiny unused street corners into leafy neighborhood mini-parks, bringing everyday greenery right outside residents\' apartment doors.',
    wrongReasons: [
      'Pocket parks are compact urban micro-greens embedded inside busy neighborhoods, not remote massive forests.',
      'The word 口袋 ("pocket") describes their cozy compact scale rather than selling cloth bags at a market.',
      'Pocket parks are designed for immediate neighborhood walking and benches ("step out the door into a park").',
    ],
  },

  // Topic 5.4 (6 items): Housing, Cost of Living, Career Paths & Work-Life Balance
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '大学毕业生小吴放弃了北京一家高薪但通勤两小时的岗位，选择回到杭州加入一家新能源初创公司，房租更合理且离父母只有一小时高铁。小吴的选择反映了当下哪一就业考量？',
    answer: '综合权衡生活成本、通勤质量与家庭陪伴',
    distractors: [
      '毕业生找工作时完全不考虑行业前景或薪资',
      '杭州目前没有任何科技企业或新能源产业',
      '北京和杭州之间尚未开通便捷的高铁线路',
    ],
    rationale: 'Weighing manageable rent, shorter commutes, high-growth clean-tech careers, and a 1-hour rail trip to parents shows contemporary Chinese graduates prioritizing holistic quality of life alongside career growth.',
    wrongReasons: [
      'Joining a promising new-energy startup shows Xiao Wu weighed career growth carefully alongside living quality.',
      'Hangzhou is a renowned Chinese tech and green-innovation hub—the very sector Xiao Wu joined.',
      'The passage explicitly mentions a quick one-hour high-speed rail connection to his parents.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '为了帮助刚毕业的年轻人安居乐业，多个城市推出“青年人才驿站”和公租房，提供短期免费求职住宿及合理租金的小户型公寓。这项政策主要解决什么痛点？',
    answer: '缓解青年初入职场时面临的租房成本压力',
    distractors: [
      '要求所有大学毕业生必须立刻全款购买独栋别墅',
      '禁止外地高校毕业生来到本市参加企业面试',
      '把城市里的所有商业写字楼改成免费青年旅社',
    ],
    rationale: 'Youth talent stations (青年人才驿站, offering free short-term interview lodging) and affordable public rental apartments directly ease initial housing costs so young graduates can launch careers smoothly.',
    wrongReasons: [
      'Subsidized starter rentals specifically relieve young adults from impossible upfront villa purchases.',
      'Youth talent stations actively welcome out-of-town graduates interviewing in the city rather than barring them.',
      'Municipalities designate dedicated youth stations and public housing without converting every office tower.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '越来越多企业在招聘启事中强调“弹性工作制、鼓励按时下班、反对无效加班”，受到求职者广泛好评。这反映出职场文化的什么正向转变？',
    answer: '更加重视工作效率与员工身心健康平衡',
    distractors: [
      '企业决定从此不再关注任何产品质量与项目进度',
      '员工每周只需到岗工作十分钟即可领取全薪',
      '所有公司都禁止员工在工作时间使用电脑设备',
    ],
    rationale: 'Promoting flexible hours (弹性工作制), leaving on time, and rejecting unproductive overtime ("无效加班") marks a healthy workplace shift valuing real output and employee work-life balance.',
    wrongReasons: [
      'Opposing pointless overtime rewards smart, focused efficiency rather than abandoning product quality.',
      'Flexible hours still expect full professional deliverables rather than ten-minute workweeks.',
      'Modern flexible work relies seamlessly on digital tools rather than banning office computers.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '随着“夜校”在各大城市年轻人中意外走红，许多上班族下班后花几百元报名市民夜校，学习烘焙、手机摄影、插花或西班牙语。这体现了当代青年的什么生活追求？',
    answer: '在工作之余低成本拓展兴趣、充实自我与结交同好',
    distractors: [
      '年轻上班族白天全部失业无事可做才去夜校',
      '市民夜校学费比出国攻读博士学位还要昂贵',
      '政府强制规定每个上班族每晚必须学完一门外语',
    ],
    rationale: 'Affordable municipal evening classes (市民夜校, shìmín yèxiào) let young professionals unwind after work through baking, photography, floral art, or languages—enriching social joy and lifelong learning.',
    wrongReasons: [
      'The passage explicitly notes employed office workers attending enthusiastically AFTER work (下班后).',
      'Spending a few hundred yuan makes public night schools remarkably affordable rather than costlier than a PhD.',
      'Young adults sign up eagerly by personal choice for hobbies and friendship rather than government mandate.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '报道介绍：“部分二三线城市依托特色农产品电商和文化创意产业，吸引了一批懂设计、会运营的‘返乡创业青年’。”这里的“返乡创业青年”指的是？',
    answer: '回到家乡创办现代企业或特色项目的年轻人',
    distractors: [
      '在大城市退休后搬回老家养老的七十岁老人',
      '只愿意在国外跨国银行工作的金融硕士生',
      '利用寒暑假回家探望祖父母的小学四年级学生',
    ],
    rationale: '返乡创业青年 (fǎnxiāng chuàngyè qīngnián) refers to young adults returning to their hometowns to launch modern e-commerce, design, or rural-tourism enterprises—fueling local economic vitality.',
    wrongReasons: [
      'The phrase specifically names young entrepreneurs (青年) launching businesses rather than seventy-year-old retirees.',
      'Returning hometown founders build enterprises locally in smaller cities and towns rather than working abroad.',
      'Fourth graders visiting grandparents on school break are children on vacation, not startup founders.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '职场专栏写道：“面对快速变化的行业，保持‘终身学习’的习惯才能以不变应万变。”句中“以不变应万变”结合语境表达什么意思？',
    answer: '靠持续更新能力这一根本定力从容应对变革',
    distractors: [
      '永远坚持用三十年前的旧方法拒绝学习新工具',
      '每隔两天就辞掉当前工作频繁更换不同行业',
      '认为未来职场技术不会发生任何更新或变化',
    ],
    rationale: 'Applying 以不变应万变 ("meet ten thousand changes with one steady principle") to lifelong learning means anchoring oneself in continuous adaptability so shifting technologies never catch one unprepared.',
    wrongReasons: [
      'The "unchanging anchor" here is the habit of lifelong learning itself—the opposite of clinging stubbornly to outdated tools.',
      'Constantly resigning every two days reflects chaos rather than calm, prepared adaptability.',
      'Acknowledging a rapidly changing industry (快速变化的行业) directly recognizes constant technological evolution.',
    ],
  },

  // Topic 5.5 (6 items): Domestic Travel, Cultural Tourism & Leisure Trends
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '假期里，越来越多年轻游客喜欢在老城街巷间随性步行探索历史建筑、老字号小吃和独立书店，被称为“城市漫步（City Walk）”。这种旅行方式最突出的特点是？',
    answer: '自由慢节奏，注重贴近当地市民的真实烟火气',
    distractors: [
      '全程乘坐高速旅游大巴走马观花不下车拍照',
      '必须在三天内飞越六个国家打卡全部机场免税店',
      '严禁游客品尝任何当地传统小吃或参观老书店',
    ],
    rationale: '"City Walk" (城市漫步) celebrates unhurried pedestrian exploration of historic alleys, time-honored snacks (老字号), and indie bookshops—savoring authentic neighborhood warmth (烟火气) over rushed tour buses.',
    wrongReasons: [
      'Walking slowly through local alleys is the exact opposite of speeding past landmarks aboard a tour coach.',
      'City Walk explores one neighborhood deeply on foot rather than racing across six countries in three days.',
      'Sampling neighborhood snacks and browsing independent bookstores are signature highlights of a City Walk.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在云南大理、浙江莫干山等风景优美的乡村，由传统老宅改造而成的“精品民宿”不仅提供住宿，还带领住客体验扎染、采茶和农家烹饪。这类文旅模式带来的益处是？',
    answer: '活化闲置老宅，丰富游客文化体验并带动村民增收',
    distractors: [
      '拆除全部传统村落民居以修建大型水泥摩天大楼',
      '禁止当地村民参与任何民宿经营或手工艺教学',
      '要求所有游客必须自己搭建塑料帐篷露宿荒野',
    ],
    rationale: 'Boutique rural homestays (精品民宿, jīngpǐn mínsù) creatively repurpose traditional farmhouses into immersive cultural stays (tie-dye 扎染, tea-picking), enriching travelers while boosting village incomes.',
    wrongReasons: [
      'Renovating historic rural houses preserves village charm rather than tearing them down for concrete skyscrapers.',
      'Local villagers and craft artisans actively host tea-picking, cooking, and tie-dye workshops for guests.',
      'Boutique homestays offer comfortable renovated historic lodgings rather than forcing rough wilderness camping.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '为了避开“黄金周”热门景区人山人海的拥挤，许多家庭开始选择去小众历史文化名城或错峰出游（“反向旅游”）。“反向旅游”走红的主要原因是？',
    answer: '性价比更高、游览更舒心，能深入感受小城魅力',
    distractors: [
      '游客必须倒着走路进入所有历史博物馆和公园',
      '著名一线旅游城市已经宣布永久关闭全部景区',
      '小众历史名城没有任何高铁或公路通往外界',
    ],
    rationale: '"Reverse tourism" (反向旅游, fǎnxiàng lǚyóu)—visiting quieter historic smaller cities during peak holidays—offers fairer hotel prices, uncrowded streets, and authentic local discoveries.',
    wrongReasons: [
      '反向 ("reverse") means heading opposite the mega-crowds to smaller gems, never literally walking backward.',
      'Famous hubs like Beijing and Xi\'an remain open and busy; travelers simply choose calmer alternatives.',
      'Expanded high-speed rail and highways make smaller heritage towns easily reachable for weekend trips.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '去西安兵马俑、成都大熊猫繁育研究基地或桂林漓江旅游时，景区常提醒游客“文明旅游，不刻画文物、不投喂动物、带走随身垃圾”。这条提示的核心呼吁是？',
    answer: '尊重自然生态与历史遗迹，做负责任的旅行者',
    distractors: [
      '鼓励游客在古代城墙砖块上刻下姓名留作纪念',
      '建议大家把自带零食大量扔进大熊猫活动园区',
      '要求所有游客把旅行背包留在景区门口不得入内',
    ],
    rationale: 'Responsible tourism (文明旅游, wénmíng lǚyóu) protects priceless relics from graffiti, keeps wildlife safe from harmful human snacks, and leaves scenic rivers spotless.',
    wrongReasons: [
      'Carving names onto ancient walls damages irreplaceable heritage and is explicitly prohibited by 不刻画文物.',
      'Tossing human snacks to giant pandas endangers animal health and is explicitly banned by 不投喂动物.',
      'The guideline asks visitors to carry out their own trash rather than leaving backpacks outside gates.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '一位家长计划暑假带初中生去丝绸之路沿线（西安、敦煌、吐鲁番）旅行，并提前一起看历史纪录片。这种结合文化探究的旅行体现了中国哪句古训？',
    answer: '读万卷书，行万里路',
    distractors: [
      '掩耳盗铃，自欺欺人',
      '守株待兔，不劳而获',
      '刻舟求剑，不知变通',
    ],
    rationale: '读万卷书，行万里路 (dú wànjuǎn shū, xíng wànlǐ lù, "read ten thousand books, travel ten thousand miles") celebrates uniting study (historical documentaries) with firsthand experiential travel along the Silk Road.',
    wrongReasons: [
      '掩耳盗铃 mocks self-deception rather than pairing reading with educational cultural travel.',
      '守株待兔 criticizes waiting passively for lucky windfalls rather than active family learning.',
      '刻舟求剑 ridicules rigid thinking that ignores change, unrelated to enriching Silk Road travel.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '旅游攻略中常提到“老字号”小吃店（如百年手工面馆或传统点心铺）。汉语里“老字号”最准确指的是？',
    answer: '历史悠久、世代传承且口碑良好的传统招牌老店',
    distractors: [
      '刚刚在上周开业试营业的无人自动售货机',
      '专门为老年人提供电话号码查询服务的网站',
      '建筑年久失修、早已停止营业的废弃仓库',
    ],
    rationale: '老字号 (lǎozìhào, "time-honored brand") designates heritage shops, eateries, or workshops celebrated across generations for authentic craft and enduring community reputation.',
    wrongReasons: [
      'A brand-new vending machine lacks the multi-generational history and culinary craft defining a 老字号.',
      'Although 号 can mean number, 字号 means shop name/brand rather than a senior phone directory.',
      'Time-honored 老字号 brands remain active, respected businesses cherished by locals and travelers alike.',
    ],
  },

  // Topic 5.6 (6 items): Conversational Pragmatics & Concessive Connectors
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '在句子“___今天的登山路线颇有挑战性，___沿途风景壮丽，大家还是兴致勃勃地登上了山顶”中，填入哪一组关联词最通顺准确？',
    answer: '虽然……但是……',
    distractors: [
      '因为……但是……',
      '只要……否则……',
      '不是……而是……',
    ],
    rationale: 'The first clause notes a difficulty (challenging trail) and the second contrasts it with enthusiastic success (reached the summit happily), requiring the classic concessive pair 虽然...但是... (suīrán...dànshì...).',
    wrongReasons: [
      '因为 (because) pairs with 所以 (so), NEVER with adversative 但是 (but) in standard Chinese syntax.',
      '只要 pairs with 就 (as long as...then), not 否则 (otherwise), and does not express concession here.',
      '不是...而是... ("not A, rather B") corrects a misconception rather than acknowledging a challenge overcome.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在文化比较演讲中，为了客观平衡地分析“网上购物”的利弊，用哪一组衔接词引出正反两面最清晰有力？',
    answer: '一方面……另一方面……',
    distractors: [
      '一举两得……画蛇添足……',
      '既然……那么……',
      '因为……所以……',
    ],
    rationale: '一方面...另一方面... (yìfāngmiàn...lìngyìfāngmiàn..., "on one hand...on the other hand...") cleanly organizes balanced advantages and drawbacks in AP Chinese essays and presentations.',
    wrongReasons: [
      'Four-character idioms cannot function as a paired structural frame separating two balanced analytical perspectives.',
      '既然...那么... ("since...then...") draws a logical inference rather than weighing pros against cons.',
      '因为...所以... links cause to effect rather than juxtaposing two contrasting sides of an issue.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在模拟对话中，中国朋友热情地问你：“周末来我家吃火锅吧，我妈妈做辣锅和清汤鸳鸯锅！”以下哪一句回应最自然地道？',
    answer: '太棒了！好期待阿姨的手艺，需要我带点水果吗？',
    distractors: [
      '是的，我同意参加此次餐饮聚会，现正式回复完毕。',
      '我不知道什么是火锅，所以请不要邀请我吃饭。',
      '你妈妈做的清汤锅肯定不好吃，咱们还是别见面了。',
    ],
    rationale: 'Warm enthusiasm (太棒了!), respectful appreciation of the friend\'s mother (阿姨的手艺), and a considerate offer to bring fruit or drinks model natural, culturally fluent peer conversation.',
    wrongReasons: [
      'Stiff bureaucratic wording («现正式回复完毕») sounds robotic and unnatural when replying to a close friend.',
      'Rejecting a warm invitation coldly misses the chance to ask curiously and keep the conversation flowing.',
      'Insulting a friend\'s mother\'s cooking violates basic Chinese politeness and damages friendship harmony.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在演讲结尾准备概括全文核心观点时，以下哪一个过渡词最适合引导总结句？',
    answer: '总而言之（In summary / All in all）',
    distractors: [
      '起初（At first / Initially）',
      '紧接着（Immediately afterward）',
      '万一（Just in case / If by chance）',
    ],
    rationale: '总而言之 (zǒng\'ér yánzhī, "in summary / all in all") signals a poised, authoritative conclusion sentence—an essential discourse marker for AP Chinese Cultural Presentations and essays.',
    wrongReasons: [
      '起初 opens the beginning of a narrative sequence rather than wrapping up a speech\'s main takeaway.',
      '紧接着 transitions to the next chronological event mid-story rather than summarizing the entire argument.',
      '万一 introduces an unlikely hypothetical contingency ("just in case") rather than a concluding synthesis.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '对话中，甲问：“听说你下周要去西安出差，顺便逛逛博物馆吗？”乙答：“我也想啊，不过这次日程排得满满当当的，恐怕只能下次再去了。”乙的回答表明什么？',
    answer: '她很想去博物馆，但此次行程太紧实在抽不出时间',
    distractors: [
      '她对西安的历史博物馆完全没有任何兴趣',
      '她已经买好下周三全天参观博物馆的门票',
      '她的出差计划因为天气原因被彻底取消了',
    ],
    rationale: 'The pivot marker 不过 ("however") plus 恐怕 ("I\'m afraid") politely conveys genuine regret: Speaker B would love to visit, yet a jam-packed schedule (满满当当) leaves no spare time on this trip.',
    wrongReasons: [
      'Opening with «我也想啊» ("I\'d love to as well!") explicitly confirms strong interest in the museum.',
      'Saying «恐怕只能下次再去了» ("I\'m afraid it will have to wait until next time") shows she cannot go next week.',
      'Her business trip is proceeding with a full schedule rather than being canceled due to weather.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '哪一句恰当地运用了表示“即使面临某种情况，结果仍不改变”的让步句型“尽管……还是……”？',
    answer: '尽管天空飘起小雨，志愿者们还是准时完成了公园植树活动。',
    distractors: [
      '尽管每天坚持早睡早起，所以身体越来越健康强壮。',
      '尽管我们喜欢喝龙井茶，因此买了一张去北京的高铁票。',
      '尽管天气非常晴朗温暖，但是太阳从东边升了起来。',
    ],
    rationale: '尽管...还是... (jǐnguǎn...háishi..., "even though...still...") pairs an obstacle (light rain) with steady persistence (volunteers still completed tree-planting on schedule)—accurate both grammatically and logically.',
    wrongReasons: [
      '尽管 cannot pair with causal 所以, and good sleep naturally CAUSES good health rather than contrasting with it.',
      '尽管 cannot pair with 因此, and enjoying tea does not create a concessive contrast with buying a train ticket.',
      'Sunny weather does not contrast logically with the sun rising in the east, making a concessive pair nonsensical.',
    ],
  },

  // ===================== UNIT 6: GLOBAL CHALLENGES (36 items) =====================
  // Topic 6.1 (6 items): Climate Action, Green Energy & Low-Carbon Life (低碳生活)
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '环保倡议书号召市民践行“低碳生活”：短途步行骑车、夏季空调设定不低于26度、出门自带水杯与环保袋。这项倡议的根本目标是？',
    answer: '从日常小事降低碳排放，共同减缓气候变化',
    distractors: [
      '要求所有家庭彻底停止使用照明电灯和冰箱',
      '禁止市民在冬季穿着保暖棉衣或羽绒服出门',
      '鼓励超市大量提供免费超薄一次性塑料袋',
    ],
    rationale: 'Low-carbon living (低碳生活, dītàn shēnghuó) empowers everyday citizens to cut greenhouse-gas emissions through walking/cycling, 26°C AC settings, and reusable cups and shopping bags.',
    wrongReasons: [
      'Smart energy conservation (like 26°C AC) reduces waste sensibly without banning essential lighting or refrigeration.',
      'Eco-friendly daily habits never prohibit sensible winter clothing—warming clothes actually save heating energy.',
      'Bringing reusable tote bags specifically replaces single-use plastic bags rather than handing out more of them.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '近年来深圳、北京、上海等城市的公交车和出租车大规模更换为纯电动新能源汽车。这项城市交通转型最直接的生态效益是？',
    answer: '显著减少城市尾气排放，改善空气质量并降低噪音',
    distractors: [
      '使城市公交车行驶速度慢到每小时仅五公里',
      '增加市中心加油站数量以消耗更多传统汽油',
      '让电动公交车彻底不需要任何道路交通规则',
    ],
    rationale: 'Electrifying municipal bus and taxi fleets (纯电动公交车) eliminates tailpipe exhaust along dense city avenues, delivering cleaner urban air and noticeably quieter streets.',
    wrongReasons: [
      'Electric buses match normal urban transit speeds smoothly while accelerating cleanly without engine roar.',
      'Switching from gasoline to electricity reduces fossil-fuel station demand rather than burning more gasoline.',
      'Electric transit vehicles obey the exact same municipal traffic signals and safety laws as all vehicles.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一篇能源报道指出，中国西部丰富的风能和太阳能正通过“西电东送”特高压输电线路输送到人口密集的东部沿海城市。这项工程主要解决了什么难题？',
    answer: '清洁能源产地与用电高峰区域地理分布不均',
    distractors: [
      '东部沿海地区已经完全没有居民需要日常用电',
      '西部地区计划把全部风力发电机沉入太平洋底',
      '东部城市拒绝使用任何来自太阳能的清洁电力',
    ],
    rationale: 'West-to-East Power Transmission (西电东送) bridges China\'s geographic mismatch—carrying abundant clean wind and solar power from western plateaus directly to high-demand eastern coastal cities.',
    wrongReasons: [
      'Densely populated eastern coastal cities have massive residential and industrial electricity demand.',
      'Western wind turbines operate across landlocked plateaus and deserts rather than being sunk into the ocean.',
      'Eastern cities actively rely on transmitted renewable electricity to meet low-carbon climate targets.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '某高校推行“绿色校园积分”：学生自带水杯去咖啡厅、双面打印论文或骑车进校均可累积积分，期末兑换绿植或环保帆布包。学校设计积分机制的用意是？',
    answer: '用正向趣味激励让环保意识化为日常习惯',
    distractors: [
      '对忘记带水杯的学生处以巨额罚款甚至开除学籍',
      '强制禁止全校师生在实验室使用任何电脑设备',
      '借机推销价格极其昂贵的进口一次性纸杯',
    ],
    rationale: 'Rewarding reusable mugs, double-sided printing, and cycling with campus points redeemable for potted plants uses positive behavioral nudges to turn sustainability into joyful daily habits.',
    wrongReasons: [
      'Earning fun points for green plants relies on encouraging incentives rather than harsh fines or expulsion.',
      'Double-sided printing reduces paper waste without banning essential laboratory computers.',
      'Encouraging personal reusable tumblers directly cuts single-use paper cup consumption rather than promoting it.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '在应对全球气候变化的国际承诺中，新闻常提到中国的“双碳目标”——即“碳达峰”与“碳中和”。这里的“碳中和”指的是？',
    answer: '通过节能减排与植树造林实现净碳排放归零',
    distractors: [
      '把空气中所有氧气全部替换成二氧化碳气体',
      '要求全国工厂在一年内永久停止一切生产活动',
      '用白色油漆把城市所有公路涂成浅灰色降温',
    ],
    rationale: 'Carbon neutrality (碳中和, tàn zhōnghé) balances remaining carbon emissions with carbon removal through clean energy, efficiency, and afforestation so net emissions reach zero.',
    wrongReasons: [
      'Carbon neutrality reduces atmospheric carbon dioxide rather than replacing breathable oxygen.',
      'Green transition modernizes industry with renewables and efficiency rather than shutting down the entire economy.',
      'Net-zero carbon balance addresses greenhouse-gas budgets rather than painting every highway white.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '环保标语写着：“绿水青山就是金山银山。”这句广泛传播的生态理念最核心的含义是什么？',
    answer: '保护良好生态环境本身就是长远宝贵的财富',
    distractors: [
      '应该尽快开采所有青山绿水里的金矿和银矿',
      '自然风景只有在彻底开发成高楼后才有价值',
      '生态环境保护与当地经济发展永远势不两立',
    ],
    rationale: '绿水青山就是金山银山 ("lucid waters and lush mountains are invaluable assets") affirms that thriving ecosystems underpin sustainable tourism, clean agriculture, health, and lasting prosperity.',
    wrongReasons: [
      'Gold and silver mountains are metaphors for lasting wealth—warning AGAINST destructive strip-mining of lush hills.',
      'The slogan elevates intact natural ecology as inherently valuable rather than paving it into skyscrapers.',
      'Equating ecological health with true wealth specifically reconciles environmental care with sustainable prosperity.',
    ],
  },

  // Topic 6.2 (6 items): Waste Sorting (垃圾分类), Food-Waste Reduction & Conservation
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '按照上海、北京等城市推行的四类“垃圾分类”标准，用完的废旧干电池和过期感冒药应当投入哪一个垃圾箱？',
    answer: '有害垃圾（通常为红色标识箱）',
    distractors: [
      '厨余垃圾／湿垃圾（通常为绿色或棕色箱）',
      '可回收物（通常为蓝色纸张塑料回收箱）',
      '直接丢入公园湖泊让水流自然冲走分解',
    ],
    rationale: 'Used batteries and expired medicines contain heavy metals or active chemicals that pollute soil and water, so they must go strictly into 有害垃圾 (yǒuhài lājī, hazardous waste, red bin).',
    wrongReasons: [
      'Kitchen/wet bins (厨余垃圾) accept biodegradable food scraps for composting, never toxic batteries or medicines.',
      'Blue recyclable bins (可回收物) collect clean paper, metal, glass, and plastic rather than hazardous pharmaceuticals.',
      'Dumping batteries or medicines into park lakes severely contaminates ecosystems and is strictly illegal.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '许多大学食堂推出“半份菜”和“小份米饭”窗口，价格相应减半，既受女生和食量小的同学欢迎，也让食堂厨余垃圾减少了近三成。这项创新证明了什么？',
    answer: '贴合实际食量的精细服务能有效减少粮食浪费',
    distractors: [
      '大学食堂为了省钱故意让所有学生都吃不饱饭',
      '半份菜价格虽然减半但营养价值彻底清零',
      '减少厨余垃圾的唯一办法是关闭全部校园食堂',
    ],
    rationale: 'Offering half-portion dishes (半份菜) at half price empowers students to sample variety without over-ordering, cutting dining-hall food waste by nearly 30% in line with 光盘行动.',
    wrongReasons: [
      'Students with larger appetites can still order full or multiple portions; half portions simply prevent forced waste.',
      'A half portion provides the exact same fresh nutritional quality scaled sensibly to smaller appetites.',
      'Smart portion sizing cut waste dramatically while keeping campus dining halls thriving and popular.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '针对外卖和网购产生大量一次性塑料餐盒和快递纸箱的问题，许多社区驿站设立了“纸箱回收角”，同时外卖软件增设“无需餐具”勾选选项。这些做法共同倡导？',
    answer: '源头减量与循环利用，降低包装废弃物污染',
    distractors: [
      '禁止所有居民在工作日使用快递寄送任何书籍',
      '要求顾客收到快递后把纸箱立刻焚烧处理掉',
      '外卖平台给每个订单强行多塞五双一次性筷子',
    ],
    rationale: 'Neighborhood box-reuse corners (纸箱回收角) and "no disposable cutlery" checkboxes (无需餐具) curb e-commerce and takeout packaging waste through source reduction and circular reuse.',
    wrongReasons: [
      'Recycling corners make parcel shipping greener rather than prohibiting residents from mailing books.',
      'Burning cardboard boxes pollutes neighborhood air, whereas reuse corners keep clean boxes circulating safely.',
      'The "no utensils" button specifically eliminates unneeded disposable chopsticks rather than packing extras.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在小区刚开始实施垃圾分类时，许多居民记不清分类标准；后来社区安排退休阿姨当桶边指导员，还编写了顺口溜贴在墙上，分类准确率很快超过90%。这个案例说明？',
    answer: '耐心引导与社区参与能让新环保制度顺利落地',
    distractors: [
      '中国居民天生抗拒任何形式的社区环保新规',
      '只要墙上贴满顺口溜就不需要清运垃圾车来收运',
      '只有小学生能学会四类垃圾分类，成年人学不会',
    ],
    rationale: 'Combining friendly retiree guides at the bins (桶边指导员) with catchy rhymes (顺口溜) lifted sorting accuracy above 90%, proving education and community warmth drive lasting behavior change.',
    wrongReasons: [
      'Reaching over 90% accuracy rapidly proves residents willingly embrace green rules once guided clearly.',
      'Sorted collection trucks remain essential to transport each separate stream to specialized recycling facilities.',
      'Both adults and children mastered sorting quickly with patient hands-on neighborhood support.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '中国古诗“谁知盘中餐，粒粒皆辛苦”（唐·李绅《悯农》）如今常被印在学校食堂和餐馆墙壁上，与“光盘行动”呼应。这句诗提醒人们？',
    answer: '尊重农民辛勤劳作，珍惜每一粒来之不易的粮食',
    distractors: [
      '农田耕种已经完全实现自动化，农民毫无辛劳',
      '在餐馆吃饭时必须剩下三分之一饭菜才显礼貌',
      '只有唐代才需要节约粮食，现代社会无需节俭',
    ],
    rationale: 'Li Shen\'s Tang verse 谁知盘中餐，粒粒皆辛苦 ("every single grain in the bowl comes from hard toil") anchors modern 光盘行动 campaigns in timeless gratitude for farmers and food conservation.',
    wrongReasons: [
      'The poem explicitly honors farmers\' sweat and dedication rather than claiming agriculture requires zero labor.',
      'Clean Plate campaigns actively reject leaving uneaten food behind as wasteful rather than polite.',
      'Posting the Tang verse in modern cafeterias directly applies its wisdom to contemporary sustainability.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '在二手交易平台和高校毕业季“跳蚤市场”上，越来越多年轻人把闲置教材、旧衣物和小型家电低价转让给学弟学妹。这种“循环经济”消费观念强调？',
    answer: '物尽其用、延长物品生命周期以减少资源浪费',
    distractors: [
      '商品只要用过一次就应该立刻扔进填埋垃圾场',
      '购买二手旧教材会被学校图书馆拒绝办理借书证',
      '只有完全损坏无法使用的电器才允许在集市转让',
    ],
    rationale: 'Campus flea markets (跳蚤市场) and secondhand apps embody circular-economy values (循环经济)—maximizing every item\'s useful life (物尽其用) while saving students money and curbing waste.',
    wrongReasons: [
      'Passing textbooks and appliances on to younger students directly prevents wasteful single-use landfilling.',
      'Reusing textbooks is encouraged across campuses and has no negative effect on library privileges.',
      'Secondhand exchanges focus on functional, clean items ready for continued use rather than broken trash.',
    ],
  },

  // Topic 6.3 (6 items): Demographic Aging, Urbanization & Regional Balance
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '人口统计报告指出：“中国六十岁及以上人口占比持续上升，老龄化社会特征日益明显。”面对这一长期趋势，以下哪项公共服务建设最为紧迫？',
    answer: '完善社区养老医疗、无障碍设施与家庭托育支持',
    distractors: [
      '拆除所有社区医院与公园休息座椅改建迪厅',
      '规定城市新建住宅楼一律不得安装无障碍电梯',
      '彻底取消全国所有退休人员的基本养老保险',
    ],
    rationale: 'As the population aged 60+ grows (人口老龄化), investing in community clinics, barrier-free walkways/elevators (无障碍设施), and affordable childcare support for young families addresses demographic balance sustainably.',
    wrongReasons: [
      'Aging societies need MORE accessible clinics and park benches rather than dismantling them for nightclubs.',
      'Installing elevators in old and new residential buildings is a top priority for aging-friendly urban renewal.',
      'Strengthening—never canceling—basic pension and medical safety nets is vital in an aging society.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '许多建于上世纪八九十年代的老旧居民楼原本没有电梯，高龄住户上下六楼十分吃力。近年来各地推行“老旧小区加装电梯”改造工程，最直接改善了什么？',
    answer: '解决“悬空老人”出行难题，提升社区宜居幸福感',
    distractors: [
      '强迫所有住在六楼的老人必须搬迁到偏远山顶',
      '把原有居民楼全部改建成二十四小时货运仓库',
      '取消小区内全部绿化树林以修建地下地铁站',
    ],
    rationale: 'Retrofitting elevators onto older walk-up apartment blocks (老旧小区加装电梯) frees mobility-limited upper-floor seniors ("悬空老人") to visit parks, clinics, and neighbors safely every day.',
    wrongReasons: [
      'Adding elevators lets older residents stay happily in their longtime homes rather than forcing relocation.',
      'The upgrades enhance residential livability for families and seniors rather than turning homes into warehouses.',
      'Compact exterior glass elevator shafts preserve neighborhood greenery rather than digging subway tunnels.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '随着“银发经济”兴起，市场上出现了防滑适老浴室扶手、大音量助听器、慢节奏康养旅游专线等产品服务。这表明老龄化社会同时也催生了？',
    answer: '贴合长者健康与休闲需求的创新产业与服务机会',
    distractors: [
      '认为老年人只能终日卧床不需要任何消费服务',
      '限制老年人在退休后不得乘坐高铁外出旅游',
      '把所有儿童玩具工厂强行关闭改做汽车维修店',
    ],
    rationale: 'The "silver economy" (银发经济, yínfà jīngjì) spurs thoughtful design—non-slip bath rails, ergonomic hearing aids, and unhurried wellness tours—recognizing older adults as active, valued consumers.',
    wrongReasons: [
      'Wellness travel trains and ergonomic home aids celebrate active, independent aging rather than bedridden passivity.',
      'Slow-paced wellness rail tours actively welcome retired travelers rather than restricting their mobility.',
      'Developing senior-friendly industries expands innovation alongside—not by shutting down—children\'s goods.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '近年来“乡村振兴”战略不仅改善了农村道路、宽带和自来水，还通过“电商助农”把山区脐橙、云南咖啡和陕西苹果直接销往全国。这带来了什么积极变化？',
    answer: '拓宽农产品销路、增加农民收入并缩小城乡差距',
    distractors: [
      '农村地区从此停止种植任何水果或特色农作物',
      '强迫城市居民每周末必须亲自下乡采摘苹果',
      '取消农村宽带网络以免农民接触现代市场信息',
    ],
    rationale: 'Rural revitalization (乡村振兴, xiāngcūn zhènxīng) combines paved roads, clean water, and broadband e-commerce so rural farmers sell regional harvests nationwide and narrow the urban-rural income gap.',
    wrongReasons: [
      'Direct e-commerce sales encourage higher-quality regional fruit and coffee cultivation rather than halting farming.',
      'Nationwide parcel delivery brings fresh mountain produce to city doorsteps without forcing weekend trips.',
      'Expanding rural broadband is the exact infrastructure enabling e-commerce and remote education.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '城市规划学者指出：“快速城镇化不仅要建高楼和地铁，更要让进城务工人员子女平等入学、享受基本公共服务。”学者最关注城市发展的哪一维度？',
    answer: '以人为本的社会公平与新市民融入归属感',
    distractors: [
      '只追求摩天大楼高度排名而忽视普通居民需求',
      '禁止外来务工家庭在城市租房或送孩子读书',
      '要求所有城市立刻停止修建任何学校与医院',
    ],
    rationale: 'Calling for equal school access and public services for migrant workers\' children centers people-oriented urbanization (以人为本的新型城镇化)—prioritizing social equity and belonging over skyline height alone.',
    wrongReasons: [
      'The scholar explicitly warns against focusing solely on skyscrapers and rail while neglecting human services.',
      'Advocating equal enrollment directly supports migrant families rather than barring them from housing or schools.',
      'Serving new urban residents requires expanding schools and clinics rather than halting their construction.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '新闻评论称：“解决育儿家庭的后顾之忧，需要政府、企业与社区多方发力，构建生育友好型社会。”句中“后顾之忧”指的是什么？',
    answer: '令年轻父母犹豫担忧的托育、住房与职场顾虑',
    distractors: [
      '散步时必须不停回头张望身后的马路车辆',
      '担心家里的老房子后面缺少一扇朝北窗户',
      '害怕退休之后找不到合适的广场舞音乐伴奏',
    ],
    rationale: '后顾之忧 (hòugù zhī yōu, "worries behind one\'s back") idiomatically denotes lingering practical anxieties—here childcare affordability, housing, and workplace leave—that policies seek to ease for young families.',
    wrongReasons: [
      'The classical idiom describes practical life worries rather than literally looking over one\'s shoulder while walking.',
      'Building a family-friendly society addresses childcare and career support rather than rear window architecture.',
      'The passage specifically discusses young parenting families (育儿家庭) rather than retirees\' dance music.',
    ],
  },

  // Topic 6.4 (6 items): Wildlife Protection, Water Security & Public Health
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '经过数十年退耕还林、建设竹林生态廊道和设立“大熊猫国家公园”，野生大熊猫受威胁等级已从“濒危”降为“易危”。这项成果最有力证明了？',
    answer: '恢复连通野生栖息地是保护濒危物种的根本之道',
    distractors: [
      '大熊猫已经不再需要任何自然保护区或竹林环境',
      '只有把所有野生动物关进城市动物园才能生存',
      '砍伐山区竹林能帮助野生大熊猫跑得更加迅速',
    ],
    rationale: 'Connecting fragmented bamboo forests through Giant Panda National Park (大熊猫国家公园) corridors lifted giant pandas from Endangered to Vulnerable, proving ecosystem-scale habitat protection works.',
    wrongReasons: [
      'Upgrading from Endangered to Vulnerable is a milestone requiring continued habitat care, never removing protections.',
      'Wildlife corridors specifically allow wild populations to roam and breed naturally rather than living solely in zoos.',
      'Bamboo forests provide both food and shelter for pandas; deforestation threatens rather than helps them.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '为恢复长江水生生物多样性，中国在长江重点流域实施了“十年禁渔”政策，同时帮助上岸渔民转产就业、享受社保。这项政策的综合考量体现了？',
    answer: '生态修复决心与保障受影响民生转型的统筹兼顾',
    distractors: [
      '彻底禁止全国所有居民食用任何水产鱼类食物',
      '让原本以打鱼为生的渔民失业后得不到任何帮扶',
      '将长江河道全部抽干改建成高速公路运输通道',
    ],
    rationale: 'The Yangtze 10-year fishing moratorium (长江十年禁渔) pairs decisive river-ecosystem recovery with job retraining and social insurance for transitioning fishers—balancing ecology with human livelihoods.',
    wrongReasons: [
      'Sustainable aquaculture continues supplying fish nationwide; the ban protects wild Yangtze river spawning stocks.',
      'The passage explicitly notes job-transition support and social security for former fishers rather than abandoning them.',
      'The policy restores living river biodiversity rather than draining Asia\'s longest river into a highway.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '在北方水资源相对紧缺的地区，现代农场广泛采用精准“滴灌”技术，把水分直接送到作物根部，比传统大水漫灌节水一半以上。这体现了什么理念？',
    answer: '依靠农业科技提高水资源利用效率，实现节水稳产',
    distractors: [
      '北方农田以后完全不再需要任何水源也能丰收',
      '传统大水漫灌比现代精准滴灌更加节约水资源',
      '滴灌技术只能用于浇灌室内盆栽观赏仙人掌',
    ],
    rationale: 'Precision drip irrigation (精准滴灌, jīngzhǔn dīguàn) delivers water directly to crop roots, cutting agricultural water waste by over 50% in water-scarce northern provinces.',
    wrongReasons: [
      'Crops still need reliable water; drip irrigation maximizes every drop rather than eliminating water needs.',
      'Flood irrigation loses vast water to evaporation and runoff, making drip irrigation far more water-efficient.',
      'Large-scale drip pipelines irrigate vast orchards, cotton, and grain fields across northern and western farms.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '数十年来，内蒙古库布其沙漠与陕西榆林等地的治沙人坚持种植沙柳、梭梭树等耐旱固沙植物，把大片黄沙变成了绿洲与生态经济林。这种“防沙治沙”实践说明？',
    answer: '科学选种与代代坚守能够扭转荒漠化并造福民生',
    distractors: [
      '只需在沙漠里种热带椰子树就能一夜变成雨林',
      '一旦土地出现沙化就永远不可能恢复任何植被',
      '治沙工程不需要当地农牧民参与，全靠自然降雨',
    ],
    rationale: 'Decades of planting native drought-hardy shrubs (沙柳, 梭梭树) in Kubuqi and Yulin halted sand encroachment and built sustainable desert-edge economies through science and generational perseverance.',
    wrongReasons: [
      'Desert restoration relies on hardy native dryland species like saxaul rather than thirsty tropical coconut palms.',
      'Documented oasis recovery in Kubuqi and Yulin directly disproves the fatalistic claim that desertification is irreversible.',
      'Local communities\' sustained planting and water-wise management drove the turnaround rather than passive rainfall.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '社区卫生服务中心每逢换季都会提醒居民勤洗手、常通风、按需接种季节性流感疫苗，并保持饮食均衡。这些公共卫生宣传主要强化哪一种健康意识？',
    answer: '科学预防传染病与养成良好日常个人卫生习惯',
    distractors: [
      '换季时必须把门窗紧闭一个月完全禁止空气流通',
      '感冒发烧时拒绝就医并自行随意服用过期抗生素',
      '只有在生病住院后才需要开始注意洗手卫生',
    ],
    rationale: 'Seasonal community health guidance—handwashing (勤洗手), fresh ventilation (常通风), optional flu vaccines, and balanced nutrition—reinforces evidence-based public health prevention.',
    wrongReasons: [
      'The clinic explicitly recommends regular indoor ventilation (常通风) rather than sealing windows shut for a month.',
      'Public health education advises proper clinical guidance and warns against misusing expired antibiotics.',
      'Preventive hand hygiene protects daily health before illness strikes rather than waiting for hospitalization.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '湿地公园解说牌写道：“湿地被誉为‘地球之肾’，能够净化水质、涵养水源并为候鸟提供迁徙驿站。”牌中把湿地比作“地球之肾”重点强调它的哪项生态功能？',
    answer: '自然过滤净化水体并调节区域水文生态平衡',
    distractors: [
      '湿地土壤里埋藏着大量可供开采的地下石油',
      '湿地适合填平建成高密度商业中心与停车场',
      '湿地只有在冬季完全结冰时才具有生态价值',
    ],
    rationale: 'Calling wetlands the "kidneys of the Earth" (地球之肾) vividly highlights how marsh plants and soils filter pollutants, store floodwaters, and host migratory birds.',
    wrongReasons: [
      'The biological kidney metaphor highlights water filtration and purification rather than underground oil extraction.',
      'Draining or paving wetlands destroys their priceless natural filtration and flood-buffering services.',
      'Wetlands deliver year-round ecological benefits across spring migration, summer rains, and winter shelter.',
    ],
  },

  // Topic 6.5 (6 items): Global Trade, Cultural Exchange & Youth Civic Action
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中美两所友好姊妹高中联合开展了“云端河流护卫队”项目，两国学生分别检测家乡河流pH值，并用双语视频交流节水与湿地保护方案。这项交流最突出的价值是？',
    answer: '以共同环保议题为纽带培养跨文化合作与责任感',
    distractors: [
      '证明不同国家的青少年无法在科学话题上沟通',
      '要求两校学生放弃语言学习改行从事渔业捕捞',
      '仅用来比较哪一座城市的河流长度更占优势',
    ],
    rationale: 'Joint sister-school water-testing and bilingual conservation videos show how shared global challenges build authentic youth intercultural collaboration (跨文化交流) and environmental stewardship.',
    wrongReasons: [
      'Sharing water data and solutions bilingually proves teens across nations collaborate effectively on science.',
      'The student project integrates STEM inquiry and bilingual communication rather than training commercial fishers.',
      'The partnership focuses on practical water conservation rather than competing over river length.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '国际书展和海外中国文化中心定期举办当代华语文学翻译讲座、民乐交流会和青年导演展映。这类人文交流活动最有助于？',
    answer: '超越刻板印象，增进不同社会间的真实理解与对话',
    distractors: [
      '要求外国读者必须放弃本国文学传统改读中文',
      '把当代中国文化仅仅局限于古代功夫电影一种类型',
      '禁止译者将中文小说翻译成英文、法文或西班牙文',
    ],
    rationale: 'Literary translation talks, folk-music exchanges, and young-director film screenings move international audiences beyond narrow stereotypes toward nuanced, living cultural dialogue.',
    wrongReasons: [
      'Cross-cultural book fairs celebrate mutual curiosity rather than replacing any nation\'s own literary heritage.',
      'Spotlighting contemporary literature, music, and indie cinema expands awareness far beyond martial-arts clichés.',
      'Hosting translation seminars actively promotes—never prohibits—translating Chinese works into world languages.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在联合国青年气候论坛上，一位中国大学生代表发言说：“气候变化没有国界，每一代青年既是受影响者，更应当成为推动绿色创新的行动者。”这位代表最核心的呼吁是？',
    answer: '全球青年携手承担生态责任并投身绿色行动',
    distractors: [
      '认为气候变化只影响沿海岛国，内陆国家无需关心',
      '主张把全部环保责任无限期推迟给五十年后的下一代',
      '断言大学生年龄太小无法对环境保护作出任何贡献',
    ],
    rationale: 'Declaring that "climate change knows no borders" and urging youth to act as green innovators embodies proactive global citizenship and shared environmental responsibility.',
    wrongReasons: [
      'Saying climate change has no borders emphasizes universal global stakes for inland and coastal regions alike.',
      'Calling today\'s youth active innovators explicitly rejects postponing action for fifty years.',
      'Framing youth as drivers of innovation directly affirms students\' meaningful real-world agency.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '许多中国留学生在海外大学举办“春节文化游园会”，设置写春联、品茗、剪窗花和猜灯谜摊位，吸引各国师生踊跃参与。这种校园活动体现了？',
    answer: '以轻松互动的民间习俗促进校园多元文化融合',
    distractors: [
      '只允许来自中国大陆的留学生排队进入游园会',
      '规定参加者必须先背诵整部《论语》才能喝茶',
      '将所有传统文化活动改为收费高昂的商业拍卖会',
    ],
    rationale: 'Hands-on booths for couplets (春联), tea tasting (品茗), paper-cutting, and lantern riddles (猜灯谜) warmly invite international classmates to experience living Chinese festival culture firsthand.',
    wrongReasons: [
      'The event explicitly welcomed faculty and students from many nations rather than restricting entry.',
      'Interactive booths make tea and calligraphy joyful and welcoming for beginners with zero memorization test.',
      'Campus cultural fairs celebrate community friendship and free exploration rather than commercial auctions.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在全球供应链和国际贸易中，中国生产的太阳能组件、风电设备和电动公交车正助力多个发展中国家加速清洁能源转型。这反映了什么趋势？',
    answer: '绿色科技贸易合作推动全球可持续发展进程',
    distractors: [
      '各国之间已经完全停止了一切跨国商品与技术贸易',
      '太阳能组件与风电设备只能用于煤炭开采行业',
      '发展中国家彻底拒绝引进任何现代清洁能源设备',
    ],
    rationale: 'Affordable solar modules, wind turbines, and electric buses traded globally accelerate clean-energy access and lower decarbonization costs across developing economies.',
    wrongReasons: [
      'Cross-border green equipment supply highlights active international trade rather than trade cessation.',
      'Solar and wind technologies generate renewable electricity cleanly rather than powering coal extraction.',
      'Adopting clean-energy infrastructure shows strong demand for sustainable technology across developing nations.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '跨文化交流研讨会常引用孔子名言“和而不同”来形容理想的国际文化相处之道。这里的“和而不同”最准确的含义是？',
    answer: '在尊重彼此文化差异的基础上实现和谐共处',
    distractors: [
      '要求世界各国强行统一成完全相同的语言和习俗',
      '因为彼此文化存在差异所以各国应当停止往来',
      '认为只有完全没有分歧的讨论才算有价值交流',
    ],
    rationale: 'Confucius\'s timeless principle 和而不同 (hé ér bùtóng, "harmony without uniformity") teaches that genuine intercultural harmony thrives by respecting—not erasing—distinct cultural identities.',
    wrongReasons: [
      '不同 ("not identical") explicitly rejects forcing every nation into uniform language or customs.',
      '和 ("harmony") affirms active peaceful coexistence and dialogue rather than isolation.',
      'Healthy intercultural exchange welcomes diverse viewpoints respectfully rather than demanding total sameness.',
    ],
  },

  // Topic 6.6 (6 items): Formal News Register & Logical Synthesis Connectors
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '在句子“___每天坚持读十五分钟中文新闻，半年后阅读速度和词汇量___会有明显提升”中，填入哪一组充分条件关联词最准确？',
    answer: '只要……就……',
    distractors: [
      '只有……就……',
      '只要……才……',
      '虽然……才……',
    ],
    rationale: '只要...就... (zhǐyào...jiù..., "as long as...then...") correctly expresses a sufficient condition—15 minutes of daily Chinese news suffices to boost reading fluency noticeably over six months.',
    wrongReasons: [
      '只有 must pair strictly with 才 (never 就) in standard Chinese grammar.',
      '只要 must pair strictly with 就 (never 才); crossing 只要 with 才 is a classic exam grammar trap.',
      '虽然 pairs with 但是/可是 to express concession rather than pairing with conditional 才.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在正式演讲开头，哪一句正确运用了“随着……”来自然引出当代社会背景趋势？',
    answer: '随着环保理念深入人心，绿色出行已成为都市新风尚。',
    distractors: [
      '随着我昨天晚上吃了一碗牛肉面，所以很喜欢打篮球。',
      '随着了天气突然下雪，于是所有公园都变成海滩了。',
      '因为随着人工智能快速发展，但是大家都不再读书了。',
    ],
    rationale: '随着 + [ongoing trend/development] + [resulting societal shift] is a signature formal Chinese opening frame ("Along with environmental awareness taking root, green transit has become a new urban norm").',
    wrongReasons: [
      'Eating a bowl of noodles is a brief completed event unrelated to basketball rather than a gradual societal trend.',
      '随着 never takes aspect marker 了, and snowfall obviously does not turn parks into tropical beaches.',
      'Stacking 因为 + 随着 + 但是 creates broken mixed syntax combining incompatible causal and adversative frames.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '社论呼吁：“___城市大小、人口多少，每个地方___应因地制宜制定切实可行的节水措施。”最恰当的一组无条件关联词是？',
    answer: '无论……都……',
    distractors: [
      '因为……才……',
      '虽然……就……',
      '与其……而且……',
    ],
    rationale: '无论...都... (wúlùn...dōu..., "no matter...always...") expresses universal applicability regardless of city size or population—paired with formal civic phrasing 因地制宜 ("tailor to local conditions").',
    wrongReasons: [
      '因为 pairs with 所以 (cause-effect) rather than expressing "no matter what size."',
      '虽然 pairs with 但是 (concession) and cannot frame an open-ended choice like 大小/多少.',
      '与其 pairs strictly with 不如 (preference), never with progressive 而且.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一则环保公益公告写道：“在此呼吁广大市民减少使用一次性塑料制品，积极参与社区旧物回收，共同守护蓝天碧水。”这则公告的写作语气和核心意图是？',
    answer: '诚恳倡议，号召公众采取具体环保行动',
    distractors: [
      '冷漠讽刺，嘲笑市民日常环保努力毫无意义',
      '纯商业推销，催促读者购买高价进口塑料杯',
      '严厉法庭判决，宣布对全城居民实施经济处罚',
    ],
    rationale: 'Formal public-service cues 呼吁 (hūyù, call upon), 积极参与 (actively participate), and 共同守护 (jointly protect) signal an earnest, constructive civic appeal urging concrete green action.',
    wrongReasons: [
      'Warm inclusive phrasing like 广大市民 and 共同守护 conveys sincere civic encouragement rather than sarcasm.',
      'The notice explicitly urges REDUCING single-use plastics rather than selling pricey plastic cups.',
      '呼吁 is a voluntary public appeal rather than a judicial court verdict imposing citywide fines.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '新闻报道中频频出现“采取措施”与“因地制宜”。如果报道说“各地因地制宜采取节水措施”，意思是各地区怎样行动？',
    answer: '根据本地实际情况制定并落实针对性节水办法',
    distractors: [
      '不顾气候差异照搬完全相同的单一外地模板',
      '只在口头上讨论节水而不制定任何实际方案',
      '把当地所有耕地全部改建成大型露天游泳池',
    ],
    rationale: '因地制宜 (yīndì zhìyí, "suit measures to local conditions") paired with 采取措施 (cǎiqǔ cuòshī, "adopt concrete measures") means tailoring practical water-saving actions to each region\'s distinct geography and climate.',
    wrongReasons: [
      'Tailoring solutions locally is the exact opposite of copying one rigid external template regardless of climate.',
      '采取措施 emphasizes implementing tangible practical steps rather than empty talk.',
      'Water-conservation measures save scarce water rather than building giant open-air swimming pools on farmland.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '在准备一篇关于“当代中国环保与文化传统”的AP中文文化演讲时，以下哪一个结语既紧扣主题又最具思辨深度？',
    answer: '总而言之，从天人合一到低碳生活，尊重自然连接过去与未来。',
    distractors: [
      '我的演讲说完了，反正我平时也不太清楚环保和传统有什么关系。',
      '大家今天中午记得多吃点米饭，我的中国环保演讲到这里就结束了。',
      '因为时间快到了所以我随便说两句，谢谢大家给我打一个高分。',
    ],
    rationale: 'Bridging classical philosophy (天人合一, harmony with nature) directly to modern sustainability (低碳生活) via 总而言之 delivers a cohesive, culturally profound conclusion worthy of top AP scores.',
    wrongReasons: [
      'Admitting confusion about the link between tradition and ecology undermines the entire presentation\'s coherence.',
      'Closing an environmental speech with a random lunch reminder breaks formal presentational register completely.',
      'Rushing off-topic and asking graders for a high score violates formal speaking conventions and wastes closing impact.',
    ],
  },
];

module.exports = { CHINESE_ITEMS_U5_U6 };
