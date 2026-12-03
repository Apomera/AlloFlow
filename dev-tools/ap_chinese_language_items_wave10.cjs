#!/usr/bin/env node
'use strict';

// 80 Original Text-Accessible UTF-8 Simplified Chinese Items for AP Chinese Language & Culture (Wave 10: 220 -> 300).
// Exact distribution bringing all 6 CED Cultural Themes to [50, 50, 50, 50, 50, 50] and all 36 topics to >= 8/topic:
//   Unit 1 (+13 -> 50): 1.1:2, 1.2:2, 1.3:2, 1.4:2, 1.5:3, 1.6:2
//   Unit 2 (+13 -> 50): 2.1:2, 2.2:2, 2.3:2, 2.4:2, 2.5:3, 2.6:2
//   Unit 3 (+13 -> 50): 3.1:2, 3.2:2, 3.3:2, 3.4:2, 3.5:3, 3.6:2
//   Unit 4 (+13 -> 50): 4.1:2, 4.2:2, 4.3:2, 4.4:2, 4.5:3, 4.6:2
//   Unit 5 (+14 -> 50): 5.1:2, 5.2:2, 5.3:2, 5.4:3, 5.5:3, 5.6:2
//   Unit 6 (+14 -> 50): 6.1:2, 6.2:2, 6.3:2, 6.4:3, 6.5:3, 6.6:2
// Clean UTF-8 Simplified Chinese script, pinyin/English rationales >= 120 chars, >= 11-word wrongReasons, 0 mojibake.

