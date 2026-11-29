#!/usr/bin/env node
'use strict';

// 6 Chapters (Cultural Themes) x 4 rich sections = 24 sections, 24 balanced inline KCs
// (strictly 0.0% tied-or-longer rate, 0 warningCodes), and 6 concept diagrams + placements
// for AP Chinese Language & Culture Native Learning Library.

const { unitReferences } = require('./ap_chinese_language_blueprint.cjs');

const CHINESE_CHAPTER_SPECS = [
  // ===================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES =====================
  {
    unit: 1,
    summary: 'Examine evolving Chinese family structures, filial piety (孝顺), seasonal festivals, neighborhood mutual aid (社区), intergenerational expectations, and polite address register (您 vs. 你).',
    objective: 'Interpret authentic Simplified Chinese texts on family life and community rituals while choosing culturally appropriate register and kinship terminology.',
    sections: [
      {
        heading: '1.1-1.2 Family Structures, Filial Piety (孝顺) & Intergenerational Care',
        keyTerms: ['孝顺 (xiàoshùn)', '三代同堂 (multigenerational)', '空巢老人 (empty-nest elders)', '养老院 (eldercare center)', '亲情 (family bond)'],
        content: 'Across mainland China, Taiwan, Hong Kong, and Chinese diaspora communities, family relationships remain anchored in 孝顺 (xiàoshùn, filial piety)—respecting, supporting, and staying emotionally connected with parents and grandparents. While traditional 三代同堂 (three generations under one roof) households were historically widespread, rapid urbanization and smaller urban apartments have increased nuclear families alongside "near-distance" living, where grandparents live a short subway ride away to help care for grandchildren. At the same time, demographic aging and youth migration to major cities have created 空巢老人 (empty-nest elders), prompting new community canteens (社区食堂), home-visit care, and daily video calls that modernize how filial duty is practiced.',
        examples: [
          'Urban-rural adaptation: young professionals working in Shanghai or Shenzhen video-chat nightly with parents in smaller hometowns and travel home every Lunar New Year (春运, chūnyùn).',
          'Community eldercare: urban neighborhoods establish 社区养老服务中心 (community eldercare hubs) offering affordable lunches, health checks, and calligraphy clubs.',
          'Shared childcare: retired grandparents (外公/外婆 or 爷爷/奶奶) frequently pick grandchildren up from primary school while parents work full-time.',
        ],
        nonExamples: [
          'Assuming every Chinese household today still lives strictly in one traditional courtyard compound.',
          'Equating using community eldercare services with abandoning filial piety altogether.',
          'Confusing maternal grandparents (外公/外婆 or 姥爷/姥姥) with paternal grandparents (爷爷/奶奶).',
        ],
        misconception: 'Assuming modern urbanization erased 孝顺 (filial piety); in reality, Chinese families adapt filial care through regular calls, financial support, holiday reunions, and nearby housing.',
        dataRows: [
          ['三代同堂 vs. 核心家庭', 'Multigenerational ties adapt into nuclear or nearby living', 'Treating all Chinese households as identical'],
          ['空巢老人支持', 'Community canteens, digital literacy help, and family visits', 'Viewing eldercare solely as institutional abandonment'],
          ['亲属称谓 (Kinship Terms)', 'Distinguishes maternal vs. paternal lineage and seniority', 'Using one generic word for every aunt or uncle'],
        ],
        retrieval: [
          'How do urban Chinese communities support 空巢老人 (empty-nest elders) alongside family care?',
          'Explain the distinction between paternal grandparents (爷爷/奶奶) and maternal grandparents (外公/外婆).',
        ],
        transfer: 'On AP Chinese Cultural Presentations, pair traditional values (孝顺) with concrete modern practices (社区食堂, 视频通话) to demonstrate nuanced cultural depth.',
        check: {
          prompt: '[Unit 1.1 Eldercare (空巢老人)] 社区开设老年食堂和日间照料中心，主要是为了帮助哪一类家庭需求？',
          choices: [
            '子女在外工作的空巢老人',
            '准备出国留学的大学本科新生',
            '刚开业的跨国科技公司年轻高管',
            '寒暑假参加夏令营的小学低年级学生',
          ],
          answerIndex: 0,
          rationale: '老年食堂 (senior canteens) and 日间照料中心 (day-care centers) directly assist 空巢老人 (empty-nest elders) whose adult children work away from home, supporting community eldercare.',
        },
      },
      {
        heading: '1.3 Traditional Chinese Festivals & Family Rituals',
        keyTerms: ['春节 (Chūnjié)', '年夜饭 (reunion dinner)', '中秋节 (Mid-Autumn)', '清明节 (Tomb-Sweeping)', '端午节 (Dragon Boat)'],
        content: 'Traditional lunar calendar festivals bind Chinese families across distance and generations. 春节 (Lunar New Year) centers on 团圆 (tuányuán, reunion): cleaning the home to sweep away bad luck, posting red spring couplets (春联), eating 年夜饭 (New Year\'s Eve dinner with fish 鱼 symbolizing abundance 年年有余 and dumplings 饺子 in the north or rice cakes 年糕 in the south), and giving red envelopes (红包) to children and elders. 中秋节 (Mid-Autumn Festival) celebrates family wholeness under the full moon with mooncakes (月饼). 清明节 (Qingming) honors ancestors by tending graves (扫墓) and enjoying spring outings (踏青), while 端午节 (Dragon Boat Festival) remembers poet Qu Yuan with dragon-boat races (赛龙舟) and sticky-rice zongzi (粽子).',
        examples: [
          'Homophone symbolism (谐音): fish (鱼 yú) sounds like surplus (余 yú), and rice cake (年糕 niángāo) echoes "higher year by year" (年年高).',
          'Regional variety: northern families commonly wrap 饺子 (dumplings) on New Year\'s Eve, while southern families often serve 年糕 (rice cakes) or 汤圆 (sweet glutinous rice balls).',
          'Qingming balance: pairs solemn ancestral remembrance (扫墓) with appreciating seasonal renewal in nature (踏青).',
        ],
        nonExamples: [
          'Assuming every region of China eats identical New Year\'s Eve dishes.',
          'Confusing 粽子 (zongzi eaten at Dragon Boat Festival) with 月饼 (mooncakes eaten at Mid-Autumn Festival).',
          'Treating 红包 (red envelopes) strictly as birthday gifts rather than festive blessings of good fortune.',
        ],
        misconception: 'Thinking traditional festivals only celebrate food; nearly every festival dish carries linguistic wordplay (谐音) or historical memory linking families to harmony, prosperity, and ancestors.',
        dataRows: [
          ['春节 (Spring Festival)', '团圆 reunion, 春联 couplets, 年夜饭, 红包 blessings', 'Mixing up north (饺子) and south (年糕) customs'],
          ['中秋节 (Mid-Autumn)', 'Full moon appreciation (赏月) & 月饼 symbolizing unity', 'Confusing mooncakes with Dragon Boat 粽子'],
          ['清明节 & 端午节', 'Ancestral respect (扫墓) / Qu Yuan, 赛龙舟 & 粽子', 'Treating Qingming as a somber winter holiday'],
        ],
        retrieval: [
          'Explain two Chinese festival food homophones (谐音) and what wishes they symbolize.',
          'Contrast the cultural practices and seasonal themes of 中秋节 and 端午节.',
        ],
        transfer: 'In AP Chinese Story Narration or Cultural Presentation, weave one exact cultural detail (such as 吃鱼象征年年有余 or 赏月吃月饼) to elevate cultural richness immediately.',
        check: {
          prompt: '[Unit 1.3 Festival Homophones (谐音)] 中国家庭在除夕年夜饭桌上常常保留一道完整的鱼，最主要是因为什么文化寓意？',
          choices: [
            '“鱼”与“余”谐音，象征富足',
            '鱼在冬天价格比所有蔬菜便宜得多',
            '古代法律规定每家必须按月吃海鲜',
            '做鱼比包饺子和煮汤圆节省一半时间',
          ],
          answerIndex: 0,
          rationale: 'In Chinese homophone tradition (谐音), 鱼 (yú, fish) shares pronunciation with 余 (yú, surplus), symbolizing 年年有余—wishing the family abundance year after year.',
        },
      },
      {
        heading: '1.4-1.5 Neighborhood Communities (社区), Volunteering & Parenting Dialogue',
        keyTerms: ['社区 (shèqū)', '志愿者 (volunteer)', '因材施教 (tailored teaching)', '代沟 (generation gap)', '沟通 (communication)'],
        content: 'Chinese neighborhoods (社区, shèqū) function as active social ecosystems organizing recycling drives, festival workshops, public-health outreach, and youth tutoring. High school and university students increasingly participate in 志愿服务 (volunteer service)—reading to elders, guiding museum visitors, or tutoring migrant workers\' children—blending civic responsibility with practical experience. Inside families, parents traditionally emphasize education deeply (望子成龙, hoping children thrive), yet contemporary families increasingly debate balancing academic rigor with mental health, creative hobbies, and open intergenerational 沟通 (communication) to narrow the 代沟 (generation gap).',
        examples: [
          'Youth volunteering: university clubs host weekend digital-skills clinics teaching neighborhood seniors how to book hospital appointments on smartphones.',
          'Educational philosophy: Confucius\'s principle 因材施教 (yīncái shījiào, teaching according to each learner\'s aptitude) is widely cited by modern educators advocating individualized support.',
          'Bridging 代沟: parents and teens negotiate shared weekend hobbies and honest dialogue rather than one-way academic directives.',
        ],
        nonExamples: [
          'Assuming Chinese students never engage in extracurricular clubs or community volunteering.',
          'Interpreting parental academic concern solely as lack of emotional warmth.',
          'Translating 社区 strictly as "rural village" when it commonly denotes an urban residential community.',
        ],
        misconception: 'Stereotyping all Chinese parenting as rigid academic pressure; many contemporary parents actively advocate holistic well-being (全面发展), sports, arts, and respectful parent-teen communication.',
        dataRows: [
          ['社区志愿服务', 'Youth aid seniors, museums, and environmental cleanups', 'Assuming volunteering is absent in Chinese schools'],
          ['因材施教', 'Confucian ideal of tailoring guidance to individual strengths', 'Equating traditional education with uniform rote drills'],
          ['沟通与代沟', 'Mutual listening bridges parent-teen career and study views', 'Viewing generational differences as unresolvable'],
        ],
        retrieval: [
          'How can student 志愿者 (volunteers) simultaneously strengthen 社区 ties and address the elder digital divide?',
          'Explain what 因材施教 means and why modern parents quote it in education discussions.',
        ],
        transfer: 'In AP Chinese Email Responses and Conversations about family or school choices, acknowledge elders\' good intentions politely (我理解您的关心) before stating your own viewpoint respectfully.',
        check: {
          prompt: '[Unit 1.5 Individualized Teaching (因材施教)] 教育界常提到孔子“因材施教”的理念，这句话最核心的教学主张是什么？',
          choices: [
            '根据学生特点采用不同方法',
            '要求全班统一背诵完全相同的古诗',
            '取消课外兴趣小组以增加考试次数',
            '只让成绩最好的少数同学回答课堂问题',
          ],
          answerIndex: 0,
          rationale: '因材施教 (yīncái shījiào) literally means teaching in accordance with a student\'s individual aptitude—adapting instructional methods to each learner\'s unique strengths and needs.',
        },
      },
      {
        heading: '1.6 Polite Register (您 vs. 你), Kinship Titles & Email Pragmatics',
        keyTerms: ['您 (nín, polite you)', '敬语 (honorifics)', '称呼 (form of address)', '请问 (may I ask)', '此致敬礼 (formal closing)'],
        content: 'Mastering pragmatic register is decisive on AP Chinese MCQs, Email Responses, and Conversations. Use 您 (nín) for teachers, elders, host parents, employers, and unfamiliar adults; reserve 你 (nǐ) for peers, close friends, and younger people. Never address teachers or elders by bare given name: pair surname + title (王老师, 李教授, 张阿姨, 陈叔叔). Formal emails open with a respectful salutation (尊敬的王老师：/ 李经理，您好：), use courteous request frames (请问您能否... / 麻烦您... / 希望能得到您的回复), and close with polite well-wishes (祝您工作顺利！/ 此致敬礼) rather than abrupt commands.',
        examples: [
          'Respectful address: calling a friend\'s mother 林阿姨 (Auntie Lin) or a teacher 周老师 (Teacher Zhou) signals warm cultural fluency.',
          'Polite email frame: «王老师，您好！非常感谢您的来信。关于下周的文化活动，我想向您请教两个问题...»',
          'Softening a refusal: «真不好意思，我那天正好有家庭聚会，恐怕参加不了，希望下次一定有机会！»',
        ],
        nonExamples: [
          'Addressing a school principal or host parent as «喂» (hey) or using «你» throughout a formal email.',
          'Writing blunt English-calque refusals («我不想去») instead of tactful indirect explanations («真不巧，那天我已经有安排了»).',
          'Confusing «请问» (excuse me / may I ask) with «请客» (to treat someone to a meal).',
        ],
        misconception: 'Thinking «您们» is standard formal plural; in standard Chinese prose and exams, use «各位» (gèwèi, everyone/distinguished guests) or «你们各位» rather than «您们».',
        dataRows: [
          ['您 vs. 你', '您 for elders/teachers/formal; 你 for peers and close friends', 'Using 你 in an email to a professor or host parent'],
          ['尊称 (Titles)', 'Surname + 老师 / 经理 / 阿姨 / 叔叔 shows cultural grace', 'Calling an adult teacher by first name alone'],
          ['委婉拒绝 (Polite Refusal)', 'Apologize warmly + give brief reason + propose next time', 'Using blunt direct rejection («我不能» alone)'],
        ],
        retrieval: [
          'Write an appropriate opening salutation and closing wish for an AP Chinese Email Response to a museum coordinator named 林.',
          'Why is «各位老师» preferred over «您们» when addressing several teachers formally?',
        ],
        transfer: 'Before submitting an AP Chinese Email Response, scan every pronoun to ensure 100% consistent 您/你 register and verify that you answered ALL questions asked in the prompt.',
        check: {
          prompt: '[Unit 1.6 Formal Email Opening (礼仪)] 在给一位素未谋面的博物馆负责人林先生写正式电子邮件时，哪一种开头最符合汉语礼仪？',
          choices: [
            '尊敬的林先生：您好！',
            '嘿，老林，最近过得怎么样啊？',
            '喂！我马上需要你回我的信件！',
            '林，我有几个问题你今天必须答复。',
          ],
          answerIndex: 0,
          rationale: 'Opening with 尊敬的林先生：您好！(Respected Mr. Lin: Hello!) uses the proper title, respectful qualifier 尊敬的, and polite pronoun 您 required in formal Chinese correspondence.',
        },
      },
    ],
  },

  // ===================== UNIT 2: LANGUAGE & CULTURE ON IDENTITY =====================
  {
    unit: 2,
    summary: 'Explore Putonghua and regional dialects (方言), Simplified vs. Traditional characters, ethnic diversity, overseas Chinese communities, modesty etiquette, and chengyu (成语) idioms.',
    objective: 'Analyze how language, script, regional heritage, and idioms shape personal and collective identity across Chinese-speaking communities.',
    sections: [
      {
        heading: '2.1-2.2 Putonghua, Regional Dialects (方言) & Chinese Character Systems',
        keyTerms: ['普通话 (Pǔtōnghuà)', '方言 (regional varieties)', '简体字 / 繁体字', '拼音 (Pīnyīn)', '形声字 (phono-semantic)'],
        content: 'Mandarin Chinese—known as 普通话 (Pǔtōnghuà) in mainland China, 国语 (Guóyǔ) in Taiwan, and 华语 (Huáyǔ) in Singapore and Malaysia—enables nationwide communication across vast regions. Alongside it thrive rich regional varieties (方言) such as Cantonese (粤语), Shanghainese/Wu (吴语), Hokkien/Minnan (闽南语), and Hakka (客家话), which preserve local opera, humor, and family intimacy. Because Chinese characters (汉字) encode meaning rather than strictly regional sound, speakers of mutually unintelligible dialects can read the same newspaper. Mainland China and Singapore use Simplified characters (简体字, introduced in the 1950s to boost literacy), whereas Taiwan, Hong Kong, and Macau maintain Traditional characters (繁体字); over 80% of characters are 形声字 (phono-semantic compounds combining a meaning radical and a sound component).',
        examples: [
          'Radical clue (偏旁部首): characters with the water radical 氵 (河 river, 海 sea, 湖 lake, 洗 wash) share a liquid/water semantic domain—powerful for guessing unknown words on AP Reading!',
          'Regional terms: "taxi" is 出租车 in Beijing, 计程车 in Taipei, and 的士 in Hong Kong/Guangdong.',
          'Dialect preservation: cities launch dialect storybooks, metro announcements in both Putonghua and local dialect (e.g., Guangzhou Cantonese, Suzhou Wu), and youth dialect podcasts.',
        ],
        nonExamples: [
          'Assuming Putonghua and Cantonese share identical pronunciation while differing only in one or two slang words.',
          'Thinking Pinyin replaced Chinese characters rather than serving as a phonetic transcription and typing tool.',
          'Assuming Simplified and Traditional scripts are completely different languages.',
        ],
        misconception: 'Believing all Chinese characters are pure pictographs (象形字); while early icons like 山 (mountain) and 日 (sun) are pictographs, more than 80% of modern characters are 形声字 combining semantic radicals with phonetic hints.',
        dataRows: [
          ['普通话 & 方言', 'Shared national lingua franca paired with regional heritage', 'Assuming dialects have no cultural or literary value'],
          ['简体字 vs. 繁体字', 'Same core language; simplified strokes vs. traditional forms', 'Treating them as unrelated languages'],
          ['形声字 (Radical + Sound)', 'Semantic radical unlocks meaning of unfamiliar exam words', 'Guessing characters without checking radicals'],
        ],
        retrieval: [
          'How do semantic radicals like 氵 (water), 讠 (speech), and 忄 (heart/emotion) help decode unfamiliar words on AP Chinese Reading?',
          'Compare how 普通话 and local 方言 serve complementary social roles in daily life.',
        ],
        transfer: 'Whenever an unfamiliar character appears in an AP Chinese passage, inspect its radical first (e.g., 讠 = language/speech, 病/疒 = illness, 钅 = metal) and combine it with surrounding context!',
        check: {
          prompt: '[Unit 2.1 Semantic Radicals (偏旁部首)] 在阅读汉语文章遇到陌生汉字时，观察“河、湖、海、洗”共有的偏旁“氵”最有助于推断什么？',
          choices: [
            '词义大多与水或液体有关',
            '这些字都属于四字古代成语典故',
            '这些词只能用于正式外交新闻稿',
            '这些汉字全部来自近代外来英文音译',
          ],
          answerIndex: 0,
          rationale: 'The semantic radical 氵 (三点水, water radical) signals meanings associated with water or liquids across 形声字 (phono-semantic characters), making radical analysis a high-value reading strategy.',
        },
      },
      {
        heading: '2.3 Ethnic Diversity (多元民族) & Regional Cultural Traditions',
        keyTerms: ['多元文化 (multiculturalism)', '少数民族 (ethnic minorities)', '民族节日 (ethnic festivals)', '非物质文化遗产 (intangible heritage)', '地域特色 (regional character)'],
        content: 'China is home to 56 officially recognized ethnic groups: the Han majority alongside 55 ethnic minority groups (少数民族) including Zhuang, Hui, Uyghur, Tibetan (藏族), Miao, Yi, Mongolian (蒙古族), Dai, and Korean communities. Each region contributes distinct music, architecture, textiles, languages, and festivals—such as the Dai Water-Splashing Festival (泼水节) in Yunnan celebrating renewal, Mongolian Naadam (那达慕) showcasing archery, wrestling, and horsemanship, Tibetan Losar, and Miao silver craftsmanship and embroidery. Recognizing this regional and ethnic richness—from northwest Silk Road crossroads to southwest terraced mountains—prevents flattened generalizations in AP Chinese cultural comparisons.',
        examples: [
          'Yunnan diversity: home to over 25 ethnic groups, featuring Dai bamboo stilt houses, Naxi Dongba script in Lijiang, and vibrant minority festivals.',
          'Intangible cultural heritage (非遗): local artisans partner with designers and schools to pass down Miao batik (蜡染), Tibetan thangka painting, and Mongolian morin khuur (马头琴) music.',
          'Culinary breadth: regional geography shapes staples—wheat noodles and lamb in the northwest, spicy Sichuan dishes in the southwest, dim sum in the south.',
        ],
        nonExamples: [
          'Describing Chinese culture as completely uniform across all provinces and ethnic groups.',
          'Confusing intangible cultural heritage (music, embroidery, oral epics) with strictly physical stone monuments.',
          'Overlooking bilingual signage and regional scripts in autonomous regions.',
        ],
        misconception: 'Assuming "Chinese culture" means solely Beijing or Shanghai Han urban customs; authentic AP cultural insight recognizes 56 ethnic groups and stark north-south, coastal-inland diversity.',
        dataRows: [
          ['民族节日', 'Dai 泼水节, Mongolian 那达慕, Tibetan 藏历新年', 'Assuming Lunar New Year is the sole festival in China'],
          ['非遗保护 (ICH)', 'Passing down embroidery, folk music, and oral traditions', 'Equating heritage exclusively with ancient palaces'],
          ['地域饮食与气候', 'Climate and terrain shape housing, crops, and flavors', 'Generalizing one city\'s cuisine to the whole nation'],
        ],
        retrieval: [
          'Name two ethnic-minority cultural traditions in China and explain how communities preserve them today.',
          'Why does distinguishing regional and ethnic diversity strengthen an AP Chinese Cultural Presentation?',
        ],
        transfer: 'When presenting on Chinese diversity or heritage, name one specific region or tradition (such as 云南傣族泼水节 or 苗族刺绣) and explain its cultural perspective clearly.',
        check: {
          prompt: '[Unit 2.3 Dai Water-Splashing (泼水节)] 云南傣族的“泼水节”在当地传统中最核心的文化象征是什么？',
          choices: [
            '洗去旧岁烦恼并送上新年祝福',
            '纪念古代丝绸之路上的商队贸易',
            '测试夏季农田灌溉水渠的最大容量',
            '评选全国速度最快的专业游泳运动员',
          ],
          answerIndex: 0,
          rationale: 'During the Dai Water-Splashing Festival (泼水节) in Yunnan, splashing clean water symbolizes washing away past misfortune and offering blessings of health and renewal for the New Year.',
        },
      },
      {
        heading: '2.4-2.5 Overseas Chinese Communities, Modesty (谦虚) & Social Etiquette',
        keyTerms: ['华裔 / 华侨 (overseas Chinese)', '中文学校 (heritage school)', '谦虚 (modesty)', '面子 (miànzi)', '礼尚往来 (reciprocity)'],
        content: 'Tens of millions of overseas Chinese (华侨 and 华裔) across North America, Southeast Asia, Europe, and Oceania sustain vibrant bicultural identities through weekend 中文学校 (Chinese heritage schools), lion dances (舞狮), Chinatowns (唐人街), and family cooking. Across Chinese-speaking societies, interpersonal identity also reflects core social norms: 谦虚 (qiānxū, modesty—responding to compliments with 哪里哪里 or 过奖了 rather than boasting), 面子 (miànzi, preserving mutual dignity and avoiding public embarrassment), and 礼尚往来 (reciprocity in hospitality, such as bringing fruit or tea when visiting a host\'s home and offering gifts with both hands).',
        examples: [
          'Modest compliment reply: when praised «你的中文说得真流利！», responding «哪里哪里，我还得继续努力» shows natural cultural poise.',
          'Gift etiquette (送礼禁忌): avoiding clocks (送钟 sòngzhōng sounds like 送终, attending a funeral) and opting for fresh fruit, quality tea, or even-numbered auspicious items (avoiding 4 四, homophone of death 死).',
          'Bicultural youth: second-generation 华裔 students blend American classroom habits with Chinese family festivals and weekend Mandarin study.',
        ],
        nonExamples: [
          'Giving a wall clock (钟) or a bouquet of four white chrysanthemums as a cheerful housewarming gift.',
          'Misreading polite self-deprecation («我做得还不够好») as genuine lack of ability.',
          'Correcting a colleague harshly in front of an entire group, causing loss of 面子 (face).',
        ],
        misconception: 'Assuming «面子» (face) means shallow vanity; in Chinese social ethics it centers on mutual respect, social harmony, and protecting both one\'s own and others\' dignity.',
        dataRows: [
          ['谦虚 (Modesty)', 'Deflect praise graciously («哪里哪里», «过奖了»)', 'Reading polite modesty as low self-confidence'],
          ['礼尚往来 & 送礼', 'Bring fruit/tea with two hands; avoid clocks (钟) & #4', 'Ignoring auspicious vs. taboo homophones'],
          ['华裔双语认同', 'Bridge heritage language, family roots, and local life', 'Assuming diaspora youth must abandon one culture'],
        ],
        retrieval: [
          'Why is gifting a clock (送钟) traditionally avoided in Chinese etiquette, and what are two thoughtful host gifts instead?',
          'How do weekend 中文学校 support bicultural identity among overseas 华裔 youth?',
        ],
        transfer: 'In AP Chinese Conversations, use warm, modest expressions (谢谢夸奖，其实我还在学习 or 没关系，不用客气) to earn top marks for culturally appropriate interaction.',
        check: {
          prompt: '[Unit 2.5 Gift Taboos (送礼习俗)] 去中国朋友家拜访做客时，按照传统送礼习俗，通常应当避免赠送哪一样物品？',
          choices: [
            '挂钟（与“送终”谐音）',
            '包装精美的新鲜应季水果礼盒',
            '产自杭州西湖的优质绿茶茶叶',
            '两盒代表团圆祝福的传统点心',
          ],
          answerIndex: 0,
          rationale: 'Because 送钟 (sòngzhōng, giving a clock) is homophonous with 送终 (attending a funeral), clocks are traditionally avoided as gifts, whereas fruit, tea, and pastries are warmly welcomed.',
        },
      },
      {
        heading: '2.6 Chengyu (成语) Idioms & Cultural Allusions in Reading',
        keyTerms: ['成语 (chéngyǔ)', '画蛇添足 (overdoing it)', '半途而废 (quitting halfway)', '入乡随俗 (adapt locally)', '一举两得 (two birds one stone)'],
        content: 'Four-character idioms—成语 (chéngyǔ)—condense classical philosophy, fables, and historical lessons into vivid, concise expressions found constantly in AP Chinese reading passages, news commentaries, and high-scoring essays. Rather than translating each character mechanically, learners decode the underlying story or metaphor: 入乡随俗 (rùxiāng suísú, when entering a village follow its customs), 一举两得 (yījǔ liǎngdé, achieve two goals with one action), 半途而废 (bàntú érfèi, give up halfway), 画蛇添足 (huàshé tiānzú, ruin something by adding unnecessary extras), and 饮水思源 (yǐnshuǐ sīyuán, when drinking water remember the source—gratitude).',
        examples: [
          '入乡随俗: a student studying abroad in Chengdu learns local dining customs and spicy hotpot etiquette to connect respectfully with hosts.',
          '一举两得: biking to school saves commuting money AND improves physical fitness (既省钱又锻炼身体，真是一举两得).',
          '画蛇添足: adding superfluous slides or repetitive details to an already crisp presentation weakens rather than improves it.',
        ],
        nonExamples: [
          'Reading 画蛇添足 literally as an art instruction to paint animals accurately.',
          'Forcing three unrelated chengyu into one awkward sentence where simple clear phrasing fits better.',
          'Confusing 半途而废 (giving up halfway) with 坚持不懈 (persevering steadily without giving up).',
        ],
        misconception: 'Thinking you must memorize 500 obscure chengyu for AP Chinese; mastering 20–30 high-frequency idioms accurately in context unlocks reading comprehension and boosts writing sophistication dramatically.',
        dataRows: [
          ['一举两得', 'One action accomplishes two benefits simultaneously', 'Confusing with doing twice the work'],
          ['入乡随俗', 'Respecting and adapting to local customs when visiting', 'Translating word-for-word as moving to a village'],
          ['半途而废 vs. 坚持不懈', 'Quitting halfway vs. persevering to completion', 'Mixing up opposite moral polarities'],
        ],
        retrieval: [
          'Use 一举两得 and 入乡随俗 each in a natural Chinese sentence related to student life or cultural exchange.',
          'Contrast the literal image and figurative lesson of 画蛇添足.',
        ],
        transfer: 'In AP Chinese Reading, when a question asks what a 成语 means in context, ignore literal surface translations and select the choice matching the paragraph\'s logical attitude!',
        check: {
          prompt: '[Unit 2.6 Idiom Meaning (一举两得)] 文章称赞骑自行车上学“既保护环境又强身健体，真是一举两得”，句中“一举两得”的意思是？',
          choices: [
            '一件事同时带来两种好处',
            '骑车上下学必须花双倍时间',
            '购买一辆新车需要两次付款',
            '连续两天参加同一项体育比赛',
          ],
          answerIndex: 0,
          rationale: '一举两得 (yījǔ liǎngdé) means achieving two positive outcomes from a single action—here, cycling simultaneously protects the environment and improves physical fitness.',
        },
      },
    ],
  },

  // ===================== UNIT 3: INFLUENCES OF BEAUTY AND ART =====================
  {
    unit: 3,
    summary: 'Examine calligraphy and ink painting, classical courtyard and garden architecture, Peking opera and cinema, classical poetry and crafts, hanfu/guochao design, and evaluative tone.',
    objective: 'Interpret aesthetic perspectives across traditional and contemporary Chinese visual, architectural, literary, and performing arts.',
    sections: [
      {
        heading: '3.1-3.2 Calligraphy (书法), Ink Painting (水墨画) & Classical Architecture',
        keyTerms: ['文房四宝 (Four Treasures)', '书法 (calligraphy)', '留白 (liúbái, negative space)', '四合院 (courtyard home)', '苏州园林 (Suzhou gardens)'],
        content: 'Traditional Chinese visual aesthetics prize inner spirit, balance, and harmony between humanity and nature (天人合一). Calligraphy (书法) and ink-wash landscape painting (水墨画 / 山水画) rely on the 文房四宝 (Four Treasures of the Study: 笔 brush, 墨 ink, 纸 Xuan paper, 砚 inkstone) and value 留白 (liúbái)—purposeful unpainted white space inviting the viewer\'s imagination rather than filling every inch. Architecture mirrors the same worldview: Beijing\'s 四合院 (courtyard residences) organize four wings around a sunny inner courtyard fostering family privacy and community, while 苏州园林 (classical Suzhou gardens) use winding paths, pavilions, water, and 借景 (borrowed scenery) so each step reveals a fresh miniature landscape.',
        examples: [
          '留白 in painting & life: leaving empty space around misty mountains evokes boundless calm and invites contemplation.',
          '四合院 spatial order: north-facing main hall (正房) receives winter sunlight and traditionally houses elders, reflecting harmony of climate and family respect.',
          '榫卯 (sǔnmǎo, mortise-and-tenon joinery): traditional wooden halls like the Forbidden City interlock beams precisely without iron nails, increasing earthquake resilience.',
        ],
        nonExamples: [
          'Assuming Chinese ink painting uses thick oil pigments to cover every millimeter of canvas.',
          'Equating 留白 with an unfinished error rather than deliberate artistic composition.',
          'Assuming traditional wooden temples relied on steel bolts rather than 榫卯 wooden joinery.',
        ],
        misconception: 'Thinking traditional calligraphy is merely neat handwriting; in Chinese culture, 书法 is an expressive high art uniting rhythm, character structure, breathing, and personal moral cultivation.',
        dataRows: [
          ['文房四宝', '笔 (brush), 墨 (ink), 纸 (paper), 砚 (inkstone)', 'Substituting modern pens for classical tools'],
          ['留白 (Liúbái)', 'Intentional open space creating depth and imagination', 'Misreading unpainted areas as incomplete'],
          ['四合院 & 苏州园林', 'Inner-courtyard harmony and winding nature-inspired vistas', 'Assuming all classical buildings use rigid grids'],
        ],
        retrieval: [
          'Name all four items in 文房四宝 and explain the aesthetic role of 留白 in 山水画.',
          'How do 苏州园林 embody the philosophical ideal of 天人合一 (harmony between humans and nature)?',
        ],
        transfer: 'Pairing an artistic product (书法 or 苏州园林) with its underlying philosophical perspective (修身养性 or 天人合一) is the gold standard for AP Chinese Cultural Presentations.',
        check: {
          prompt: '[Unit 3.1 Ink Negative Space (留白)] 中国传统水墨山水画常刻意在画面上运用“留白”手法，这种艺术处理的主要用意是什么？',
          choices: [
            '营造意境并留给观者想象空间',
            '因古代宣纸太贵而尽量少用墨汁',
            '提醒画师以后再补画更多人物细节',
            '让画作颜色比西方油画更加鲜艳夺目',
          ],
          answerIndex: 0,
          rationale: '留白 (liúbái, purposeful negative space) creates poetic atmosphere (意境) and invites the viewer\'s imagination to complete clouds, water, or distance—a hallmark of Chinese ink aesthetics.',
        },
      },
      {
        heading: '3.3 Performing Arts (京剧, 民乐) & Contemporary Chinese Cinema',
        keyTerms: ['京剧 (Peking Opera)', '脸谱 (facial makeup)', '生旦净丑 (4 role types)', '二胡 / 古筝 (instruments)', '当代电影 (modern cinema)'],
        content: 'Traditional Chinese performing arts synthesize music, stylized movement, acrobatics, and symbolic visual cues. 京剧 (Peking Opera) integrates four core skills—唱 (singing), 念 (recitation), 做 (acting), and 打 (martial acrobatics)—across four main role categories (生 male, 旦 female, 净 painted-face, 丑 comic). Symbolic 脸谱 (facial makeup colors) communicate character immediately: red signals loyalty and courage (e.g., Guan Yu), white signals cunning, black denotes uprightness and impartiality. Traditional instruments such as the two-stringed bowed 二胡 (èrhú), plucked zither 古筝 (gǔzhēng), and bamboo flute 笛子 (dízi) now collaborate frequently with symphonies and pop artists, while contemporary Chinese-language cinema from mainland China, Taiwan, and Hong Kong explores family memory, urbanization, and historical drama for global audiences.',
        examples: [
          'Symbolic stagecraft: a performer holding a horsewhip (马鞭) and circling the stage signifies galloping across miles without realistic props.',
          'Youth revitalization: contemporary ensembles blend 古筝 and 琵琶 with modern film scores and short-video performances to engage Gen-Z listeners.',
          'Cross-cultural cinema: films explore intergenerational family ties, culinary craft, and historical transitions with wide international festival acclaim.',
        ],
        nonExamples: [
          'Expecting Peking Opera stages to rely on photorealistic Hollywood sets rather than symbolic gestures.',
          'Assuming white 脸谱 makeup symbolizes pure innocence (in Peking Opera, white traditionally signals craftiness or treachery!).',
          'Viewing traditional folk instruments as museum relics disconnected from modern music.',
        ],
        misconception: 'Applying Western color symbolism to 京剧脸谱; in Peking Opera, red represents loyalty/bravery (忠勇), black represents upright integrity (刚直), and white often signals scheming craftiness (奸诈).',
        dataRows: [
          ['京剧四功', '唱 (sing), 念 (speak), 做 (act), 打 (acrobatics)', 'Assuming Peking Opera is solely vocal singing'],
          ['脸谱色彩象征', 'Red = loyal/brave; Black = upright; White = crafty', 'Applying Western wedding-white symbolism'],
          ['传统民乐创新', '二胡 & 古筝 fused with modern concerts and youth media', 'Treating folk instruments as obsolete'],
        ],
        retrieval: [
          'What do red, black, and white 脸谱 colors traditionally symbolize in 京剧?',
          'Give one example of how traditional Chinese instruments reach younger audiences today.',
        ],
        transfer: 'Whenever an AP reading passage discusses traditional arts facing declining youth attendance, watch for solutions centered on 创新 (innovation), 校园推广 (school outreach), and 数字传播 (digital media).',
        check: {
          prompt: '[Unit 3.3 Peking Opera Masks (京剧脸谱)] 在京剧传统脸谱色彩体系中，红色脸谱通常用来刻画哪一类人物性格？',
          choices: [
            '忠义勇敢的英雄',
            '狡猾多疑的阴险反派角色',
            '滑稽幽默的市井喜剧配角',
            '性格怯懦的普通书生角色',
          ],
          answerIndex: 0,
          rationale: 'In Peking Opera facial-makeup symbolism (京剧脸谱), red (红脸, famously associated with Guan Yu) signifies loyalty, righteousness, and courage (忠义勇敢).',
        },
      },
      {
        heading: '3.4-3.5 Classical Poetry, Folk Crafts, Hanfu Revival & Guochao Design',
        keyTerms: ['唐诗 / 宋词', '陶瓷 (ceramics)', '剪纸 (paper-cutting)', '汉服 (hànfú)', '国潮 (guócháo trend)'],
        content: 'Literary beauty in Chinese culture reaches deep roots in 唐诗 (Tang poetry—such as Li Bai\'s «静夜思» capturing homesickness under moonlight and Du Fu\'s compassionate realism) and 宋词 (Song lyric verse), memorized by schoolchildren across generations. Alongside high literature flourish folk crafts: 景德镇陶瓷 (Jingdezhen porcelain), festive red 剪纸 (paper-cutting for windows), and silk embroidery (苏绣). Among contemporary youth, two aesthetic waves stand out: the 汉服 (hanfu) revival, where young enthusiasts wear historically inspired garments at gardens and museums, and 国潮 (guócháo, "China-chic"), where domestic designers weave museum motifs, ink-wash patterns, and calligraphy into everyday sneakers, stationery, and tea packaging.',
        examples: [
          'Li Bai\'s «静夜思»: «举头望明月，低头思故乡» — simple 20 characters uniting moonlight imagery with universal homesickness.',
          '国潮 museum collaborations: Palace Museum (故宫) and Dunhuang Research Academy create cultural-creative products (文创产品) turning ancient murals into notebooks and bookmarks.',
          '剪纸 symbolism: red window cut-outs of the character 福 (good fortune) or pairs of fish decorate homes during Spring Festival.',
        ],
        nonExamples: [
          'Confusing 唐诗 (regulated 5- or 7-character Tang poems) with modern free-verse prose.',
          'Assuming 国潮 rejects modern design rather than creatively fusing traditional aesthetics with contemporary lifestyle goods.',
          'Assuming only elderly residents appreciate traditional crafts or museum 文创 (cultural-creative) items.',
        ],
        misconception: 'Viewing 汉服 and 国潮 as mere nostalgia; most young participants describe them as creative cultural confidence connecting living heritage with modern everyday design.',
        dataRows: [
          ['唐诗与宋词', 'Concise rhythmic imagery capturing nature, friendship, longing', 'Missing nature-emotion symbolism (借景抒情)'],
          ['民间工艺', '剪纸, 景德镇青花瓷, 刺绣 expressing festive blessings', 'Treating folk art as purely commercial souvenirs'],
          ['汉服与国潮文创', 'Youth-led creative fusion of heritage motifs & modern goods', 'Viewing traditional aesthetics as static museum pieces'],
        ],
        retrieval: [
          'How do museum 文创产品 (cultural-creative goods) and 国潮 design bridge classical art and young consumers?',
          'Why is Li Bai\'s «静夜思» among the first poems learned by Chinese-speaking children worldwide?',
        ],
        transfer: 'In AP Chinese readings about youth fashion or museum marketing, recognize 文创 (wénchuàng, cultural-creative products) and 国潮 (guócháo) as positive bridges between heritage preservation and modern taste.',
        check: {
          prompt: '[Unit 3.5 Museum Goods (文创产品)] 近年来博物馆推出融合古代壁画与书法元素的笔记本和书签，这类深受年轻人喜爱的“文创产品”反映了什么趋势？',
          choices: [
            '传统文化融入现代日常审美',
            '年轻人决定彻底放弃纸质书籍阅读',
            '博物馆计划关闭实体展厅改做服装店',
            '古代艺术作品已被禁止在展览中展出',
          ],
          answerIndex: 0,
          rationale: '文创产品 (cultural-creative goods) embed classical calligraphy, murals, and museum aesthetics into everyday items, making traditional art lively and accessible to young generations.',
        },
      },
      {
        heading: '3.6 Evaluative Tone, Figurative Nuance & Comparing Cultural Aesthetics',
        keyTerms: ['既...又... (both...and)', '与其...不如... (rather than)', '借景抒情 (emotion via scene)', '美中不足 (minor flaw)', '独具特色 (distinctive)'],
        content: 'Interpreting art reviews, exhibition announcements, and cultural essays requires spotting subtle evaluative cues. Chinese writers frequently balance praise and critique using paired frames: «既保留了传统韵味，又融入了现代创意» (preserves traditional charm while integrating modern creativity), «虽然...但是...» (although...yet...), and «美中不足的是...» (the one small flaw in an otherwise lovely work is...). Similarly, «与其...不如...» ("rather than A, it is better to B") clearly reveals the author\'s preferred recommendation. Recognizing these structures prevents misreading a balanced review as wholly negative or wholly uncritical.',
        examples: [
          'Balanced critique: «这部纪录片画面精美、配乐动人，美中不足的是对青年手艺人的采访略显简短。» -> Overall positive with one mild constructive critique!',
          'Preference cue: «与其盲目模仿外来风格，不如深入挖掘本土文化特色。» -> Author clearly favors cultivating local cultural identity over blind imitation.',
          'Aesthetic synthesis: «借景抒情» describes expressing human feelings indirectly through natural imagery like autumn wind, bamboo, or moonlight.',
        ],
        nonExamples: [
          'Seeing «美中不足» and wrongly concluding the reviewer hated the entire exhibition.',
          'Confusing «与其 A 不如 B» (prefers B over A) as recommending A over B.',
          'Missing the shift in speaker attitude after «不过» (however) or «实际上» (actually).',
        ],
        misconception: 'Reversing the preference in «与其 A，不如 B»; the clause AFTER «不如» is ALWAYS what the speaker recommends!',
        dataRows: [
          ['与其 A，不如 B', 'Speaker recommends B rather than A', 'Picking A as the author\'s preference'],
          ['美中不足的是...', 'Overall favorable review noting one minor drawback', 'Misreading as harsh total rejection'],
          ['既...又...', 'Combines two complementary qualities smoothly', 'Treating both clauses as mutually exclusive'],
        ],
        retrieval: [
          'Identify the author\'s true stance in: «与其花高价追逐名牌，不如支持环保耐用的手工设计。»',
          'How does «美中不足» signal an author\'s overall tone in a film or exhibition review?',
        ],
        transfer: 'In AP Chinese Reading Tone/Attitude items, circle pivot markers (不过, 然而, 美中不足, 与其...不如...)—the author\'s true thesis almost always follows the pivot!',
        check: {
          prompt: '[Unit 3.6 Review Tone (美中不足)] 影评人写道：“这部动画片色彩优雅、配乐感人，美中不足的是结尾节奏稍快。”作者对影片的总体态度是？',
          choices: [
            '总体赞赏并指出一处小缺点',
            '彻底否定影片的艺术与音乐价值',
            '认为该片完全不适合青少年观众',
            '抱怨票价太高且影院音响故障频发',
          ],
          answerIndex: 0,
          rationale: '美中不足 (měizhōng bùzú) literally means a small imperfection in something otherwise beautiful—signaling an overall appreciative review accompanied by one constructive critique.',
        },
      },
    ],
  },

  // ===================== UNIT 4: SCIENCE AND TECHNOLOGY =====================
  {
    unit: 4,
    summary: 'Analyze mobile payments and super-apps, high-speed rail and smart cities, online learning and the elder digital divide, TCM plus modern medicine, AI ethics, and cause-effect/把/被 grammar.',
    objective: 'Interpret technological innovation, quantitative data, and ethical debates in contemporary Chinese society using accurate grammatical analysis.',
    sections: [
      {
        heading: '4.1-4.2 Mobile Payments, High-Speed Rail (高铁) & Smart Infrastructure',
        keyTerms: ['移动支付 (mobile payment)', '二维码 (QR code)', '高铁 (high-speed rail)', '共享单车 (bike-sharing)', '便利 (convenience)'],
        content: 'Daily urban life across China has been reshaped by widespread digital and transit infrastructure. Consumers pay for groceries, street snacks, utility bills, and subway fares by scanning 二维码 (QR codes) via 移动支付 (mobile payment apps), drastically reducing cash use. Intercity travel relies heavily on 高铁 (gāotiě, high-speed rail)—the world\'s largest high-speed network linking major cities at 300–350 km/h—while last-mile commuting combines metro lines with app-unlocked 共享单车 (shared bicycles). While these innovations boost speed and efficiency, AP texts also examine trade-offs such as over-reliance on smartphones, personal data privacy (个人隐私), and ensuring cash options remain available for travelers and seniors.',
        examples: [
          'Cashless inclusion policy: regulations remind merchants that refusing cash (拒收现金) is unlawful so seniors and international visitors are not excluded.',
          'Regional integration: a 4.5-hour Beijing–Shanghai 高铁 ride turns once-overnight business and family trips into same-day journeys.',
          'Smart commuting: residents check real-time bus arrival times on mini-programs and ride 共享单车 from the metro exit to school.',
        ],
        nonExamples: [
          'Assuming cash is legally banned in China (Chinese law explicitly protects cash acceptance!).',
          'Overlooking privacy concerns and battery/network dependency when evaluating cashless life.',
          'Confusing 地铁 (urban subway) with 高铁 (intercity high-speed rail).',
        ],
        misconception: 'Assuming China\'s shift to QR-code mobile payment means paper cash is illegal; in fact, central-bank guidelines forbid refusing cash precisely to protect older adults and visitors.',
        dataRows: [
          ['移动支付 (QR)', 'Fast, convenient daily payments; requires privacy & cash backup', 'Claiming cash is legally prohibited'],
          ['高铁 vs. 地铁', 'Intercity 300+ km/h rail vs. intra-city subway network', 'Conflating urban metro with intercity rail'],
          ['共享单车', 'Solves last-mile transit; requires orderly parking zones', 'Ignoring sidewalk management challenges'],
        ],
        retrieval: [
          'Name two benefits and two practical challenges of widespread 移动支付 (mobile payments) in daily life.',
          'How do 高铁 and 共享单车 reshape both regional travel and local urban commuting?',
        ],
        transfer: 'Whenever an AP Chinese prompt asks about technology, adopt a balanced analytical stance: praise concrete efficiency gains FIRST, then weigh privacy, screen fatigue, or elder accessibility.',
        check: {
          prompt: '[Unit 4.1 Cash Inclusion (拒收现金)] 尽管移动支付非常普及，有关部门仍明确规定商家不得“拒收现金”，这项规定最主要考虑了什么？',
          choices: [
            '保障老年人与外籍访客的支付便利',
            '鼓励市民彻底卸载所有手机支付软件',
            '限制高铁站出售电子车票的每日数量',
            '提高银行印制纸币的商业手续费收入',
          ],
          answerIndex: 0,
          rationale: 'Prohibiting merchants from refusing cash (拒收现金) protects inclusive access for seniors unfamiliar with smartphones, international visitors, and situations with weak mobile signals.',
        },
      },
      {
        heading: '4.3 Online Education, Digital Divide (数字鸿沟) & Media Literacy',
        keyTerms: ['在线学习 (online learning)', '数字鸿沟 (digital divide)', '适老化改造 (senior-friendly UI)', '信息素养 (media literacy)', '谣言 (rumor/misinfo)'],
        content: 'Digital tools have expanded access to remote classrooms, recorded STEM labs, and open university courses, helping rural schools share experienced teachers across provinces. Yet rapid digitalization also widens the 数字鸿沟 (shùzì hónggōu, digital divide) for rural households lacking high-speed devices and older adults struggling with tiny fonts and multi-step booking apps. In response, government agencies and tech teams roll out 适老化改造 (senior-friendly app modes with larger text, voice guidance, and one-tap customer service) while schools emphasize 信息素养 (information literacy)—verifying sources before forwarding viral health rumors (网络谣言) in family group chats.',
        examples: [
          '适老化改造: public hospital apps add a "care mode" (关怀模式) with oversized characters and voice prompts alongside staffed in-person registration windows.',
          'Remote classrooms: twin-teacher digital classes link urban science educators live with mountainous rural schools.',
          'Media literacy: students teach grandparents to cross-check startling health claims against official medical portals before sharing them.',
        ],
        nonExamples: [
          'Assuming online classes completely replace face-to-face teacher mentorship and peer collaboration.',
          'Assuming seniors resist technology simply out of stubbornness rather than inaccessible interface design.',
          'Sharing unverified viral claims in family chat groups without checking primary sources.',
        ],
        misconception: 'Thinking 数字鸿沟 only affects rural internet bandwidth; it equally involves usability barriers faced by older adults navigating complex smartphone-only public services.',
        dataRows: [
          ['在线教育优势', 'Shares quality teachers and flexible review across regions', 'Ignoring screen fatigue and social interaction needs'],
          ['适老化改造', 'Large fonts, voice help, and human counter options for elders', 'Assuming every public service should be app-only'],
          ['信息素养', 'Verify authority and evidence before forwarding online posts', 'Trusting viral claims simply because friends shared them'],
        ],
        retrieval: [
          'What specific features define 适老化改造 (senior-friendly digital design)?',
          'How can families practice 信息素养 (media literacy) constructively across generations?',
        ],
        transfer: 'Notice the recurring AP Chinese Unit 4 pattern: technological progress creates an inclusion gap (数字鸿沟) that communities solve through human-centered design (适老化) + education.',
        check: {
          prompt: '[Unit 4.3 Senior-Friendly Apps (适老化)] 许多政务与医疗手机应用推出大字体、语音播报的“关怀模式”，这项“适老化改造”旨在解决什么问题？',
          choices: [
            '缩小老年人面对智能技术的数字鸿沟',
            '增加青少年每天浏览短视频的总时长',
            '取消医院线下挂号窗口以削减工作人员',
            '将所有中文菜单统一改为纯英文专业术语',
          ],
          answerIndex: 0,
          rationale: '适老化改造 (age-friendly redesign) adds larger fonts, voice assistance, and simpler navigation to bridge the 数字鸿沟 (digital divide) faced by older adults.',
        },
      },
      {
        heading: '4.4-4.5 Traditional Chinese Medicine (中医), Modern Healthcare & AI Ethics',
        keyTerms: ['中医 (TCM)', '中西医结合 (integrated care)', '远程医疗 (telemedicine)', '人工智能 (AI)', '隐私保护 (privacy)'],
        content: 'Contemporary Chinese healthcare blends modern biomedicine with Traditional Chinese Medicine (中医, Zhōngyī), which emphasizes preventive balance (养生), herbal pharmacology (中药), acupuncture (针灸), and holistic wellness. A landmark bridge is Tu Youyou (屠呦呦), whose Nobel Prize-winning discovery of artemisinin (青蒿素) for malaria drew inspiration from a 4th-century classical Chinese medical text while applying rigorous modern clinical science. Meanwhile, rapid advances in 人工智能 (AI), telemedicine (远程医疗) connecting rural clinics with city specialists, solar/battery innovation, and space missions inspire excitement alongside earnest ethical debates over algorithmic fairness, job retraining, and data privacy (隐私保护).',
        examples: [
          '中西医结合 (integrative medicine): patients may receive modern surgery or diagnostics alongside rehabilitative acupuncture or dietary recovery guidance.',
          'Tu Youyou (屠呦呦): synthesized ancient herbal records («肘后备急方») with modern chemical extraction to save millions worldwide.',
          'AI in classrooms & clinics: AI assists radiology screening and language pronunciation practice, yet educators stress human judgment and academic honesty.',
        ],
        nonExamples: [
          'Claiming 中医 and modern Western medicine (西医) are always hostile rivals rather than complementary fields in many hospitals.',
          'Treating AI translation or chatbots as infallible substitutes for human cultural understanding.',
          'Assuming technological speed eliminates the need for ethical oversight and privacy laws.',
        ],
        misconception: 'Viewing 中医 solely as unverified folklore or as a complete replacement for emergency biomedicine; modern hospitals practice 中西医结合—combining evidence-based diagnostics with preventive and rehabilitative care.',
        dataRows: [
          ['中西医结合', 'Unites modern clinical diagnostics with holistic prevention', 'Pitting TCM and biomedicine as total opposites'],
          ['远程医疗', 'Connects rural patients with urban specialists via video/data', 'Assuming rural clinics need zero local doctors'],
          ['人工智能伦理', 'Balances efficiency with privacy, transparency, and human review', 'Treating AI outputs as error-free authority'],
        ],
        retrieval: [
          'How does Tu Youyou\'s discovery of 青蒿素 (artemisinin) illustrate constructive dialogue between classical knowledge and modern science?',
          'Identify two ethical safeguards Chinese educators and policymakers emphasize for 人工智能.',
        ],
        transfer: 'Citing 屠呦呦与青蒿素 or 中西医结合 provides a concrete, universally respected example connecting tradition and science in Unit 4 FRQs.',
        check: {
          prompt: '[Unit 4.4 Tu Youyou & TCM (青蒿素)] 诺贝尔奖得主屠呦呦从古代医药典籍中获得灵感并运用现代科学提取青蒿素，这一成就最能体现什么理念？',
          choices: [
            '传统智慧与现代科学验证相结合',
            '现代医学研究不再需要任何实验室检验',
            '古代典籍可以直接替代全部临床实验',
            '医学创新只能依靠完全抛弃历史文献',
          ],
          answerIndex: 0,
          rationale: 'Tu Youyou\'s Nobel-winning work on artemisinin (青蒿素) exemplifies integrating insights from classical Chinese herbal texts with rigorous modern chemical extraction and clinical testing.',
        },
      },
      {
        heading: '4.6 Interpreting Charts/Notices, Cause-Effect Connectors & 把/被 Syntax',
        keyTerms: ['由于...因此... (because/therefore)', '把字句 (bǎ disposal)', '被字句 (bèi passive)', '据统计 (according to stats)', '占比 (share/proportion)'],
        content: 'AP Chinese reading sets frequently feature infographics, school notices, and science briefs anchored in precise grammar. Cause-and-effect pairs—由于...因此... (due to...therefore...) and 之所以...是因为... (the reason A happens is because B)—pinpoint causal direction without guessing. Two high-frequency structural patterns are equally vital: 把字句 (Subject + 把 + Object + Verb + Result: «工程师把旧设备改造成了节能系统», emphasizing how an action transforms or moves a specific object) and 被字句 (Patient + 被 + Agent + Verb + Result: «这项新技术被广泛应用于农业», highlighting what happened to the affected item). In charts, track 占比 (proportion), 增长 (increase), 下降 (decrease), and 翻了一番 (doubled = ×2!).',
        examples: [
          '之所以...是因为... (Effect FIRST, Cause SECOND!): «高铁之所以受欢迎，是因为它既准时又环保。» -> Cause = punctual and eco-friendly!',
          '把字句 transformation: «志愿者把操作步骤写在了卡片上» (wrote the steps onto a card — always needs a result/location complement after the verb!).',
          'Quantitative trap: 翻了一番 (fān le yì fān) means doubled (×2), whereas 增长了20% means rose by 20% relative to baseline.',
        ],
        nonExamples: [
          'Writing a bare verb in a 把 sentence with no result/complement («我把书看» is ungrammatical; use «我把书看完了»).',
          'Reversing cause and effect in «之所以 A，是因为 B» (A is the EFFECT, B is the CAUSE!).',
          'Assuming every 被 sentence must describe a disaster; in modern journalism, 被 widely marks neutral technical passives («被评为», «被广泛应用»).',
        ],
        misconception: 'Mixing up cause and effect in «之所以 A，是因为 B»; remember: 之所以 introduces the RESULT/OUTCOME first, and 是因为 explains the REASON second!',
        dataRows: [
          ['之所以 A，是因为 B', 'A = Result/Outcome; B = Underlying Cause', 'Swapping cause and effect in reading items'],
          ['把字句', 'S + 把 + specific O + V + result/location complement', 'Leaving the verb bare with no result marker'],
          ['被字句 (Modern Prose)', 'Marks passive recipient; neutral in tech/news reports', 'Assuming 被 is strictly negative in all genres'],
        ],
        retrieval: [
          'In «这项环保方案之所以获得支持，是因为实施成本低», which clause states the cause and which states the result?',
          'Fix the ungrammatical 把 sentence: «请把这篇文章读。»',
        ],
        transfer: 'In AP Chinese chart/article MCQs, underline «之所以...是因为...», «占比», and «翻了一番» immediately to lock in exact causal and numerical relationships.',
        check: {
          prompt: '[Unit 4.6 Causal Syntax (之所以)] 句子“新能源汽车之所以销量大增，是因为充电设施日益完善且续航能力提升”中，导致销量增加的原因是什么？',
          choices: [
            '充电完善且续航提升',
            '传统燃油汽车已被全面禁止销售',
            '所有城市取消了私家车牌照管理',
            '汽车厂家停止研发电池储能技术',
          ],
          answerIndex: 0,
          rationale: 'In the pattern 之所以 A，是因为 B, A states the outcome (sales surged) while B after 是因为 states the cause (improved charging infrastructure and longer driving range).',
        },
      },
    ],
  },

  // ===================== UNIT 5: QUALITY OF LIFE =====================
  {
    unit: 5,
    summary: 'Examine school life and Gaokao, eight regional Chinese cuisines and tea culture, daily wellness and public parks, career and work-life balance, cultural tourism, and concessive connectors.',
    objective: 'Analyze factors shaping everyday well-being across Chinese-speaking communities while deploying persuasive, natural discourse connectors.',
    sections: [
      {
        heading: '5.1-5.2 School Life, Regional Cuisines (八大菜系) & Tea Culture (茶文化)',
        keyTerms: ['高考 (Gāokǎo)', '素质教育 (holistic education)', '八大菜系 (8 cuisines)', '茶文化 (tea culture)', '饮食礼仪 (dining etiquette)'],
        content: 'Education and culinary life lie at the heart of everyday quality of life. High schoolers prepare intensively for university admissions such as the 高考 (Gāokǎo, National College Entrance Examination), while recent educational reforms encourage 素质教育 (well-rounded education integrating sports, art, labor skills, and reduced homework overload, 减负). Meanwhile, food is both nourishment and social glue—captured in the proverb 民以食为天 ("food is paramount to the people"). Regional geography yields China\'s celebrated 八大菜系 (Eight Great Cuisines, including spicy Sichuan 川菜, delicate Cantonese 粤菜, refined Jiangsu/Zhejiang 苏/浙菜, and savory Shandong 鲁菜). Shared round-table meals emphasize communal dishes (合餐), offering elders the seat of honor, never sticking chopsticks upright in rice (resembling funeral incense), and welcoming guests with freshly brewed tea (以茶待客).',
        examples: [
          'Dining etiquette: tapping two fingers lightly on the table (叩手礼) thanks someone silently for pouring tea; serving 公筷 (serving chopsticks) promotes modern hygiene during communal dining.',
          'Regional tea varieties: Hangzhou West Lake 龙井 (Longjing green tea), Fujian 铁观音 / 乌龙茶 (oolong), and Yunnan 普洱 (Pu\'er).',
          'School wellness: schools schedule daily morning calisthenics (课间操), eye exercises (眼保健操), and club afternoons alongside core academics.',
        ],
        nonExamples: [
          'Sticking chopsticks vertically into a bowl of rice during a meal (taboo resemblance to funerary incense).',
          'Assuming all Chinese food is uniformly spicy (Cantonese 粤菜 and Huaiyang cuisine highlight mild freshness!).',
          'Assuming Chinese schools offer zero sports, music, or club activities.',
        ],
        misconception: 'Assuming shared-plate dining (合餐) ignores hygiene; contemporary Chinese families and restaurants widely promote 公筷公勺 (communal serving chopsticks and spoons) to blend warm togetherness with health.',
        dataRows: [
          ['八大菜系', 'Distinct regional climates/palates (川 spicy, 粤 fresh, 鲁 savory)', 'Equating all Chinese cuisine with one flavor'],
          ['餐桌礼仪', 'Honor elders first, use 公筷, never plant chopsticks upright', 'Ignoring chopstick placement taboos'],
          ['茶文化', '以茶待客 hospitality + mindful conversation across tea types', 'Treating tea solely as a quick caffeine drink'],
        ],
        retrieval: [
          'Explain two Chinese dining etiquette practices (such as 公筷 or chopstick placement) and the cultural values behind them.',
          'Contrast the flavor profiles of Sichuan cuisine (川菜) and Cantonese cuisine (粤菜).',
        ],
        transfer: 'Comparing Chinese communal round-table dining (合餐 + 公筷) with individual-plate dining makes a vivid, high-scoring AP Chinese Cultural Presentation!',
        check: {
          prompt: '[Unit 5.2 Shared Chopsticks (公筷公勺)] 近年来中国家庭和餐厅普遍提倡聚餐时使用“公筷公勺”，这种做法主要体现了什么理念？',
          choices: [
            '兼顾围坐合餐的亲情与卫生健康',
            '要求所有宾客必须各自单独分桌用餐',
            '用金属刀叉彻底取代传统木制筷子',
            '取消长辈先动筷的传统餐桌礼仪习惯',
          ],
          answerIndex: 0,
          rationale: 'Promoting 公筷公勺 (communal serving chopsticks and spoons) preserves the warmth of shared round-table dining (合餐) while improving everyday public hygiene and health.',
        },
      },
      {
        heading: '5.3 Public Parks, Tai Chi (太极), Square Dancing (广场舞) & Daily Wellness',
        keyTerms: ['太极拳 (Tàijíquán)', '广场舞 (square dancing)', '养生 (yǎngshēng wellness)', '公园生活 (park culture)', '作息规律 (healthy routine)'],
        content: 'Walk into any Chinese city park at 6:30 a.m. and you witness vibrant communal wellness: retirees practicing slow, mindful 太极拳 (Tai Chi), writing giant water calligraphy on stone tiles (地书), playing badminton or shuttlecock (踢毽子), and gathering in the evening for 广场舞 (square dancing). Rooted in 养生 (yǎngshēng, cultivating lifelong health through balanced diet, seasonal awareness, and gentle daily motion), public parks serve as free "living rooms" reducing social isolation among older residents. When lively evening dance music sparks noise disagreements with nearby students studying, communities increasingly negotiate civilized solutions—designated hours, directional speakers, or wireless Bluetooth headphones (静音广场舞).',
        examples: [
          '静音广场舞 (silent square dancing): dancers wear synced Bluetooth headphones so they enjoy lively exercise without disturbing nearby apartments or exam-studying teens.',
          'Water calligraphy (地书): seniors write classical poetry on park flagstones using giant sponge brushes dipped in clean water—zero ink waste, artistic joy, and arm exercise!',
          'Seasonal 养生: drinking warm water, eating seasonal soups, and taking brief post-lunch rests (午休) support daily energy.',
        ],
        nonExamples: [
          'Viewing Chinese public parks solely as empty scenic lawns rather than bustling intergenerational community hubs.',
          'Assuming noise disputes over square dancing have no cooperative community compromises.',
          'Confusing 太极拳 (gentle internal martial art for balance) with high-impact competitive sprinting.',
        ],
        misconception: 'Assuming 广场舞 causes irreconcilable generational conflict; many urban neighborhoods resolve noise issues cooperatively through time windows and wireless-headphone "silent dancing" (静音广场舞).',
        dataRows: [
          ['公园晨练文化', 'Free intergenerational space for Tai Chi, water calligraphy, clubs', 'Treating parks as passive tourist gardens only'],
          ['静音广场舞', 'Bluetooth headsets balance senior fitness & quiet study', 'Framing urban noise conflicts as unsolvable'],
          ['日常养生', 'Preventive balance in sleep, seasonal food, and gentle exercise', 'Waiting for illness before prioritizing health'],
        ],
        retrieval: [
          'How does 静音广场舞 (silent square dancing) demonstrate community compromise between elders and younger residents?',
          'Describe two activities commonly seen in Chinese morning park culture and their social benefits.',
        ],
        transfer: 'In AP Chinese readings about urban life, notice how community friction (like park noise) frequently leads to practical tech-or-rule compromises rather than outright bans.',
        check: {
          prompt: '[Unit 5.3 Silent Square Dance (静音广场舞)] 部分城市社区的广场舞队伍改用无线蓝牙耳机播放音乐（“静音广场舞”），这一创新做法最主要实现了什么效果？',
          choices: [
            '兼顾居民健身需求与邻里安静环境',
            '彻底禁止老年人在公共公园内锻炼身体',
            '大幅增加社区夜间的商业广告播报音量',
            '要求所有舞者每天凌晨四点前结束活动',
          ],
          answerIndex: 0,
          rationale: 'Wearing synced Bluetooth headsets (静音广场舞) lets residents enjoy energizing group exercise while keeping residential neighborhoods peaceful for students and resting neighbors.',
        },
      },
      {
        heading: '5.4-5.5 Career Paths, Work-Life Balance & Cultural Tourism',
        keyTerms: ['职业规划 (career planning)', '工作与生活平衡', '文化旅游 (cultural tourism)', '生态旅游 (ecotourism)', '慢生活 (slow living)'],
        content: 'Young Chinese adults navigate dynamic economic choices—weighing fast-paced careers in tier-one hubs (北上广深: Beijing, Shanghai, Guangzhou, Shenzhen) against lower living costs, family proximity, and emerging tech/green industries in "new tier-one" cities like Chengdu, Hangzhou, and Suzhou. Discussions around 工作与生活平衡 (work-life balance), mental health, and lifelong skill learning appear prominently in contemporary youth media. Meanwhile, domestic travel via high-speed rail fuels booming 文化旅游 (cultural tourism)—from Xi\'an\'s Terracotta Warriors and Guilin\'s karst rivers to rural homestays (民宿) and eco-parks—prompting scenic sites to adopt timed reservations (预约制) to prevent overcrowding and protect historic monuments.',
        examples: [
          'New tier-one appeal: graduates consider Hangzhou\'s digital economy or Chengdu\'s relaxed "slow living" (慢生活) alongside Beijing and Shanghai.',
          '预约制 (timed-entry booking): major museums and national parks cap daily visitor flow to preserve heritage murals and improve visitor experience.',
          'Rural revitalization (乡村振兴): boutique 民宿 (guesthouses) and local farm-to-table crafts generate sustainable rural livelihoods.',
        ],
        nonExamples: [
          'Assuming every Chinese university graduate seeks work exclusively in Beijing or Shanghai.',
          'Seeing museum reservation caps (限流预约) as hostility toward tourists rather than heritage protection.',
          'Confusing sustainable 生态旅游 (ecotourism) with unchecked over-commercialization.',
        ],
        misconception: 'Assuming rapid urban growth means rural towns are solely shrinking; boutique rural tourism (民宿), e-commerce for regional farm produce, and heritage crafts are revitalizing many scenic villages.',
        dataRows: [
          ['新一线城市趋势', 'Lower housing costs + strong industries draw young talent', 'Assuming careers exist only in Beijing/Shanghai'],
          ['景区预约限流', 'Protects fragile heritage sites and improves visitor quality', 'Misreading ticket caps as anti-tourism'],
          ['乡村民宿与文旅', 'Blends local ecology, crafts, and sustainable rural income', 'Equating rural tourism with mass concrete resorts'],
        ],
        retrieval: [
          'Why do many graduates compare "new tier-one" cities like Chengdu or Hangzhou with Beijing and Shanghai when planning careers?',
          'How does 预约制 (timed reservation) protect both historic relics and tourist enjoyment?',
        ],
        transfer: 'In AP Chinese Conversations about weekend or vacation plans, citing a concrete destination + cultural experience (e.g., 去西安看兵马俑和品尝陕西面食) makes your response vivid and authentic.',
        check: {
          prompt: '[Unit 5.5 Timed Reservations (预约限流)] 许多著名博物馆和自然景区实行“实名预约、限流参观”制度，这项措施最核心的双重目的是什么？',
          choices: [
            '保护文物生态并提升游客参观体验',
            '彻底取消节假日期间的所有公众开放日',
            '强迫游客必须购买高价纪念品才能入园',
            '让当地居民永远无法进入本市历史公园',
          ],
          answerIndex: 0,
          rationale: 'Timed reservations and visitor caps (预约限流) safeguard delicate cultural relics and ecosystems from overcrowding while giving every admitted visitor a calmer, richer experience.',
        },
      },
      {
        heading: '5.6 Conversational Pragmatics & Concessive Connectors (虽然/但是, 尽管/还是)',
        keyTerms: ['虽然...但是... (although)', '尽管...还是... (even though)', '不但...而且... (not only)', '一方面...另一方面...', '总而言之 (in summary)'],
        content: 'Fluid interpersonal speaking and writing in AP Chinese rely on paired discourse connectors that signal logical flow effortlessly. Concessive pairs—虽然...但是... (although...yet...) and 尽管...还是... (even though...still...)—allow you to acknowledge a constraint before delivering a clear conclusion («尽管路途有点远，我们还是决定坐高铁去体验当地文化»). Note a classic English-learner error: Chinese pairs 虽然 WITH 但是 (and 因为 WITH 所以), whereas English forbids using "although" and "but" together! Balancing two perspectives with 一方面...另一方面... ("on one hand...on the other hand...") and closing cleanly with 总而言之 ("in summary") immediately elevates Email Responses, Conversations, and Cultural Presentations.',
        examples: [
          'Correct Chinese pairing: «虽然周末作业不少，但是我还是抽出时间陪爷爷去公园散步。» (Pairing 虽然 + 但是 is 100% idiomatic in Chinese!)',
          'Escalating benefit: «参加校园志愿者不仅锻炼了我的沟通能力，而且让我结识了许多志同道合的朋友。»',
          'Balanced framing: «一方面，网上购物节省时间；另一方面，实体书店带来无可替代的阅读氛围。»',
        ],
        nonExamples: [
          'Writing «因为...但是...» (mismatched causal + adversative pair!).',
          'Placing «虽然» after the subject on one clause and forgetting «但是/可是/然而» when clarity needs contrast.',
          'Connecting five ideas purely with «然后...然后...然后...» in a Story Narration or Presentation.',
        ],
        misconception: 'Deleting «但是» after «虽然» or «所以» after «因为» because of English grammar rules; in Chinese, pairing 因为...所以... and 虽然...但是... is standard, natural, and idiomatic!',
        dataRows: [
          ['虽然...但是... / 尽管...还是...', 'Concessive pairing: acknowledge limit, assert decision', 'Mixing 因为 with 但是'],
          ['不仅...而且...', 'Escalates from first benefit to stronger second benefit', 'Repeating «和...和...» for entire essays'],
          ['一方面...另一方面...', 'Structures balanced pros/cons in emails & presentations', 'Giving one-sided unnuanced lists'],
        ],
        retrieval: [
          'Combine two ideas about online learning using 一方面...另一方面... and close with a balanced judgment using 尽管...还是....',
          'Why is pairing 虽然 with 但是 completely natural in Chinese even though "although...but" is incorrect in English?',
        ],
        transfer: 'Keep a 4-connector toolkit ready for EVERY AP Chinese FRQ: 首先/其次 (sequence), 不仅...而且... (addition), 一方面...另一方面... (balance), and 总而言之 (conclusion).',
        check: {
          prompt: '[Unit 5.6 Concessive Connectors (关联词)] 在句子“___这座古镇距离市中心较远，___每逢周末仍有许多游客专程前来参观”中，哪一组关联词衔接最恰当？',
          choices: [
            '尽管……还是……',
            '因为……但是……（因果混配）',
            '只有……否则……',
            '既然……不如……',
          ],
          answerIndex: 0,
          rationale: 'Because the first clause states a drawback (far from downtown) and the second contrasts it with strong turnout (many visitors still come), the concessive pair 尽管...还是/仍然... fits naturally.',
        },
      },
    ],
  },

  // ===================== UNIT 6: GLOBAL CHALLENGES =====================
  {
    unit: 6,
    summary: 'Examine climate action and green energy (低碳生活), waste sorting and food-waste reduction (光盘行动), demographic aging, wildlife/water conservation, global exchange, and formal synthesis connectors.',
    objective: 'Evaluate environmental, demographic, and civic challenges across Chinese-speaking societies using formal news register and logical synthesis.',
    sections: [
      {
        heading: '6.1-6.2 Low-Carbon Life (低碳生活), Waste Sorting (垃圾分类) & Food-Waste Action',
        keyTerms: ['低碳生活 (low-carbon)', '新能源汽车 (EVs)', '垃圾分类 (waste sorting)', '光盘行动 (Clean Plate)', '绿色出行 (green transit)'],
        content: 'Environmental stewardship stands at the forefront of public policy and youth engagement across Chinese cities. Municipal governments expand electric buses, subway networks, solar/wind power, and 新能源汽车 (new-energy electric vehicles) to curb air pollution and pursue carbon-neutrality goals (双碳目标). At the household level, major cities like Shanghai and Beijing enforce four-bin 垃圾分类 (waste sorting: recyclable 可回收物, hazardous 有害垃圾, kitchen/wet 厨余/湿垃圾, and residual 其他/干垃圾), while schools and restaurants champion 光盘行动 (Clean Plate Campaign)—encouraging diners to order right-sized portions and pack leftovers (打包) rather than wasting food out of outdated banquet extravagance.',
        examples: [
          '光盘行动 cultural shift: traditionally hosts over-ordered dishes to show generosity (面子); today, ordering thoughtfully and taking leftovers home (打包) is praised as civilized pride!',
          'Four-bin sorting: used batteries and expired medicines go into 有害垃圾 (hazardous waste), while rinsed plastic bottles and cardboard enter 可回收物 (recyclables).',
          'Youth 低碳生活: bringing reusable tumblers, choosing 地铁/共享单车 (绿色出行), and setting air conditioners to 26°C in summer.',
        ],
        nonExamples: [
          'Tossing used batteries into kitchen food-waste bins instead of 有害垃圾 (hazardous waste).',
          'Assuming taking restaurant leftovers home (打包) is viewed today as shameful stinginess.',
          'Confusing 垃圾分类 (sorting waste) with banning recycling altogether.',
        ],
        misconception: 'Thinking traditional Chinese banquet hospitality makes food-waste reform impossible; the 光盘行动 movement actively redefines good hospitality as ordering smartly, serving 公筷, and proudly packing leftovers (打包).',
        dataRows: [
          ['光盘行动', 'Order right-sized portions + 打包 leftovers to cut waste', 'Equating excess wasted food with host generosity'],
          ['四类垃圾分类', '可回收 (recyclable), 有害 (hazardous), 厨余 (food), 其他', 'Placing batteries or bulbs in kitchen waste'],
          ['低碳绿色出行', 'Electric buses, metro, bike-share, and EV adoption', 'Assuming climate policy excludes everyday habits'],
        ],
        retrieval: [
          'Name all four standard municipal 垃圾分类 categories and give one example for each.',
          'How has 光盘行动 transformed social attitudes toward restaurant ordering and 打包 (taking leftovers)?',
        ],
        transfer: 'Pairing a national green initiative (新能源汽车 / 双碳目标) with a daily citizen habit (垃圾分类 / 光盘行动) gives Unit 6 Cultural Presentations sharp structure.',
        check: {
          prompt: '[Unit 6.2 Clean Plate Shift (光盘行动)] 餐厅门口张贴“适量点餐、剩菜打包”的“光盘行动”宣传海报，这项倡议最主要希望改变哪种旧观念？',
          choices: [
            '把过度点菜铺张浪费当成有面子',
            '外出就餐时必须提前预订靠窗座位',
            '朋友聚会只能选择冷食而不能点热菜',
            '顾客吃完饭后必须自己清洗餐具碗筷',
          ],
          answerIndex: 0,
          rationale: '光盘行动 (Clean Plate Campaign) reshapes dining etiquette by challenging the outdated habit of over-ordering lavishly for face (面子), celebrating right-sized portions and packing leftovers (打包).',
        },
      },
      {
        heading: '6.3 Demographic Aging (人口老龄化), Urbanization & Regional Balance',
        keyTerms: ['人口老龄化 (aging)', '银发经济 (silver economy)', '城镇化 (urbanization)', '乡村振兴 (rural revival)', '可持续发展 (sustainability)'],
        content: 'Like Japan, South Korea, and much of Europe, Chinese-speaking societies face rapid 人口老龄化 (demographic aging) driven by longer life expectancy and lower birth rates. Policymakers and communities respond on multiple fronts: expanding affordable childcare and parental support for young families, upgrading barrier-free urban walkways and community clinics, and cultivating the 银发经济 (silver economy)—senior universities (老年大学), health technology, and active lifelong learning. Simultaneously, balancing rapid coastal 城镇化 (urbanization) with 乡村振兴 (rural revitalization) invests in rural broadband, clean water, rural clinics, and e-commerce cooperatives so farmers can sell regional produce nationwide.',
        examples: [
          '老年大学 (senior universities): retirees enroll in photography, smartphone editing, chorus, and calligraphy courses, staying socially connected and active.',
          'Rural e-commerce (助农直播): young returning entrepreneurs (返乡青年) market mountain tea, apples, and handwoven crafts directly to urban consumers.',
          'Child-friendly cities: expanding public preschool slots (普惠托育) helps dual-income parents balance career and family care.',
        ],
        nonExamples: [
          'Viewing older citizens exclusively as passive dependents rather than active learners and community contributors.',
          'Assuming urbanization affects only skyscrapers without impacting rural schools and family ties.',
          'Ignoring how rural broadband and logistics connect inland farms with coastal markets.',
        ],
        misconception: 'Assuming 人口老龄化 is uniquely a rural issue; major metropolises like Shanghai and Taipei have among the highest senior proportions, spurring innovative community eldercare and 老年大学 programs.',
        dataRows: [
          ['人口老龄化应对', 'Community care, barrier-free cities, 老年大学, childcare aid', 'Viewing aging solely as a crisis with no solutions'],
          ['银发经济', 'Products/services empowering active, healthy senior living', 'Assuming seniors have no cultural or learning goals'],
          ['乡村振兴', 'Broadband, clean transit, and 返乡青年 rural enterprises', 'Assuming rural areas have zero modern economy'],
        ],
        retrieval: [
          'How do 老年大学 (senior universities) improve quality of life in an aging society?',
          'Give two concrete ways 返乡青年 (returning youth) contribute to 乡村振兴 (rural revitalization).',
        ],
        transfer: 'Connect Unit 6 demographic aging (人口老龄化) directly back to Unit 1 family care (空巢老人 / 社区食堂) and Unit 4 senior tech (适老化改造) for deep thematic synthesis!',
        check: {
          prompt: '[Unit 6.3 Senior Universities (老年大学)] 越来越多的退休人员走进“老年大学”学习摄影、书法和智能手机应用，这一现象最能体现什么社会趋势？',
          choices: [
            '老年人积极追求终身学习与社会参与',
            '国家规定所有退休老人必须重考大学学历',
            '年轻人已全面停止学习传统书法与艺术',
            '城市公园决定取消所有免费晨练公共场地',
          ],
          answerIndex: 0,
          rationale: 'Growing enrollment in 老年大学 (senior universities) illustrates active aging—older adults pursuing lifelong learning, digital competence, and vibrant community engagement.',
        },
      },
      {
        heading: '6.4-6.5 Wildlife Conservation (大熊猫保护), Water Security & Global Exchange',
        keyTerms: ['生态保护 (conservation)', '大熊猫国家公园', '水资源保护 (water)', '跨文化交流 (exchange)', '人类命运共同体'],
        content: 'Ecological restoration and international cooperation anchor China\'s contemporary global challenges. Decades of bamboo-habitat corridors and the establishment of Giant Panda National Park (大熊猫国家公园) helped upgrade the giant panda from "Endangered" to "Vulnerable," illustrating habitat-based biodiversity protection alongside wetlands conservation and desert afforestation (防沙治沙). Water conservation campaigns address northern water scarcity through drip irrigation, urban "sponge cities" (海绵城市) that absorb stormwater, and river cleanups (长江保护). On the international stage, student exchanges, bilingual science collaborations, and climate dialogues cultivate 跨文化交流 (cross-cultural understanding) among young global citizens.',
        examples: [
          '海绵城市 (sponge cities): permeable pavements, rain gardens, and urban wetlands absorb heavy summer rain, reducing street flooding and recharging groundwater.',
          'Habitat corridors: connecting fragmented mountain bamboo reserves allows wild giant pandas and golden snub-nosed monkeys to thrive naturally.',
          'Youth exchange: sister-city high school programs collaborate virtually on river water-quality monitoring and bilingual cultural showcases.',
        ],
        nonExamples: [
          'Thinking wildlife protection relies solely on keeping animals in city zoos rather than restoring wild habitats.',
          'Assuming "sponge cities" literally build houses out of synthetic kitchen sponges.',
          'Treating global climate and water challenges as isolated local problems needing zero international cooperation.',
        ],
        misconception: 'Thinking «海绵城市» (sponge city) is a sci-fi fantasy; it is a real urban-planning design using wetlands, parks, and permeable surfaces to soak up rainwater and filter runoff sustainably.',
        dataRows: [
          ['大熊猫国家公园', 'Connects wild bamboo corridors for ecosystem biodiversity', 'Limiting conservation strictly to captive zoos'],
          ['海绵城市', 'Permeable pavement & wetlands absorb stormwater naturally', 'Misreading the ecological metaphor literally'],
          ['青年跨文化交流', 'Joint climate, language, and arts projects build mutual trust', 'Assuming global challenges can be solved alone'],
        ],
        retrieval: [
          'Explain how a 海绵城市 (sponge city) mitigates both urban flooding and dry-season water shortages.',
          'Why did habitat corridors play a bigger role than captivity alone in Giant Panda recovery?',
        ],
        transfer: 'Using concrete ecological terms like 栖息地保护 (habitat protection), 海绵城市, and 可持续发展 immediately elevates Unit 6 comprehension and speaking precision.',
        check: {
          prompt: '[Unit 6.4 Sponge Cities (海绵城市)] 在城市规划中建设透水路面、雨水花园和湿地公园以吸纳暴雨、缓解内涝的做法，被称为哪种生态理念？',
          choices: [
            '海绵城市设计理念',
            '无纸化移动办公模式',
            '传统四合院对称布局',
            '高密度地下商业广场',
          ],
          answerIndex: 0,
          rationale: '海绵城市 (sponge city) design integrates permeable pavements, rain gardens, and urban wetlands so cities absorb, filter, and reuse stormwater naturally like a sponge.',
        },
      },
      {
        heading: '6.6 Formal News Register & Logical Synthesis Connectors (无论...都..., 只有...才...)',
        keyTerms: ['无论...都... (no matter)', '只有...才... (only if)', '只要...就... (as long as)', '随着... (along with)', '呼吁 (call upon)'],
        content: 'Editorial articles, public announcements, and persuasive presentations rely on crisp conditional and universal connectors. Distinguish two vital exam pairs: 只有 A，才 B ("ONLY IF A will B happen"—necessary condition: «只有全社会共同参与，才能实现低碳目标») versus 只要 A，就 B ("AS LONG AS A, then B"—sufficient condition: «只要坚持每天练习，汉语水平就会稳步提高»). Pair them with 无论...都... ("no matter what/where...always..."), 随着... ("along with the development of..."), and formal verbs like 呼吁 (call upon), 倡导 (advocate), and 措施 (measures) to decode high-level AP Chinese news and craft authoritative conclusions.',
        examples: [
          'Necessary vs. sufficient: «只有保护好湿地，候鸟才能安全栖息» (ONLY IF wetlands are protected can migratory birds nest safely — 只有...才...!).',
          'Universal scope: «无论身处城市还是乡村，每个人都应珍惜水资源。» (No matter whether in city or countryside, everyone should cherish water.)',
          'Formal opening: «随着全球气候变化的加剧，各国学者呼吁加强清洁能源合作。» (Classic editorial lead sentence!)',
        ],
        nonExamples: [
          'Pairing «只有» with «就» or «只要» with «才» (fixed Chinese grammar pairs strictly require 只有...才... and 只要...就...!).',
          'Confusing «措施» (practical measures/steps) with «错误» (mistakes).',
          'Missing that «呼吁» (call upon/appeal) signals a persuasive advocacy tone rather than a neutral timetable.',
        ],
        misconception: 'Swapping «才» and «就» in conditional pairs; lock in the exact formula: 只有 + necessary condition + 才, versus 只要 + sufficient condition + 就!',
        dataRows: [
          ['只有...才...', 'Necessary condition ("only if A, then B")', 'Pairing 只有 with 就'],
          ['只要...就...', 'Sufficient condition ("as long as A, then B")', 'Pairing 只要 with 才'],
          ['无论...都... / 随着...', 'Universal scope & evolving trend framing in formal prose', 'Using casual fillers in editorial writing'],
        ],
        retrieval: [
          'Contrast the logical strictness of «只有大家坚持垃圾分类，环境才能明显改善» vs. «只要认真分类，就能减少污染».',
          'Write one formal conclusion sentence for a Cultural Presentation using 随着... and 无论...都....',
        ],
        transfer: 'On AP Chinese Reading grammar/logic items, check exact paired words first: 只有↔才, 只要↔就, 无论↔都, 既然↔就, 虽然↔但是!',
        check: {
          prompt: '[Unit 6.6 Necessary Conditions (只有才)] 以下哪一句正确搭配了表示“唯一必要条件”的汉语关联词？',
          choices: [
            '只有政府与公众携手合作，才能有效应对气候变化。',
            '只有每天坚持步行上班，就一定能彻底消除全球变暖。',
            '只要保护好野生动物栖息地，生态平衡才会消失不见。',
            '无论城市还是乡村，只有都使用塑料袋就能保护河流。',
          ],
          answerIndex: 0,
          rationale: '只有...才... is the exact grammatical pairing for a necessary condition ("only if government and public cooperate can climate change be effectively addressed"); pairing 只有 with 就 is ungrammatical.',
        },
      },
    ],
  },
];

