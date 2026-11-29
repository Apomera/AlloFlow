#!/usr/bin/env node
'use strict';

// 74 original UTF-8 Simplified Chinese items covering AP Chinese Unit 1 (37 items: 1.1-1.6)
// and Unit 2 (37 items: 2.1-2.6), with pinyin/English rationales >= 120 chars and distinct >= 11-word wrongReasons.

const CHINESE_ITEMS_U1_U2 = [
  // ===================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES (37 items) =====================
  // Topic 1.1 (7 items): Family Structures, Filial Piety (孝顺) & Multigenerational Living
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '阅读短文：“虽然小陈夫妇结婚后搬进了地铁站附近的新公寓，但他们特意把新家选在离父母家步行十分钟的小区，周末常一起吃饭。”这种居住安排体现了哪种当代家庭趋势？',
    answer: '既保持独立空间又方便日常照应',
    distractors: [
      '年轻夫妇彻底断绝与长辈的日常来往',
      '所有中国城市家庭仍必须住传统四合院',
      '长辈搬到国外居住以减少家庭聚餐次数',
    ],
    rationale: 'Living ten minutes away (步行十分钟) reflects modern Chinese "near-distance" filial piety (孝顺, xiàoshùn)—balancing young couples\' personal independence with warm weekly family meals and mutual care.',
    wrongReasons: [
      'Choosing an apartment ten minutes from parents explicitly shows strong family closeness rather than cutting off contact.',
      'The passage explicitly mentions a modern subway-area apartment rather than a traditional Beijing courtyard house.',
      'Nothing in the text mentions moving abroad or avoiding shared weekend dinners with parents.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在汉语亲属称谓体系中，为什么区分“爷爷奶奶”和“外公外婆（姥爷姥姥）”？',
    answer: '明确区分父系与母系长辈血缘关系',
    distractors: [
      '表示外公外婆的年龄一定比爷爷奶奶小',
      '说明只有北方地区才承认母亲那边的亲戚',
      '因为汉语词汇里没有表达祖辈的统一称呼',
    ],
    rationale: 'Chinese kinship terminology (亲属称谓, qīnshǔ chēngwèi) carefully distinguishes paternal grandparents (爷爷奶奶, yéye nǎinai) from maternal grandparents (外公外婆/姥爷姥姥), reflecting detailed lineage and respect norms.',
    wrongReasons: [
      'Paternal and maternal titles reflect family lineage rather than which set of grandparents happens to be younger.',
      'Both northern (姥爷姥姥) and southern (外公外婆) regions warmly recognize and honor maternal grandparents.',
      'Chinese has collective terms like 祖父母 and 外祖父母, while specific daily titles highlight exact family roles.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '短文提到：“过去常说‘三代同堂’最热闹，如今许多祖父母退休后虽然不住在一起，却每天接送孙辈上下学，分担双职工子女的压力。”这说明中国家庭中祖辈扮演着什么角色？',
    answer: '积极协助照看孙辈并支持在职子女',
    distractors: [
      '拒绝参与孙辈日常起居与课外接送安排',
      '要求双职工子女辞去工作专门留守家中',
      '完全依赖社区学校安排孙辈的周末饮食',
    ],
    rationale: 'Even without living under one roof (三代同堂, sāndài tóngtáng), retired Chinese grandparents frequently provide vital intergenerational childcare support (隔代照料) for dual-income working parents (双职工).',
    wrongReasons: [
      'The passage directly describes grandparents picking up and dropping off grandchildren every single school day.',
      'Grandparents help precisely so that both working parents can remain employed without resigning their jobs.',
      'The excerpt highlights grandparents\' active weekday involvement rather than delegating weekend meals to community schools.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一位在上海工作的年轻人说：“我虽然不能天天陪在老家爸妈身边，但每天晚饭后都会和他们视频聊二十分钟，还帮他们网购生活用品。”说话人主要想表达什么？',
    answer: '现代通讯让远距离尽孝更加贴心可行',
    distractors: [
      '自己因为工作太忙已经不再关心父母健康',
      '父母完全不愿意学习使用智能手机视频功能',
      '网购商品比亲自回家过年更具传统情感意义',
    ],
    rationale: 'Daily video chats (视频聊天, shìpín liáotiān) and online grocery deliveries show how modern Chinese youth adapt 孝顺 (xiàoshùn, filial piety) across geographic distance using digital tools.',
    wrongReasons: [
      'Calling parents every evening for twenty minutes proves active devotion rather than neglect of parental health.',
      'The parents successfully join daily video chats, showing clear willingness and ability to communicate online.',
      'The speaker presents digital care as a helpful supplement during workweeks, never claiming it replaces holiday reunions.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在传统中国家庭文化中，成语“百善孝为先”最核心的道德含义是什么？',
    answer: '孝敬父母长辈是一切美德的根基',
    distractors: [
      '一个人只需要照顾自己而不必关心邻居',
      '只有考上名牌大学才算真正懂得礼貌',
      '家庭财产必须平均分给所有同乡朋友',
    ],
    rationale: 'The classical maxim 百善孝为先 (bǎishàn xiào wéi xiān, "of all virtues, filial piety comes first") underscores gratitude and care for parents and elders as the moral cornerstone of Chinese family ethics.',
    wrongReasons: [
      'Filial piety extends warmth outward into community harmony rather than promoting selfish indifference toward neighbors.',
      'The proverb focuses on moral respect and family care rather than competitive university entrance results.',
      'This ethical maxim addresses devotion to parents rather than rules for dividing property among hometown friends.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '调查显示，大城市里越来越多“核心家庭”（父母与孩子组成的小家庭）选择在周末到长辈家聚餐。这种做法如何平衡现代生活与传统家庭观？',
    answer: '兼顾平日隐私空间与周末亲情团聚',
    distractors: [
      '取消所有传统节日聚会以节省交通费用',
      '强迫三代人挤在面积狭小的单间公寓里',
      '把每周家庭聚餐全部外包给快餐配送公司',
    ],
    rationale: 'Core nuclear families (核心家庭, héxīn jiātíng) maintain weekday autonomy while preserving close emotional bonds (亲情团聚) through regular weekend dinners at elders\' homes.',
    wrongReasons: [
      'Weekly dinners at elders\' homes strengthen family reunions rather than canceling holiday gatherings to save fare.',
      'Living separately in nuclear households avoids overcrowded single-room housing while keeping family ties warm.',
      'The survey highlights visiting elders\' homes together rather than outsourcing meals to fast-food couriers.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '句子“无论工作多忙，李阿姨每周日都雷打不动地回娘家陪八十岁的母亲喝茶聊天”中，“雷打不动”是什么意思？',
    answer: '极其坚定，从不轻易改变这个习惯',
    distractors: [
      '只有天气晴朗没有雷雨时才会出门拜访',
      '因为害怕打雷所以把窗户全部紧闭起来',
      '每次回娘家都要匆忙待十分钟就离开',
    ],
    rationale: 'The idiom 雷打不动 (léidǎ búdòng, literally "even lightning cannot move it") figuratively describes an unshakable routine or commitment—here, Auntie Li\'s steadfast Sunday visits with her 80-year-old mother.',
    wrongReasons: [
      'Although 雷 literally means thunder, the idiom is purely figurative and does not mean staying home during storms.',
      'The expression describes steadfast personal dedication rather than closing windows out of fear of thunderstorms.',
      'Unshakable weekly visits for tea and conversation convey devoted patience rather than rushing away after ten minutes.',
    ],
  },

  // Topic 1.2 (6 items): Urban-Rural Family Ties, Left-Behind Elders & Community Eldercare
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '新闻报道：“本市新建了二十家‘社区长者食堂’，六十岁以上老人刷卡即可享用低盐低油、价格实惠的热乎饭菜。”这项措施主要缓解了哪一群体的问题？',
    answer: '独居或做饭不便的社区老年居民',
    distractors: [
      '在市中心写字楼加班的年轻程序员群体',
      '刚满三岁准备进入幼儿园的学龄前儿童',
      '专门来本地拍摄美食节目的外地网红团队',
    ],
    rationale: '社区长者食堂 (shèqū zhǎngzhě shítáng, community senior canteens) provide nutritious, low-salt affordable hot meals specifically to assist empty-nest (空巢老人) and solo-living older residents.',
    wrongReasons: [
      'The policy explicitly targets residents aged sixty and older rather than young downtown software engineers.',
      'Three-year-old preschoolers attend kindergarten meal programs rather than senior citizen dining cards.',
      'The canteens serve daily neighborhood eldercare welfare rather than filming commercial food-blogger shows.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '为什么许多中国老人过去对入住“养老院”心存顾虑，而现在对“居家养老结合社区服务”接受度更高？',
    answer: '既能留在熟悉家园又能获得专业照护',
    distractors: [
      '居家养老不需要任何家庭成员探望或关心',
      '社区服务中心只提供免费的国外旅游机票',
      '法律已经关闭全国所有专业护理养老机构',
    ],
    rationale: 'Aging in place with neighborhood care (居家养老, jūjiā yǎnglǎo) lets seniors remain in familiar homes and social circles while receiving visiting nurses, meals, and emergency support—respecting traditional attachment to home.',
    wrongReasons: [
      'Home-based eldercare pairs community services WITH regular family visits rather than replacing family affection.',
      'Community eldercare centers provide health checks, meals, and companionship rather than international airline tickets.',
      'Professional nursing homes remain open for high-need residents alongside expanding home-and-community options.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '每年春节前的“春运”期间，成千上万在大城市务工和求学的人都会提前抢购高铁票返回家乡。这一大规模迁徙最深刻地反映了什么文化价值？',
    answer: '春节回家与家人团聚的深厚亲情观念',
    distractors: [
      '全国所有公司都在冬季永久迁往农村地区',
      '大城市一到冬天就会停止供应电力和暖气',
      '年轻人对乘坐高铁以外的交通毫无兴趣',
    ],
    rationale: 'Chunyun (春运, chūnyùn)—the world\'s largest annual human migration—is propelled by the enduring Chinese conviction that Lunar New Year belongs to family reunion (回家过年, 团圆) regardless of distance.',
    wrongReasons: [
      'Urban employers close briefly for the Lunar New Year holiday rather than permanently relocating to rural villages.',
      'Major Chinese cities maintain full winter electricity and heating infrastructure throughout the holiday season.',
      'Travelers use trains, flights, buses, and cars alike because returning home to family—not the vehicle—is the goal.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '某乡村小学与大城市爱心机构合作，设立了“周末亲情连线室”，帮助留守儿童和外地打工的父母每周视频交流。这个项目最直接的意义是什么？',
    answer: '维系城乡分离家庭的亲子情感沟通',
    distractors: [
      '取代语文数学课堂教学以缩短小学学制',
      '鼓励所有农村小学生立刻辍学外出打工',
      '阻止外出务工父母在春节期间返回家乡',
    ],
    rationale: 'When rural parents migrate to cities for work, leaving children (留守儿童, liúshǒu értóng) with grandparents, school video rooms help sustain regular parent-child emotional communication across the urban-rural divide.',
    wrongReasons: [
      'Weekend video rooms supplement family emotional care rather than replacing core weekday school instruction.',
      'School support programs encourage children to stay in school and thrive rather than dropping out to work.',
      'Regular video calls strengthen family bonds and anticipation for Lunar New Year homecomings rather than blocking them.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '社区公告称：“针对辖区高龄独居老人，志愿者将每周上门两次，协助采购米面蔬菜并测量血压。”从这则公告可以看出当地养老工作的特点是？',
    answer: '贴近生活需求并结合邻里互助关怀',
    distractors: [
      '只面向高收入退休人群收取昂贵服务费',
      '要求独居老人每天步行十公里前往医院',
      '用全自动机器人彻底取代所有社区志愿者',
    ],
    rationale: 'Twice-weekly home visits by volunteers for groceries and blood-pressure checks (上门服务) demonstrate practical, community-centered neighborhood mutual aid (邻里互助) tailored to elderly residents\' daily health needs.',
    wrongReasons: [
      'Volunteer community visits specifically assist vulnerable solo elders rather than charging steep fees to wealthy retirees.',
      'Bringing groceries and blood-pressure checks directly to the home saves frail seniors from exhausting long walks.',
      'The notice explicitly relies on human neighborhood volunteers rather than replacing them with fully automated robots.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '文章写道：“随着‘银发浪潮’的到来，如何让老年人老有所养、老有所乐，成为全社会关注的重点。”句中“老有所乐”强调老年生活应该具备什么？',
    answer: '丰富的精神文化生活与身心愉悦感',
    distractors: [
      '必须继续从事高强度体力劳动直到九十岁',
      '只能待在室内看电视而不必结交新朋友',
      '把全部退休金捐给当地音乐厅修建舞台',
    ],
    rationale: 'Paired with 老有所养 (well cared for materially), 老有所乐 (lǎo yǒu suǒ lè) emphasizes joy, cultural hobbies, friendships, and emotional fulfillment in senior life—such as choir, calligraphy, and park clubs.',
    wrongReasons: [
      '老有所乐 celebrates joyful leisure and fulfillment in retirement rather than exhausting manual labor at age ninety.',
      'Staying isolated indoors contradicts the vibrant community joy and social connection implied by 老有所乐.',
      'The phrase refers to seniors\' personal happiness and enrichment rather than donating pensions to concert halls.',
    ],
  },

  // Topic 1.3 (6 items): Traditional Festivals & Family Rituals
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中秋节（农历八月十五）夜晚，中国家庭常常围坐院子或阳台上“赏月、吃月饼”。圆形的月饼和满月共同象征什么？',
    answer: '家庭团圆美满与亲人彼此思念',
    distractors: [
      '冬季农闲时节庆祝冰雪运动比赛开幕',
      '提醒人们准备春季播种所需的农具种子',
      '纪念古代科举考试结束后的放榜仪式',
    ],
    rationale: 'On Mid-Autumn Festival (中秋节, Zhōngqiūjié, 15th day of the 8th lunar month), the round full moon (满月) and round mooncakes (月饼, yuèbǐng) symbolize family wholeness and reunion (团圆, tuányuán).',
    wrongReasons: [
      'Mid-Autumn occurs during the crisp autumn harvest rather than marking winter snow sports competitions.',
      'Spring planting occurs months earlier in spring rather than at the autumn harvest moon festival.',
      'While poets wrote about the autumn moon, Mid-Autumn\'s core family symbol is reunion rather than imperial exam results.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '端午节（农历五月初五）除了包粽子、挂艾草，各地还会举行热闹的“赛龙舟”。这些传统习俗最广为流传的历史纪念对象是谁？',
    answer: '战国时期的爱国诗人屈原',
    distractors: [
      '唐代著名的浪漫主义诗人李白',
      '明代率领船队远航西洋的郑和',
      '东汉时期改进造纸术的蔡伦',
    ],
    rationale: 'Dragon Boat Festival (端午节, Duānwǔjié) commemorates the Warring States patriotic poet Qu Yuan (屈原, Qū Yuán) through dragon-boat races (赛龙舟), sticky-rice dumplings (粽子), and mugwort sprigs (艾草) for summer wellness.',
    wrongReasons: [
      'Li Bai was a Tang dynasty poet celebrated for verse like 静夜思 rather than the historical origin of Dragon Boat Festival.',
      'Zheng He led Ming dynasty maritime expeditions centuries after Dragon Boat customs were already established.',
      'Cai Lun is celebrated for papermaking during the Eastern Han dynasty, unrelated to zongzi and dragon boats.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '清明节期间，许多中国家庭先去墓园献花祭祖（扫墓），下午则带孩子到郊外公园欣赏春花（踏青）。这两种活动并存体现了中国人怎样的生命观？',
    answer: '缅怀先人与珍惜当下春光生机并重',
    distractors: [
      '彻底忘记家族历史只关注商业旅游消费',
      '规定清明节当天严禁任何户外散步活动',
      '把清明节当作庆祝丰收的秋季传统节日',
    ],
    rationale: 'Qingming Festival (清明节, Qīngmíngjié) unites solemn remembrance of ancestors (扫墓, sǎomù) with joyful appreciation of spring renewal outdoors (踏青, tàqīng)—honoring roots while embracing life\'s vitality.',
    wrongReasons: [
      'Visiting ancestral memorials with flowers specifically honors family history rather than forgetting heritage.',
      'Spring outings (踏青) are a beloved traditional outdoor part of Qingming rather than a prohibited activity.',
      'Qingming falls in early April during spring renewal, whereas Mid-Autumn celebrates the autumn harvest.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '过春节时，北方人家年夜饭常一起包饺子，南方许多地区则会吃年糕或汤圆。这一南北差异说明了什么？',
    answer: '相同团圆主题下呈现丰富的地域风俗',
    distractors: [
      '南方地区从不庆祝农历新年或贴春联',
      '北方人不喜欢吃任何用大米制作的食物',
      '中国各地在春节日期上相差整整三个月',
    ],
    rationale: 'Northern 饺子 (jiǎozi, dumplings shaped like ingots) and southern 年糕 (niángāo, rice cakes for rising prosperity) or 汤圆 (tāngyuán, sweet round balls) express the SAME Spring Festival reunion theme through diverse regional foodways.',
    wrongReasons: [
      'Southern China celebrates Lunar New Year enthusiastically with spring couplets, flower markets, and family banquets.',
      'Northern Chinese cuisine includes rice alongside wheat staples; dumplings are simply the iconic northern holiday tradition.',
      'All regions following the traditional lunar calendar celebrate Spring Festival on the exact same Lunar New Year\'s Day.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '如今许多年轻人过年时既会帮长辈贴纸质春联，也会在家庭微信群里发“电子红包”互动抢祝福。这一现象反映出传统节日的什么特点？',
    answer: '在保留核心祝福的同时融入数字时代',
    distractors: [
      '纸质春联已被所有家庭完全淘汰停用',
      '微信红包使亲友之间彻底停止语言问候',
      '老年人因讨厌科技而退出所有家庭群聊',
    ],
    rationale: 'Combining physical red spring couplets (春联, chūnlián) with playful WeChat digital red envelopes (电子红包) illustrates how Chinese festivals evolve creatively while preserving festive wishes and family closeness.',
    wrongReasons: [
      'The passage explicitly notes young people still help elders hang traditional paper spring couplets.',
      'Sending playful digital red envelopes inside family group chats sparks lively greetings rather than silencing conversation.',
      'Many elders happily join family holiday group chats to exchange blessings and photos with relatives far away.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '春节时许多家庭会把红色的“福”字倒着贴在大门或屋内墙上，这运用了汉语中哪一种巧妙的双关表达？',
    answer: '“福倒了”与“福到了”读音完全相同',
    distractors: [
      '倒着贴可以防止红纸在冬风中轻易脱落',
      '古代印刷技术无法把“福”字正着印出来',
      '因为“福”字在简体中文里原本就倒着写',
    ],
    rationale: 'Hanging the character 福 (fú, good fortune) upside down plays on the exact homophone 倒 (dào, inverted) = 到 (dào, arrived), turning "fortune upside down" into the auspicious wish "fortune has arrived!" (福到了).',
    wrongReasons: [
      'Orientation does not alter glue strength against winter wind; the practice is purely a joyful linguistic pun.',
      'Traditional woodblock printing printed upright characters cleanly for centuries; inverting 福 is deliberate wordplay.',
      'In both Simplified and Traditional Chinese scripts, 福 is always written upright except for this festive pun.',
    ],
  },

  // Topic 1.4 (6 items): Neighborhood Communities (社区), Volunteering & Mutual Aid
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '校园布告栏写道：“本周六上午九点，学生志愿者协会将在东湖社区开展‘旧书漂流与免费理发’公益活动，欢迎高一、高二同学扫码报名。”这则通知的主要目的是？',
    answer: '招募高中生参加周末社区公益志愿活动',
    distractors: [
      '通知全校学生下周一提前放假一周时间',
      '高价拍卖学校图书馆收藏的珍贵古籍书',
      '要求东湖社区居民付费参加理发师考试',
    ],
    rationale: 'The campus notice invites 10th- and 11th-grade students to scan and sign up (扫码报名) for a Saturday student volunteer club (志愿者协会, zhìyuànzhě xiéhuì) book-exchange and free-haircut service event.',
    wrongReasons: [
      'The notice announces a Saturday morning volunteer activity rather than canceling classes for a week-long break.',
      '旧书漂流 means a free community book-sharing exchange rather than a pricey rare-book auction.',
      'The event offers free haircuts to community residents rather than charging them for licensing examinations.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一位参与博物馆志愿讲解的高中生分享道：“给小朋友讲青铜器历史时，我不仅加深了自己的历史知识，而且克服了在众人面前紧张的毛病。”这段体会说明志愿服务的什么价值？',
    answer: '在回馈社区的同时促进个人能力成长',
    distractors: [
      '志愿服务必须领取高额时薪才值得坚持',
      '博物馆只允许历史专业教授担任讲解员',
      '做志愿者会占用全部睡眠导致成绩大幅下降',
    ],
    rationale: 'Using 不仅...而且... ("not only...but also..."), the student highlights how museum volunteering (志愿讲解) benefits visitors while simultaneously deepening historical knowledge and building public-speaking confidence.',
    wrongReasons: [
      'Volunteering (志愿服务) is unpaid civic contribution valued for service and personal growth rather than high wages.',
      'The passage itself features a high school student serving successfully as a museum docent alongside staff.',
      'The student expresses enthusiastic personal growth rather than complaining about lost sleep or falling grades.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '社区微信群里，张先生发消息问谁家有备用的儿童退烧贴，不到五分钟就有三位邻居回复愿意免费送到门卫室。这一场景印证了哪句中国俗语？',
    answer: '远亲不如近邻',
    distractors: [
      '画蛇添足，多此一举',
      '井底之蛙，见识短浅',
      '对牛弹琴，白费口舌',
    ],
    rationale: '远亲不如近邻 (yuǎnqīn bùrú jìnlín, "a nearby neighbor is better than a distant relative") captures immediate neighborhood mutual aid—three neighbors promptly sharing fever patches via a residential WeChat group.',
    wrongReasons: [
      '画蛇添足 means ruining something with unnecessary extras, which does not describe warm neighborly generosity.',
      '井底之蛙 criticizes narrow-mindedness rather than celebrating quick community solidarity during an urgent family need.',
      '对牛弹琴 refers to speaking to someone who cannot understand, unrelated to helpful neighbors responding in five minutes.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '某城市社区建立了“时间银行”互助机制：年轻志愿者陪老人聊天或买菜一小时，就能存入一小时公益时长，将来自己年老时可兑换同等照护服务。这项机制的创意在于？',
    answer: '鼓励跨代互助并形成可持续志愿循环',
    distractors: [
      '把居民存款换成黄金保存在社区地下室',
      '规定只有银行职员才能申请社区志愿卡',
      '限制年轻人在六十岁之前不能参与公益',
    ],
    rationale: 'A community "time bank" (时间银行, shíjiān yínháng) lets younger volunteers bank service hours caring for seniors today and redeem future care later, fostering sustainable intergenerational mutual aid.',
    wrongReasons: [
      'Time banks record volunteer service hours rather than storing physical gold bars in neighborhood basements.',
      'Any community volunteer—not just professional bankers—can participate in earning and banking service hours.',
      'The program specifically encourages young adults to volunteer right now rather than waiting until age sixty.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '大学社团发起“银龄数字课堂”，每周六在社区活动室一对一教老人辨别电信诈骗、使用公交码。社团负责人最可能在宣传海报上强调什么？',
    answer: '耐心手把手教学，守护长辈数字安全',
    distractors: [
      '课程只讲英文编程代码且拒绝老人提问',
      '每位参加老人必须先购买最新款高价平板',
      '活动仅限线上直播，不设任何现场指导',
    ],
    rationale: 'One-on-one Saturday workshops teaching anti-scam awareness (辨别电信诈骗) and transit QR codes emphasize patient, hands-on guidance protecting older residents\' digital confidence and safety.',
    wrongReasons: [
      'Teaching elders anti-scam and bus-code skills requires clear everyday Chinese rather than English coding jargon.',
      'Community volunteer clinics help seniors use their own existing phones rather than requiring expensive new tablets.',
      'The club specifically meets in-person at the neighborhood activity room for one-on-one help rather than online-only streams.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '短评写道：“社区图书馆不仅借书免费，而且每周举办亲子绘本故事会，成了附近居民名副其实的‘第二客厅’。”作者把图书馆比作“第二客厅”意在说明？',
    answer: '它温馨亲切，是居民常去的公共空间',
    distractors: [
      '图书馆里摆满床铺供游客免费过夜住宿',
      '只有住在同一栋楼的亲戚才能办理借书证',
      '社区决定拆掉居民家里原本的客厅沙发',
    ],
    rationale: 'Calling the community library a "second living room" (第二客厅, dì-èr kètīng) highlights its warm, welcoming role as an everyday neighborhood gathering hub for reading and parent-child storytelling.',
    wrongReasons: [
      'The metaphor conveys social warmth and community hospitality rather than turning a library into a free hotel.',
      'Community libraries welcome all local residents rather than restricting library cards to one apartment\'s relatives.',
      'No residential furniture is being removed; the metaphor praises how comfortable and inviting the public space feels.',
    ],
  },

  // Topic 1.5 (6 items): Education Expectations, Parenting Styles & Generational Dialogue
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在家庭讨论中，许多中国父母常引用“望子成龙，望女成凤”来解释自己对孩子学业的重视。这句话主要反映父母怎样的心愿？',
    answer: '期盼子女学业有成、将来有所作为',
    distractors: [
      '希望孩子放弃现代科学去研究古代神话',
      '要求子女长大后必须成为动物园饲养员',
      '反对孩子参加任何体育锻炼或艺术活动',
    ],
    rationale: 'The classic expression 望子成龙，望女成凤 (wàng zǐ chéng lóng, wàng nǚ chéng fèng, hoping sons become dragons and daughters phoenixes) reflects parents\' earnest hope that their children flourish and achieve fulfilling futures.',
    wrongReasons: [
      'Dragons and phoenixes are auspicious cultural metaphors for excellence rather than literal advice to study mythology.',
      'The idiom symbolizes broad personal accomplishment rather than steering children specifically into zookeeper careers.',
      'Hoping children succeed does not inherently oppose sports or arts—modern parents increasingly value holistic growth.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '高中生小雅想在大学申请工业设计专业，但父亲希望她学金融。小雅没有争吵，而是整理了设计行业前景和优秀作品集与父亲长谈，最终获得了父亲支持。小雅化解分歧的关键是？',
    answer: '用理性资料与诚恳沟通赢得长辈理解',
    distractors: [
      '背着父母偷偷修改志愿而不告知家人',
      '彻底放弃个人兴趣盲从父亲最初安排',
      '请同学代替自己给父亲发一封责备短信',
    ],
    rationale: 'Rather than arguing or hiding her choice, Xiaoya prepared industry data and her portfolio for an honest, respectful conversation (诚恳沟通), modeling constructive intergenerational dialogue in Chinese families.',
    wrongReasons: [
      'She sat down openly with her father to share information rather than secretly changing her application behind his back.',
      'She earned support for her industrial-design goal rather than surrendering her passion without discussion.',
      'She spoke directly and thoughtfully with her father rather than having a classmate send an accusatory text.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '一篇育儿专栏建议家长：“与其一味拿孩子和‘别人家的孩子’作比较，不如多肯定孩子每天的点滴进步。”作者最支持哪一种家庭教育方式？',
    answer: '以鼓励和关注个体成长代替盲目攀比',
    distractors: [
      '每天把邻居家孩子的满分试卷贴在客厅',
      '彻底取消孩子在学校的所有考试和作业',
      '只奖励考第一名的学生而忽视其他努力',
    ],
    rationale: 'Using 与其 A，不如 B ("rather than A, better to B"), the parenting columnist clearly advises affirming each child\'s daily progress instead of discouraging comparisons with the proverbial "other family\'s child" (别人家的孩子).',
    wrongReasons: [
      'Posting a neighbor\'s perfect exam is the exact unhelpful comparison (攀比) that the columnist advises avoiding.',
      'Encouraging daily progress inside families does not call for abolishing all school assessments or homework.',
      'Praising steady individual growth supports every learner\'s effort rather than rewarding solely first-place ranks.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '近年来许多中小学推行“家校共育”，定期举办家长开放日和心理健康讲座。这项做法体现了哪种现代教育共识？',
    answer: '家庭理解与学校引导协力促进全面发展',
    distractors: [
      '家长必须每天坐在教室里替孩子记笔记',
      '学校把所有学科教学任务完全推给家长',
      '心理健康只与大学生有关，高中生不需要',
    ],
    rationale: '家校共育 (jiā-xiào gòngyù, home-school partnership) unites parental warmth and school guidance through open days and mental-health workshops to nurture holistic student development (全面发展).',
    wrongReasons: [
      'Open-house days invite periodic partnership rather than having parents sit in class taking notes every day.',
      'Collaborative home-school programs share communication rather than shifting classroom instruction entirely onto parents.',
      'Hosting mental-health seminars specifically for primary and secondary families proves emotional wellness matters at every age.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '一位父亲在播客中反思：“我小时候很少听父母夸奖，以前也总习惯挑女儿的毛病；后来我学会先听她把话说完，我们俩的代沟明显小多了。”这位父亲改变了什么？',
    answer: '从习惯批评转向耐心倾听与积极沟通',
    distractors: [
      '从此不再过问女儿的学习生活和情绪变化',
      '要求女儿每天写两千字检讨书汇报日常',
      '把女儿送去寄宿学校以彻底避免亲子对话',
    ],
    rationale: 'Reflecting on traditional restrained parenting, the father consciously shifted from fault-finding (挑毛病) to attentive listening (先听她说完), visibly narrowing the generation gap (代沟, dàigōu).',
    wrongReasons: [
      'Listening attentively deepens parental engagement rather than withdrawing from his daughter\'s life and feelings.',
      'Moving away from constant criticism is the exact opposite of assigning daily two-thousand-character self-critiques.',
      'He improved direct face-to-face communication at home rather than sending his daughter away to avoid talking.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '句子“家长既要关注孩子的学业成绩，也要尊重他们的兴趣爱好与心理压力”中，使用“既……也……”起到了什么表达效果？',
    answer: '强调学业关心与身心尊重两者缺一不可',
    distractors: [
      '表示学业成绩与兴趣爱好绝对互相排斥',
      '说明家长只需二选一，不必同时兼顾',
      '暗示心理压力只会出现在小学低年级',
    ],
    rationale: 'The parallel correlative frame 既...也/又... ("both...and...") links academic support and emotional/hobby respect as equally essential, complementary pillars of healthy parenting.',
    wrongReasons: [
      '既...也... unites two compatible priorities rather than presenting academics and hobbies as mutually exclusive rivals.',
      'Unlike 或者...或者... ("either...or..."), 既...也... insists that BOTH dimensions deserve balanced attention.',
      'Nothing in the sentence restricts emotional stress solely to early elementary grades.',
    ],
  },

  // Topic 1.6 (6 items): Polite Forms of Address (您/你), Kinship Terms & Register
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '你在中文夏令营认识了一位热情的中国寄宿家庭妈妈，姓周。平时见面时怎么称呼她最自然、最有礼貌？',
    answer: '周阿姨',
    distractors: [
      '老周',
      '喂，妈妈',
      '周小姐姐',
    ],
    rationale: 'Addressing a host mother or friend\'s mother as Surname + 阿姨 (周阿姨, Zhōu āyí, "Auntie Zhou") combines genuine warmth with respectful generational politeness in Chinese social etiquette.',
    wrongReasons: [
      '老周 is a casual peer nickname used among close adult colleagues, disrespectful from a teen to a host mother.',
      'Calling out 喂 is abrupt and impolite, and calling a brief host mother bare 妈妈 without invitation feels unnatural.',
      '小姐姐 is informal youth internet slang for young women peers, unsuitable for a host mother.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '如果你需要给三位曾帮助过你的中文老师群发一封感谢邮件，开头的复数敬称应怎么写最规范？',
    answer: '尊敬的各位老师：大家好！',
    distractors: [
      '喂！你们三个老师最近忙不忙？',
      '亲爱的同学们，感谢你们的课堂指导。',
      '尊敬的各位同学：麻烦立刻回复我。',
    ],
    rationale: 'Standard formal Chinese avoids «您们» and uses 各位 (gèwèi, distinguished/all) paired with a polite greeting such as 尊敬的各位老师：大家好！(or 各位老师，您辛苦了 / 你们好).',
    wrongReasons: [
      'Opening with 喂 and 你们三个 is markedly rude and inappropriate when thanking teachers formally.',
      'Addressing teachers as 同学们 ("classmates/students") misidentifies the recipients\' role completely.',
      'Calling teachers 同学们 and issuing a blunt demand («麻烦立刻回复») violates formal email register.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '学校中文俱乐部的陈老师邀请你周六参加迎新活动，但你那天正好要参加外婆的八十大寿。哪一句回复最得体委婉？',
    answer: '真不好意思陈老师，周六外婆大寿参加不了，祝顺利！',
    distractors: [
      '不行，我周六不想去，你自己找别人吧。',
      '我没空！以后周末别再给我发活动邀请了。',
      '外婆过生日比你们俱乐部的无聊活动重要得多。',
    ],
    rationale: 'A tactful Chinese refusal (委婉拒绝) opens with a polite apology (真不好意思), offers a sincere concrete reason (外婆八十大寿), expresses regret, and closes with warm good wishes (祝活动圆满成功).',
    wrongReasons: [
      'Saying 不行 and telling a teacher to find someone else bluntly violates respectful student-teacher etiquette.',
      'Commanding a teacher not to send weekend invitations is hostile and harms interpersonal harmony (面子).',
      'Calling the club event boring («无聊活动») insults the teacher\'s effort and fails pragmatic appropriateness.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在正式回复电子邮件结尾处，哪一组祝颂语最适合写给大学招生办或文化机构负责人？',
    answer: '期待您的回复！祝您工作顺利！',
    distractors: [
      '拜拜啦，有空一起打游戏去吧！',
      '就这样吧，没别的事我就先关电脑了。',
      '记得今天晚上十二点前一定给我回信！',
    ],
    rationale: 'Closing with 期待您的回复！祝您工作顺利！(Looking forward to your reply! Wishing you smooth work!) maintains formal 您 register and courteous warmth expected in AP Chinese Email Responses.',
    wrongReasons: [
      'Saying bye-bye and inviting an admissions officer to play video games uses inappropriate casual peer slang.',
      'Ending abruptly with «就这样吧» ("that\'s it") sounds dismissive and lacks a standard polite closing.',
      'Setting a midnight deadline with an exclamation mark sounds demanding rather than respectfully courteous.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在问路或向陌生店员询问商品位置时，在问题前面加上“请问”或“打扰一下”起到什么交际作用？',
    answer: '礼貌引起对方注意并展现尊重态度',
    distractors: [
      '表示说话人即将提出正式书面投诉',
      '说明提问者与店员是多年老同学关系',
      '告诉对方这个问题不需要回答直接离开',
    ],
    rationale: 'Opening with 请问 (qǐngwèn, "may I ask") or 打扰一下 (dǎrǎo yíxià, "excuse me for troubling you") softens requests politely and demonstrates refined everyday Chinese communicative competence.',
    wrongReasons: [
      '请问 and 打扰一下 signal polite everyday inquiry rather than an angry formal written complaint.',
      'Close old classmates typically greet informally rather than using stranger-courtesy phrases like 打扰一下.',
      'Polite prefaces invite helpful assistance rather than telling the listener to walk away unanswered.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '对比两句表达：①“请你帮我检查一下作文。” ②“王老师，麻烦您抽空帮我看看这篇作文，非常感谢！”第二句比第一句更适合发给老师的主要原因是？',
    answer: '用了尊称“您”与委婉客套语“麻烦、抽空”',
    distractors: [
      '因为第一句语法完全错误，母语者听不懂',
      '因为老师从来不看学生用“作文”一词写的信',
      '因为第二句故意省略了老师的姓氏与称呼',
    ],
    rationale: 'Sentence ② elevates pragmatic register via Surname + 老师, polite pronoun 您, and considerate phrasing 麻烦您抽空 ("trouble you to spare a moment"), respecting the teacher\'s time and status.',
    wrongReasons: [
      'Sentence ① is grammatically valid Chinese, simply far better suited to a peer classmate than a teacher.',
      '作文 (essay/composition) is a completely standard everyday academic word used by teachers and students alike.',
      'Sentence ② explicitly INCLUDES the teacher\'s surname and title («王老师») right at the start.',
    ],
  },

  // ===================== UNIT 2: LANGUAGE & CULTURE ON IDENTITY (37 items) =====================
  // Topic 2.1 (7 items): Putonghua, Regional Dialects & Heritage Identity
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '报道提到：“广州地铁列车报站依次使用普通话、粤语和英语，既方便外地旅客，也让本地市民感到亲切。”这体现了当地怎样的语言生态？',
    answer: '通用语、地方方言与国际语言和谐共存',
    distractors: [
      '广州地铁计划在下月全面取消普通话报站',
      '粤语和普通话的发音与声调完全一模一样',
      '外地旅客必须先通过粤语考试才能乘地铁',
    ],
    rationale: 'Trilingual Guangzhou metro announcements (Putonghua + Cantonese 粤语 + English) exemplify balanced multilingualism—ensuring nationwide and international accessibility while honoring beloved regional heritage.',
    wrongReasons: [
      'The report explicitly lists Putonghua FIRST among the three languages broadcast on every train.',
      'Cantonese (粤语) has distinct phonology and more tones than Putonghua, which is why both announcements matter.',
      'Including Putonghua and English specifically welcomes non-Cantonese visitors with zero dialect barrier.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '为什么说不同地区的汉语方言（如广东话与上海话）口头交流可能彼此听不懂，但双方阅读同一份中文报纸却几乎没有障碍？',
    answer: '共同使用的汉字体系承载着统一词义',
    distractors: [
      '因为中国所有报纸都只用纯英文印刷出版',
      '因为广东话和上海话其实都没有口语词汇',
      '因为全国只有北京一座城市允许发行报纸',
    ],
    rationale: 'Because Chinese characters (汉字, Hànzì) map primarily to shared morphemes/meanings rather than strictly regional pronunciation, written Standard Chinese unites speakers across mutually unintelligible spoken 方言.',
    wrongReasons: [
      'Chinese newspapers are published primarily in Chinese characters rather than solely in English.',
      'Both Cantonese (粤语) and Shanghainese (吴语) possess rich spoken vocabularies, idioms, and regional opera traditions.',
      'Major newspapers are published across provinces nationwide, all sharing standard written Chinese script.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '“出租车”在北京常称“出租车”，在台北常称“计程车”，在香港常称“的士”。这种词汇差异反映了华语世界的什么现象？',
    answer: '同一语言在不同地域形成了多元词汇特色',
    distractors: [
      '三个城市的居民完全无法理解彼此的交通概念',
      '北京、台北和香港之间不存在任何文化交流',
      '其中有两个城市已经停止使用任何公共汽车',
    ],
    rationale: 'Regional synonyms—出租车 (chūzūchē), 计程车 (jìchéngchē), and 的士 (dīshì, phonetic borrowing from "taxi")—highlight the lively pluricentric richness of Chinese across mainland China, Taiwan, and Hong Kong.',
    wrongReasons: [
      'Speakers across all three cities share the same core language and quickly recognize regional transit vocabulary.',
      'Media, literature, cuisine, and travel foster extensive cultural exchange across all Chinese-speaking communities.',
      'Different local words for taxis have nothing to do with halting municipal bus systems.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '苏州几所小学开设了“吴语童谣兴趣班”，邀请非遗传承人教孩子们唱苏州评弹小调。学校开展这项课程最主要出于什么考虑？',
    answer: '在推广普通话的同时保护地方方言文化',
    distractors: [
      '要求小学生在语文考试中停止使用普通话',
      '把所有数学和科学课改成评弹演唱比赛',
      '禁止外地转学来的孩子进入当地小学读书',
    ],
    rationale: 'Offering Suzhou Wu-dialect (吴语) nursery rhyme clubs preserves local intangible heritage (苏州评弹) and emotional roots alongside standard Putonghua instruction in regular classes.',
    wrongReasons: [
      'Elective dialect clubs complement standard Putonghua schooling rather than banning Putonghua from language exams.',
      'An after-school interest club (兴趣班) leaves core math and science curriculum completely intact.',
      'Heritage dialect clubs welcome curious students to learn local culture rather than excluding newcomers.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '一位在海外长大的年轻人说：“每次听到外婆用闽南语喊我小名，我心里就特别温暖，仿佛一下子回到了童年。”这段话说明方言对个人认同具有什么作用？',
    answer: '承载家族记忆与深厚的情感归属感',
    distractors: [
      '阻碍年轻人学习标准普通话或其他外语',
      '只适合用来编写正式国际贸易法律合同',
      '证明只有闽南语才能够表达家庭温暖情感',
    ],
    rationale: 'Hearing a grandmother call a childhood nickname in Hokkien/Minnan (闽南语) shows how heritage dialects anchor intimate family memory and personal belonging across generations and borders.',
    wrongReasons: [
      'Growing up with a heritage dialect enriches multilingual competence rather than blocking Putonghua or other languages.',
      'Formal international contracts use standard written language, while dialects shine in intimate family identity.',
      'Every regional dialect and language carries family warmth; Minnan is simply this speaker\'s personal heritage.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在新加坡和马来西亚的华人社区，日常通用汉语通常被称为“华语”，而在台湾常称“国语”，在中国大陆称“普通话”。它们之间最准确的关系是？',
    answer: '核心语法相通而带本地口音词汇特色',
    distractors: [
      '属于三种彼此毫无历史关联的独立语系',
      '只有在中国大陆才使用汉字书写中文句子',
      '彼此之间必须依靠翻译软件才能读懂邮件',
    ],
    rationale: '普通话 (Pǔtōnghuà), 国语 (Guóyǔ), and 华语 (Huáyǔ) are regional standards of Mandarin Chinese sharing core grammar and mutual intelligibility while reflecting local accent and lexical flavor.',
    wrongReasons: [
      'All three are regional varieties of Mandarin Chinese belonging to the exact same Sinitic language family.',
      'Chinese characters (Simplified or Traditional) are used across mainland China, Taiwan, Singapore, and Malaysia.',
      'Speakers of Putonghua, Guoyu, and Huayu read one another\'s emails directly without needing translation software.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '语言学者指出：“方言是活态的文化博物馆，一旦年轻一代不再开口说，许多生动的俚语和曲艺就会随之消逝。”学者把方言比作“活态的文化博物馆”意在强调？',
    answer: '方言需要在日常代际使用中鲜活传承',
    distractors: [
      '方言只应封存在玻璃展柜里供人静音观看',
      '所有博物馆都必须停止展出瓷器和青铜器',
      '年轻人应当完全停止学习外语以保护方言',
    ],
    rationale: 'Calling dialects a "living cultural museum" (活态的文化博物馆) stresses that regional idioms and folk arts survive only through active everyday speech across younger generations—not static archives alone.',
    wrongReasons: [
      'The word 活态 ("living/dynamic") explicitly contrasts spoken vitality with static objects sealed behind glass.',
      'The metaphor describes language preservation and has nothing to do with removing ceramics from physical museums.',
      'Preserving heritage dialects coexists smoothly with learning Putonghua and global languages rather than forbidding them.',
    ],
  },

  // Topic 2.2 (6 items): Simplified vs. Traditional Characters, Pinyin & Character Etymology
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '观察汉字“语、说、读、请、谢”，它们共同的左侧偏旁“讠”（言字旁）提示这些字的词义大多与什么相关？',
    answer: '语言表达、说话或人际交流行为',
    distractors: [
      '金属冶炼、工具制造或矿产开采',
      '江河湖海、降雨气候或液体流动',
      '花草树木、农业种植或森林植物',
    ],
    rationale: 'The speech radical 讠 (言字旁, simplified from 言 yán) marks semantic domains of speech, language, reading, and courteous verbal interaction across 形声字 (phono-semantic characters).',
    wrongReasons: [
      'Metal and tools are signaled by the metal radical 钅 (as in 铁 iron, 银 silver), not the speech radical 讠.',
      'Water and liquids are signaled by the water radical 氵 (as in 河, 海, 洗), not 讠.',
      'Plants and vegetation are signaled by the grass radical 艹 (as in 花, 茶, 草) or wood radical 木.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '20世纪50年代中国大陆推行“简体字”改革，将部分笔画繁多的汉字（如“學→学”“書→书”）简化。这项改革最初最核心的社会目标是？',
    answer: '降低识字书写门槛，提高全民扫盲率',
    distractors: [
      '让外国游客完全无法看懂中国古典书籍',
      '在十年内用拉丁字母彻底废除所有汉字',
      '规定台湾和香港地区立即停止出版书籍',
    ],
    rationale: 'Standardizing Simplified characters (简体字, jiǎntǐzì) reduced stroke counts on high-frequency characters to accelerate nationwide literacy and primary education (提高识字率) in the 1950s.',
    wrongReasons: [
      'Simplification aimed to make reading and writing easier for domestic citizens rather than blocking foreign readers.',
      'Pinyin was created as a phonetic learning and input aid rather than abolishing Chinese characters.',
      'Taiwan, Hong Kong, and Macau continued publishing richly in Traditional characters (繁体字) independently.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '汉字“明”（日+月）表示明亮，“休”（人+木，人靠着树）表示休息。这类把两个表意部件合在一起产生新意义的造字法称为什么？',
    answer: '会意字（组合部件意义构成新词义）',
    distractors: [
      '纯外来英文词汇的直接拼音字母音译',
      '完全没有任何意义线索的随机笔画组合',
      '专指现代网络聊天中发明的表情符号',
    ],
    rationale: 'Compound ideographs—会意字 (huìyìzì)—combine two meaningful components to express a new concept: 明 (sun 日 + moon 月 = bright) and 休 (person 亻 resting beside tree 木 = rest).',
    wrongReasons: [
      '明 and 休 are classical Chinese characters over two millennia old, completely unrelated to English transliterations.',
      'Both characters showcase transparent logical imagery rather than arbitrary strokes lacking meaning clues.',
      'Classical 会意字 belong to ancient Chinese etymology rather than contemporary digital chat emojis.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '汉语拼音（Pīnyīn）在当代中国教育和日常生活中的主要用途包括哪些？',
    answer: '辅助标音识字、推广普通话与电脑打字',
    distractors: [
      '完全替代汉字成为所有正式法律条文文字',
      '专门用于记录中国古代青铜器上的甲骨文',
      '在高速公路上取代所有数字公里数标志',
    ],
    rationale: 'Hanyu Pinyin (汉语拼音) serves three vital daily roles: helping children and learners pronounce characters accurately, teaching standard Putonghua tones, and typing Hanzi quickly on phones and computers.',
    wrongReasons: [
      'Official laws, newspapers, and books remain written in Chinese characters rather than solely in Pinyin.',
      'Oracle-bone inscriptions (甲骨文) are ancient logographic scripts studied archaeologically, not written in modern Pinyin.',
      'Highway distances continue to use Arabic numerals paired with Chinese characters (公里) rather than Pinyin.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一项研究指出，现代人习惯用手机拼音输入法打字，容易出现“提笔忘字”现象。以下哪项活动最有助于缓解这一问题？',
    answer: '日常保持手写笔记或练习硬笔毛笔书法',
    distractors: [
      '每天把手机输入法全部切换成语音转文字',
      '在学校语文课上永久取消手写汉字练习',
      '完全停止阅读任何中文报纸或纸质图书',
    ],
    rationale: '提笔忘字 (tíbǐ wàngzì, "picking up a pen and forgetting how to write a character") arises from heavy Pinyin typing; regular handwriting notes and calligraphy (书法) directly reinforce character stroke memory.',
    wrongReasons: [
      'Switching exclusively to voice-to-text reduces handwriting practice even further rather than improving stroke recall.',
      'Canceling classroom handwriting practice would worsen character amnesia instead of alleviating it.',
      'Reading Chinese print supports character recognition; stopping reading would harm literacy rather than help.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在汉字“妈、吗、码、骂”中，右侧“马”（mǎ）主要提示读音相近，左侧偏旁“女、口、石”提示不同词义类别。这种占比超过80%的造字结构是？',
    answer: '形声字（形旁表意、声旁表音）',
    distractors: [
      '纯粹摹写物体外形轮廓的象形字',
      '由四个独立词组压缩而成的古代成语',
      '仅用于标注声调高低的拉丁拼音符号',
    ],
    rationale: 'Phono-semantic compounds—形声字 (xíngshēngzì)—pair a semantic radical (形旁: 女 female, 口 mouth, 石 stone) with a phonetic cue (声旁: 马), accounting for over 80% of Chinese characters.',
    wrongReasons: [
      'Pure pictographs (象形字) like 山 and 日 depict physical outlines without a separate phonetic component.',
      'Four-character idioms (成语) are multi-character phrases rather than single-character structural categories.',
      'Pinyin tone marks are Romanized pronunciation notation rather than internal Chinese character components.',
    ],
  },

  // Topic 2.3 (6 items): Ethnic Diversity (56 Ethnic Groups) & Cultural Preservation
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '内蒙古草原每年夏季举行的“那达慕大会”上，骑手和选手们会展示“男儿三艺”——赛马、摔跤和射箭。这一盛大节日属于哪一民族传统？',
    answer: '蒙古族传统草原文化盛会',
    distractors: [
      '云南热带雨林傣族的春季泼水仪式',
      '江南水乡夏季举办的龙舟竞渡活动',
      '北京胡同冬季举行的冰糖葫芦庙会',
    ],
    rationale: 'Naadam (那达慕, Nàdámù) is the signature summer festival of Mongolian communities (蒙古族) on the Inner Mongolian grasslands, celebrating horsemanship (赛马), wrestling (摔跤), and archery (射箭).',
    wrongReasons: [
      'The Water-Splashing Festival (泼水节) belongs to the Dai people in Yunnan rather than grassland horsemanship.',
      'Dragon-boat racing is associated with southern rivers during Dragon Boat Festival rather than Mongolian Naadam.',
      'Beijing hutong temple fairs feature urban winter snacks rather than grassland wrestling and archery.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '贵州苗族刺绣传承人将传统蝴蝶、枫树图案与现代手提包和围巾结合，产品远销海内外，带动村里五十多位妇女在家门口就业。这项举措实现了什么双赢效果？',
    answer: '既活态传承民族非遗又增加当地居民收入',
    distractors: [
      '把所有古老苗绣纹样改成纯白无图案布料',
      '迫使村里手艺熟练的妇女离开家乡进城打工',
      '禁止年轻设计师学习传统针法与天然染色',
    ],
    rationale: 'Integrating traditional Miao embroidery (苗绣, Miáoxiù) motifs into contemporary bags and scarves preserves intangible cultural heritage (非遗) while generating local employment for village women.',
    wrongReasons: [
      'The project specifically showcases traditional butterfly and maple motifs rather than replacing them with blank fabric.',
      'Creating local studio work allows women to earn income right in their hometown («在家门口就业») rather than leaving.',
      'Modern craft collaborations actively train younger designers in traditional stitching and natural indigo dyeing.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在云南丽江古城，纳西族先民创造的“东巴文”至今仍出现在店招、木雕和文化艺术品中，被称为世界上少有的“活着的象形文字”。这说明了什么？',
    answer: '中国多民族文字与地域文化遗产丰富多元',
    distractors: [
      '中国历史上只存在过汉字一种书写文字',
      '纳西族东巴文已成为全国高考试卷通用文字',
      '丽江古城禁止使用任何普通话或英文标识',
    ],
    rationale: 'The Naxi Dongba pictographic script (纳西族东巴文) in Lijiang, Yunnan illustrates the remarkable linguistic and cultural diversity across China\'s 56 recognized ethnic groups.',
    wrongReasons: [
      'China\'s heritage includes multiple scripts—such as Tibetan, Mongolian, Uyghur, Yi, and Naxi Dongba—alongside Hanzi.',
      'Dongba script is a treasured regional cultural heritage rather than the standard script of the national Gaokao.',
      'Lijiang is an international heritage town displaying Putonghua and English signage alongside Naxi Dongba script.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '新疆的维吾尔族十二木卡姆、西藏的藏戏和广西壮族的三月三歌节，都被列入重要文化遗产名录。保护这些艺术形式的核心意义在于？',
    answer: '守护各民族历史记忆与人类文化多样性',
    distractors: [
      '要求全国五十多个民族统一唱完全一样的歌曲',
      '仅允许游客在收费机场商店里购买录音光盘',
      '用电子合成器彻底淘汰所有传统民族乐器',
    ],
    rationale: 'Safeguarding Uyghur Muqam, Tibetan Opera (藏戏), and Zhuang March 3rd singing festivals (三月三歌节) preserves distinct community histories and vibrant global cultural diversity (文化多样性).',
    wrongReasons: [
      'Intangible heritage protection celebrates each community\'s distinct musical traditions rather than forcing uniformity.',
      'Living traditions are sustained in community festivals, schools, and stages rather than airport CD racks alone.',
      'Heritage preservation prioritizes passing down authentic acoustic instruments and vocal styles across generations.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '一位学生准备做一个关于“中国饮食与地理气候”的文化演讲，以下哪一组地域例子最能体现中国饮食的多元性？',
    answer: '西北羊肉拉面、西南麻辣火锅与广东清淡早茶',
    distractors: [
      '全国各地居民三餐都只吃完全相同的辣味炒面',
      '中国所有省份因为气候一致所以农作物毫无差别',
      '中国传统饮食文化中从来不饮用任何茶叶或汤品',
    ],
    rationale: 'Pairing northwest hand-pulled lamb noodles (西北拉面), southwest spicy hotpot (麻辣火锅), and Cantonese dim sum (早茶) vividly illustrates how geography, climate, and regional heritage diversify Chinese cuisine.',
    wrongReasons: [
      'Regional palates differ dramatically across China rather than eating identical spicy noodles nationwide.',
      'China spans arid steppes, alpine plateaus, temperate plains, and subtropical coasts yielding vastly different crops.',
      'Tea and nourishing soups are central pillars across virtually every regional Chinese culinary tradition.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '新闻常使用简称“非遗”来报道剪纸、昆曲、蜡染等传统技艺。这里的“非遗”是哪一个完整中文术语的简称？',
    answer: '非物质文化遗产',
    distractors: [
      '非常容易遗失的古代金属硬币收藏品',
      '非官方允许进入的野生森林保护区域',
      '非洲与亚洲联合修建的跨海高速铁路',
    ],
    rationale: '非遗 (fēiyí) is the high-frequency standard abbreviation for 非物质文化遗产 (fēiwùzhì wénhuà yíchǎn, Intangible Cultural Heritage)—living crafts, music, festivals, and oral traditions.',
    wrongReasons: [
      'Physical metal coins are tangible material artifacts rather than intangible living artistic practices.',
      'Restricted forest zones relate to wildlife conservation rather than traditional crafts like Kunqu opera or batik.',
      'Transoceanic railway engineering has no connection to the cultural heritage term 非物质文化遗产.',
    ],
  },

  // Topic 2.4 (6 items): Overseas Chinese Communities, Heritage Schools & Bicultural Identity
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '许多北美和欧洲城市的华人社区在周末开设“中文学校”，除教汉语拼音和汉字外，还设有书法、国画和舞狮社团。家长送孩子来这里最主要希望孩子获得什么？',
    answer: '保持母语能力并建立对祖籍文化的认同',
    distractors: [
      '彻底放弃当地主流学校的所有英语课程',
      '在小学阶段就提前考取专业舞狮裁判执照',
      '学会拒绝结交来自其他文化背景的同学',
    ],
    rationale: 'Weekend Chinese heritage schools (周末中文学校) help overseas Chinese (华裔, Huáyì) youth sustain Mandarin literacy while building joyful pride in calligraphy, painting, and festive lion-dance heritage.',
    wrongReasons: [
      'Weekend schools complement Monday–Friday local schooling rather than asking students to drop mainstream English classes.',
      'Lion-dance clubs foster cultural appreciation and teamwork rather than issuing professional referee licenses to children.',
      'Bicultural youth programs build self-confidence that enriches intercultural friendships across diverse school communities.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在美国出生的华裔高中生凯文说：“小时候我不好意思在学校午餐盒里带妈妈包的饺子，但现在我自豪地在国际文化节上教同学们包饺子、写毛笔字。”凯文的心态发生了什么变化？',
    answer: '从在意他人眼光转向自信拥抱双文化身份',
    distractors: [
      '决定以后再也不吃任何中式传统家庭菜肴',
      '因为讨厌学校食堂而拒绝参加国际文化节',
      '认为只有完全放弃美国生活才算热爱中华文化',
    ],
    rationale: 'Kevin\'s journey from lunchbox shyness to proudly leading dumpling-making and calligraphy workshops exemplifies maturing bicultural confidence (双文化认同) among second-generation heritage youth.',
    wrongReasons: [
      'Teaching peers how to wrap dumplings proves renewed pride in Chinese home cooking rather than rejecting it.',
      'Kevin enthusiastically participates in the international festival rather than avoiding campus events.',
      'Sharing Chinese traditions warmly with American classmates celebrates bicultural synthesis rather than rejecting local life.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '海外许多大城市的“唐人街（中国城）”如今不仅是华侨华人采购中式食材和庆祝春节的中心，也举办跨文化美食节和历史导览。这反映出唐人街功能的什么演变？',
    answer: '从早期移民互助聚居地拓展为多元文化桥梁',
    distractors: [
      '只允许会说粤语的居民步行进入街区购物',
      '所有历史牌坊和中文招牌都已被强制拆除',
      '彻底停止经营中餐馆和亚洲生鲜杂货超市',
    ],
    rationale: 'Chinatowns (唐人街, Tángrénjiē) evolved from historic mutual-aid enclaves for early immigrants into vibrant neighborhood hubs connecting Chinese culinary/festive heritage with broader multicultural cities.',
    wrongReasons: [
      'Contemporary Chinatowns welcome diverse residents and visitors of every linguistic background warmly.',
      'Historic archways (牌坊) and bilingual signage remain proud visual landmarks across global Chinatowns.',
      'Traditional restaurants, bakeries, and Asian grocery markets continue to anchor Chinatown community life.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '一位新加坡华裔青年作家用中英双语创作短篇小说，讲述祖辈下南洋奋斗与当代年轻人在多元社会追梦的故事。她的双语创作最能说明什么？',
    answer: '双语能力让创作者连接家族历史与当代读者',
    distractors: [
      '同时掌握两种语言会让人无法写好任何小说',
      '当代读者只对古代帝王战争故事感兴趣',
      '海外华人社区已经彻底失去家族口述记忆',
    ],
    rationale: 'Writing bilingually across Mandarin and English enables overseas Chinese authors to preserve elders\' migration histories (下南洋) while speaking directly to multicultural contemporary readers.',
    wrongReasons: [
      'Bilingual fluency broadens literary expression and audience reach rather than impairing storytelling craft.',
      'Readers eagerly embrace relatable family migration and contemporary youth stories alongside historical fiction.',
      'Drawing directly on grandparents\' experiences shows living family memory remains vibrant across generations.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: '某高校华裔学生会推出“奶奶的拿手菜”口述史项目，让学生采访长辈并录制双语食谱视频。发起人最看重这个项目的哪一层深意？',
    answer: '以家常美食为纽带留存代际记忆与语言',
    distractors: [
      '借机开办全国连锁快餐店赚取高额利润',
      '证明只有专业星级厨师才能做出美味中餐',
      '取代学生日常在学校学习的物理和数学课',
    ],
    rationale: 'Recording grandparents\' signature recipes (奶奶的拿手菜) in bilingual oral-history videos uses everyday food to preserve family stories, heritage vocabulary, and intergenerational affection before they fade.',
    wrongReasons: [
      'A student-club oral history archive focuses on cultural memory rather than launching a commercial fast-food chain.',
      'Spotlighting grandmothers\' home cooking celebrates family culinary wisdom rather than exclusive celebrity chefs.',
      'Extracurricular student heritage projects enrich campus culture rather than replacing STEM coursework.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '汉语词汇中，“华侨”与“华裔”在含义上有细微差别。以下哪项解释最准确？',
    answer: '华侨指海外中国公民，华裔指海外华人后代',
    distractors: [
      '华侨专指居住在中国北京的大学退休教授',
      '华裔专指不会说任何外语的中国本地农民',
      '两个词都用来指代古代丝绸之路上的桥梁',
    ],
    rationale: 'Distinguishing 华侨 (Huáqiáo, Chinese nationals residing abroad) from 华裔 (Huáyì, people of Chinese descent born or naturalized abroad) reflects nuanced vocabulary mastery in Unit 2 identity texts.',
    wrongReasons: [
      '华侨 specifically denotes Chinese citizens living overseas, never retired domestic professors living in Beijing.',
      '华裔 refers to people of Chinese heritage worldwide—many of whom are multilingual outside China.',
      'Despite sharing a similar sound with 桥 (bridge), 侨 (sojourner) and 裔 (descendant) refer strictly to people.',
    ],
  },

  // Topic 2.5 (6 items): Names, Zodiac Signs (十二生肖), Modesty & Social Etiquette
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '当中国朋友称赞你“你的毛笔字写得真漂亮！”时，以下哪一句回应最符合中国传统的谦虚（qiānxū）礼仪？',
    answer: '哪里哪里，过奖了，我还得多向你请教呢！',
    distractors: [
      '那当然，我本来就是全校写字最厉害的人！',
      '你别胡说，我写的字根本一无是处非常丑！',
      '既然你这么喜欢，那你现在付钱买下来吧！',
    ],
    rationale: 'Graciously deflecting praise with 哪里哪里 (nǎli nǎli) or 过奖了 (guòjiǎng le, "you flatter me") while expressing eagerness to keep improving models warm Chinese modesty (谦虚).',
    wrongReasons: [
      'Boasting openly that one is the best in the school clashes sharply with Chinese modest social etiquette.',
      'Accusing a complimenting friend of talking nonsense («别胡说») sounds abrasive and awkward rather than gracious.',
      'Demanding cash payment in reply to a friendly compliment turns warm praise into rude commercial awkwardness.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中国传统十二生肖（十二属相）以十二年为一个循环，由鼠、牛、虎、兔、龙、蛇、马、羊、猴、鸡、狗、猪组成。人们在“本命年”常穿红色衣物或戴红绳，寓意是什么？',
    answer: '祈求新的一年平安顺遂、趋吉避凶',
    distractors: [
      '证明自己刚好年满十八岁可以考取驾照',
      '表示这一年禁止吃任何与动物相关的菜肴',
      '通知邻居自己计划在这一年搬去新城市',
    ],
    rationale: 'During one\'s zodiac birth year—本命年 (běnmìngnián, every 12 years)—wearing red socks, belts, or bracelets symbolizes warding off misfortune and inviting good luck and safety (平安顺遂).',
    wrongReasons: [
      'Zodiac cycles repeat every twelve years (ages 12, 24, 36, 48, etc.), never aligning with turning eighteen.',
      'Wearing red in one\'s 本命年 is an auspicious luck tradition unrelated to dietary restrictions on animal foods.',
      'Red festive accessories celebrate personal well-being and protection rather than signaling a residential move.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在中国职场或社交场合递送名片、茶杯或礼物时，双手递上并微微点头致意体现出什么礼节？',
    answer: '对受礼者的尊重、诚意与良好修养',
    distractors: [
      '暗示礼物十分沉重，一只手根本拿不动',
      '表示双方已经签完合同可以立刻告别',
      '仅在医院看病领取药袋时才允许使用',
    ],
    rationale: 'Presenting and receiving business cards, teacups, or gifts with both hands (双手递接) is a foundational Chinese etiquette gesture signaling attentiveness, sincerity, and respect.',
    wrongReasons: [
      'Even a feather-light business card is offered with two hands out of courtesy rather than physical weight.',
      'Exchanging cards with two hands typically opens a polite introduction rather than ending a concluded contract.',
      'Two-handed presentation applies broadly across dining, gifting, and professional meetings, not solely clinics.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '团队会议上，经理发现小王的报告有一处数据笔误，没有当众严厉斥责，而是会后私下轻声提醒他更正。经理这样做照顾到了中国社交中的什么原则？',
    answer: '顾全他人“面子”以维护和谐合作氛围',
    distractors: [
      '经理自己根本没看懂报告里的数字错误',
      '公司规定财务数据出错无需进行任何修改',
      '经理希望小王在不知情的情况下继续犯错',
    ],
    rationale: 'Correcting a colleague\'s mistake privately rather than scolding them publicly preserves 面子 (miànzi, dignity/face), fostering mutual trust and constructive teamwork.',
    wrongReasons: [
      'The manager clearly spotted the exact numerical typo and ensured it was corrected right after the meeting.',
      'Quietly asking Xiao Wang to fix the figure shows accuracy mattered deeply—only the delivery stayed respectful.',
      'Reminding Xiao Wang privately directly prevents the error from recurring rather than letting it continue.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '在中文姓名顺序中，“姓在前、名在后”（例如“李明”姓李、名明），这与许多西方国家“名在前、姓在后”的顺序不同，背后反映了怎样的传统观念？',
    answer: '强调家族血脉与集体归属的优先地位',
    distractors: [
      '因为中文姓氏全部由四个以上汉字组成',
      '因为中国人从来不使用任何个人名字称呼朋友',
      '为了方便电脑按英文字母表顺序自动排列',
    ],
    rationale: 'Placing the family surname first (姓在前、名在后) reflects China\'s longstanding cultural emphasis on family lineage, ancestral continuity, and collective identity preceding the individual.',
    wrongReasons: [
      'Most Chinese surnames consist of just one character (such as 李, 王, 张, 陈), with rare two-character compounds.',
      'Close friends and family warmly use given names or affectionate nicknames (如 小明) in daily life.',
      'Chinese surname-first order dates back thousands of years, long before modern Latin-alphabet computers.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '在中文数字文化里，许多商家和家庭偏爱数字“8”和“6”，而常常避开楼层号或礼金里的“4”，主要原因是？',
    answer: '八近发、六寓顺，四与死谐音',
    distractors: [
      '汉语数学教材里没有包含数字四的乘法表',
      '数字八和六写起来比数字四笔画少得多',
      '古代历法规定每个月都绝对没有四号这天',
    ],
    rationale: 'Chinese number symbolism rests on auspicious and taboo homophones: 八 (bā) echoes 发 (fā, prosper), 六 (liù) evokes 六六大顺 (smooth going), while 四 (sì) resembles 死 (sǐ, death).',
    wrongReasons: [
      'Chinese arithmetic includes the number four normally; avoidance applies strictly to cultural luck symbolism.',
      'In Arabic and Chinese numerals alike, stroke simplicity has nothing to do with why 8 and 6 are auspicious.',
      'Traditional and modern calendars include the 4th day of every month; the preference is purely symbolic.',
    ],
  },

  // Topic 2.6 (6 items): Chengyu (成语) Idioms & Figurative Meaning
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '句子“初到成都留学，玛丽主动尝试微辣川菜并学着用公筷，真是‘入乡随俗’”中，“入乡随俗”最准确的意思是？',
    answer: '到了新地方尊重并顺应当地的风俗习惯',
    distractors: [
      '搬到偏远乡下建一座传统木结构农舍',
      '拒绝品尝当地任何特色食物以坚持旧习惯',
      '要求本地居民全部改变原有的饮食礼节',
    ],
    rationale: '入乡随俗 (rùxiāng suísú, literally "enter a village, follow its customs") praises Mary\'s open-minded cultural respect as she adapts warmly to local Chengdu food and dining etiquette.',
    wrongReasons: [
      'The idiom is figurative and applies to adapting anywhere—including a major metropolis like Chengdu—not building a farmhouse.',
      'Mary enthusiastically tried Sichuan dishes and serving chopsticks rather than rejecting local traditions.',
      'Adapting respectfully means the newcomer embraces local norms rather than asking hosts to abandon theirs.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '老师点评演讲稿时说：“你原本的结尾已经非常有力，再多加那两段重复总结反而显得‘画蛇添足’了。”老师的意思是？',
    answer: '多加多余内容反而削弱了原本良好的效果',
    distractors: [
      '应该在演讲幻灯片上多画几条彩色长蛇插图',
      '演讲稿内容太短，必须立刻扩写三倍字数',
      '整篇演讲稿结构混乱，需要全部推倒重写',
    ],
    rationale: '画蛇添足 (huàshé tiānzú, "drawing legs on a snake") comes from a classical fable where adding unneeded legs ruined a finished drawing—warning here that two repetitive paragraphs weaken a sharp ending.',
    wrongReasons: [
      'The teacher is using a classic Chinese idiom figuratively rather than requesting literal snake illustrations.',
      'The feedback explicitly calls the extra paragraphs redundant rather than asking to triple the essay length.',
      'The teacher praised the original ending as very powerful rather than asking to rewrite the entire speech.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '教练鼓励队员：“学外语和练长跑一样，贵在每天坚持，切忌遇到一点困难就‘半途而废’。”句中“半途而废”警戒大家不要怎样？',
    answer: '做事缺乏恒心，进行到一半就轻易放弃',
    distractors: [
      '每天按照训练计划一步步完成长跑里程',
      '在比赛中途停下来喝一口温水补充体力',
      '为了提高成绩特意制定了详细复习计划',
    ],
    rationale: '半途而废 (bàntú érfèi, "stopping halfway along the road") warns against giving up mid-course when facing obstacles—contrasting with steady daily perseverance (坚持不懈).',
    wrongReasons: [
      'Completing scheduled daily runs steadily is the exact persistence the coach encourages rather than warns against.',
      'Taking a sensible hydration sip is smart safety rather than abandoning a long-term goal altogether.',
      'Designing a thoughtful study schedule supports steady completion rather than quitting halfway.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '一位企业家回乡捐建了一座现代化的乡村图书馆，媒体称赞他“饮水思源”。这个成语赞美了他哪一种可贵品质？',
    answer: '成功后不忘本，常怀感恩并回馈家乡',
    distractors: [
      '每天坚持喝八杯矿泉水保持身体健康',
      '在山区投资修建了一座大型自来水工厂',
      '喜欢在夏季周末去河边钓鱼放松心情',
    ],
    rationale: '饮水思源 (yǐnshuǐ sīyuán, "when drinking water, remember its source") honors deep gratitude—here praising an entrepreneur who gives back to his hometown by building a modern library.',
    wrongReasons: [
      'Drinking water is a poetic metaphor for remembering one\'s origins rather than a daily hydration habit.',
      'The entrepreneur donated a village library rather than constructing a commercial bottled-water plant.',
      'The idiom expresses moral gratitude toward one\'s roots rather than weekend riverside fishing.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '阅读句子：“虽然刚转学时语言不通，但林琳虚心请教、刻苦练习，一年后汉语水平进步神速，真是‘功夫不负有心人’。”这句话传达的核心道理是？',
    answer: '只要用心付出努力，终会收获理想回报',
    distractors: [
      '学好外语必须先练成高深的中国传统武术',
      '转学到新环境后语言成绩必定永远落后',
      '天赋决定一切，后天努力几乎毫无作用',
    ],
    rationale: '功夫不负有心人 (gōngfu bú fù yǒuxīnrén, "dedicated effort never lets down a committed person") affirms that sustained, purposeful hard work pays off—note 功夫 here means time and effort, not martial arts!',
    wrongReasons: [
      'In this idiom, 功夫 means dedicated time and effort rather than practicing physical martial arts.',
      'Lin Lin\'s rapid Mandarin progress directly disproves the claim that transfer students fall behind permanently.',
      'The proverb celebrates determined hard work rather than claiming innate talent makes effort pointless.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '两位同学在讨论保护环境与城市发展的关系，一人说：“我们不能只顾眼前经济利润而破坏水源，这叫做‘得不偿失’。”她用“得不偿失”强调什么？',
    answer: '得到的短期利益远抵不上长远生态损失',
    distractors: [
      '保护城市河流能同时带来巨大的长期收益',
      '发展经济与保护清洁水源两者毫无关联',
      '只要花费少量资金就能瞬间恢复所有水源',
    ],
    rationale: '得不偿失 (dé bù cháng shī, "the gain does not compensate for the loss") argues that short-term profit gained by polluting water sources is vastly outweighed by long-term ecological harm.',
    wrongReasons: [
      'The idiom warns against a bad trade-off (losing more than you gain) rather than describing a win-win benefit.',
      'Citing pollution from profit-chasing explicitly shows economic choices and water protection are tightly linked.',
      'Warning that losses outweigh gains implies water damage is costly and serious rather than instantly fixable.',
    ],
  },
];

module.exports = { CHINESE_ITEMS_U1_U2 };
