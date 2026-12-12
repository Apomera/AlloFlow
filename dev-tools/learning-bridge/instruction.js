// Math lessons use the same examples and practice sets as the family copies.
const instruction=(()=>{
  const lessons={
    comparePlans:{
      goal:'I can use the intersection of two lines to decide which plan costs less.',
      model:[
        ['Compare the starting fees','A starts $3 lower. Each hour, A adds $1 more than B. After one hour, A is still $2 cheaper.'],
        ['Find the intersection','At equal cost, 4 + 2x = 7 + x. Subtract x from both sides, then subtract 4. We get x = 3. Both plans cost $10 at 3 hours.'],
        ['Explain the switch','At 5 hours A costs $14 and B costs $12. A’s line rises faster, so B stays cheaper after the meeting point.']
      ],
      together:'Use the two bike plans. A costs 4 + 2x dollars and B costs 7 + x dollars for x hours.',
      prompts:[
        ['What does the point (3, 10) mean?',['Both cost $3 at 10 hours','Both cost $10 at 3 hours','B saves $10'],1,
          ['Read hours across first, then dollars up the side.','','When the lines meet, the costs are equal.'],
          'At 3 hours, A costs $4 + $6 and B costs $7 + $3. Each total is $10.'],
        ['A friend says A is always cheaper because it starts lower. What happens at 4 hours?',['A saves $3','Same price','B saves $1'],2,
          ['The $3 difference is at the start. Compare both plans after four hours.','The prices matched at 3 hours. A adds $2 in the next hour and B adds $1.',''],
          'A = $12 and B = $11. The lower hourly rate saves $1 at 4 hours.']
      ],
      feedback:[
        ['B has the lower hourly rate. Include the starting fees before choosing.','Check the totals. Add $3 to $2 for A and $1 to $6 for B.'],
        ['Eight is the price in dollars. Look at the first coordinate for time.','Four is the gap between the starting fees. Read the hours at the intersection.'],
        ['That is the cost of B. Subtract it from the cost of A.','That is the cost of A. Subtract the cost of B to get the savings.']
      ],
      unit:'Savings in dollars',
      transfer:[
        ['A costs $3 plus $2 per hour. B costs $6 plus $1 per hour. At 2 hours, how much does the cheaper plan save?',1,'Find each total for 2 hours, then subtract.','A = $7 and B = $8. A saves $1.',{7:'That is the price of A. Find the difference between the two totals.'}],
        ['Use the same plans. A costs $3 plus $2 per hour. B costs $6 plus $1 per hour. How much does the cheaper plan save at 5 hours?',2,'Compare 3 + 2 × 5 with 6 + 5.','A = $13 and B = $11. B saves $2.',{11:'That is the lower price. How much higher is the other price?'}]
      ],
      reflect:'Why does the cheaper plan change as the ride gets longer?'
    },
    linear:{
      goal:'I can graph a starting cost and explain how the hourly rate changes the total.',
      model:[
        ['Start at zero hours','The $4 fee is the starting value, also called the y-intercept. The first point is (0, 4).'],
        ['Trace the rate','From (0, 4), move right 1 hour and up $2. That lands at (1, 6). The slope is $2 per hour.'],
        ['Connect the equation','The rule is y = 4 + 2x. At 3 hours, 4 + 2 × 3 = 10. The point (3, 10) sits on the line.']
      ],
      together:'A second rental starts at $2 and costs $3 per hour. Choose two points to draw its line.',
      prompts:[
        ['Where does the line start?',['(0, 3)','(0, 2)','(2, 0)'],1,
          ['Three dollars is the hourly rate. What is charged before any time passes?','','Write hours first and dollars second. Start with zero hours.'],
          'At zero hours the fee is $2. The starting point is (0, 2).'],
        ['Which point shows the total after 2 hours?',['(2, 6)','(2, 5)','(2, 8)'],2,
          ['That covers two hours of riding. Include the $2 starting fee.','$5 pays for just one hour. Move one more hour right and $3 up.',''],
          '2 + 3 × 2 = 8. From (0, 2) to (2, 8), the cost rises $6 in 2 hours.']
      ],
      feedback:[
        ['$2 is the rate. Find the fee charged before any riding time.','Zero hours means zero hourly charges. The $6 fee still applies.'],
        ['The cost rose $4 over two hours. Find the increase for one hour.','Three is the ending time. Subtract the starting time before dividing.'],
        ['$8 pays for four hours of riding. Add the starting fee.','Multiply the hourly rate by 4. The $6 fee is paid just once.']
      ],
      unit:'Total cost in dollars',
      transfer:[
        ['A rental starts at $3 and costs $2 per hour. What is the total cost at 4 hours?',11,'Find the cost of four hours, then add the fee once.','3 + 2 × 4 = 11. The point is (4, 11).',{8:'You found the hourly charges. Add the starting fee.'}],
        ['A cost line passes through (0, 4) and (2, 8). What is the cost at 5 hours?',14,'Find the rise per hour, then add five hours of charges to the starting cost.','The slope is (8 − 4) ÷ 2 = 2. The total is 4 + 2 × 5 = 14.',{10:'That covers five hours. What does the point (0, 4) tell you to add?'}]
      ],
      reflect:'Which point shows the starting fee? How can you tell how fast the cost rises?'
    },
    algebra:{
      goal:'I can find an unknown number by keeping both sides of an equation equal.',
      model:[
        ['Name the unknown','Let x be the cost of one ticket. Three tickets cost 3x. Add the $4 fee to get $19.',['3x + 4','=','19']],
        ['Undo the fee','I subtract 4 on both sides. The fee is gone, and 3x = 15. The three tickets cost $15 together.',['3x + 4 − 4','=','19 − 4']],
        ['Find one ticket and check','I divide both sides by 3. Each ticket costs $5. Replacing x with 5 gives 3 × 5 + 4 = 19.',['3x ÷ 3','=','15 ÷ 3']]
      ],
      together:'Solve 2x + 6 = 20. A student crosses out the 6 and writes 2x = 20.',
      prompts:[
        ['Which equation fixes the mistake?',['2x = 20','2x = 14','2x = 26'],1,
          ['Removing 6 from just one side changes the balance. What must happen to 20?','','Adding 6 to the right moves it in the opposite direction. Subtract 6 from both sides.'],
          'Subtract 6 from both sides. That leaves 2x = 14.'],
        ['If 2x = 14, which value makes the original equation true?',['x = 7','x = 12','x = 14'],0,
          ['','2x means two times x. Undo multiplication with division.','14 is the value of two equal groups. Find one group.'],
          '14 ÷ 2 = 7. Check that 2 × 7 + 6 = 20.']
      ],
      feedback:[
        ['26 comes from adding 3. Undo +3 by subtracting 3.','You changed the left side. Subtract 3 from the right side too.'],
        ['4x means 4 times x. Divide 20 by 4.','Four groups together total 20. One group must be smaller than 20.'],
        ['18 is the value of 3x. Divide by 3 to find x.','Test 4 in the original equation. 3 × 4 − 2 gives 10. Add 2 to 16 before dividing.']
      ],
      unit:'Value of x',
      transfer:[
        ['Solve 5x + 7 = 47. What is x?',8,'Subtract 7 from both sides. Divide the result by 5.','5x = 40, so x = 8. Check that 5 × 8 + 7 = 47.',{40:'40 is the value of 5x. How much is one x?'}],
        ['Solve 4x − 5 = 31. What is x?',9,'Add 5 to both sides. Divide the result by 4.','4x = 36, so x = 9. Check that 4 × 9 − 5 = 31.',{36:'You found the value of 4x. Divide by 4 to find x.'}]
      ],
      reflect:'Replace x with your answer. Do both sides have the same value?'
    },
    rates:{
      goal:'I can compare deals by finding the price of one item in each pack.',
      model:[
        ['Find the unit','The unit is one pen. I split the $6 total into three equal parts, one for each pen.',['?','?','?']],
        ['Divide the cost','I divide dollars by pens. $6 ÷ 3 = $2 for each pen.',['$2','$2','$2']],
        ['Check the total','Three pens at $2 each cost 3 × $2 = $6. That matches the pack price.',['$2','$2','$2']]
      ],
      together:'Pack A has 4 markers for $8. Pack B has 6 markers for $9.',
      prompts:[
        ['How do we find the price of one marker in A?',['4 ÷ 8','8 ÷ 4','8 − 4'],1,
          ['Start with dollars. Dividing markers by dollars counts markers per dollar.','','Subtracting counts does not split the cost into equal parts.'],
          '$8 ÷ 4 = $2 per marker. Now compare the same unit in both packs.'],
        ['A costs $2 per marker. B costs $9 ÷ 6 = $1.50 per marker. Which deal costs less per marker?',['Pack A','Same price','Pack B'],2,
          ['A costs less for the whole pack. Compare the cost of one marker instead.','Compare $2.00 with $1.50. Which number is smaller?',''],
          'B saves $0.50 per marker, even though the whole pack costs $1 more.']
      ],
      feedback:[
        ['Four is the number of notebooks. Divide the $12 total by that count.','Subtracting four from twelve leaves eight. Split $12 equally among four notebooks.'],
        ['Check by multiplying $3.50 by 6. That would cost $21, more than $15.','Six at $2 cost $12. Share the remaining $3 among all six.'],
        ['Start at $2.50. How much more do you need to reach $3?','Adding gives the combined price. Subtract to find the savings.']
      ],
      unit:'Savings per item in dollars',
      transfer:[
        ['Three sketchbooks cost $12. Five cost $15. How much do you save per sketchbook with the five-pack?',1,
          'Find $12 ÷ 3 and $15 ÷ 5. Subtract the two unit prices.',
          '$12 ÷ 3 = $4 and $15 ÷ 5 = $3. You save $1 on each sketchbook.',{3:'$3 is the unit price in the five-pack. Find the difference between the two unit prices.'}],
        ['Four folders cost $10. Six folders cost $12. How much do you save per folder with the six-pack?',0.5,
          'Find $10 ÷ 4 and $12 ÷ 6. Compare the prices for one folder.',
          '$2.50 − $2.00 = $0.50 saved per folder.',{2:'$2 is what one folder costs in the larger pack. How much more does one cost in the smaller pack?'}]
      ],
      reflect:'How can a pack with a higher total price still be the better deal per item?'
    },
    discount:{
      goal:'I can tell the amount saved from the amount I pay.',
      model:[
        ['Make equal parts','25% means 25 out of 100. Four groups of 25% make 100%, so I split the price into four equal parts.',['25%','25%','25%','25%']],
        ['Find the savings','Each quarter is $20 ÷ 4 = $5. One quarter is taken off. I save $5.',['−$5','$5','$5','$5']],
        ['Find the sale price','I pay for the three remaining parts. $20 − $5 = $15. Check it by adding $15 and $5 back together.',['Saved','$5','$5','$5']]
      ],
      together:'A $50 sweatshirt is 20% off. Find the savings first, then the sale price.',
      prompts:[
        ['Five groups of 20% make 100%. How much is one fifth of $50?',['$10','$20','$40'],0,
          ['','20% is a fraction of the price. Split $50 into five equal parts.','$40 would cover four fifths. Find one fifth for the savings.'],
          '$50 ÷ 5 = $10. That is the discount.'],
        ['You saved $10. What amount goes on the receipt?',['$10','$40','$60'],1,
          ['That is the savings. Subtract it from $50.','','A discount lowers the price. The receipt should show less than $50.'],
          '$50 − $10 = $40. The sale price plus the savings equals the original price.']
      ],
      feedback:[
        ['Four parts of $15 would cost $60. Divide $40 by 4 instead.','$30 is the amount left after the discount. What was taken away?'],
        ['$10 is the savings. Find the price after you take those savings away.','A sale reduces the price. Start at $40 and subtract $10.'],
        ['You found the amount saved. Subtract it from $60 to find the sale price.','20% means one fifth of $60. Find that amount before subtracting.']
      ],
      unit:'Sale price in dollars',
      transfer:[
        ['A jacket costs $80. It is 25% off. How much will you pay before tax?',60,
          'A quarter of the price comes off. Subtract that amount from $80.',
          '$80 ÷ 4 = $20 saved. $80 − $20 = $60 to pay.',{20:'You found the savings. Subtract $20 from the original $80.'}],
        ['A $45 pair of shoes is 20% off. How much will you pay before tax?',36,
          '20% is one fifth. Divide $45 by 5, then subtract that amount.',
          '$45 ÷ 5 = $9 saved. $45 − $9 = $36 to pay.',{9:'That is the discount. What remains after you subtract it from $45?'}]
      ],
      reflect:'How could you check the sale price using the original price and the savings?'
    },
    ferry:{
      goal:'I can choose a direction on a number line and count one jump for each person.',
      model:[
        ['Find the start','There are 4 people aboard. I put my finger on 4. I have made zero jumps.'],
        ['Count the jumps','Two people get on. I move right. My first jump lands on 5 and my second lands on 6.'],
        ['Check by going back','4 + 2 = 6. To check, I move two jumps left from 6, back to 5 and then 4.']
      ],
      together:'Seven people are on the ferry. Three get off.',
      prompts:[
        ['Which way should we move from 7?',['Right','Left'],1,
          ['There are fewer people now. Smaller numbers are to the left.',''],'Move left to subtract. Start on 7 and count three jumps.'],
        ['After the first jump we land on 6. Where do we land after three jumps in all?',['5','4','3'],1,
          ['Seven is the start. Jump one lands on 6, jump two on 5. Make one more jump.','','That would be four jumps. Count the spaces from 7.'],
          '7 − 3 = 4. Three jumps land on 6, 5 and 4.']
      ],
      feedback:[
        ['People got on. Start at 5 and count up 3.','Check your jumps. Starting on 5, your first jump lands on 6.'],
        ['They got off. Move left from 8 instead of adding.','Count two jumps. First land on 7, then move one more step left.'],
        ['9 is three jumps from 6. Count one more jump.','Check the start. Your first jump from 6 lands on 7. Count four jumps.']
      ],
      unit:'Number of people',
      transfer:[
        ['There are 9 people aboard. Four get off. How many remain?',5,
          'Start at 9. Move four jumps toward smaller numbers.',
          '9 − 4 = 5. The jumps land on 8, 7, 6 and 5.',{13:'People got off. Move left from 9.'}],
        ['Six people are aboard. Five more get on. How many are aboard now?',11,
          'Start at 6 and move five jumps toward larger numbers.',
          '6 + 5 = 11. The jumps land on 7, 8, 9, 10 and 11.',{1:'More people got on. Move right from 6.'}]
      ],
      reflect:'How do you decide which way to move before you count the jumps?'
    }
  };
  let key, plan, stage;
  // One short strategy per skill, in the order below. These drafts are optional.
  const strategies={
    es:['Haz la misma operación en ambos lados de la ecuación. Sustituye la x por tu respuesta para comprobarla.','Divide el precio total entre la cantidad de artículos. Compara los precios por unidad.','Calcula cuánto ahorras. Resta esa cantidad del precio original.','Avanza a la derecha para sumar y a la izquierda para restar. Cuenta los saltos.'],
    pt:['Faça a mesma operação nos dois lados da equação. Substitua o x pela resposta para conferir.','Divida o preço total pelo número de itens. Compare os preços por unidade.','Calcule a economia e subtraia esse valor do preço original.','Vá para a direita para somar e para a esquerda para subtrair. Conte os saltos.'],
    fr:['Fais la même opération des deux côtés de l’équation. Remplace x par ta réponse pour vérifier.','Divise le prix total par le nombre d’articles. Compare les prix à l’unité.','Calcule la réduction. Enlève ce montant du prix de départ.','Avance vers la droite pour additionner et vers la gauche pour soustraire. Compte les sauts.'],
    ar:['أجرِ العملية نفسها على طرفي المعادلة. ضع إجابتك مكان x للتحقق منها.','اقسم السعر الإجمالي على عدد القطع. قارن سعر القطعة الواحدة.','احسب مقدار الخصم ثم اطرحه من السعر الأصلي.','تحرّك إلى اليمين للجمع وإلى اليسار للطرح. عُدّ القفزات.'],
    vi:['Thực hiện cùng một phép tính ở cả hai vế của phương trình. Thay x bằng đáp án để kiểm tra.','Chia tổng giá tiền cho số món hàng. So sánh giá mỗi món.','Tính số tiền được giảm rồi lấy giá gốc trừ đi số tiền đó.','Đi sang phải khi cộng, sang trái khi trừ. Đếm số bước nhảy.'],
    zh:['等式两边做相同的运算。把答案代入 x 的位置，检查等式是否成立。','用总价除以数量，再比较单价。','先算出能省多少钱，再从原价中减去这个数。','加法向右跳，减法向左跳。数一数跳了几步。'],
    so:['Labada dhinac ee isla’egta ku samee xisaab isku mid ah. Jawaabtaada ku beddel x si aad u hubiso.','U qaybi qiimaha guud tirada alaabta. Isbarbar dhig qiimaha halkii shay.','Xisaabi lacagta aad kaydsanayso. Ka jar qiimihii hore.','Midig u soco markaad isku darayso, bidixna markaad kala jarayso. Tiri tallaabooyinka.'],
    ht:['Fè menm operasyon an sou toude bò ekwasyon an. Mete repons ou nan plas x pou verifye li.','Divize pri total la pa kantite atik yo. Konpare pri chak atik.','Kalkile konbyen ou ekonomize. Retire montan sa a nan pri orijinal la.','Ale adwat pou ajoute, agoch pou soustrè. Konte so yo.'],
    sw:['Fanya hesabu ileile pande zote mbili za mlinganyo. Weka jibu lako mahali pa x ili uhakikishe.','Gawa bei ya jumla kwa idadi ya vitu. Linganisha bei ya kila kitu kimoja.','Hesabu kiasi cha punguzo. Kitoe kwenye bei ya awali.','Sogea kulia ili kujumlisha na kushoto ili kutoa. Hesabu hatua.'],
    fa:['در هر دو طرف معادله یک عمل یکسان انجام بده. برای بررسی، پاسخت را به جای x بگذار.','قیمت کل را بر تعداد کالاها تقسیم کن. قیمت هر واحد را مقایسه کن.','مقدار تخفیف را حساب کن و از قیمت اصلی کم کن.','برای جمع به راست و برای تفریق به چپ برو. تعداد پرش‌ها را بشمار.'],
    ln:['Salá calcul moko na ngámbo nyonso mibale ya équation. Tyá eyano na yo na esika ya x mpo na kotala soki ezali malamu.','Kabola ntalo nyonso na motángo ya biloko. Kokanisa ntalo ya eloko moko.','Luká mbongo oyo bakitisi. Longolá yango na ntalo ya liboso.','Kende na lobɔkɔ ya mobali mpo na kobakisa, na lobɔkɔ ya mwasi mpo na kolongola. Tángá matambe.'],
    rw:['Kora igikorwa kimwe ku mpande zombi z’inganyo. Shyira igisubizo cyawe mu mwanya wa x urebe niba ari cyo.','Gabanya igiciro cyose n’umubare w’ibintu. Gereranya ibiciro bya buri kintu kimwe.','Bara amafaranga yagabanyijwe. Yakure ku giciro cya mbere.','Jya iburyo iyo uteranya, ibumoso iyo ukuramo. Bara intambwe.'],
    rn:['Gira igikorwa kimwe ku mpande zompi z’inganyo. Shira inyishu yawe mu kibanza ca x kugira uyisuzume.','Gabura igiciro cose n’igitigiri c’ibintu. Gereranya ibiciro vy’ikintu kimwekimwe.','Harura amahera yagabanijwe. Yakure ku giciro ca mbere.','Ja iburyo iyo uteranya, ibubamfu iyo ukuramwo. Harura intambwe.'],
    ps:['د معادلې پر دواړو خواوو یو شان عمل وکړه. د ځواب د کتلو لپاره خپل ځواب د x پر ځای کېږده.','ټوله بیه د توکو پر شمېر ووېشه. د یوه توکي بیې سره پرتله کړه.','د تخفیف اندازه حساب کړه او له اصلي بیې یې منفي کړه.','د جمع لپاره ښي لوري ته او د تفریق لپاره چپ لوري ته لاړ شه. ګامونه وشمېره.'],
    uk:["Виконай ту саму дію з обох боків рівняння. Для перевірки підстав відповідь замість x.","Поділи загальну ціну на кількість предметів. Порівняй ціну за один предмет.","Обчисли суму знижки. Відніми її від початкової ціни.","Коли додаєш, рухайся праворуч. Коли віднімаєш, рухайся ліворуч. Рахуй стрибки."],
    ru:["Выполни одно и то же действие с обеими частями уравнения. Для проверки подставь ответ вместо x.","Раздели общую цену на количество предметов. Сравни цены за один предмет.","Найди сумму скидки. Вычти её из начальной цены.","При сложении двигайся вправо, при вычитании влево. Считай прыжки."],
    hi:["समीकरण के दोनों ओर एक ही क्रिया करो। जाँचने के लिए x की जगह अपना उत्तर रखो।","कुल कीमत को चीज़ों की संख्या से भाग दो। एक चीज़ की कीमत की तुलना करो।","पहले छूट की रकम निकालो। फिर उसे मूल कीमत से घटाओ।","जोड़ने के लिए दाईं ओर और घटाने के लिए बाईं ओर बढ़ो। छलाँगें गिनो।"],
    bn:["সমীকরণের দুই পাশে একই কাজ করো। যাচাই করতে x-এর জায়গায় নিজের উত্তর বসাও।","মোট দামকে জিনিসের সংখ্যা দিয়ে ভাগ করো। একটি জিনিসের দাম তুলনা করো।","আগে ছাড়ের পরিমাণ বের করো। মূল দাম থেকে সেই পরিমাণ বিয়োগ করো।","যোগ করতে ডান দিকে আর বিয়োগ করতে বাঁ দিকে যাও। লাফগুলো গোনো।"],
    ur:["مساوات کے دونوں طرف ایک ہی عمل کرو۔ جانچنے کے لیے x کی جگہ اپنا جواب رکھو۔","کل قیمت کو چیزوں کی تعداد پر تقسیم کرو۔ ایک چیز کی قیمت کا موازنہ کرو۔","پہلے رعایت کی رقم نکالو۔ پھر اصل قیمت میں سے یہ رقم گھٹاؤ۔","جمع کرنے کے لیے دائیں طرف اور گھٹانے کے لیے بائیں طرف بڑھو۔ چھلانگیں گنو۔"],
    ne:["समीकरणको दुवैतिर एउटै गणितीय क्रिया गर। जाँच गर्न x को ठाउँमा आफ्नो उत्तर राख।","जम्मा मूल्यलाई सामानको सङ्ख्याले भाग गर। एउटा सामानको मूल्य तुलना गर।","पहिले छुटको रकम निकाल। त्यसलाई सुरुको मूल्यबाट घटाऊ।","जोड्दा दायाँ र घटाउँदा बायाँ सर। कति पटक उफ्रियौ गन।"],
    ko:["등식의 양쪽에 같은 계산을 하세요. x 자리에 답을 넣어 확인하세요.","전체 가격을 물건 수로 나누세요. 한 개의 가격을 비교하세요.","할인되는 금액을 구하세요. 원래 가격에서 그 금액을 빼세요.","더할 때는 오른쪽으로, 뺄 때는 왼쪽으로 가세요. 뛴 횟수를 세세요."],
    tl:["Gawin ang parehong operasyon sa magkabilang panig ng equation. Ipalit ang sagot sa x para masuri ito.","Hatiin ang kabuuang presyo sa bilang ng mga bagay. Ihambing ang presyo ng bawat isa.","Kuwentahin muna ang halagang matitipid. Ibawas iyon sa orihinal na presyo.","Pumunta sa kanan kung magdaragdag at sa kaliwa kung magbabawas. Bilangin ang mga talon."]
  };
  const languages=window.labLibraryText.packs;
  const language=$('strategyLang');
  for(const code of Object.keys(strategies)){
    const item=languages[code];
    language.add(new Option(item.nativeName===item.name?item.name:item.nativeName+' · '+item.name,code));
  }
  function translate(){
    const code=language.value, text=$('strategyText');
    text.lang=code;
    text.dir=languages[code].dir || 'ltr';
    text.textContent=key==='comparePlans'?linearModel.compareTips[code]:key==='linear'?linearModel.tips[code]:strategies[code][['algebra','rates','discount','ferry'].indexOf(key)];
  }
  language.onchange=translate;
  // Follow a chosen library language. Keep a manual choice as the student
  // moves from the example to independent work. Opening the tip is optional.
  function preferLibraryLanguage(){
    const code=$('activityLocale').value;
    if(Object.hasOwn(strategies,code))language.value=code;
    if(key)translate();
  }
  $('activityLocale').addEventListener('change',preferLibraryLanguage);
  addEventListener('DOMContentLoaded',preferLibraryLanguage,{once:true});
  const go=$('mathGo'),prev=$('mathPrev'),coach=$('mathCoach'),pic=$('mathPicture'),number=$('mathNumber');
  function screen(part,label,prompt){
    $('strategySlot').append($('strategy'));
    show('teach');
    $('mathStage').textContent=label;
    $('mathTitle').textContent=mathSkills[key].title;
    $('mathGoal').textContent=plan.goal;
    $('mathPrompt').textContent=prompt;
    Array.from($('mathPath').children).forEach((el,i)=>el.classList.toggle('active',i===part));
    $('mathResponses').replaceChildren();
    $('mathStep').replaceChildren();
    $('mathEntry').hidden=true;
    pic.hidden=true;
    pic.setAttribute('aria-hidden','true');
    pic.replaceChildren();
    coach.textContent='';
    prev.hidden=go.hidden=false;
    $('mathSkip').hidden=part===3;
    $('mathTitle').focus({preventScroll:true});
  }
  function picture(values,direction){
    pic.hidden=false;
    pic.className=key;
    values.forEach((value,i)=>{
      const el=document.createElement('span');
      el.textContent=value;
      if(key==='ferry'){
        if(i===(direction==='left'?3:1)) el.className='origin';
        if(direction && (i===1 || i===2)) el.dataset.jump=direction==='left'?'←':'→';
      }
      if(key==='discount' && stage>0 && i===0) el.className='removed';
      pic.append(el);
    });
  }
  function practice(){
    $('practiceStrategy').append($('strategy'));
    story(2);
    $('passage').focus();
  }
  function lesson(n){
    stage=n;
    const guided=n>=3;
    screen(guided?1:0,guided?'Together · '+(n-2)+' of 2':'Learn · '+(n+1)+' of 3',guided?plan.together:mathSkills[key].example[0]);
    prev.hidden=n===0;
    prev.onclick=()=>lesson(n-1);
    go.textContent=['Next step →','Check the result →','Try together →','Keep going →','Start practice →'][n];
    go.onclick=()=>n===4?practice():lesson(n+1);
    if(!guided){
      const [label,why,parts]=plan.model[n];
      if(key==='comparePlans') linearModel.compare(pic,[1,3,5][n]);
      else if(key==='linear') linearModel.show(pic,n);
      else picture(parts||mathSkills[key].example[1],['','right','left'][n]);
      const heading=document.createElement('strong');
      heading.textContent=label;
      $('mathStep').append(heading,' ',why);
      return;
    }
    go.hidden=true;
    if(key==='linear') linearModel.show(pic,n);
    if(key==='comparePlans') linearModel.compare(pic,3);
    const [question,choices,correct,feedback,explanation]=plan.prompts[n-3];
    $('mathStep').textContent=question;
    choices.forEach((text,i)=>{
      const button=document.createElement('button');
      button.className='outline';
      button.textContent=text;
      button.onclick=()=>{
        if(key==='linear') linearModel.plot(pic,n,text,i===correct);
        if(i!==correct){coach.textContent=feedback[i];return;}
        coach.textContent=explanation;
        button.classList.add('chosen');
        for(const b of $('mathResponses').children) b.disabled=true;
        go.hidden=false;
        go.focus();
      };
      $('mathResponses').append(button);
    });
  }
  function apply(i=0){
    const [prompt,answer,hint,why,errors]=plan.transfer[i];
    screen(3,'Apply · New problem',prompt);
    go.hidden=true;
    prev.textContent='Review the lesson';
    prev.onclick=()=>start(key);
    $('mathEntry').hidden=false;
    $('mathUnit').textContent=plan.unit;
    number.value='';
    number.disabled=$('mathCheck').disabled=$('mathHint').disabled=false;
    number.inputMode=key==='ferry'?'numeric':'decimal';
    $('mathHint').onclick=()=>{coach.textContent=hint;number.focus();};
    $('mathCheck').onclick=()=>{
      const raw=labMathInput(number.value);
      const valid=key==='algebra'?/^(?:x\s*=\s*)?-?\d+(?:[.,]\d+)?$/i:key==='ferry'?/^\d+$/:/^\$?\s*(?:\d+(?:[.,]\d{1,2})?|[.,]\d{1,2})$/;
      if(!valid.test(raw)){
        coach.textContent=key==='algebra'?'Enter a number or write x = followed by a number.':key==='ferry'?'Enter a whole number.':'Enter an amount in dollars, such as 4 or 4.50.';
        number.focus();return;
      }
      const value=Number(raw.replace(/^x\s*=\s*/i,'').replace('$','').replace(',','.'));
      if(value!==answer){
        coach.textContent=errors[value]||hint;
        number.select();
        return;
      }
      coach.textContent='Correct. '+why;
      $('mathStep').textContent=plan.reflect;
      number.disabled=$('mathCheck').disabled=$('mathHint').disabled=true;
      go.textContent=i?'Finish':'Try another →';
      go.hidden=false;
      go.onclick=()=>i?dialog.close():apply(1);
      go.focus();
    };
  }
  function start(id){
    key=id;
    plan=lessons[id];
    translate();
    prev.textContent='Back';
    lesson(0);
  }
  number.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('mathCheck').click();}};
  $('mathSkip').onclick=practice;
  $('mathHome').onclick=()=>$('mathFile').click();
  $('mathMenuLink').onclick=chooseMath;
  function printLesson(id,teacher,add){
    const lesson=lessons[id];
    const example=mathSkills[id].example;
    if(teacher){
      add('strong','Teacher guide · '+lesson.goal);
      const model=add('section','');
      add('strong','Model the strategy',model);
      add('p',example[0],model);
      const visual=add('div','',model);
      visual.className='paperModel '+id;
      if(id==='comparePlans') linearModel.comparePaper(visual);
      else if(id==='linear') linearModel.paper(visual);
      else for(const value of example[1]) add('b',value,visual);
      lesson.model.forEach(([title,words])=>add('p',title+' · '+words,model));
      const together=add('section','');
      add('strong','Solve together · '+lesson.together,together);
      lesson.prompts.forEach(([question,choices,correct,feedback,why])=>{
        add('p',question,together);
        add('p',why,together);
      });
      const check=add('section','');
      add('strong','Check for understanding',check);
      add('p','Have students solve the three practice problems. If they get stuck, model one more example before the exit ticket.',check);
      add('p',mathSkills[id].extraExample,check);
      add('strong','Exit ticket answers',check);
      lesson.transfer.forEach((row,i)=>add('p',(i+1)+'. '+row[3],check));
      if(id==='comparePlans') add('p','The new lines meet at (3, 9). A starts lower but rises faster.',check);
    }else{
      add('strong','Exit ticket · Show your thinking with numbers, words or a drawing.');
      if(id==='comparePlans'){
        add('p','Draw both plans on the grid. Label A and B and circle the intersection.');
        linearModel.paper(add('div',''),true);
      }
      lesson.transfer.forEach(([question],i)=>{
        const section=add('section','');
        add('strong',(i+1)+'. '+question,section);
        if(id==='linear'){
          add('p','Plot the starting point and your answer. Draw the line through them.',section);
          linearModel.paper(add('div','',section),true);
        }
        add('div',lesson.unit,section).className=id==='linear'||id==='comparePlans'?'workLine':'ticketSpace';
      });
      const reflect=add('section','');
      add('strong',lesson.reflect,reflect);
      add('div','',reflect).className='ticketSpace';
    }
  }
  return {start,apply,printLesson,coach:(i,j)=>plan.feedback[i][j]};
})();