function buildChineseDiagrams(chapters) {
  const specs = [
    {
      unit: 1,
      title: 'AP Chinese Unit 1: Filial Piety, Festivals & Polite Register Architecture',
      summary: 'Connects evolving Chinese family care (孝顺, 社区食堂), seasonal festival symbolism (春节/中秋/清明/端午), and 您/你 register norms.',
      nodes: [
        { id: 'u1-n1', label: 'Family & Filial Care (孝顺)', detail: 'Nuclear + nearby living, 社区 eldercare, daily calls.' },
        { id: 'u1-n2', label: 'Festival Symbolism (谐音)', detail: '鱼/余, 年糕/年年高, 月饼 unity, 粽子 & 扫墓.' },
        { id: 'u1-n3', label: 'Community & Dialogue', detail: '社区 volunteering, 因材施教, bridging 代沟.' },
        { id: 'u1-n4', label: 'Register & Titles (您/尊称)', detail: 'Surname + 老师/先生/阿姨; tactful refusals.' },
      ],
      edges: [
        { from: 'u1-n1', to: 'u1-n2', label: 'celebrated via' },
        { from: 'u1-n2', to: 'u1-n3', label: 'strengthens' },
        { from: 'u1-n3', to: 'u1-n4', label: 'expressed with' },
      ],
    },
    {
      unit: 2,
      title: 'AP Chinese Unit 2: Language, Diversity, Modesty & Chengyu Map',
      summary: 'Maps how Putonghua, dialects, radicals, 56 ethnic groups, diaspora communities, modesty etiquette, and chengyu shape identity.',
      nodes: [
        { id: 'u2-n1', label: '普通话 & 方言 + Radicals', detail: 'Shared characters + 形声字 radicals unlock reading.' },
        { id: 'u2-n2', label: '56 Ethnic Groups & 非遗', detail: 'Regional festivals (泼水节, 那达慕) & living crafts.' },
        { id: 'u2-n3', label: 'Diaspora & Etiquette', detail: '华裔中文学校, 谦虚 modesty, 面子, gift taboos.' },
        { id: 'u2-n4', label: 'Chengyu (成语) Fluency', detail: '一举两得, 入乡随俗, 画蛇添足, 半途而废.' },
      ],
      edges: [
        { from: 'u2-n1', to: 'u2-n2', label: 'coexists with' },
        { from: 'u2-n2', to: 'u2-n3', label: 'carried globally via' },
        { from: 'u2-n3', to: 'u2-n4', label: 'distilled into' },
      ],
    },
    {
      unit: 3,
      title: 'AP Chinese Unit 3: Aesthetics, Heritage Craft & Evaluative Tone Flow',
      summary: 'Links ink-wash negative space (留白), classical gardens, Peking Opera symbolism, youth guochao/hanfu revival, and balanced review cues.',
      nodes: [
        { id: 'u3-n1', label: '书法, 水墨 & 留白', detail: '文房四宝 + purposeful open space (意境).' },
        { id: 'u3-n2', label: 'Architecture & Opera', detail: '四合院/苏州园林 天人合一; 京剧 脸谱 & 民乐.' },
        { id: 'u3-n3', label: 'Poetry, 汉服 & 国潮', detail: '唐诗, 剪纸/陶瓷, museum 文创 reaching youth.' },
        { id: 'u3-n4', label: 'Evaluative Tone Cues', detail: '美中不足 (mild critique), 与其...不如... (prefer B).' },
      ],
      edges: [
        { from: 'u3-n1', to: 'u3-n2', label: 'shares harmony with' },
        { from: 'u3-n2', to: 'u3-n3', label: 'reimagined via' },
        { from: 'u3-n3', to: 'u3-n4', label: 'analyzed with' },
      ],
    },
    {
      unit: 4,
      title: 'AP Chinese Unit 4: Digital Innovation, Inclusion & Causal Syntax',
      summary: 'Integrates mobile payments/high-speed rail, senior-friendly digital inclusion, TCM+modern science, and 之所以/把/被 grammar.',
      nodes: [
        { id: 'u4-n1', label: '移动支付 & 高铁', detail: 'QR convenience + legal cash protection; 300+ km/h rail.' },
        { id: 'u4-n2', label: '数字鸿沟 & 适老化', detail: 'Care-mode apps, voice prompts, media literacy.' },
        { id: 'u4-n3', label: '中西医结合 & AI Ethics', detail: 'Tu Youyou 青蒿素, telemedicine, privacy guardrails.' },
        { id: 'u4-n4', label: 'Causal & 把/被 Syntax', detail: '之所以(Effect)是因为(Cause); 把+result; 翻了一番=×2.' },
      ],
      edges: [
        { from: 'u4-n1', to: 'u4-n2', label: 'requires inclusive' },
        { from: 'u4-n2', to: 'u4-n3', label: 'extends into' },
        { from: 'u4-n3', to: 'u4-n4', label: 'decoded via' },
      ],
    },
    {
      unit: 5,
      title: 'AP Chinese Unit 5: Daily Well-Being, Cuisine & Discourse Connectors',
      summary: 'Connects school reform, eight regional cuisines and tea etiquette, park wellness, sustainable tourism, and concessive connectors.',
      nodes: [
        { id: 'u5-n1', label: 'School & 八大菜系', detail: '素质教育, regional cuisines, 公筷, 以茶待客.' },
        { id: 'u5-n2', label: 'Park Wellness & 养生', detail: '太极拳, 地书, 静音广场舞 Bluetooth compromise.' },
        { id: 'u5-n3', label: 'Careers & 预约文旅', detail: 'New tier-one cities, rural 民宿, timed museum caps.' },
        { id: 'u5-n4', label: 'Concessive Connectors', detail: '虽然...但是..., 尽管...还是..., 一方面...另一方面...' },
      ],
      edges: [
        { from: 'u5-n1', to: 'u5-n2', label: 'balanced by' },
        { from: 'u5-n2', to: 'u5-n3', label: 'enriches' },
        { from: 'u5-n3', to: 'u5-n4', label: 'articulated with' },
      ],
    },
    {
      unit: 6,
      title: 'AP Chinese Unit 6: Green Transition, Aging Society & Conditional Logic',
      summary: 'Synthesizes low-carbon transit, Clean Plate and waste sorting, active aging, sponge cities/wildlife parks, and 只有...才... logic.',
      nodes: [
        { id: 'u6-n1', label: '低碳, 垃圾分类 & 光盘', detail: '4 bins, EVs, 打包 leftovers redefine modern 面子.' },
        { id: 'u6-n2', label: '人口老龄化 & 乡村振兴', detail: '老年大学 active aging + 返乡青年 rural e-commerce.' },
        { id: 'u6-n3', label: '海绵城市 & 大熊猫公园', detail: 'Habitat corridors, wetlands, global youth exchange.' },
        { id: 'u6-n4', label: 'Formal Synthesis Logic', detail: '只有...才... (necessary) vs. 只要...就... (sufficient).' },
      ],
      edges: [
        { from: 'u6-n1', to: 'u6-n2', label: 'parallels social' },
        { from: 'u6-n2', to: 'u6-n3', label: 'sustained by' },
        { from: 'u6-n3', to: 'u6-n4', label: 'argued using' },
      ],
    },
  ];

  const diagrams = specs.map((d) => {
    const ch = chapters[d.unit - 1];
    return {
      id: `ap-zh-diag-${String(d.unit).padStart(2, '0')}`,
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
    id: `ap-zh-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: diag.id,
    chapterId: diag.chapterId,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-section-summary',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { CHINESE_CHAPTER_SPECS, buildChineseDiagrams };