const CHINESE_ITEMS_WAVE10 = [
  // ===================== UNIT 1: 家庭与社会 (+13 -> 50) =====================
  // Topic 1.1 (+2)
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在一些大城市里，许多年轻夫妇买房时会尽量选在父母家步行十分钟以内的小区，大家戏称为“一碗汤的距离”。这种居住方式的主要优点是什么？',
    answer: '既能保持小家庭的独立空间，又方便彼此照顾和探望',
    distractors: [
      '规定两代人必须每天在小区食堂共同购买同样的热汤',
      '禁止年轻夫妇在周末离开小区去外地旅游或探亲',
      '要求父母完全承担子女家庭全部的日常房贷与开销',
    ],
    rationale: 'Living "one bowl of soup away" (一碗汤的距离, yì wǎn tāng de jùlí)—close enough that soup stays hot when carried over—balances nuclear-family privacy with warm filial care (孝顺).',
    wrongReasons: [
      'The idiom symbolizes warm proximity for carrying home-cooked food rather than requiring cafeteria soup purchases.',
      'Living nearby fosters convenient family support without imposing any restrictions on weekend travel.',
      'Close housing proximity emphasizes emotional care and mutual help rather than forcing parents to pay mortgages.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '过去中国农村常讲究“多子多福、四世同堂”，而如今许多家庭更看重“精养”和情感陪伴，甚至把宠物视为家庭成员。这一变化反映了什么？',
    answer: '随着城市化与生活观念更新，家庭结构与亲情表达日趋多元',
    distractors: [
      '中国法律已经全面禁止祖孙三代居住在同一套住宅里',
      '当代年轻人不再关心父母健康，也不再重视亲情联系',
      '农村地区已经完全没有传统节日的家庭聚会习惯了',
    ],
    rationale: 'Shifting from large four-generation households (四世同堂, sìshì tóngtáng) toward smaller families focused on quality parenting and emotional companionship reflects urbanization and evolving modern family values.',
    wrongReasons: [
      'Multigenerational households remain completely legal and common whenever families choose to live together.',
      'Focusing on emotional companionship highlights deep family care rather than indifference toward aging parents.',
      'Rural and urban families alike continue gathering warmly for Spring Festival and Mid-Autumn reunions.',
    ],
  },
  // Topic 1.2 (+2)
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '为了解决独居老人的吃饭难题，不少城市街道办开办了“长者食堂”，六十岁以上居民刷卡就能吃上低盐少油的优惠热饭。这一社区服务体现了什么？',
    answer: '基层社区通过普惠配套措施缓解家庭养老照护压力',
    distractors: [
      '社区强制所有退休老人把自家厨房彻底拆除不再做饭',
      '长者食堂只向高收入外籍游客开放，不接待本地居民',
      '子女从此不需要再关心父母的日常生活与精神陪伴',
    ],
    rationale: 'Neighborhood senior canteens (长者食堂, zhǎngzhě shítáng) run by street committees (街道办) provide affordable, nutritious meals that ease daily burdens on elders living alone and their working children.',
    wrongReasons: [
      'Senior dining halls offer a voluntary convenience rather than forbidding retirees from cooking at home.',
      'Discounts specifically target local residents aged sixty and older rather than affluent foreign tourists.',
      'Community meal support complements—never replaces—filial visits and emotional companionship from adult children.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '一篇乡土报道写道：“春节后返城大巴驶离村庄时，留守老人站在路口久久挥手；如今村里建起了视频助老站，隔天就能在屏幕前和孙辈聊天。”作者想传达什么？',
    answer: '数字联系能部分抚慰思念，但城乡分离带来的情感牵挂依然真实',
    distractors: [
      '视频通话已经让所有外出务工者不再需要春节回家团聚',
      '农村老年人完全无法学会使用智能手机和视频设备',
      '城乡之间已经没有任何人员流动或长途客运需求了',
    ],
    rationale: 'Contrasting elders waving goodbye after Spring Festival with village video stations (视频助老站) shows that technology softens loneliness yet cannot erase the deep longing created by rural-urban migration.',
    wrongReasons: [
      'The bittersweet departure scene proves that in-person holiday reunions remain irreplaceable despite video calls.',
      'Village video stations actively enable rural seniors to chat regularly with grandchildren on screen.',
      'Post-holiday buses leaving for cities underscore ongoing large-scale labor mobility between villages and urban centers.',
    ],
  },
  // Topic 1.3 (+2)
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '每年农历九月初九的重阳节，中国人有登高望远、赏菊花和敬老爱老的习俗，因此这一天也被称为“老年节”。为什么“九九”寓意长寿？',
    answer: '“九九”与“久久”谐音，寓意健康长寿',
    distractors: [
      '因为古人规定每个人一生只能登上九座不同的高山',
      '因为菊花只在每年九月九日当天清晨开放两个小时',
      '因为“重阳”原意是指冬天最寒冷的第九场大雪',
    ],
    rationale: 'Double Ninth Festival (重阳节, Chóngyángjié) uses the classic Chinese homophone pun (谐音, xiéyīn): 九九 (jiǔjiǔ, "double nine") sounds identical to 久久 ("long-lasting"), symbolizing longevity and elder respect.',
    wrongReasons: [
      'Hiking high hills on Double Ninth is a joyful autumn tradition without any nine-mountain lifetime limit.',
      'Chrysanthemums bloom throughout autumn rather than opening for only two hours on one morning.',
      '重阳 refers to double yang (two odd nines) in crisp autumn weather rather than winter blizzards.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '清明节期间，许多城市倡导用鲜花、植树和“云祭扫”替代传统的焚烧纸钱和燃放鞭炮。这种移风易俗的做法体现了什么平衡？',
    answer: '在保留慎终追远的文化核心的同时兼顾环保与消防安全',
    distractors: [
      '彻底取消清明节法定假日，不再允许家庭祭奠先人',
      '要求所有家庭改在夏天最热的时候去墓地扫墓',
      '禁止花店在四月初向市民出售白菊花或黄菊花',
    ],
    rationale: 'Replacing paper burning with flowers, tree planting, and online memorials (云祭扫, yún jìsǎo) during Qingming (清明节) preserves filial remembrance (慎终追远) while lowering wildfire and air-pollution risks.',
    wrongReasons: [
      'Qingming remains a cherished public holiday honoring ancestors through cleaner modern rituals.',
      'Qingming always follows the solar term in early April rather than shifting to midsummer.',
      'Fresh chrysanthemums are encouraged as eco-friendly tributes rather than banned from flower shops.',
    ],
  },
  // Topic 1.4 (+2)
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '上海某社区推出“时间银行”互助项目：低龄退休老人帮高龄邻居买菜陪诊，服务时长存入个人账户，将来自己需要照料时可以兑换同等服务。这个机制的核心是？',
    answer: '以跨期志愿互助构建可持续的邻里养老支持网络',
    distractors: [
      '让居民把家里多余的旧手表存进商业银行赚取利息',
      '要求高龄老人按小时向邻居支付高昂的商业服务费',
      '取消社区内所有专业医护机构，全靠邻居诊治疾病',
    ],
    rationale: 'Community "time banks" (时间银行, shíjiān yínháng) let younger retirees earn volunteer credit hours helping older neighbors, redeeming care later—building sustainable neighborhood mutual aid (邻里互助).',
    wrongReasons: [
      'Time banks record volunteer service hours rather than storing physical watches in commercial banks.',
      'The mutual-aid credit system keeps elderly support affordable rather than charging steep commercial hourly fees.',
      'Volunteers assist with errands and clinic accompaniment while licensed doctors still provide medical treatment.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '一位社区网格员在工作日志中写：“台风来临前，我和三位青年志愿者逐户敲门提醒独居老人收好阳台花盆并备好手电筒，大家嘴上说麻烦我们了，眼里却满是安心。”这段记录反映了什么？',
    answer: '贴近日常的基层志愿服务能够增强居民的安全感与社区凝聚力',
    distractors: [
      '居民对志愿者的上门提醒感到十分厌烦并拒绝开门',
      '台风天气不需要任何防灾准备，只需等待雨停即可',
      '社区工作完全依靠手机群发通知，从不进行入户沟通',
    ],
    rationale: 'Door-to-door typhoon checks by community workers (网格员) and youth volunteers elicit warm polite thanks ("troubling you") paired with genuine relief (安心), showing how grassroots care strengthens civic trust.',
    wrongReasons: [
      'Saying "sorry to trouble you" (麻烦你们了) is polite Chinese modesty paired with visible reassurance, not annoyance.',
      'Securing balcony pots and preparing flashlights demonstrate proactive storm preparedness before the typhoon hits.',
      'Knocking on each elder\'s door illustrates personal face-to-face outreach rather than relying solely on group chats.',
    ],
  },
  // Topic 1.5 (+3)
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '家庭教育讲座上，一位母亲反思道：“过去我总拿‘别人家的孩子’和女儿比较，结果她越来越沉默；后来我学会先肯定她的努力，母女关系明显融洽了。”这说明了什么？',
    answer: '少做横向攀比、多给予尊重与鼓励更利于亲子沟通与孩子自信',
    distractors: [
      '父母只要每天严格拿邻居成绩对比，孩子就会主动倾诉心事',
      '家长完全不需要关心孩子的学习进度或成长困扰',
      '中国家庭中父母与子女之间从来不会出现沟通方式调整',
    ],
    rationale: 'Moving away from constant comparison with "other people\'s kids" (别人家的孩子, biérén jiā de háizi) toward affirming effort fosters healthier parent-child dialogue and self-confidence.',
    wrongReasons: [
      'The mother observed that constant comparisons actually drove her daughter into silence rather than openness.',
      'Recognizing effort still involves attentive parental guidance rather than neglecting a child\'s growth.',
      'The mother\'s reflection directly shows modern Chinese parents actively adapting communication styles.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: '高中生小磊想报考工业设计专业，而父亲希望他读会计求稳。最终两人约定先一起参观设计学院作品展，再请业内学长介绍就业前景。这种处理方式有什么特点？',
    answer: '通过理性调研与共同对话寻求代际期待的平衡点',
    distractors: [
      '父亲单方面强制决定专业，拒绝听取小磊的任何想法',
      '小磊不告而别独自修改志愿，彻底断绝与家庭联系',
      '两人都决定放弃上大学，直接在家等待父母安排工作',
    ],
    rationale: 'Jointly visiting an industrial design exhibition and consulting alumni blends respect for parental concern about stability with rational exploration of the student\'s passion, modeling constructive generational dialogue.',
    wrongReasons: [
      'Agreeing to tour the design showcase shows the father is actively listening rather than dictating unilaterally.',
      'Collaborating openly with his father contrasts sharply with secretly altering college applications.',
      'Both father and son are carefully evaluating university majors rather than abandoning higher education.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '许多城市图书馆在周末举办“亲子共读会”，邀请父母放下手机，和孩子一起朗读绘本并分享感受。这类活动主要想培养什么？',
    answer: '专注的家庭阅读习惯与高质量的亲子陪伴',
    distractors: [
      '要求学龄前儿童在周末背诵整部大学经济学教材',
      '鼓励家长在图书馆里大声接听工作电话处理邮件',
      '用电子游戏比赛全面取代纸质图画书的阅读体验',
    ],
    rationale: 'Weekend parent-child reading sessions (亲子共读, qīnzǐ gòngdú) where parents put away phones to read picture books together cultivate literacy habits and distraction-free family bonding.',
    wrongReasons: [
      'Picture books (绘本) are age-appropriate for young readers rather than university economics textbooks.',
      'Setting phones aside specifically protects quiet shared reading rather than encouraging loud work calls.',
      'The event centers on paper picture books and shared storytelling rather than video-game tournaments.',
    ],
  },
  // Topic 1.6 (+2)
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '去同学家做客时，向同学的妈妈和爸爸打招呼，下列哪种称呼最符合中文日常礼节与亲切得体的语域？',
    answer: '阿姨好、叔叔好',
    distractors: [
      '直接连名带姓喊他们两个人的全名',
      '喂，你们俩今天在家里做饭了吗',
      '贵公司总经理、副董事长晚上好',
    ],
    rationale: 'In Chinese social etiquette (称呼礼仪), calling a classmate\'s parents 阿姨 (āyí, Auntie) and 叔叔 (shūshu, Uncle) conveys warm respect; addressing elders by their bare full name is considered impolite.',
    wrongReasons: [
      'Calling elders directly by their full personal names violates Chinese age-respect conventions.',
      'Opening with blunt "喂" (hey) to a host\'s parents sounds rude and overly abrupt.',
      'Corporate executive titles sound absurdly stiff and out of place inside a friend\'s living room.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '中文亲属称谓区分十分精细：父亲的哥哥叫“伯伯”，父亲的弟弟叫“叔叔”，而母亲的兄弟通常称作什么？',
    answer: '舅舅',
    distractors: [
      '姑父',
      '表哥',
      '外公',
    ],
    rationale: 'Chinese kinship terminology distinguishes paternal and maternal lines precisely: father\'s older/younger brothers are 伯伯 (bóbo) / 叔叔 (shūshu), whereas mother\'s brother is 舅舅 (jiùjiu).',
    wrongReasons: [
      '姑父 (gūfu) refers to the husband of one\'s paternal aunt (姑姑), not a maternal uncle.',
      '表哥 (biǎogē) means an older male cousin through an aunt or maternal uncle, not an uncle himself.',
      '外公 (wàigōng) is one\'s maternal grandfather (mother\'s father) rather than mother\'s brother.',
    ],
  },

  // ===================== UNIT 2: 语言与文化认同 (+13 -> 50) =====================
  // Topic 2.1 (+2)
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在广州、苏州、厦门等地，不少公交车和地铁采用“普通话+本地方言+英语”三语报站，许多年轻人对此点赞。这种做法有什么文化意义？',
    answer: '既保障跨地区交流顺畅，又守护地方方言与城市记忆',
    distractors: [
      '表明这些城市决定从此停用普通话和标准汉字教材',
      '说明外地游客如果不精通粤语或吴语就无法乘坐地铁',
      '为了延长每站停靠时间，故意放慢全市轨道交通速度',
    ],
    rationale: 'Trilingual transit announcements pairing Putonghua (普通话), local dialects like Cantonese/Wu/Min Nan (方言), and English ensure nationwide intelligibility while celebrating regional linguistic heritage.',
    wrongReasons: [
      'Putonghua remains the first broadcast language alongside local dialect rather than being discontinued.',
      'Including Putonghua and English makes public transit fully accessible to visitors from anywhere.',
      'Brief multilingual station announcements fit smoothly into normal transit schedules without slowing trains.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '语言学者指出，尽管北方官话、粤语、闽南语在口语发音上差异很大，但千百年来使用同一套汉字书写系统维系了文化认同。这说明了汉字的什么特点？',
    answer: '表意文字具有超越地域语音差异的跨方言沟通功能',
    distractors: [
      '所有中国方言的声调数量和读音完全一模一样',
      '汉字是一种纯拼音字母文字，每个字母只对应一个音素',
      '古代中国不同省份之间完全无法通过书信往来交流',
    ],
    rationale: 'Because Chinese characters (汉字, Hànzì) encode meaning as well as sound cues, readers of mutually unintelligible spoken dialects can read the same written text—a powerful unifying force in Chinese culture.',
    wrongReasons: [
      'Mandarin has four main tones while Cantonese preserves six to nine tone contours, showing major spoken differences.',
      'Chinese characters are logographic/morphosyllabic rather than a purely phonemic alphabet.',
      'Shared classical and standard written Chinese enabled correspondence and governance across provinces for millennia.',
    ],
  },
  // Topic 2.2 (+2)
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: '观察“清（qīng）、晴（qíng）、请（qǐng）、情（qíng）”四个常用字，它们都含有“青”字部件，而左边偏旁各不相同。这组字属于汉字造字法中的哪一类？',
    answer: '形声字：左旁表义，右部“青”提示大致读音',
    distractors: [
      '纯象形字：直接画出四种不同动物的外形轮廓',
      '外来音译字：近代才从拉丁字母直接改写而成',
      '无规律符号：偏旁部首与字义和读音都没有任何关系',
    ],
    rationale: 'Over 80% of Chinese characters are phono-semantic compounds (形声字, xíngshēngzì): here 氵(water), 日(sun), 讠(speech), and 忄(heart) cue meaning while 青 (qīng) cues pronunciation.',
    wrongReasons: [
      'Pictographs (象形字) like 山 or 水 depict physical objects directly rather than pairing meaning and sound radicals.',
      'These ancient Chinese characters predate modern Latin alphabet loan translations by thousands of years.',
      'Both the semantic radical on the left and phonetic component 青 systematically signal meaning and sound.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '在汉字学习中，汉语拼音（Pīnyīn）广泛应用于小学识字、词典检索以及电脑和手机输入法。下列关于拼音作用的表述哪项最准确？',
    answer: '拼音是辅助注音与数字输入的工具，并非用来取代汉字本身',
    distractors: [
      '中国大陆已在所有报刊书籍中废除汉字改用纯拼音印刷',
      '拼音只适用于海外学习者，中国本土小学生从不学习拼音',
      '拼音不需要标注声调，因为普通话中声调不影响词义',
    ],
    rationale: 'Hanyu Pinyin (汉语拼音) serves as an indispensable phonetic aid for elementary literacy, dictionary lookup, and keyboard input, while Chinese characters remain essential to distinguish abundant homophones.',
    wrongReasons: [
      'Newspapers, books, and official signs across mainland China continue using Simplified Chinese characters.',
      'First graders across mainland China learn Pinyin systematically before expanding character recognition.',
      'Mandarin tones distinguish core meanings—such as 妈 (mā, mother) versus 马 (mǎ, horse)—making tone accuracy vital.',
    ],
  },
  // Topic 2.3 (+2)
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '每年农历四月，云南西双版纳的傣族人民会欢庆泼水节，人们互相泼洒清水、赛龙舟、放高升。泼水这一习俗寄托了什么祝愿？',
    answer: '洗去过去一年的烦恼，祝福亲友新年吉祥安康',
    distractors: [
      '惩罚在集市上忘记带雨伞和雨衣的外地游客',
      '纪念当地历史上曾经发生过的严寒暴雪灾害',
      '提醒农夫在整个雨季都不要给稻田进行灌溉',
    ],
    rationale: 'During the Dai ethnic group\'s Water-Splashing Festival (泼水节, Pōshuǐjié) in Xishuangbanna, splashing clear water symbolizes washing away misfortune and bestowing blessings of health and prosperity for the New Year.',
    wrongReasons: [
      'Splashing water is an affectionate blessing extended warmly to friends and visitors rather than a punishment.',
      'Tropical Xishuangbanna celebrates Dai New Year in warm April weather rather than recalling snowstorms.',
      'Water symbolizes life and good harvests in agrarian Dai culture rather than discouraging irrigation.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '内蒙古草原上的那达慕大会传统上包含摔跤、赛马和射箭三项竞技，被称为“男儿三艺”，如今女性选手和各族游客也积极参与其中。这体现了什么？',
    answer: '游牧民族传统节庆在当代社会中延续活力并走向开放共享',
    distractors: [
      '蒙古族已经彻底放弃骑马、摔跤等所有传统体育项目',
      '那达慕大会规定现代比赛只能使用电子模拟屏幕进行',
      '少数民族传统节庆在当代已经失去了文化交流的价值',
    ],
    rationale: 'The Mongolian Naadam Festival (那达慕大会, Nàdámù Dàhuì) preserves traditional wrestling, horseracing, and archery while welcoming broader participation and cultural exchange across China.',
    wrongReasons: [
      'Wrestling, horseracing, and archery remain celebrated centerpiece competitions of Naadam every summer.',
      'Naadam is celebrated outdoors on the grasslands with real horses and athletes rather than video screens.',
      'Broad participation by women and visitors demonstrates vibrant contemporary cultural vitality and exchange.',
    ],
  },
  // Topic 2.4 (+2)
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '旧金山、纽约和温哥华等地的唐人街不仅有牌楼、中餐馆和中药铺，还活跃着周末中文学校和舞狮青年队。这些场所对海外华裔青少年意味着什么？',
    answer: '连接祖籍文化记忆、维系双语能力与社区归属感的重要纽带',
    distractors: [
      '要求华裔青年完全隔离于当地主流学校与社会生活之外',
      '仅仅用于拍摄古装电影而没有真实社区居民居住的布景',
      '阻止海外华裔学习英语或其他当地官方语言的封闭区域',
    ],
    rationale: 'Chinatowns (唐人街, Tángrénjiē), weekend heritage schools, and youth lion-dance troupes nurture bilingual fluency, cultural pride, and bicultural belonging for overseas Chinese youth (华裔青少年).',
    wrongReasons: [
      'Heritage programs enrich bicultural identity while students attend local public schools and engage broadly in society.',
      'Historic Chinatowns are living neighborhoods with vibrant civic associations, shops, and families, not empty film sets.',
      'Bilingual heritage schools complement fluent local language mastery rather than discouraging English or French.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '一位华裔大学生在演讲中说：“小时候我怕带饺子去学校被同学觉得奇怪；长大后我才发现，正是中英双语和两种文化的视野，让我成为更独特的自己。”她的心路历程反映了什么？',
    answer: '从文化自我怀疑走向接纳并珍视多元双文化身份的成长过程',
    distractors: [
      '她成年后决定彻底放弃中文，只用单一语言与家人交流',
      '她认为只有隐藏自己的家庭背景才能在大学里交到朋友',
      '她觉得带传统中式午餐去校园至今仍然是一件丢脸的事',
    ],
    rationale: 'Moving from childhood hesitation over bringing dumplings (饺子) to embracing bilingual, bicultural perspective as a strength illustrates a classic heritage-learner journey toward proud hybrid identity.',
    wrongReasons: [
      'She celebrates her Chinese-English bilingualism as an asset rather than abandoning her heritage language.',
      'Her speech explicitly rejects hiding family culture in favor of embracing what makes her unique.',
      'Reframing childhood embarrassment shows she now takes pride in her culinary and cultural heritage.',
    ],
  },
  // Topic 2.5 (+3)
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中国父母给新生儿取名时常推敲字义与音韵，如“明远”“思齐”“安宁”，寄托对品格与人生的期许，且姓氏置于名字之前。这种命名传统反映了什么？',
    answer: '家族延续意识与父母对子女品德修养的美好祝愿',
    distractors: [
      '中文姓名规定每个人只能使用数字编号而不能用汉字',
      '中国人习惯把个人名字放在最前面，把家族姓氏放在最后',
      '取名时完全不考虑汉字的寓意或读音是否顺口吉祥',
    ],
    rationale: 'Placing the family surname (姓) first honors lineage continuity, while carefully chosen given-name characters (名) like 明远 (far-sighted) or 思齐 (striving toward virtue) convey parental blessings.',
    wrongReasons: [
      'Chinese names rely on meaningful characters chosen for aesthetics and virtue rather than numeric codes.',
      'In Chinese name order, the family surname always precedes the given name (e.g., 李明远).',
      'Parents carefully weigh character meaning, auspiciousness, and tonal rhythm when naming children.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '当老师当众称赞小雨的书法作品写得非常出色时，小雨微笑着回答：“谢谢老师鼓励，我还有很多需要向大家学习的地方。”小雨的回应体现了哪种传统交往美德？',
    answer: '谦虚有礼，在礼貌致谢的同时保持低调与上进心',
    distractors: [
      '傲慢自满，觉得班上没有任何同学比自己写得更好',
      '怀疑老师在故意讽刺自己，于是当场拒绝接受表扬',
      '表示自己打算立刻放弃练习书法，不再继续学习',
    ],
    rationale: 'Thanking the teacher while noting there is still much to learn from peers models Chinese modesty (谦虚, qiānxū)—a gracious way to receive praise without seeming boastful.',
    wrongReasons: [
      'Saying she still has much to learn from classmates is the opposite of arrogance or boasting.',
      'Smiling warmly and thanking the teacher shows appreciation rather than suspicion or offense.',
      'Expressing eagerness to keep learning signals dedication rather than quitting calligraphy.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '中国传统文化讲究给长辈或尊贵客人递茶、递名片或赠送礼物时使用双手。这个细节在社交礼节（礼节）中表达了什么？',
    answer: '对受礼者的诚意、尊重与周到体贴',
    distractors: [
      '担心对方接不住物品而故意炫耀自己的手部力量',
      '只有在正式法庭宣誓场合才允许使用双手的规定',
      '暗示礼物十分昂贵，要求对方立刻回赠同等现金',
    ],
    rationale: 'Using both hands (双手递接, shuāngshǒu dìjiē) when offering tea, a business card, or a gift is a fundamental gesture of sincerity and respect (礼节, lǐjié) in Chinese social interactions.',
    wrongReasons: [
      'Two-handed presentation conveys polite deference rather than showing off physical strength.',
      'Offering items with both hands is an everyday hospitality norm at homes, offices, and banquets.',
      'Respectful presentation honors the recipient without demanding immediate cash repayment.',
    ],
  },
  // Topic 2.6 (+2)
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在学习中文的演讲中，老师鼓励大家：“语言积累不能急于求成，每天坚持背十个词、读一段短文，时间长了自然能‘水滴石穿’。”成语“水滴石穿”在这里比喻什么？',
    answer: '只要持之以恒地努力，微小的积累也能成就大事',
    distractors: [
      '雨天出门如果不带雨伞，石板路很快就会被雨水冲塌',
      '只要考前通宵突击一晚，就能轻松掌握全部外语知识',
      '石头比水更坚硬，说明困难太大根本不可能克服',
    ],
    rationale: 'The four-character idiom 水滴石穿 (shuǐ dī shí chuān, "dripping water wears through stone") praises patient, steady daily perseverance (持之以恒) overcoming daunting goals.',
    wrongReasons: [
      'The idiom is a figurative metaphor for persistence rather than a literal weather warning about umbrellas.',
      'Cramming for a single night directly contradicts the gradual daily habit the teacher recommends.',
      'The proverb teaches that steady effort eventually conquers hard obstacles rather than giving up.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '小张刚搬到新城市工作，遇到困难时总能积极调整心态，很快就交到了朋友。同事夸他“随遇而安”，而另一位遇事总担心天塌下来的朋友则常被劝不要“杞人忧天”。“杞人忧天”的意思是？',
    answer: '为没有根据或不必要的虚幻事情过度担忧',
    distractors: [
      '像气象学家一样提前研究台风路径做好科学防灾',
      '每天晚上喜欢抬头观察星座并记录天文变化',
      '搬到新地方后能够迅速适应环境并保持乐观心境',
    ],
    rationale: 'From the classical Daoist fable of a man from Qi fearing the sky might fall, 杞人忧天 (Qǐrén yōutiān) describes groundless, excessive anxiety over imaginary worries.',
    wrongReasons: [
      'Scientific weather forecasting is rational preparedness, whereas 杞人忧天 warns against baseless panic.',
      'Stargazing and astronomy reflect curiosity rather than worrying the sky will collapse.',
      'Adapting cheerfully to a new environment defines 随遇而安 (suíyù ér ān), not 杞人忧天.',
    ],
  },

  // ===================== UNIT 3: 美与艺术的影响 (+13 -> 50) =====================
  // Topic 3.1 (+2)
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中国传统文人书房讲究“文房四宝”，它们是练习书法与创作水墨画的基础器具。“文房四宝”具体指哪四样物品？',
    answer: '笔、墨、纸、砚',
    distractors: [
      '琴、棋、书、画',
      '茶、壶、杯、盘',
      '油、盐、酱、醋',
    ],
    rationale: 'The "Four Treasures of the Study" (文房四宝, wénfáng sìbǎo) are brush (笔, bǐ), inkstick (墨, mò), xuan paper (纸, zhǐ), and inkstone (砚, yàn)—essential to calligraphy and ink-wash painting.',
    wrongReasons: [
      '琴棋书画 (qín qí shū huà) are the Four Arts of the classical scholar rather than writing implements.',
      'Tea utensils belong to Gongfu tea culture (茶具) rather than the studio writing treasures.',
      'Oil, salt, soy sauce, and vinegar are kitchen staples unrelated to calligraphy studios.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '欣赏中国传统山水画时，画幅中往往大片留白，不把天空和水面涂满颜色，这种手法叫做“留白”。画家运用“留白”追求什么美学效果？',
    answer: '营造意境空灵的想象空间，体现虚实相生的东方审美',
    distractors: [
      '因为古代颜料和墨汁太贵，画家无力画完一整张宣纸',
      '因为山水画只允许画人物肖像，不允许描绘云雾水面',
      '为了让观众把空白区域剪下来重新用来练习写字',
    ],
    rationale: 'Intentional negative space (留白, liúbái) in Chinese ink-wash landscapes (水墨画) evokes mist, water, and poetic atmosphere (意境), inviting the viewer\'s imagination through interplay of void and form (虚实相生).',
    wrongReasons: [
      'Master ink painters purposefully compose unpainted space as a sophisticated aesthetic choice, not due to ink shortages.',
      'Landscapes depict mountains, clouds, and water specifically by letting untouched paper suggest mist and rivers.',
      'Leaving breathing room in a scroll composition is integral to the artwork rather than scrap paper.',
    ],
  },
  // Topic 3.2 (+2)
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中国古代木结构建筑如北京故宫和山西应县木塔，广泛采用“榫卯（sǔnmǎo）”结构，构件之间凹凸咬合，几乎不用一根铁钉。这种工艺的优势是什么？',
    answer: '连接稳固且富有弹性，既美观耐用又能有效缓冲地震晃动',
    distractors: [
      '只适合搭建使用一两天就会倒塌的临时帐篷',
      '建筑完工后完全无法拆卸修缮，坏一根木头就得全拆',
      '必须依靠现代大型钢筋混凝土机械才能组装完成',
    ],
    rationale: 'Mortise-and-tenon joinery (榫卯, sǔnmǎo) interlocks wooden beams without metal nails, absorbing seismic energy flexibly and allowing damaged timbers to be replaced during restoration.',
    wrongReasons: [
      'Historic timber pagodas and palaces built with 榫卯 have stood securely for centuries rather than days.',
      'Interlocking joinery actually allows craftsmen to disassemble and repair worn beams modularly.',
      'Ancient Chinese carpenters perfected 榫卯 joinery millennia before modern steel-reinforced concrete existed.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '苏州古典园林面积不大，却巧妙运用曲径、花窗、假山、池塘与“借景”手法把园外远山宝塔引入视野，达到“移步换景”之妙。这反映了什么造园哲学？',
    answer: '虽由人作，宛自天开，追求人与自然的和谐共融',
    distractors: [
      '把所有花草树木修剪成严格对称的几何直线方块',
      '用高大无窗的水泥围墙彻底遮挡园外的一切自然景色',
      '在园内铺满柏油路面以方便大型汽车直接驶入游览',
    ],
    rationale: 'Suzhou gardens (苏州园林) embody "though crafted by human hands, appearing as if opened by heaven" (虽由人作，宛自天开), using borrowed scenery (借景) and winding paths to harmonize architecture with nature.',
    wrongReasons: [
      'Unlike rigid geometric French formal gardens, Chinese classical gardens celebrate organic curves and asymmetry.',
      'Lattice windows (花窗) and borrowed scenery deliberately frame distant pagodas and hills rather than blocking them.',
      'Classical gardens are intimate pedestrian sanctuaries of stone paths and ponds rather than car roadways.',
    ],
  },
  // Topic 3.3 (+2)
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '京剧舞台上道具十分简约，演员手拿一根马鞭挥舞就代表策马奔腾，摇动木桨就代表行舟江上。这种表演美学被称作什么？',
    answer: '写意与虚拟化表演，靠精湛身段激发观众想象',
    distractors: [
      '完全写实主义，必须把真马和真船直接搬上剧院舞台',
      '只播放事先录好的电影画面，演员无需现场唱念做打',
      '因为京剧没有音乐伴奏，演员只能用道具发出敲击声',
    ],
    rationale: 'Peking Opera (京剧, Jīngjù) relies on stylized, symbolic mime (虚拟化/写意) where a tasseled riding crop (马鞭) and disciplined choreography (唱念做打) conjure galloping horses or rivers in viewers\' minds.',
    wrongReasons: [
      'Stylized props deliberately replace literal horses and boats rather than staging realistic animals onstage.',
      'Live singing, recitation, acrobatics, and stylized movement are the heart of Peking Opera performance.',
      'Traditional ensembles featuring jinghu fiddle and percussion accompany Peking Opera dynamically throughout.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '近年来，一些年轻民乐演奏者在网络平台用二胡、琵琶、古筝演绎流行音乐与电影配乐，收获数百万关注，也带动不少青少年报名学习民乐。这一现象说明了什么？',
    answer: '传统器乐通过跨界创新与新媒体传播能够焕发现代生命力',
    distractors: [
      '传统中国民族乐器只能演奏几百年前的固定曲目',
      '现代年轻人对一切传统音乐形式都毫无兴趣',
      '二胡和古筝因为音域太窄而无法表现现代节奏',
    ],
    rationale: 'Young musicians playing pop and film scores on erhu (二胡), pipa (琵琶), and guzheng (古筝) online demonstrate how creative cross-genre fusion revitalizes traditional instruments for new audiences.',
    wrongReasons: [
      'Adapting contemporary melodies proves traditional instruments are versatile well beyond ancient repertoire.',
      'Millions of views and rising youth enrollment show enthusiastic contemporary interest in folk instruments.',
      'Expressive sliding pitch and broad plucking ranges let erhu and guzheng handle modern rhythms skillfully.',
    ],
  },
  // Topic 3.4 (+2)
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '唐代诗人李白《静夜思》中写道：“举头望明月，低头思故乡。”短短十字跨越千年依然家喻户晓，这首诗主要抒发了哪种人类共通的情感？',
    answer: '游子身处异乡时凝望明月油然而生的思乡之情',
    distractors: [
      '古代天文学家记录月食精准时间的科学实验笔记',
      '将军在战场上指挥千军万马获胜后的豪迈宣言',
      '商人在集市上计算银两账目时的精明商业心得',
    ],
    rationale: 'Li Bai\'s Tang quatrain "Quiet Night Thought" (静夜思, Jìng Yè Sī) pairs looking up at the bright moon with lowering one\'s head in homesickness (思乡之情), a universal emblem of longing for home.',
    wrongReasons: [
      'The poem expresses lyrical nostalgia rather than recording scientific lunar eclipse measurements.',
      'Its quiet bedroom mood contrasts sharply with battlefield triumph or military speeches.',
      'The imagery focuses on moonlight and hometown memory rather than commercial accounting.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '江西景德镇被誉为“瓷都”，如今除了坚守传统青花瓷手绘技艺的老匠人，还吸引了大批海内外年轻“景漂”设计师来此开设创意陶瓷工作室。这反映了什么趋势？',
    answer: '传统非遗工艺正通过代际接力与国际设计交流实现活化传承',
    distractors: [
      '景德镇已全面停产传统瓷器，全部改建为大型钢铁厂',
      '年轻设计师只允许照搬明清旧图样，严禁任何原创设计',
      '手绘陶瓷技艺因为太简单，不需要长期专业训练即可掌握',
    ],
    rationale: 'In porcelain capital Jingdezhen (景德镇), master blue-and-white (青花瓷) artisans working alongside young "Jingpiao" (景漂) designers from China and abroad revitalize intangible heritage through creative exchange.',
    wrongReasons: [
      'Jingdezhen thrives specifically on its living porcelain ecosystem rather than replacing kilns with steel mills.',
      'Creative ceramic studios encourage fresh contemporary forms alongside respect for historical techniques.',
      'Fine porcelain throwing, glazing, and hand-painting demand years of disciplined studio apprenticeship.',
    ],
  },
  // Topic 3.5 (+3)
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '如今在中国各大博物馆、古镇甚至毕业典礼上，常能看到身着马面裙等“新中式”服饰的年轻人，他们把传统纹样与现代剪裁自然混搭。这种风潮反映了什么？',
    answer: '年轻一代的文化自信与将传统美学融入日常生活的创造力',
    distractors: [
      '年轻人希望废除现代舒适衣物，每天穿着厚重古代官服上班',
      '学校强制规定所有毕业生必须穿着统一样式的清代礼服',
      '中国服装市场从此不再销售牛仔裤、运动鞋或西装',
    ],
    rationale: 'Blending horse-face skirts (马面裙, mǎmiànqún) and classic motifs with modern tailoring in "New Chinese Style" (新中式) reflects cultural confidence and practical everyday creativity.',
    wrongReasons: [
      'New Chinese Style specifically updates traditional silhouettes for daily comfort rather than wearing heavy court robes.',
      'Students choose Neo-Chinese attire voluntarily for photos and outings rather than facing mandatory dress codes.',
      'Modern casual wear and sneakers often get styled right alongside traditional skirts in everyday fashion.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: '一位文创策展人提到：“真正的‘国潮’设计不是把龙凤图案生硬地贴在商品上，而是提炼传统色系、器型与哲学意蕴，让产品好用又耐看。”策展人强调了什么标准？',
    answer: '深入理解传统文化精髓并与现代实用功能有机结合',
    distractors: [
      '只要商品包装上印有越多繁体古字，设计水平就越高',
      '国潮产品只需要外观华丽，完全不必考虑日常实用性',
      '拒绝借鉴任何现代人体工学或极简设计理念',
    ],
    rationale: 'Authentic Guochao (国潮, national-trend design) goes beyond superficial motif stickers by distilling traditional palettes, forms, and aesthetics into functional, enduring modern objects.',
    wrongReasons: [
      'The curator explicitly warns against slapping surface symbols or scripts onto goods without deeper design thought.',
      'Making items both practical (好用) and visually enduring (耐看) places usability at the center.',
      'Integrating traditional aesthetics with contemporary ergonomics is key to successful modern design.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '近年来社交媒体上越来越多人反思单一的“白幼瘦”容貌焦虑，提倡健康小麦色肌肤、力量感健身美与自然自信的气质。这一讨论反映了什么变化？',
    answer: '当代审美观念正从单一刻板标准转向多元健康自信',
    distractors: [
      '公众一致认为所有人都必须保持完全相同的身高和体重',
      '年轻人不再参加任何体育锻炼或户外阳光活动',
      '媒体完全禁止人们在社交平台上分享运动健身心得',
    ],
    rationale: 'Pushing back against narrow "pale, youthful, ultra-thin" (白幼瘦) appearance anxiety in favor of athletic strength and natural confidence reflects a broader shift toward diverse, healthy beauty ideals.',
    wrongReasons: [
      'Challenging rigid appearance norms directly rejects forcing everyone into a single body mold.',
      'Celebrating athletic strength and tanned outdoor skin encourages rather than discourages active sports.',
      'Fitness and wellness sharing plays a positive role in broadening contemporary standards of beauty.',
    ],
  },
  // Topic 3.6 (+2)
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '影评人评价一部动画电影：“全片在敦煌飞天色彩与配乐上堪称惊艳，美中不足的是后半段节奏略显仓促，人物动机交代还不够充分。”影评人的态度是？',
    answer: '整体赞赏视听美学成就，同时客观指出叙事节奏的短板',
    distractors: [
      '彻底否定整部电影，认为画面、音乐和剧情一无是处',
      '盲目吹捧影片毫无缺点，回避任何剧情结构问题',
      '承认自己只看了十秒预告片，对影片内容并不了解',
    ],
    rationale: 'Pairing high praise (堪称惊艳, "truly stunning") for Dunhuang color palettes with the polite critique idiom 美中不足 ("a minor flaw in something beautiful") signals a balanced, constructive aesthetic review.',
    wrongReasons: [
      'Praising the Dunhuang visual artistry and soundtrack clearly shows appreciation rather than total dismissal.',
      'Noting rushed pacing and thin character motivation proves the critic is candid rather than blindly flattering.',
      'Evaluating second-half pacing and soundtrack detail confirms the reviewer watched the entire animated film.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在文化比较演讲中，学生说：“中国传统园林讲究曲径通幽、含蓄内敛；相比之下，欧洲古典宫廷花园往往以中轴对称和开阔视野见长。”“相比之下”在这里起什么作用？',
    answer: '引出鲜明对比，清晰凸显两种园林美学风格的差异',
    distractors: [
      '表示两者在设计理念与空间布局上完全没有任何区别',
      '说明前一句提到的中国传统园林其实位于欧洲巴黎',
      '引出时间顺序，表示必须先建欧洲花园再建中国园林',
    ],
    rationale: 'The discourse marker 相比之下 (xiāngbǐ zhī xià, "by comparison / in contrast") cleanly pivots AP Cultural Comparison speeches from one tradition\'s subtle winding paths to another\'s axial symmetry.',
    wrongReasons: [
      '相比之下 highlights meaningful stylistic contrast rather than claiming the two garden traditions are identical.',
      'The phrase compares two distinct geographical traditions rather than relocating Chinese gardens to Paris.',
      'It organizes thematic comparison rather than asserting a strict chronological construction sequence.',
    ],
  },

  // ===================== UNIT 4: 科学技术与生活 (+13 -> 50) =====================
  // Topic 4.1 (+2)
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '如今在中国许多城市的菜市场、便利店甚至街边早餐摊，顾客只需用手机扫一下二维码就能完成付款。为了方便外籍游客和习惯用现金的老人，政府近年也强调了什么原则？',
    answer: '在保持移动支付便利的同时，保障现金与境外银行卡顺畅使用',
    distractors: [
      '宣布全面废除纸币人民币，拒收一切现金交易',
      '禁止所有街边小摊和菜市场使用手机扫码收款',
      '要求外籍游客来华旅游前必须先关闭手机网络功能',
    ],
    rationale: 'While QR mobile payments (移动支付, yídòng zhīfù) dominate daily commerce, recent policies require merchants to accept cash (拒收现金违法) and support international cards so seniors and foreign visitors pay smoothly.',
    wrongReasons: [
      'Renminbi banknotes remain legal tender and businesses are legally prohibited from refusing cash.',
      'QR payments remain widely welcomed alongside cash and card options rather than being banned at markets.',
      'Visitors often link international bank cards to mobile payment apps using mobile data for convenience.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '许多超级应用（如微信、支付宝）把即时聊天、预约挂号、缴纳水电费、乘公交码和外卖服务集成在同一个平台里。这种“一站式”生态带来的潜在隐忧是什么？',
    answer: '过度依赖单一平台可能引发隐私保护、账号安全与断网不便风险',
    distractors: [
      '用户每天必须携带十台不同品牌的手机才能出门坐公交',
      '市民再也无法在网上预约医院门诊或缴纳家庭电费',
      '平台集成服务后，所有城市公交车都将停止运营',
    ],
    rationale: 'All-in-one super-apps deliver remarkable convenience, yet concentrating messaging, transit, utilities, and medical booking in one account raises stakes around data privacy, account lockout, and battery/network outages.',
    wrongReasons: [
      'Integrating services into a single super-app reduces hardware clutter rather than requiring ten phones.',
      'Hospital appointment booking and utility bill payment are precisely the conveniences super-apps provide.',
      'Digital transit QR codes streamline boarding while city buses continue operating on normal routes.',
    ],
  },
  // Topic 4.2 (+2)
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '“复兴号”高铁以每小时约350公里的速度连接起北京、上海、广州、成都等各大城市群，并支持刷身份证直接进站。高铁网络对民众生活最直接的改变是？',
    answer: '大幅缩短跨城通勤与探亲时间，形成便捷的“几小时生活圈”',
    distractors: [
      '取消所有城市之间的铁路客运，改回步行和马车出行',
      '规定乘客每次坐高铁必须提前一个月手写纸质申请书',
      '让所有旅客的跨省出行时间比普通绿皮火车更漫长',
    ],
    rationale: 'Fuxing high-speed trains (复兴号高铁, Fùxīnghào gāotiě) cruising near 350 km/h with paperless ID-card boarding compress intercity travel into convenient multi-hour commuting and family-visit corridors.',
    wrongReasons: [
      'High-speed rail has vastly expanded modern passenger train networks across Chinese city clusters.',
      'Passengers book digital tickets in seconds on the 12306 app and tap their ID directly at ticket gates.',
      'At 350 km/h, high-speed rail is dramatically faster than older conventional slow trains (绿皮火车).',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '针对早晚高峰地铁站口共享单车乱停放阻塞盲道的问题，不少城市划定了电子围栏停车区，只有停进指定白线内才能顺利锁车计费停止。这一治理思路体现了？',
    answer: '借助智能技术引导文明停放，兼顾出行便利与公共空间秩序',
    distractors: [
      '彻底销毁全市所有共享单车，禁止市民骑自行车上班',
      '鼓励市民把单车随意停在盲道和消防通道中央',
      '取消地铁站附近所有步行人行道以改建私人停车场',
    ],
    rationale: 'Geofenced bike-parking zones (电子围栏, diànzǐ wéilán) near subway exits use smart technology to preserve last-mile shared-bike convenience while keeping tactile sidewalks (盲道) clear and safe.',
    wrongReasons: [
      'Cities regulate shared bikes through smart parking rules rather than destroying bikes or banning cycling.',
      'Electronic parking zones specifically prevent bikes from blocking tactile paving and emergency lanes.',
      'Organizing bike zones protects pedestrian walkways instead of replacing sidewalks with private car lots.',
    ],
  },
  // Topic 4.3 (+2)
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '面对部分老年人不会在网上抢医院挂号或看不清手机小字的“数字鸿沟”现象，许多政务APP和医院推出了“长辈模式（大字版）”并保留人工服务窗口。这说明了什么？',
    answer: '科技进步应当注重适老化包容，不能让老年群体被边缘化',
    distractors: [
      '老年人完全不应该接触任何智能手机或现代医疗设施',
      '所有医院都已取消线下人工窗口，只接受机器人看病',
      '软件界面字体越小、步骤越复杂就越受退休老人欢迎',
    ],
    rationale: 'Large-font "elder modes" (长辈模式, zhǎngbèi móshì) paired with staffed service counters bridge the digital divide (数字鸿沟), ensuring technological modernization remains inclusive for aging citizens.',
    wrongReasons: [
      'Accessible elder-friendly interfaces empower seniors to use digital tools safely rather than excluding them.',
      'The passage explicitly notes that hospitals preserve human service windows alongside digital apps.',
      'Enlarged text and simplified menus directly solve readability hurdles caused by tiny fonts and complex steps.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '中学生在语文课上讨论短视频信息真伪时发现：一些配着耸动标题的“养生偏方”其实毫无医学依据，只为博取点击量。这提醒我们上网时应具备哪种能力？',
    answer: '核查权威来源、理性辨别信息真伪的媒介素养',
    distractors: [
      '只要短视频点赞数超过十万就立刻转发给所有家人照做',
      '关闭全部科普频道，只相信标题最夸张的匿名账号',
      '认为互联网上所有医疗和科学资料全部都是虚假编造的',
    ],
    rationale: 'Recognizing clickbait health myths (养生偏方) in short-video feeds underscores media literacy (媒介素养): checking authoritative medical sources instead of trusting sensational headlines.',
    wrongReasons: [
      'Viral like counts often reflect sensationalism rather than verified clinical accuracy, so unverified forwarding is risky.',
      'Anonymous sensational accounts are far less trustworthy than accredited medical and science educators.',
      'Media literacy teaches discerning reliable peer-reviewed sources from rumors rather than rejecting all online knowledge.',
    ],
  },
  // Topic 4.4 (+2)
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中医讲求“治未病”与整体调理，例如根据二十四节气调整饮食作息、通过针灸和推拿舒缓慢性疼痛；而遇到急性外伤或感染时，现代医院往往采用“中西医结合”。这种模式的特点是？',
    answer: '发挥传统预防调理与现代精准诊疗各自所长，优势互补',
    distractors: [
      '在急救手术室里完全禁止使用现代麻醉和外科仪器',
      '认为中医针灸与草药在现代医疗中没有任何辅助价值',
      '要求所有急诊患者只喝草药茶而不做任何影像学检查',
    ],
    rationale: 'Integrating Traditional Chinese Medicine\'s preventive philosophy (治未病, zhì wèibìng) and acupuncture with modern acute diagnostics and surgery (中西医结合) leverages the complementary strengths of both systems.',
    wrongReasons: [
      'Modern Chinese hospitals rely fully on modern anesthesia, imaging, and surgical care for acute emergencies.',
      'Acupuncture and rehabilitation therapies remain widely respected complements for pain relief and recovery.',
      'Emergency patients receive rapid modern diagnostics rather than substituting herbal tea for urgent imaging.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '通过远程会诊系统，偏远山区的县医院医生可以实时把高清CT影像传给北京、上海三甲医院的专家团队共同制定治疗方案。这项医疗科技最大的社会效益是？',
    answer: '打破地理限制，让优质医疗资源惠及基层与偏远地区患者',
    distractors: [
      '迫使山区患者必须坐三天长途车亲自到北京排队挂号',
      '让大城市专家团队不再需要阅读任何医学影像资料',
      '大幅提高基层乡镇卫生院的常规体检挂号费用',
    ],
    rationale: 'Telemedicine consultations (远程会诊, yuǎnchéng huìzhěn) transmit high-resolution CT scans from rural county clinics to top urban specialists, narrowing geographic gaps in specialized healthcare access.',
    wrongReasons: [
      'Remote consultations save rural patients arduous multi-day trips and lodging expenses in major cities.',
      'Specialists carefully review transmitted high-definition CT images together with local physicians.',
      'Sharing specialist expertise digitally lowers travel and overall care costs for rural families.',
    ],
  },
  // Topic 4.5 (+3)
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '中国“天宫”空间站曾多次开展“天宫课堂”太空科普直播，航天员在微重力环境下展示水球光学实验并与全国中小学生实时问答。这项活动主要产生什么影响？',
    answer: '激发青少年探索科学奥秘的兴趣，拉近前沿航天与公众的距离',
    distractors: [
      '要求所有中学生毕业前必须独立建造一枚运载火箭',
      '证明太空微重力环境与地球表面的重力规律完全一致',
      '禁止国内外科学爱好者观看公开的太空教学录像',
    ],
    rationale: 'Live "Tiangong Classroom" (天宫课堂) broadcasts from China\'s space station let taikonauts demonstrate microgravity physics and answer student questions, sparking STEM curiosity nationwide.',
    wrongReasons: [
      'Space lectures inspire scientific curiosity rather than demanding middle schoolers build launch rockets.',
      'Floating water spheres visibly illustrate how microgravity differs dramatically from Earth\'s surface gravity.',
      'Public broadcasts and archived lessons are shared openly to popularize aerospace science globally.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '针对生成式人工智能（AI）在校园写作中的普及，某中学发布指引：允许学生用AI查找背景资料或检查语法，但严禁直接把AI生成的文章当成个人原创作业提交。学校划定的核心原则是？',
    answer: '把AI定位为学习辅助工具，同时坚守学术诚信与独立思考',
    distractors: [
      '完全禁止师生在任何研究或语言学习中使用计算机技术',
      '鼓励学生把所有论文和读后感全部交给AI自动代写',
      '宣布语文写作课以后不再评估学生的逻辑与表达能力',
    ],
    rationale: 'Allowing generative AI for background lookup and grammar checks while banning submission of AI-written essays establishes responsible tech ethics: AI as a study aid without sacrificing academic integrity.',
    wrongReasons: [
      'Permitting background research and grammar feedback embraces constructive technology use rather than banning computers.',
      'Passing off AI-generated essays as original student work is explicitly prohibited by the school guideline.',
      'Protecting original writing ensures teachers continue nurturing students\' independent reasoning and voice.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在青海和内蒙古的戈壁荒漠里，成片光伏板下长出了耐旱牧草，羊群在板下吃草乘凉，实现了“板上发电、板下牧羊”的生态光伏模式。这一创新体现了什么理念？',
    answer: '清洁能源开发与生态修复、农牧民增收协同共赢',
    distractors: [
      '建造光伏电站必然导致周边草原寸草不生彻底荒漠化',
      '只重视电力出口而完全忽略当地牧民的生活生计',
      '用煤炭火力发电全面替代西部地区的太阳能和风能',
    ],
    rationale: 'Agrivoltaic solar farms ("generating electricity above panels, grazing sheep below", 板上发电、板下牧羊) reduce desert evaporation, revive vegetation, supply clean energy, and boost local herders\' incomes.',
    wrongReasons: [
      'Panel shade actually cuts soil evaporation and helps drought-tolerant grass regrow in arid regions.',
      'Opening shaded pastures for sheep herding directly supports local pastoral livelihoods alongside clean power.',
      'Desert solar arrays expand renewable electricity rather than replacing renewables with coal-fired plants.',
    ],
  },
  // Topic 4.6 (+2)
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '某高校图书馆公告：“由于系统将于本周六22:00至周日06:00升级，在线借阅预约功能暂停；因此请同学们提前下载所需电子文献，纸质图书仍可在周日08:00开馆后照常借还。”哪项理解正确？',
    answer: '周六晚十点到周日清晨六点无法在线预约，周日上午八点后可借纸质书',
    distractors: [
      '图书馆整个周末两天完全关闭，周日全天不能借还纸质书',
      '在线借阅预约功能从本周六上午八点就开始停止服务',
      '系统升级完成后，所有电子文献都将被永久删除不再提供',
    ],
    rationale: 'The cause-effect connector pair 由于...因此... ("because... therefore...") clarifies the exact window: online reservations pause Saturday 22:00–Sunday 06:00, while physical book checkout resumes normally at Sunday 08:00.',
    wrongReasons: [
      'The notice explicitly confirms physical books can still be borrowed and returned after the 08:00 Sunday opening.',
      'The maintenance outage begins Saturday night at 22:00 (10 p.m.), not Saturday morning at 08:00.',
      'Routine system upgrades temporarily pause access without permanently deleting digital library collections.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '观察句子：“技术团队把老旧的纸质档案全部扫描成了高清电子版，这些珍贵史料也被全国读者免费检索阅读。”句中“把”字句和“被”字句分别突出了什么？',
    answer: '前者强调技术团队对档案的处理结果，后者突出史料受到广泛利用',
    distractors: [
      '前者表示档案被意外烧毁，后者说明读者拒绝查阅任何资料',
      '两个分句都表示被动语态，且都没有交代任何动作结果',
      '“把”字和“被”字在现代汉语中意思完全相同，可以随意互换',
    ],
    rationale: 'The 把 (bǎ) disposal construction highlights how the team transformed paper archives into HD digital files, while the 被 (bèi) passive shifts spotlight onto the historical records being freely accessed nationwide.',
    wrongReasons: [
      'Scanning records preserves them digitally and expands free nationwide readership rather than destroying archives.',
      '把 expresses active disposal with a clear result (扫描成了高清电子版), whereas 被 marks passive reception.',
      'Swapping 把 and 被 reverses agent and patient roles and breaks grammatical meaning in Mandarin.',
    ],
  },

  // ===================== UNIT 5: 当代生活与生活质量 (+14 -> 50) =====================
  // Topic 5.1 (+2)
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在中国许多高校校园里，学生社团百花齐放，既有辩论社、机器人社、民乐团，也有支教志愿者协会，每年秋季的“百团大战”招新活动热闹非凡。参加社团的主要收获是？',
    answer: '拓展课外兴趣、结交志同道合的朋友并锻炼组织协作能力',
    distractors: [
      '高校规定只要加入三个社团就能免修全部专业必修课',
      '“百团大战”是指各学院之间举行正式的体育格斗比赛',
      '大学生社团活动只允许大四临近毕业的学生报名参加',
    ],
    rationale: 'University club fairs humorously nicknamed "Battle of a Hundred Clubs" (百团大战, Bǎituán Dàzhàn) invite students to explore debate, robotics, folk music, and volunteering—building friendships and leadership.',
    wrongReasons: [
      'Extracurricular clubs enrich campus life alongside—never replacing—mandatory academic major coursework.',
      'The playful nickname refers to lively autumn recruitment booths competing for sign-ups, not combat sports.',
      'Freshmen and sophomores are typically the most eager participants joining campus clubs each fall.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '除了普通高中升入综合大学的路径外，近年中国也在加强现代职业教育建设，让擅长机械制造、烹饪、动漫设计或护理的学生同样能考取本科层次职业学位。这一改革的目的是？',
    answer: '拓宽多元成才通道，提升高技能人才的社会认可度',
    distractors: [
      '关闭所有普通高中和综合大学，只保留单一职业学校',
      '限制职业院校毕业生今后升学深造和职业晋升的空间',
      '表明现代制造业和医疗护理领域不再需要专业技能培训',
    ],
    rationale: 'Building undergraduate-level vocational degrees (职业本科) opens respected, upward-mobile pathways for hands-on learners in robotics, culinary arts, animation, and nursing alongside traditional universities.',
    wrongReasons: [
      'Strengthening vocational tracks complements general universities rather than shutting academic schools down.',
      'Creating vocational bachelor\'s pathways specifically expands—not restricts—further study and career advancement.',
      'Advanced manufacturing and healthcare rely heavily on specialized technical mastery and formal training.',
    ],
  },
  // Topic 5.2 (+2)
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '中国“八大菜系”各具风味：川菜讲究麻辣鲜香，粤菜追求清淡本味，淮扬菜注重刀工细致与火候平和。这种丰富多元的饮食版图主要由什么因素塑造？',
    answer: '各地气候物产、地理环境与历史生活习惯的长期积淀',
    distractors: [
      '古代朝廷用抽签方式随机分配给每个省份一种单一调料',
      '所有中国菜系都禁止使用当地出产的新鲜蔬菜和海鲜',
      '南北方气候和农作物完全一致，没有地域物产差别',
    ],
    rationale: 'China\'s Eight Great Culinary Traditions (八大菜系, Bādà Càixì)—from numbing-spicy Sichuan (川菜) to delicate Cantonese (粤菜) and refined Huaiyang—evolved from regional climates, ingredients, and local history.',
    wrongReasons: [
      'Regional flavors developed organically from local produce, humidity, and trade rather than imperial lotteries.',
      'Cantonese and Huaiyang cooking in particular celebrate peak freshness in local seafood and seasonal vegetables.',
      'China spans cold northern wheat plains to humid southern river valleys, yielding vastly different regional crops.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在中国传统中餐圆桌宴请时，通常先请长辈或主宾入座面向门口的上座，且不要把筷子垂直插在米饭碗里。这背后的礼仪含义是什么？',
    answer: '尊老敬客，并避开类似祭祀上香的不吉利餐桌忌讳',
    distractors: [
      '因为面向门口的座位最冷，专门留给地位最低的晚辈',
      '把筷子垂直插进米饭里代表称赞厨师手艺非常高超',
      '中餐圆桌聚餐规定每位客人都不能与邻座交谈说话',
    ],
    rationale: 'Seating elders or guests of honor facing the entrance (上座) shows deference, while never sticking chopsticks upright into rice avoids resembling funeral incense offerings (餐桌礼仪与忌讳).',
    wrongReasons: [
      'Facing the door is the most honored seat (主位/上座), reserved for the eldest or most esteemed guest.',
      'Sticking chopsticks vertically in a rice bowl is a serious dining taboo linked to funerary incense, never praise.',
      'Round-table shared dining (团圆饭) specifically encourages lively conversation and warm hospitality among guests.',
    ],
  },
  // Topic 5.3 (+2)
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '清晨六七点走进中国各地的城市公园，总能见到市民打太极拳、踢毽子、练书法地书（用清水在石板上写字）或跳健身操。这种晨练文化体现了什么生活观念？',
    answer: '把低成本、重社交的日常养生融入公共空间与社区生活',
    distractors: [
      '市民必须购买昂贵的私人俱乐部会员卡才能进入市政公园',
      '地书是用油漆在公园石板上永久涂鸦，难以清洗',
      '只有专业运动员才被允许在清晨进入城市公园散步',
    ],
    rationale: 'Morning park culture (晨练, chénliàn)—featuring Tai Chi (太极拳), shuttlecock kicking (踢毽子), and water calligraphy (地书)—embeds accessible, social wellness right into free public parks.',
    wrongReasons: [
      'Municipal parks across China are open public spaces welcoming residents for free morning exercise.',
      'Water calligraphy uses clean water that evaporates cleanly without leaving paint or graffiti behind.',
      'Retirees, office workers, and families of all fitness levels gather casually in parks every morning.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '针对傍晚广场舞音响音量过大影响周边住户休息的争议，许多社区与舞队协商改用定向音箱或无线蓝牙耳机，并约定晚上九点准时结束。这种解决方式体现了什么？',
    answer: '通过社区协商与技术微调平衡健身娱乐与邻里安宁',
    distractors: [
      '社区强行取缔一切广场舞活动，禁止中老年人傍晚出门',
      '舞队坚持把音响开到最大，通宵达旦在居民楼下播放音乐',
      '周边住户被迫全部搬离城市，让出小区作为专用舞厅',
    ],
    rationale: 'Adopting directional speakers, wireless headphones, and a 9 p.m. curfew for square dancing (广场舞, guǎngchǎngwǔ) illustrates pragmatic civic compromise respecting both elder wellness and neighbors\' quiet rest.',
    wrongReasons: [
      'Negotiating technical solutions preserves joyful evening dancing instead of banning older residents from gathering.',
      'Setting a 9 p.m. end time and using headphones directly lowers late-night noise disturbance.',
      'Collaborative rules let dancers and residents share neighborhood plazas harmoniously without anyone moving away.',
    ],
  },
  // Topic 5.4 (+3)
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '面对一线城市高昂的房租和快节奏通勤，近年不少大学毕业生选择前往成都、杭州、长沙、青岛等“新一线”或二线城市就业。他们最看重的综合因素通常是？',
    answer: '产业发展机会与合理居住成本、生活舒适度之间的平衡',
    distractors: [
      '这些城市完全没有任何互联网、科技或文化创意企业',
      '二线城市规定所有上班族每周只需工作半天即可领全薪',
      '一线城市已经全面禁止外地高校毕业生前来应聘工作',
    ],
    rationale: 'Graduates relocating to rising "New First-Tier" cities (新一线城市) like Chengdu, Hangzhou, or Changsha seek a healthier balance between strong tech/creative jobs, affordable housing, and livability.',
    wrongReasons: [
      'Cities such as Hangzhou and Chengdu host booming tech, e-commerce, gaming, and cultural industries.',
      'Graduates still work full professional schedules while enjoying shorter commutes and lower living costs.',
      'First-tier cities continue welcoming talent openly, though high housing costs prompt many to weigh alternatives.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '职场讨论中，许多年轻员工呼吁减少无效加班与“内卷”，强调在八小时工作时间内专注高效完成任务，下班后留出时间运动、读书或陪伴家人。这一诉求反映了什么？',
    answer: '对工作效率与身心健康并重的可持续职业观的追求',
    distractors: [
      '主张在上班时间完全不完成本职任务，只顾着聊天玩乐',
      '认为个人技能提升与终身学习在现代职场毫无用处',
      '反对企业建立明确合理的绩效目标与协作流程',
    ],
    rationale: 'Questioning unproductive overtime and hyper-competitive burnout (内卷, nèijuǎn) reflects young professionals advocating focused efficiency during work hours alongside restorative personal life.',
    wrongReasons: [
      'The excerpt explicitly stresses focused, high-efficiency performance during the eight-hour workday.',
      'Reading and personal growth after work actually sustain long-term skill development rather than rejecting it.',
      'Critiquing pointless overtime encourages clearer productivity metrics rather than opposing teamwork.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在一些大城市，专为年轻租客打造的“青年人才驿站”和保障性租赁住房，提供交通便利、租期稳定的小户型公寓，并配有共享自习室和健身角。这类项目有助于解决什么难题？',
    answer: '缓解刚步入社会的年轻人初期安居压力与孤独感',
    distractors: [
      '要求刚毕业的求职者必须先全款买下市中心别墅才能工作',
      '把所有市中心地铁站改建成封闭式私人高尔夫球场',
      '禁止外地来城求职的青年人租住交通便利的社区公寓',
    ],
    rationale: 'Affordable youth talent apartments (保障性租赁住房 / 青年人才驿站) with stable leases and shared study/fitness lounges ease early-career housing stress and foster community among young newcomers.',
    wrongReasons: [
      'Subsidized rental apartments specifically offer an affordable alternative to immediate home purchase.',
      'Transit-oriented youth housing leverages nearby subway access rather than replacing stations with golf courses.',
      'These municipal housing programs are created expressly to welcome young graduates and job seekers.',
    ],
  },
  // Topic 5.5 (+3)
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '近年来“Citywalk（城市漫步）”在中国年轻人中十分流行：周末约上三五好友，不赶网红打卡清单，而是沿着老胡同、梧桐街区或江边慢走，逛独立书店、尝社区小吃。这种休闲方式强调？',
    answer: '放慢脚步、深度体验城市烟火气与街区文化细节',
    distractors: [
      '一天之内乘坐飞机连续飞往五个不同国家拍照打卡',
      '全程坐在封闭大巴车里，不迈步走入任何当地街巷',
      '必须花费高额费用购买奢侈品才算完成城市漫步',
    ],
    rationale: 'Slow neighborhood strolling (城市漫步 / Citywalk) through historic hutongs, leafy avenues, indie bookstores, and local snack stalls emphasizes savoring everyday urban warmth (烟火气) over rushed checklists.',
    wrongReasons: [
      'Citywalk celebrates unhurried local exploration on foot rather than frantic multi-country flights.',
      'Walking directly through local alleys and cafés is the defining opposite of sealed tour-bus sightseeing.',
      'Browsing neighborhood streets and local eateries makes Citywalk notably budget-friendly and accessible.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '国庆黄金周期间，热门博物馆和风景名胜普遍实行分时段实名预约与客流限流，同时文旅部门推荐周边小众古镇与乡村民宿分流游客。这些举措的双重目的是？',
    answer: '既保护文物古迹与生态环境，又提升游客游览体验并带动乡村经济',
    distractors: [
      '故意劝阻国内外游客在节假日期间前往任何景点参观',
      '允许单个展厅在同一时间无限量挤入数万名观众',
      '取消所有乡村民宿经营许可，只保留市中心五星级酒店',
    ],
    rationale: 'Timed museum entry (分时段预约) paired with promoting lesser-known towns and rural homestays (乡村民宿) protects fragile heritage from overcrowding while improving visitor comfort and rural tourism revenue.',
    wrongReasons: [
      'Timed reservations organize steady access smoothly rather than discouraging holiday travel altogether.',
      'Visitor caps specifically prevent dangerous overcrowding inside historic halls and scenic trails.',
      'Cultural tourism agencies actively support charming village homestays to distribute holiday demand.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: '去中国朋友家做客时，主人常会热情地不停往客人的碗里夹菜并说“多吃点，别客气”。理解这种待客之道（好客）的关键是？',
    answer: '这是主人表达亲切热情的善意，客人可礼貌致谢并说明自己吃得很饱',
    distractors: [
      '主人觉得客人太瘦弱，想借此在餐桌上当众批评客人',
      '如果客人吃不完碗里多余的菜，就会立刻被主人赶出家门',
      '主人其实并不欢迎客人到来，只是在催促大家快点吃完离开',
    ],
    rationale: 'Repeatedly placing dishes into a guest\'s bowl (夹菜, jiácài) with "don\'t stand on ceremony" (别客气) is classic Chinese hospitality (热情好客); guests simply thank the host warmly and signal comfortably when full.',
    wrongReasons: [
      'Offering generous servings expresses warmth and generosity rather than criticizing a guest\'s appearance.',
      'Gracious hosts never expect guests to overeat uncomfortably and welcome polite thanks once satisfied.',
      'Urging guests to eat heartily is a sign of affectionate welcome rather than rushing them out the door.',
    ],
  },
  // Topic 5.6 (+2)
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '在AP中文“回复电子邮件”任务中，给一位素未谋面的高校项目负责老师写回信，最得体的开头称呼与结尾祝语组合是？',
    answer: '尊敬的李老师：您好！…… 祝您工作顺利！',
    distractors: [
      '嘿老李，最近忙啥呢？…… 拜拜，有空聊！',
      '喂，看信的人：…… 快点回复我，别拖拉！',
      '亲爱的铁哥们儿：…… 明天打球见，哈哈！',
    ],
    rationale: 'In formal AP Chinese Email Response tasks to an unfamiliar professor or program director, opening with 尊敬的X老师：您好！ and closing with 祝您工作顺利！ or 此致 敬礼 demonstrates accurate respectful register.',
    wrongReasons: [
      'Casual slang like "嘿老李" and "拜拜" is appropriate only for close friends, not an unfamiliar faculty director.',
      'Abrupt wording like "喂" and commanding someone not to delay sounds disrespectful in formal correspondence.',
      'Calling a university program coordinator "dear buddy" (铁哥们儿) seriously violates polite register.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '请选出语义最连贯的关联词填空：“____这周连续下大雨，____社区志愿队的同学们还是准时到达河岸公园清理了垃圾。”',
    answer: '尽管……还是……',
    distractors: [
      '因为……否则……',
      '只要……就绝不……',
      '与其……不如……',
    ],
    rationale: 'The concessive pair 尽管...还是... (jǐnguǎn... háishi..., "even though... still...") cleanly links the obstacle (continuous heavy rain) with the volunteers\' unwavering action (arriving on time).',
    wrongReasons: [
      '因为...否则... mixes cause and warning illogically and does not express overcoming bad weather.',
      '只要...就绝不... creates a conditional negation that contradicts the volunteers showing up faithfully.',
      '与其...不如... compares two preferences ("rather than A, better to do B") instead of stating concession.',
    ],
  },

  // ===================== UNIT 6: 全球挑战 (+14 -> 50) =====================
  // Topic 6.1 (+2)
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '深圳、杭州等中国大城市已基本实现公交车和出租车全面电动化，同时街头随处可见绿色新能源车牌的私家车。推广新能源汽车对城市最直接的环境效益是？',
    answer: '显著降低道路尾气排放与交通噪音，助力改善城市空气质量',
    distractors: [
      '让城市道路上的燃油消耗量比十年前增加一倍以上',
      '取消所有城市公共交通线路，鼓励每人开重型柴油卡车',
      '彻底消除城市修建地铁和人行天桥的必要性',
    ],
    rationale: 'Electrifying municipal bus and taxi fleets alongside green-plate EVs (新能源汽车) slashes tailpipe emissions and urban noise, directly improving air quality and advancing low-carbon living (低碳生活).',
    wrongReasons: [
      'Electric fleets replace gasoline and diesel combustion, dramatically cutting urban fossil-fuel consumption.',
      'Cities pair electric buses with rail transit rather than replacing transit with heavy diesel trucks.',
      'Subways and safe pedestrian infrastructure remain vital pillars of low-carbon urban mobility.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '“低碳生活”不仅是政府的能源规划，也体现在普通市民的日常选择里——例如夏季空调调至26度以上、自带帆布袋购物、短途优先步行或骑行。这说明了什么？',
    answer: '应对气候变化需要宏观政策推动与亿万个人日常习惯的共同参与',
    distractors: [
      '个人节能习惯微不足道，在环保行动中完全没有任何意义',
      '只有发电厂工程师能参与减碳，学生和家庭无法作出贡献',
      '低碳生活意味着冬天不能取暖、夏天彻底不能使用电器',
    ],
    rationale: 'Everyday low-carbon habits (低碳生活)—setting AC to 26°C+, carrying reusable cloth bags, and walking short trips—multiply across hundreds of millions of residents to reinforce national climate policy.',
    wrongReasons: [
      'Small daily energy savings scaled across huge populations yield substantial cumulative emissions reductions.',
      'Students and households contribute meaningfully every day through transit, food, and electricity choices.',
      'Low-carbon living focuses on smart efficiency (like 26°C AC) rather than giving up basic comfort or appliances.',
    ],
  },
  // Topic 6.2 (+2)
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在推行生活垃圾分类的城市社区中，废旧电池、过期药品和废荧光灯管必须单独投入红色垃圾桶。这类垃圾属于哪一类别？',
    answer: '有害垃圾（需专门安全处置以防污染土壤和水源）',
    distractors: [
      '厨余垃圾（可直接堆肥用于公园花坛施肥）',
      '可回收纸类（与旧报纸混合重新打浆造纸）',
      '普通建筑沙土（直接铺在小学操场跑道表面）',
    ],
    rationale: 'Under China\'s four-category waste sorting (垃圾分类, lājī fēnlèi), spent batteries, expired medicines, and fluorescent tubes go into red hazardous-waste bins (有害垃圾) to prevent heavy-metal soil and water contamination.',
    wrongReasons: [
      'Hazardous chemicals and heavy metals would poison compost rather than safely fertilizing park flowers.',
      'Batteries and pharmaceuticals cannot be pulped with waste paper and require specialized toxic disposal.',
      'Spreading hazardous battery or medicine waste on school playgrounds would pose severe health dangers.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '为践行“光盘行动”，许多高校食堂推出“半份菜”“小份饭”窗口，餐馆服务员也会主动提醒顾客适量点餐并免费提供环保打包盒。这些细节改变了哪种旧习？',
    answer: '宴请中为讲排场而过量点菜造成浪费的习惯',
    distractors: [
      '顾客在餐馆吃饭时主动结账付款的基本消费习惯',
      '餐馆使用新鲜当季食材烹制热菜的传统做法',
      '亲友节假日相聚共享美食、增进情谊的社交文化',
    ],
    rationale: 'Half-portion dishes (半份菜) and eco-friendly doggy bags under the "Clean Plate Campaign" (光盘行动, Guāngpán Xíngdòng) reshape banquet norms so hospitality no longer equates "face" (面子) with extravagant leftover food waste.',
    wrongReasons: [
      'Ordering sensible portions still involves normal payment while saving diners money and curbing waste.',
      'Fresh seasonal cooking remains celebrated; only excessive over-ordering is being thoughtfully reformed.',
      'Warm holiday meals continue thriving with thoughtful portioning and taking leftovers home responsibly.',
    ],
  },
  // Topic 6.3 (+2)
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '面对人口老龄化加速的趋势，中国正在发展“银发经济”，涵盖适老化家居改造、康复辅具研发、老年大学和康养旅游等新兴领域。这一现象说明什么？',
    answer: '老龄化既带来养老保障挑战，也催生服务老年群体新需求的相关产业',
    distractors: [
      '退休老年人没有任何消费能力、学习热情或文化生活需求',
      '社会只需关注幼儿教育，不再需要投入老年医疗与文娱设施',
      '“银发经济”是指专门开采和冶炼白银矿石的重工业部门',
    ],
    rationale: 'The "silver economy" (银发经济, yínfà jīngjì)—spanning elder-friendly home retrofits, senior universities (老年大学), and wellness tourism—shows aging societies create both care challenges and vibrant service needs.',
    wrongReasons: [
      'Demand for senior universities, accessible homes, and wellness travel proves active cultural engagement among retirees.',
      'Aging demographics require expanding—not neglecting—geriatric healthcare and lifelong-learning infrastructure.',
      '银发 ("silver hair") metaphorically refers to older adults rather than silver-mining metallurgy.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '近年来，通过农村电商直播和冷链物流，偏远山村的苹果、茶叶、菌菇能直接从田间发往全国消费者餐桌，也吸引了一批懂运营的返乡青年创业。这体现了什么发展逻辑？',
    answer: '数字物流与青年人才回流相结合，助力缩小城乡区域发展差距',
    distractors: [
      '农产品只能靠农民肩挑背扛步行到省城集市才能卖出去',
      '冷链物流让偏远乡村的新鲜水果比过去更容易腐烂变质',
      '所有乡村青年都拒绝使用电商工具销售家乡特色农产',
    ],
    rationale: 'Pairing rural e-commerce livestreams and cold-chain logistics (冷链物流) with returning young entrepreneurs connects village harvests directly to national markets, advancing rural revitalization (乡村振兴).',
    wrongReasons: [
      'Direct digital storefronts and parcel networks drastically expand market reach beyond foot-carried local stalls.',
      'Refrigerated cold-chain shipping keeps fresh mountain fruit and mushrooms crisp rather than causing spoilage.',
      'Returning graduates actively pioneer livestream marketing to boost local farmers\' incomes.',
    ],
  },
  // Topic 6.4 (+3)
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '经过数十年建立大熊猫国家公园、修复竹林生态廊道以及科学繁育，野生大熊猫数量稳步回升，其受威胁等级已从“濒危”降为“易危”。这项成就证明了什么？',
    answer: '持续的栖息地保护与生态廊道建设能切实扭转珍稀物种衰退',
    distractors: [
      '大熊猫数量已经过多，不再需要任何自然保护区加以守护',
      '只靠在城市动物园饲养几只熊猫就能解决野生栖息地破碎问题',
      '竹林生态廊道会阻碍大熊猫在不同山谷之间寻找食物与伴侣',
    ],
    rationale: 'Giant Panda National Park (大熊猫国家公园) and bamboo habitat corridors helped wild populations rebound from "Endangered" to "Vulnerable", proving sustained habitat restoration works while ongoing protection remains essential.',
    wrongReasons: [
      '"Vulnerable" (易危) still means pandas need strict long-term habitat protection rather than dismantling reserves.',
      'Reconnecting wild mountain bamboo forests—not zoo enclosures alone—is vital for genetic diversity in the wild.',
      'Ecological corridors specifically link fragmented valleys so wild pandas can forage and breed safely.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '为保护母亲河生态，中国在长江流域实施了“十年禁渔”政策，同时帮助退捕渔民转产就业、纳入社会保障。同步安排转产安置说明了什么？',
    answer: '有效的生态保护政策必须兼顾水生生物恢复与当地民众生计保障',
    distractors: [
      '禁渔期间长江沿岸居民从此不能再食用任何水产养殖鱼类',
      '环保部门只关心鱼类数量，完全不管渔民家庭的收入来源',
      '十年禁渔的主要目的是在长江主干道上修建大型游泳池',
    ],
    rationale: 'Pairing the Yangtze River ten-year fishing ban (长江十年禁渔) with job retraining and social security for former fishers balances aquatic biodiversity recovery with fair livelihood transition.',
    wrongReasons: [
      'Sustainable aquaculture fish remain widely available while wild Yangtze river stocks recover.',
      'Funding job transitions and pensions explicitly prioritizes fishing families\' economic security.',
      'The policy restores depleted native river fish and finless porpoises rather than building swimming pools.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '由于中国水资源呈现“南多北少”的空间分布特征，国家既建设调水工程，又在北方农田大力推广滴灌节水技术与城市再生水利用。这体现了什么治水策略？',
    answer: '开源调配与农业、城市高效节水双管齐下，保障长期水安全',
    distractors: [
      '北方地区降雨量常年大于南方，根本不存在缺水隐忧',
      '有了调水工程后，北方农田可以随意大水漫灌而不必节水',
      '城市生活污水经过严格净化处理后绝对不能用于绿化灌溉',
    ],
    rationale: 'Addressing China\'s "water-rich south, water-scarce north" (南多北少) imbalance through water transfer plus drip irrigation (滴灌) and recycled urban water shows supply management must go hand in hand with conservation.',
    wrongReasons: [
      'Northern China has far less precipitation per capita than southern basins, making water scarcity a core challenge.',
      'Drip irrigation explicitly replaces wasteful flood irrigation even where transfer canals operate.',
      'Treated reclaimed water (再生水) is safely and widely used for urban parks, street cleaning, and industrial cooling.',
    ],
  },
  // Topic 6.5 (+3)
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: '在“世界青年气候行动论坛”上，来自中国、美国、肯尼亚和欧洲的大学生共同分享校园零废弃实践与太阳能小发明，并合作撰写倡议书。这类跨国交流的意义在于？',
    answer: '凝聚不同文化背景青年的智慧，以务实合作应对共同的全球议题',
    distractors: [
      '证明气候变化只是某一个大洲的局部问题，与他国无关',
      '要求各国大学生放弃本国语言，只用单一模板照搬同一方案',
      '限制高校学生参与国际公益合作和环保科技展示',
    ],
    rationale: 'International youth climate forums where students from China, the U.S., Kenya, and Europe share zero-waste and solar projects show how cross-cultural cooperation turns global challenges into shared practical action.',
    wrongReasons: [
      'Climate change crosses every national border and requires global collaboration across all continents.',
      'Participants share adaptable ideas tailored to diverse local campuses rather than imposing one rigid template.',
      'Jointly authoring action proposals actively expands youth civic leadership in global sustainability.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: '在国际博物馆巡展中，秦始皇陵兵马俑与敦煌数字壁画走进世界各地展馆，同时卢浮宫、大英博物馆等机构也赴华举办特展。这种双向文化交流的作用是？',
    answer: '促进不同文明互学互鉴，增进民众之间的理解与欣赏',
    distractors: [
      '让各国民众只了解本国历史而对外来文化保持封闭排斥',
      '用商业拍卖的方式把所有国家级文物永久出售给个人',
      '表明数字化高清影像完全无法帮助观众了解古代壁画细节',
    ],
    rationale: 'Reciprocal exhibitions—Terracotta Warriors and digital Dunhuang caves touring abroad alongside Louvre or British Museum loans in China—exemplify civilizational mutual learning (文明互鉴) and public diplomacy.',
    wrongReasons: [
      'Two-way museum exchanges open windows into world history rather than encouraging cultural isolation.',
      'International museum loans remain protected public heritage that return safely home, never private auctions.',
      'High-resolution digital Dunhuang projections let global audiences examine delicate murals without harming real caves.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: '评论指出，在全球供应链紧密相连的今天，绿色航运、可降解包装和循环材料认证需要各国企业与标准机构共同制定透明规则。作者为什么强调“共同制定透明规则”？',
    answer: '因为跨国贸易的减碳与环保治理单靠单一企业或单一国家难以闭环',
    distractors: [
      '因为国际贸易已经完全中断，不再需要任何跨国货运船只',
      '因为透明环保标准会迫使所有工厂立刻停止生产日用品',
      '因为各国消费者对商品是否环保可持续完全漠不关心',
    ],
    rationale: 'Modern supply chains span dozens of countries, so green shipping and biodegradable-packaging standards only succeed when enterprises and regulators collaborate on shared, transparent benchmarks.',
    wrongReasons: [
      'The passage explicitly stresses how tightly interconnected global maritime supply chains remain today.',
      'Transparent sustainability rules guide cleaner manufacturing rather than halting everyday goods production.',
      'Rising global consumer demand for sustainable goods is a key driver behind green certification standards.',
    ],
  },
  // Topic 6.6 (+2)
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: '请选出最恰当的关联词填入新闻评论：“建设绿色低碳城市，____需要加大公共交通和可再生能源投入，____离不开每一位市民在日常出行与消费中的自觉支持。”',
    answer: '不仅……而且……',
    distractors: [
      '宁可……也不……',
      '不是……就是……',
      '哪怕……也绝不……',
    ],
    rationale: 'The progressive correlative pair 不仅...而且... (bùjǐn... érqiě..., "not only... but also...") builds a cumulative argument linking public green investment with everyday citizen support.',
    wrongReasons: [
      '宁可...也不... expresses choosing one unpleasant option over another ("would rather A than B"), fitting poorly here.',
      '不是...就是... sets up an either-or choice rather than showing both policies and citizens are needed together.',
      '哪怕...也绝不... expresses stubborn refusal ("even if... will never..."), contradicting civic participation.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: '阅读正式倡议书结尾：“无论来自哪个国家、从事何种职业，我们都同住在一个蓝色星球上，理应携手守护共同的家园。”“无论……都……”结构强化了怎样的修辞效果？',
    answer: '涵盖所有受众无一例外，突出人类命运休戚与共的普遍号召力',
    distractors: [
      '把倡议对象严格限定在少数几个国家的专业气象官员范围内',
      '表达作者对国际环保合作前景的彻底悲观与放弃态度',
      '用轻松随意的网络玩笑口吻消解环保议题的严肃性',
    ],
    rationale: 'The unconditional inclusive structure 无论...都... (wúlùn... dōu..., "no matter... all...") sweeps in every nationality and profession without exception, lending formal editorial eloquence to the shared-planet appeal.',
    wrongReasons: [
      '无论...都... deliberately broadens responsibility to everyone rather than narrowing it to a handful of officials.',
      'Calling on everyone to join hands conveys constructive solidarity rather than pessimism or surrender.',
      'Formal phrasing like 理应携手守护共同的家园 maintains an elevated diplomatic register rather than casual internet jokes.',
    ],
  },
];

module.exports = { CHINESE_ITEMS_WAVE10 };
