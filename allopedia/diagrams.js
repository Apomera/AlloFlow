// Every scene is drawn in the same 320 × 192 coordinate space. Callouts stay in
// the same positions in every language. Translated keys use HTML below the art.
function diagram(art, thumbnail) {
  const ink = '#16394a', milk = '#fffdf6', sea = '#55b8c6', blue = '#2576a5', green = '#298460',
    grass = '#84bc66', orange = '#ef8137', red = '#d75037', sun = '#ffc759', brown = '#945638',
    sand = '#e5ab71', navy = '#18354c', gray = '#748a9b', pale = '#c3e4e6', lilac = '#a497dd';
  const path = (d, color, line = ink, w = 2.4) => '<path d="' + d + '" fill="' + color + '" stroke="' + line + '" stroke-width="' + w + '"/>';
  const line = (d, color = ink, w = 2.4) => path(d, 'none', color, w);
  const oval = (x, y, rx, ry, fill, stroke = ink, w = 2.4) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '"/>';
  const disc = (x, y, r, c, s = 'none') => oval(x, y, r, r, c, s);
  const box = (x, y, width, height, color, radius = 4, stroke = ink) => '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="' + radius + '" fill="' + color + '" stroke="' + stroke + '" stroke-width="2.4"/>';
  const group = (transform, shapes) => '<g transform="' + transform + '">' + shapes + '</g>';
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
  const mirror = shapes => shapes + group('translate(320 0) scale(-1 1)', shapes);
  const eye = (x, y) => disc(x, y, 4, ink) + disc(x - 1, y - 1.3, 1.4, milk);
  const waves = path('M0 133Q38 118 80 133T160 133T240 133T320 133V192H0Z', sea, 'none') +
    line('M0 161Q30 148 60 161T120 161T180 161T240 161T300 161T360 161', blue, 3) +
    line('M21 146h34m30 29h23m80-26h30m20 22h21m-112 8h14', milk, 3);
  const ground = path('M0 149Q140 114 320 145V192H0Z', '#c4dfa0', 'none');
  const snow = path('M0 161Q70 130 140 151T320 144V192H0Z', milk, 'none') + line('M65 172q22-7 47 0m107-6h48', pale, 4);
  const cloud = path('M20 46C-6 46-4 14 19 17C27-8 62-7 66 16C94 5 105 46 83 46Z', milk, blue);
  const globe = disc(160,96,52,blue,ink) + path('M116 69l32-21 19 5-12 15-12 3 8 13-21 4 4 11 19 4 10 17-11 8-6 16-10-7 4-24-17-8-12-23ZM184 62l20 14 4 18-15-4-3 16-12 4-10-15 2-14 16-7Z', grass, 'none');
  const book = path('M160 91Q122 70 75 83V148Q120 136 160 156Q200 136 245 148V83Q195 70 160 91Z',milk) +
    line('M160 91v65M93 98q24-6 51 4M93 111q24-6 51 4M93 124q24-6 40 2M178 101q22-9 49-4M178 114q22-9 49-4M178 127q22-9 37-5',blue,3);
  const busWheel = x => disc(x,144,18,ink) + disc(x,144,10,milk) + disc(x,144,4,gray);
  let scene = '', bg = '#def2f5', points;
  switch (art.id) {
    case 'sea-otter':
      scene = waves + path('M77 87Q115 66 173 101Q207 113 246 92L248 123Q194 154 103 125Z', brown) +
        path('M94 84Q153 88 190 122Q159 126 121 108Z', sand, 'none') +
        path('M228 111Q233 79 252 68Q260 70 255 83Q277 76 272 92Q281 107 243 122Z', brown) +
        line('M241 108l13-24m-4 26 20-19') + disc(54,61,11,brown,ink) + disc(106,55,11,brown,ink) +
        oval(83,83,37,32,'#b5764c') + eye(68,77) + eye(93,74) + oval(81,91,22,15,'#ffe2b4','none') +
        oval(79,85,7,4,ink,'none') + line('M79 88q0 9 8 6M79 88q0 9-7 7M51 87l13 1m-11 6 12-2m33-5 13-6m-12 10 13-2') +
        path('M107 109q31 17 44-7l-12-13-19 10Z',brown) + path('M126 91l10-16 25 2 8 14-16 9Z',gray) +
        line('M25 115q16 7 34 0m60 14q17 8 42 3m37 1 31-7',blue,3);
      points = [[27,35,64,62],[296,40,260,88]];
      break;
    case 'monarch-butterfly':
      bg = '#f2efcd';
      scene = mirror(path('M158 95Q109 12 54 23Q21 54 83 102Q47 154 105 167Q150 167 158 107Z',orange,ink,8) +
        line('M156 98Q121 75 83 102M151 92L62 42M118 72L82 76l-24-20M103 101l-17 37m66-34-41 50m23-28 2 23',ink,4) +
        repeat(6,i=>disc(51+i*6,36+i*i*2.18,2.5,milk,ink)) + line('M157 79q-7-34-21-37',ink) + disc(135,41,4,ink)) +
        oval(160,110,8,42,ink) + disc(160,72,10,ink);
      points = [[22,120,99,118],[198,21,136,42]];
      break;
    case 'snowy-owl':
      scene = snow + box(136,146,48,53,brown) + line('M149 160v24m22-22v18',sand,3) +
        oval(160,105,55,59,milk) + mirror(path('M126 74Q88 90 105 150L137 123Z',milk) +
          line('M110 110l6 5 7-5m-11 16 5 4 5-5m13-23 7 5 8-5m-21 17 7 5 7-5',gray,3) +
          oval(142,153,15,9,milk) + line('M137 156v7m8-7v7')) + oval(160,66,54,43,milk) +
        mirror(disc(139,67,14,sun,ink) + disc(139,67,8,ink) + disc(137,64,3,milk) + line('M117 49l32 5',gray,3)) +
        path('M151 81l9 12 9-12-9-5Z',ink);
      points = [[49,43,129,64],[263,153,184,154]];
      break;
    case 'green-sea-turtle':
      bg = '#c5ebea';
      scene = repeat(5,i=>disc(37+i*54,163-i%2*121,4+i%3*3,'none',milk)) +
        oval(160,39,20,24,green) + mirror(eye(148,34) + path('M112 124Q84 128 58 169Q94 172 125 141Z',grass) +
          path('M116 69Q60 37 23 68Q43 73 77 105L112 100Z',green) + line('M45 62q28 0 45 18',grass,4)) +
        path('M160 176Q74 142 105 76Q118 50 160 52Q202 50 215 76Q246 142 160 176Z','#a8c46b',ink,4) +
        path('M160 63l29 17v34l-29 18-29-18V80Z',green) +
        line('M131 80l-17-8m75 8 17-8m-75 42-23 10m81-10 23 10m-52 8v31',ink,3);
      points = [[266,143,184,110],[32,22,65,70]];
      break;
    case 'honeybee':
      bg = '#fff1d2';
      scene = oval(141,119,75,39,sun) + path('M98 87Q82 117 95 150L111 155Q100 115 116 81ZM142 80Q123 117 135 158H155Q141 116 162 82Z',ink) +
        path('M67 113l-25 9 27 5Z',ink) + line('M116 137l-21 20-21 2m84-19-13 19 8 12m47-40 3 23 16 6',ink,5) +
        path('M167 88C57 77 87-15 141 31Q158 45 167 88Z',milk) + path('M171 89C140 16 238 7 210 56Q197 77 171 89Z',pale) +
        line('M123 41l40 44m32-40-21 38',blue) + disc(215,106,32,'#f5af3c',ink) + eye(229,100) +
        line('M226 119q8 7 13-1M218 75q3-19 15-22M229 81q8-16 21-12') + disc(234,52,4,ink) + disc(251,69,4,ink) + disc(99,153,13,orange,ink) + disc(94,149,4,sun);
      points = [[67,33,128,52],[47,165,89,154]];
      break;
    case 'red-fox':
      bg='#f8ead8';
      scene = ground + path('M145 152Q224 184 276 73Q264 28 232 34Q249 71 191 87L146 117Z',orange) +
        path('M222 68Q244 54 232 34Q264 28 276 73L255 66L253 81L237 65L235 79Z',milk) +
        path('M98 152Q84 88 135 79Q183 80 190 148Q160 169 98 152Z',orange) +
        path('M110 149Q85 102 119 90Q147 97 141 149Z',milk) +
        path('M77 70L60 25L104 50Q123 44 139 48L169 22L164 73Q170 92 116 115Q63 99 77 70Z',orange) +
        path('M82 65L70 39L95 55ZM148 52L162 36L158 66Z',brown) +
        path('M75 76Q101 75 116 98Q135 74 164 76Q154 104 116 115Q77 94 75 76Z',milk,'none') +
        eye(99,73) + eye(138,72) + oval(117,96,8,6,ink) +
        path('M102 136v22h17l-2-22Zm37 0v22h19l-7-22Z',ink);
      points = [[28,65,75,48],[294,33,255,49]];
      break;
    case 'gray-wolf':
      scene = snow + path('M135 92Q232 71 267 129L295 153Q268 165 238 142L229 159H209L202 133L166 143L162 165H136L131 138L107 161H85L97 109Z',gray) +
        path('M101 150Q76 126 78 94L62 87L76 69L70 24L109 50L139 44L159 22L164 68L176 86L159 96L161 109L133 140L118 135Z','#92a9b8') +
        path('M77 89L106 98L120 129L146 108L157 78L133 82L113 77L107 69L86 75Z',milk,'none') +
        path('M88 76L53 97L85 105L116 84Z',milk) + oval(57,97,8,5,ink) + eye(101,69) +
        line('M111 94l13 6 8-4m-14 17 7 4 11-7M83 51l-4-13 17 12m43 7 12-16 2 18',navy,3) +
        oval(95,161,19,9,milk) + oval(149,164,18,8,milk) + line('M88 162v5m7-4v5m47-3v6m7-7v6');
      points = [[227,32,159,72],[36,147,83,160]];
      break;
    case 'emperor-penguin':
      scene = snow + path('M111 149L98 167H164L171 155L207 166L193 146Z',orange) +
        path('M105 155Q100 110 122 75Q109 20 159 16Q203 17 195 64Q226 92 209 158Z',navy) +
        path('M138 64L80 65L133 51Z',orange) + disc(147,42,4,milk) +
        path('M111 144Q100 93 143 75L162 58Q194 85 187 153Z',milk) + path('M148 74Q174 71 175 45Q194 69 176 87Z',sun,'none') +
        path('M187 74Q234 73 255 146Q202 125 187 74Z',navy) + line('M197 84l39 44',gray,4) +
        oval(136,147,17,23,'#fceacb',ink) + path('M110 136Q118 112 154 129L174 148Q153 132 110 136Z',milk);
      points = [[277,76,225,108],[62,135,123,149]];
      break;
    case 'american-lobster':
      bg='#cfece9';
      scene=mirror(line('M145 76C102 10 65 3 37 65',brown,2) +
        line('M140 89L86 93L76 131M140 98L96 107L89 143M141 109L109 120L111 151M141 121L121 135L125 152',brown,6) +
        path('M132 89Q83 94 70 64L86 56L139 76Z','#8c7952')) +
        path('M88 81C34 91 26 37 63 19L64 49Q67 32 91 29Q123 54 88 81Z','#7d7745') +
        path('M225 78Q215 58 240 41L278 21L253 52L287 38Q275 81 225 78Z','#8e8355') +
        path('M144 142L113 167L154 163L160 177L174 162L209 168L178 140Z','#8d6746') +
        repeat(4,i=>oval(160,143-i*11,20+i*2,10,i%2?'#697247':'#9f885f')) +
        path('M134 114L126 71L148 61L160 45L172 61L194 71L186 114Q159 131 134 114Z','#727947') +
        disc(139,62,6,ink) + disc(181,62,6,ink) + line('M138 79l14 6m29-6-13 6M161 68v34','#d4b989',3);
      points=[[24,99,60,65],[293,103,251,64]];
      break;
    case 'atlantic-puffin':
      scene=waves + path('M34 192L60 137L132 118L229 146L260 192Z',gray) +
        path('M120 137l-6 15 39-4-14-14m17 0-4 18 40-6-20-14',orange) +
        path('M68 128Q117 107 125 55Q134 14 181 27Q218 39 205 77Q230 154 126 143Z',navy) +
        oval(167,109,41,34,milk,'none') + path('M93 125Q127 74 162 83Q154 126 93 125Z',ink) +
        oval(172,59,36,30,milk) + eye(178,52) + path('M172 61l5 10 4-10Z',red,'none') +
        path('M202 44Q258 43 263 83L193 72Z',orange) + path('M202 44L220 46L213 75L193 72Z',blue) +
        line('M231 49l-11 25',sun,6) + repeat(3,i=>group('translate('+(215+i*14)+' '+(77+i*2)+') rotate(-8)',
          oval(0,15,5,16,pale) + path('M0 29l-6 8h12Z',sea) + disc(1,8,1.5,ink)));
      points=[[259,22,237,59],[293,128,240,105]];
      break;
    case 'maine-moose':
      scene=ground + path('M191 88Q224 59 251 76L254 118L247 160H236L227 124L168 122L158 162H145L141 123L118 130L111 159H99L102 100Z','#754634') +
        path('M86 95Q78 47 146 57L183 82L158 102L122 99L100 117Q73 121 61 108Z',brown) +
        path('M105 112Q122 113 112 138Q96 133 105 112Z','#654234') + oval(74,104,24,15,sand) + disc(61,103,4,ink) + eye(107,82) +
        path('M121 61Q71 49 60 14L76 27L80 12L97 33L107 17L124 56L145 50L149 17L163 34L181 9L183 33L202 20Q211 52 170 59L133 65Z','#e7bd86') +
        path('M139 69Q167 53 180 69L153 86Z',brown) + line('M203 126l-5 33h14l4-34',brown,6);
      points=[[37,53,86,36],[38,153,108,125]];
      break;
    case 'portland-head-light':
      bg='#acddeb';
      scene=disc(54,42,21,'#ffe6a5') + waves + path('M45 192L93 135L167 110L320 142V192Z',gray) +
        path('M44 192L111 151L137 156L164 132L191 183L244 141L320 171V192Z','#536b78') +
        path('M101 134L140 56L171 56L185 134Z',milk) + path('M158 59L171 59L184 132L165 131Z',pale,'none') +
        box(126,51,57,10,ink) + box(136,30,36,22,sun) + path('M128 31L154 14L181 31Z',ink) +
        path('M135 38L0 50V94L135 44Z','#fff0b6','none') + line('M148 34v14m12-14v14M154 15V8') +
        box(138,76,9,13,ink) + box(129,105,11,16,ink) +
        box(185,100,77,38,milk) + path('M172 102L189 80H245L269 102Z',red) +
        repeat(3,i=>box(194+i*24,111,8,11,blue,1));
      points=[[222,25,163,41],[268,165,210,159]];
      break;
    case 'casco-bay-tides':
      scene=mirror(path('M0 192V97L32 72L68 87L78 130L102 133L122 157L160 160V192Z',gray)) +
        path('M0 85Q21 76 40 85T80 85T120 85T160 85V192H0Z',sea,'none') +
        path('M160 148Q186 140 211 149T256 151V192H160Z',blue,'none') +
        line('M0 85Q21 76 40 85T80 85T120 85T160 85M160 149Q186 140 211 149T256 151',milk,4) +
        line('M160 15V178',ink,2) + line('M91 119h39m-94 26h35m119 24h27',milk,3) +
        oval(261,123,18,6,sea) + path('M242 136l-4-9 10 6 11-5-4 10 7 6-11-1-8 9 1-10-8-3Z',orange);
      points=[[90,36,89,86],[215,53,204,146]];
      break;
    case 'acadia-granite-coast':
      scene=disc(235,44,24,sun) + path('M0 105Q40 39 88 46Q134 47 168 81L214 115L0 168Z',green) +
        path('M121 102Q186 55 220 87L320 106V160H129Z',blue) + waves +
        path('M0 65L82 86L113 116L172 124L215 162L197 192H0Z','#e7a293') +
        line('M91 90L55 121L73 151L62 190M98 163L126 128M156 132L151 168L183 176M100 168l32 12','#925750',3) +
        repeat(18,i=>disc(12+(i*47)%109,120+(i*29)%62,2+i%2,i%3===0?milk:'#ac7562')) +
        repeat(3,i=>group('translate('+(20+i*24)+' '+(20+i*8)+')',path('M0 0L-18 44H-10L-22 65H20L9 42H16Z',green)));
      points=[[144,46,87,135],[278,104,263,148]];
      break;
    case 'eastern-white-pine':
      bg='#e1f0d7';
      scene=line('M41 191Q95 124 151 102T262 82',ink,12) + line('M41 191Q95 124 151 102T262 82',brown,7) +
        repeat(5,i=>group('rotate('+(-55+i*26)+' 115 123)',path('M115 123Q103 67 115 11Q119 67 115 123Z',grass,green,2))) +
        line('M114 124L109 111',brown,9) + line('M199 97l8-21',brown,6) +
        group('rotate(-25 220 127)', oval(220,125,27,50,brown) +
          repeat(4,i=>path('M196 '+(90+i*17)+'q8 16 24 8q17 10 25-7l-6 17-19 13-18-14Z',sand,brown)) +
          line('M220 91v10m0 7v10m0 8v10',brown,3));
      points=[[32,25,86,68],[281,142,229,132]];
      break;
    case 'maine-maple-syrup':
      scene=snow + path('M71 0Q95 49 81 101L68 170H153L159 0Z','#a96c43') +
        line('M98 5q16 60-4 150M129 15l-6 51m13 12-9 63',brown,5) +
        path('M142 55L207 61V71H143Z',gray) + line('M199 70v13',ink,4) +
        path('M202 79Q211 94 202 99Q191 95 202 79Z',sun) +
        line('M159 118Q175 55 198 68Q234 81 241 118',ink,3) +
        path('M154 111L242 111L230 169Q197 180 167 169Z',pale) +
        oval(198,111,44,9,'#bde0e8') + oval(198,114,34,5,'#f9ca74',brown,1.5) + line('M175 129l5 30m7-29 4 31',milk,4) +
        path('M128 64L97 52L102 43L82 22L111 30L121 11L130 34L145 26L142 48Z',red);
      points=[[251,41,204,88],[273,144,230,144]];
      break;
    case 'water-cycle':
      scene=waves + disc(68,41,24,sun,orange) + group('translate(166 14)',cloud) +
        line('M65 129Q51 93 96 70M79 67l21 1-1 19M119 53Q139 34 160 36M145 25l15 11-15 12',blue,5) +
        path('M104 144L161 104L195 124L245 89L320 147Z',grass) +
        path('M237 122Q180 129 213 139L175 153H149L200 137Q185 121 237 122Z',blue,'none') +
        repeat(4,i=>line('M'+(182+i*21)+' '+(67+i%2*9)+'l-6 17',blue,4)) +
        line('M276 73v46m-13-16 13 16 13-16',blue,5);
      points=[[28,92,66,104],[144,92,196,85]];
      break;
    case 'clouds-and-rain':
      scene=ground + group('translate(96 12) scale(1.55)',cloud) +
        group('translate(53 40) scale(1.14)',cloud) +
        repeat(4,i=>disc(100+i*11,70-(i%2)*7,3,sea)) +
        repeat(9,i=>group('translate('+(70+i*21)+' '+(115+i%2*24-i%3*6)+')',
          path('M0-12Q13 3 0 7Q-13 3 0-12Z',blue,blue))) +
        oval(165,170,94,9,sea,'none') + line('M106 170h30m31-1h40',milk,3);
      points=[[56,24,111,65],[277,123,215,138]];
      break;
    case 'snowflakes':
      bg='#c7eaf6';
      scene=repeat(6,i=>group('rotate('+(i*60)+' 160 96)',line('M160 96V14M140 32L160 50L180 32M143 59L160 70L177 59',blue,8) +
        line('M160 96V14M140 32L160 50L180 32M143 59L160 70L177 59',milk,3))) +
        path('M160 77l16 9v20l-16 9-16-9V86Z',milk,blue,3);
      points=[[68,30,156,56],[268,140,208,124]];
      break;
    case 'magnets':
      bg='#f9efdc';
      scene=repeat(2,i=>group('translate(0 '+(46+i*83)+')',
        box(54,-17,75,34,blue) + box(91,-17,38,34,red) + box(191,-17,75,34,i?red:blue) + box(228,-17,38,34,i?blue:red) +
        mirror(line(i?'M157 0h-22m10-9-10 9 10 9':'M135 0h21m-10-9 10 9-10 9',ink,3)) +
        repeat(4,n=>'<text x="'+[73,110,210,247][n]+'" y="6" text-anchor="middle" font-size="17" font-weight="800" fill="white">'+(i?'SNNS':'SNSN')[n]+'</text>')
      )) + line('M52 89h212',sand,1.5);
      points=[[25,46,51,46],[25,129,51,129]];
      break;
    case 'volcanoes':
      scene=path('M0 142L81 114L133 57H181L230 111L320 146V192H0Z','#86685d') +
        path('M34 144L96 115L136 67L175 68L224 131L292 145V192H34Z','#dca06b') +
        line('M156 147V57M162 87L198 117M151 114L123 132',red,16) +
        oval(158,154,69,21,red,ink) + oval(156,155,42,11,sun,'none') +
        path('M126 57Q138 43 184 57L218 91L233 112L209 101L192 92L183 100L174 84L163 63L134 68L106 93Z',orange,red) +
        line('M142 51Q110 8 99 32M157 42L161 14M169 43Q198 8 208 24',red,5) +
        disc(125,21,7,orange) + disc(216,37,6,orange);
      points=[[49,168,135,154],[267,50,211,91]];
      break;
    case 'seasons-of-year':
      scene=path('M0 144Q100 129 160 145V192H0Z',grass,'none') +
        box(160,0,160,192,'#c8e6ec',0,'none') + path('M160 141Q239 126 320 149V192H160Z',milk,'none') +
        line('M160 0V192',milk,3) + disc(114,29,16,sun,orange) +
        mirror(line('M85 147V61M85 104L50 72M85 119L117 81M85 88L105 68M56 75L53 54M116 82L125 58',brown,8)) +
        disc(55,76,28,green) + disc(110,81,29,green) + disc(80,56,30,grass) + disc(82,91,24,grass) +
        line('M190 60l12 1m10 5 15 14m37-28 8 15m-38-10v10',milk,5) +
        repeat(6,i=>disc(176+(i*47)%123,29+(i*13)%96,3,milk));
      points=[[28,25,67,53],[287,30,256,82]];
      break;
    case 'sun-and-moon':
      bg='#213f5f';
      scene=repeat(16,i=>disc((i*83)%310,13+(i*47)%171,1.6,milk)) +
        disc(62,96,46,sun,orange) + repeat(10,i=>group('rotate('+(i*36)+' 62 96)',line('M62 32v9',sun,4))) +
        repeat(3,i=>group('translate(133 '+(74+i*23)+')',line('M0 0H53M44-8L53 0L44 8',sun,3))) +
        disc(247,96,45,milk) + path('M247 51A45 45 0 0 1 247 141Q268 98 247 51Z',gray,'none') +
        disc(222,86,9,'#d9d7cc') + disc(239,119,6,'#d9d7cc') + disc(241,67,5,'#d9d7cc');
      points=[[117,26,159,74],[281,158,249,108]];
      break;
    case 'simple-machines':
      scene=ground + path('M121 158L160 99L199 158Z',orange) +
        group('rotate(12 160 96)',box(37,88,247,15,'#ac653c') + box(51,33,60,54,sun) +
          line('M54 38L108 84M58 84L107 38',brown,4)) +
        disc(160,103,8,ink) + line('M247 33v61M234 80l13 14 13-14M26 91V51M12 66l14-15 13 15',blue,5);
      points=[[172,33,191,104],[219,155,161,114]];
      break;
    case 'katherine-johnson':
      bg='#243e60';
      scene=repeat(21,i=>disc(14+(i*89)%294,11+(i*41)%174,1.5,milk)) +
        group('rotate(-20 160 96)',oval(160,96,130,56,'none',sun,3)) + globe +
        group('rotate(-20 160 96)',line('M30 96a130 56 0 0 0 260 0',sun,3) +
          group('translate(253 57) rotate(30)',path('M-13-9L9-8L19 0L9 8L-13 9Z',milk) +
          path('M-13-9L-23-14L-19 0L-23 14L-13 9Z',orange) + disc(3,0,4,blue)));
      points=[[80,40,132,83],[249,151,240,111]];
      break;
    case 'george-washington-carver':
      bg='#e6f0cc';
      scene=path('M0 83Q73 76 155 87T320 83V192H0Z','#996242','none') +
        path('M0 117Q78 99 174 121T320 108V192H0Z','#744330','none') +
        repeat(19,i=>disc(9+(i*89)%303,101+(i*37)%89,3,'#ae8055')) +
        line('M159 91V35M159 76L107 53M161 74L217 59',green,6) +
        mirror(oval(106,48,28,14,grass,green) + oval(139,27,21,14,green) +
          line('M104 62Q90 95 123 128M128 67Q124 90 145 108',green,4)) +
        path('M153 84L150 125L164 159L163 124L169 84Z',sand,'none') +
        repeat(4,i=>group('translate('+(110+i*34)+' '+(119+(i%3)*9)+') rotate('+(31-i*18)+')',
          path('M0-22Q-20-20-9 1Q-19 22 0 20Q18 19 10 0Q20-22 0-22Z',sun,brown) +
          line('M-8-10l16 3M-9 6l17 3M-5-16L4 14',brown,1.6)));
      points=[[45,78,112,122],[274,147,236,132]];
      break;
    case 'rachel-carson':
      scene=waves + disc(258,39,19,sun) +
        repeat(7,i=>line('M'+(15+i*36)+' 186q-8-52 '+(i%2?17:-13)+' -88',green,4)) +
        path('M75 109Q101 66 188 74Q222 83 234 113Q201 104 162 123L103 109Z',milk) +
        path('M103 103Q69 43 37 59Q62 65 65 84L32 76Q47 96 103 103Z',navy) +
        path('M113 90Q134 20 196 27L172 42L200 41Q181 59 163 61L187 59Q170 80 132 93Z',gray) +
        path('M221 99L271 120L231 116Z',orange) + eye(210,95) + line('M93 152h66m29 18h35',milk,4);
      points=[[69,26,130,68],[275,155,210,153]];
      break;
    case 'mae-jemison':
      bg='#223c61';
      scene=repeat(19,i=>disc(12+(i*73)%296,14+(i*71)%169,1.6,milk)) +
        group('translate(113 75) scale(.79)',globe) +
        group('translate(141 91) rotate(42)',
          path('M-12 25L-8 94L0 77L8 94L13 25Z',orange) +
          path('M-13-13L-57 30L-56 47L-14 40L0 60L13 40L55 47L57 30L13-13Z',milk) +
          path('M-13 44V-35Q0-91 13-35V44Z',milk) + line('M-10-34Q0-41 10-34',navy,7) +
          line('M0 12V57',gray,5) + line('M-54 43L-20 38M54 43L20 38',gray,4));
      points=[[56,36,141,78],[275,98,241,140]];
      break;
    case 'margaret-chase-smith':
      bg='#e1eff2';
      scene=ground + path('M39 136L31 103L46 104L40 73L55 45L52 24L64 15L78 24L89 17L106 26L120 74L136 88L121 106L110 105L104 119L100 113L84 133L72 131L61 159L52 167Z',green) +
        box(178,91,98,56,milk) + path('M191 86Q194 43 225 39Q260 42 263 86Z',milk) +
        line('M225 41V17M205 78Q205 41 225 39Q246 43 246 78M225 44v31') +
        path('M225 11l25 4v10l-25-3Z',red) + box(186,75,81,10,gray) +
        path('M166 104L226 80L286 104Z',milk) + box(169,145,114,11,gray) +
        repeat(5,i=>box(182+i*19,104,10,40,milk,1)) +
        disc(124,139,15,red,ink) + line('M124 155v26l19-12',green,4) + path('M124 144q-10-9-3-12q8-3 7 6Z',milk,'none');
      points=[[19,46,74,76],[281,44,249,69]];
      break;
    case 'frederick-douglass':
      bg='#f6e9ca';
      scene=box(132,24,123,136,brown) + box(151,38,86,108,milk) +
        line('M192 9v65M154 22h78',ink,9) + box(162,73,61,14,gray) + box(150,111,106,18,gray) +
        box(128,153,137,16,brown) + line('M250 56l31-28',ink,5) + disc(283,25,8,red,ink) +
        group('rotate(-10 106 112)',box(52,65,100,103,milk) +
          line('M65 80h73',navy,6) + line('M63 89h77M65 146h73m-73 9h53') +
          box(66,99,32,35,blue,1) + repeat(5,i=>line('M107 '+(100+i*8)+'h31',gray,3)));
      points=[[26,65,84,104],[285,100,205,81]];
      break;
    case 'marie-curie':
      bg='#dce9f5';
      scene=box(86,13,151,164,navy,9) + box(94,22,135,147,'#29577b',4,'#73b9cf') +
        path('M134 163Q142 117 120 103L105 79L113 72L136 94L134 46L144 41L154 87L158 31L168 31L169 85L182 39L191 44L184 91L203 58L212 64L193 112L175 128L176 163Z','#5095ad','none') +
        line('M146 161l3-28m15 28v-28m-19-16-13-17-18-19m39 34-8-30-5-35m21 62 1-25 2-48m5 77 9-30 7-37m-10 70 14-22 16-31','#eafcfa',6) +
        repeat(4,i=>disc(145+i*10,125,4,milk)) + line('M133 85l18-3m4 5 15-1m4-2 12 3m3 5 12 3',blue,3);
      points=[[38,42,95,58],[279,128,158,115]];
      break;
    case 'jane-goodall':
      bg='#deedc9';
      scene=ground + path('M320 190H199Q198 143 228 142Q251 112 267 138Q291 132 320 156Z',sand,brown) +
        oval(246,146,8,4,brown,'none') + oval(106,126,46,48,navy) +
        disc(75,71,18,brown,ink) + disc(144,71,18,brown,ink) + disc(110,66,42,ink) +
        path('M110 48Q75 34 89 73Q79 107 115 106Q153 103 135 73Q148 37 110 48Z',sand) +
        eye(102,62) + eye(125,62) + line('M84 128Q65 156 54 154M133 115L183 97',navy,16) +
        line('M106 86q11 7 21 0m-19-10h11',ink,3) + line('M176 77L246 143',brown,4) +
        oval(190,94,10,13,sand) + disc(53,154,10,sand,ink) +
        line('M110 136l38 24h20',ink,17) + oval(166,159,13,7,sand);
      points=[[33,38,86,54],[272,64,215,111]];
      break;
    case 'firefighters':
      scene=ground + line('M100 88Q73 104 47 85',blue,5) +
        path('M63 158Q66 96 120 101L156 131L117 159Z',orange) +
        line('M210 105C122 172 134 78 79 97C23 115 84 207 165 147',ink,19) +
        line('M210 105C122 172 134 78 79 97C23 115 84 207 165 147',sun,13) +
        box(199,65,50,93,red) + box(192,56,63,17,red) + path('M198 56Q222 12 249 56Z',red) +
        box(215,27,16,13,gray) + box(181,87,86,24,red) + box(177,83,12,30,gray) + box(261,83,12,30,gray) +
        disc(225,100,19,red,ink) + disc(225,100,9,gray,ink) + box(188,148,71,13,red);
      points=[[32,47,65,112],[286,43,236,75]];
      break;
    case 'librarians':
      bg='#f7e5cf';
      scene=box(52,27,211,132,brown) + box(65,37,185,108,'#6e4537',1) +
        repeat(9,i=>box(68+i*19,46+i%3*9,18,96-i%3*9,[blue,sun,green,orange,lilac][i%5],2)) +
        repeat(9,i=>group('translate('+(i*19)+' 0)',line('M72 '+(56+i%3*9)+'h10M72 129h10',milk,3))) +
        group('rotate(8 200 129)',box(146,92,117,73,milk,8) + box(146,92,117,16,sea,4) +
          group('translate(131 99) scale(.26)',book) + line('M199 121h47m-47 10h28',blue,3) +
          repeat(11,i=>line('M'+(200+i*4)+' 141v14',ink,i%2?1:3)));
      points=[[26,126,58,146],[294,152,250,130]];
      break;
    case 'postal-workers':
      scene=ground + box(194,114,26,67,brown) + path('M105 117V72Q107 32 142 32H237Q274 32 274 73V117Z',blue) +
        path('M104 117V72Q104 34 140 34Q177 34 177 72V117Z',navy) +
        line('M230 81V22',red,7) + box(231,15,30,18,red,2) + disc(230,81,7,sun,ink) +
        group('rotate(-9 98 115)',box(37,81,124,76,milk) + line('M39 83l61 45 59-45M38 155l46-38m75 37-43-38',blue,3) +
          path('M100 118Q88 102 82 116Q80 126 100 137Q118 124 116 116Q111 103 100 118Z',red,red));
      points=[[44,37,79,108],[292,52,252,75]];
      break;
    case 'marine-biologists':
      scene=disc(76,88,46,'#bae9e3',blue) + repeat(3,i=>group('translate('+(61+i*17)+' '+(66+i%2*33)+') rotate('+(i*50)+')',
        oval(0,0,9,13,grass) + disc(0,1,4,green) + line('M0 13q-10 12 0 18',green,2))) +
        line('M117 67L170 85M117 109L170 85',blue,2) + path('M198 133Q246 110 218 68L234 49Q292 104 223 149Z',blue) +
        box(149,149,106,18,navy) + box(148,109,76,11,gray) + box(171,120,28,23,sea) +
        group('rotate(34 195 64)', box(177,22,36,67,milk) + box(185,10,20,14,navy) + box(186,86,18,16,gray)) +
        disc(222,73,15,gray,ink) + disc(222,73,7,milk,ink) + line('M128 166h143',gray,3);
      points=[[37,29,63,69],[273,22,227,71]];
      break;
    case 'teachers':
      bg='#f6eed4';
      scene=box(61,18,203,111,brown) + box(70,27,185,93,'#26715d',2) +
        line('M93 48h13v13H93zm26 0h13v13h-13zm27 0h13v13h-13zm26 0h13v13h-13zm26 0h13v13h-13zm26 0h13v13h-13zM92 81h148m-147 19h68',milk,3) +
        box(40,143,241,31,sand) + group('translate(-9 29) scale(.92)',book) +
        box(179,133,87,16,orange) + box(192,117,81,16,blue) + box(181,101,80,16,sun) +
        line('M194 109h44m-31 16h47m-54 16h31',milk,4);
      points=[[27,38,80,43],[287,88,240,121]];
      break;
    case 'farmers':
      bg='#dff1dc';
      scene=box(0,83,320,109,'#9c6445',0,'none') + line('M0 84H320',green,6) +
        repeat(26,i=>disc(14+(i*59)%300,101+(i*37)%80,2,'#d9a074')) +
        repeat(3,i=>group('translate('+(82+74*i)+' 83) scale('+(i===1?1:.8)+')',
          path('M-23 5Q1-6 23 5Q21 35 0 92Q-25 18-23 5Z',orange) +
          line('M-21 20h17M18 33H4M-11 47H2',brown,2.5) +
          path('M0 4Q-56-28-30-51Q-9-53 0 4Z',green) + path('M2 5Q46-29 31-49Q8-49 2 5Z',grass) +
          path('M1 5Q-26-60 0-71Q24-53 1 5Z',grass,green)));
      points=[[29,137,80,114],[273,25,237,47]];
      break;
    case 'bus-drivers':
      scene=ground + box(0,149,320,43,gray,0,'none') + line('M45 174h57m37 0h38m30 0h60',milk,4) +
        line('M47 59v103',ink,7) + box(23,40,48,48,blue,8) +
        box(31,50,32,20,milk,3,'none') + box(36,54,8,7,blue,1,'none') + box(49,54,8,7,blue,1,'none') +
        disc(39,71,4,milk) + disc(55,71,4,milk) +
        path('M81 143V68Q81 48 104 48H229Q253 49 253 69L264 98H290L299 111V143Z',sun) +
        repeat(4,i=>box(94+i*30,65,24,28,blue,3)) + path('M218 65H242L251 96H218Z',blue) +
        line('M83 104H260M83 113H255',ink,4) + box(213,104,29,37,pale,2) + line('M228 105v35') +
        disc(287,118,7,milk,ink) + busWheel(128) + busWheel(266);
      points=[[56,16,49,44],[253,19,238,60]];
      break;
    case 'doctors-and-nurses':
      bg='#f9e2df';
      scene=path('M217 151C77 70 186 21 217 68C251 19 346 78 217 151Z',red) +
        line('M168 97H192L200 81L211 114L228 79L238 97H268',milk,4) +
        line('M89 33Q59 16 59 62Q65 106 101 111Q151 99 149 58Q149 18 122 33',gray,8) +
        line('M63 82Q100 142 141 83M102 112Q93 174 155 165Q192 159 180 129',ink,8) +
        disc(90,33,8,ink) + disc(120,33,8,ink) + disc(179,131,20,gray,ink) + disc(179,131,12,milk,blue);
      points=[[24,121,75,96],[267,31,244,71]];
      break;
    case 'giant-panda':
      bg='#e5f3dc';
      scene=ground + line('M235 190V16M258 190V28',green,10) +
        repeat(4,i=>line('M229 '+(46+i*38)+'h12M252 '+(54+i*36)+'h12',milk,3)) +
        path('M236 62q-28-14-39 5q19 10 39-5ZM258 84q26-15 39 2q-19 11-39-2Z',grass,green) +
        oval(134,132,56,42,milk) + oval(98,118,22,28,ink) + oval(172,118,22,28,ink) +
        oval(105,163,20,14,ink) + oval(165,163,20,14,ink) +
        disc(96,42,16,ink) + disc(168,42,16,ink) + oval(132,74,46,40,milk) +
        oval(113,70,13,16,ink) + oval(151,70,13,16,ink) +
        disc(114,68,3.5,milk) + disc(150,68,3.5,milk) + oval(132,85,9,6,ink) +
        line('M132 91q-7 8-14 4M132 91q7 8 14 4',ink,2.5) +
        line('M162 126L234 94',green,7);
      points=[[46,56,105,69],[294,46,246,72]];
      break;
    case 'bottlenose-dolphin':
      bg='#d3f0f7';
      scene=waves +
        path('M56 124Q96 58 176 62Q232 65 264 114Q238 118 228 110Q192 108 164 114Q126 128 84 148L62 162L70 138L44 134Z',blue) +
        path('M148 63Q160 28 182 32Q172 52 178 64Z',blue) +
        path('M166 112Q188 142 154 146Q146 128 152 114Z',navy) +
        path('M98 112Q156 96 226 110Q188 124 128 124Z',pale,'none') +
        path('M244 102Q274 104 282 114Q268 122 246 114Z',blue) +
        eye(232,94) + oval(194,65,5,2.5,navy) +
        line('M194 56q-8-14-14-18M194 56q2-16 10-20',milk,3);
      points=[[126,28,163,46],[244,32,195,63]];
      break;
    case 'african-elephant':
      bg='#f8ebd2';
      scene=ground +
        oval(172,110,68,46,gray) + box(124,136,24,42,gray,6) + box(194,136,24,42,gray,6) +
        path('M236 108q22 14 14 38',gray,ink,4) +
        path('M114 66Q166 44 176 92Q174 134 132 128Q108 112 114 66Z','#8ca1b0') +
        disc(104,88,34,gray,ink) +
        path('M76 96Q52 124 62 156Q74 168 88 152Q78 146 82 124L96 108Z',gray) +
        path('M88 108Q70 120 62 114Q74 128 96 116Z',milk) + eye(92,80);
      points=[[34,132,66,136],[206,42,152,82]];
      break;
    case 'tree-frog':
      bg='#d9f2d4';
      scene=path('M20 146Q160 112 300 132Q220 176 20 146Z',green) +
        line('M38 144Q158 134 284 134',grass,4) +
        oval(152,114,54,32,grass) +
        path('M112 124Q84 144 98 154L126 140ZM184 124Q216 146 206 156L172 136Z',orange) +
        disc(94,154,7,orange,ink) + disc(210,154,7,orange,ink) +
        oval(122,92,28,22,grass) + disc(108,82,12,red,ink) + oval(108,82,3,9,ink,'none') +
        disc(138,82,12,red,ink) + oval(138,82,3,9,ink,'none') +
        line('M106 104q16 8 34 2',ink,2.5);
      points=[[64,42,106,80],[266,154,212,154]];
      break;
    case 'bald-eagle':
      bg='#cfe8f6';
      scene=path('M18 166Q160 148 302 164V192H18Z',brown,'none') +
        path('M102 108Q32 42 22 68Q36 108 106 126Z',brown) +
        path('M218 108Q288 42 298 68Q284 108 214 126Z',brown) +
        oval(160,118,46,42,brown) + path('M130 148L116 172H204L190 148Z',milk) +
        disc(160,64,30,milk,ink) + path('M178 62Q210 64 202 84Q188 76 176 74Z',sun) +
        eye(168,58) + line('M140 156l-10 20m10-20 4 22m-4-22-14 12M180 156l10 20m-10-20-4 22m4-22 14 12',sun,4);
      points=[[248,46,196,68],[254,168,186,170]];
      break;
    case 'ladybug':
      bg='#e8f4d4';
      scene=path('M14 134Q154 78 306 116Q220 186 14 134Z',grass) +
        line('M32 132Q160 116 286 118',green,3) +
        line('M112 96L86 78M112 126L82 140M204 96L230 78M204 126L234 140',ink,4) +
        oval(162,110,56,46,red) + line('M162 64V156',ink,3.5) +
        path('M114 82Q162 50 210 82L196 64Q162 48 128 64Z',ink) +
        disc(142,68,5,milk) + disc(182,68,5,milk) +
        disc(138,100,8,ink) + disc(186,100,8,ink) + disc(144,130,7,ink) + disc(180,130,7,ink) +
        line('M146 54Q132 32 120 34M178 54Q192 32 204 34',ink,3) +
        disc(120,34,4,ink) + disc(204,34,4,ink);
      points=[[266,112,188,102],[78,34,122,36]];
      break;
    case 'polar-bear':
      bg='#d2eef7';
      scene=waves + path('M18 148L72 132H252L302 152V192H18Z',milk) +
        oval(170,104,64,40,milk) + box(122,126,24,38,milk,7) + box(198,126,24,38,milk,7) +
        oval(134,162,19,9,milk) + oval(210,162,19,9,milk) +
        disc(104,76,28,milk,ink) + disc(88,52,8,milk,ink) + disc(120,52,8,milk,ink) +
        oval(86,86,16,12,milk) + disc(74,84,5,ink) + eye(96,72);
      points=[[232,42,174,86],[68,162,126,162]];
      break;
    case 'humpback-whale':
      bg='#bfe8f5';
      scene=waves +
        path('M56 98Q114 48 206 66Q248 76 266 112Q222 128 158 128Q108 128 74 114Z',navy) +
        path('M76 112Q138 134 218 118Q176 140 112 132Z',milk) +
        path('M152 114Q126 160 156 172Q178 154 176 118Z',milk,ink) +
        path('M254 104L296 70L282 106L302 134L254 116Z',navy) +
        eye(96,94) + repeat(4,i=>line('M104 '+(120+i*4)+'h64',gray,1.5)) +
        line('M124 58q-10-24-22-28M124 58q10-24 22-28',milk,3.5);
      points=[[84,162,152,154],[278,34,284,86]];
      break;
    case 'north-american-beaver':
      bg='#d9eff2';
      scene=waves + path('M0 132H154L188 156V192H0Z',brown,'none') +
        repeat(4,i=>line('M14 '+(148+i*10)+'l68 8',sand,4)) +
        oval(146,112,54,36,brown) + disc(96,94,28,brown,ink) +
        disc(104,70,7,brown,ink) + eye(90,88) + disc(70,96,5,ink) +
        box(76,104,8,14,sun,1) + box(84,104,8,14,sun,1) +
        oval(232,128,44,16,gray) +
        repeat(4,i=>line('M'+(202+i*16)+' 116l10 24M'+(212+i*16)+' 116l-10 24',ink,1.6));
      points=[[36,118,80,112],[274,76,236,126]];
      break;
    case 'ruby-throated-hummingbird':
      bg='#f7f3d4';
      scene=path('M244 166Q264 114 294 98Q286 134 260 172Z',red) +
        path('M244 166Q222 118 242 86Q264 114 252 164Z',orange) +
        line('M252 164v28',green,5) +
        oval(142,108,34,20,green) + path('M112 110L64 128L76 106L62 94Z',navy) +
        disc(174,94,18,green,ink) + oval(176,106,10,8,red,'none') + eye(180,90) +
        line('M192 94L250 106',ink,4) +
        path('M138 96Q118 28 156 36Q164 68 152 94Z',pale,ink) +
        path('M152 96Q166 36 196 48Q184 74 164 96Z',sea,ink);
      points=[[232,56,222,100],[84,42,144,58]];
      break;
    case 'wabanaki-birchbark-canoe':
      bg='#d9eff5';
      scene=waves +
        path('M36 92Q76 146 160 148Q244 146 284 92Q252 108 160 110Q68 108 36 92Z','#f4e8d2') +
        line('M46 98Q160 116 274 98',brown,5) +
        repeat(6,i=>line('M'+(76+i*32)+' 108v30',brown,2)) +
        line('M124 44L214 148',brown,6) +
        path('M202 134L226 162Q238 158 232 142L214 124Z',sand);
      points=[[74,56,112,126],[272,158,224,148]];
      break;
    case 'mount-katahdin':
      bg='#d4ebf7';
      scene=disc(262,38,20,sun) +
        path('M0 176L86 68L142 36L194 42L244 82L320 176V192H0Z',gray) +
        path('M112 68L142 36L194 42L212 68L178 60L156 76L134 62Z',milk) +
        path('M0 144Q160 120 320 146V192H0Z',green,'none') +
        repeat(6,i=>group('translate('+(32+i*50)+' '+(128+(i%2)*10)+')',path('M0 0L-16 34H16Z',grass,ink,1.6)));
      points=[[64,34,146,42],[276,144,234,148]];
      break;
    case 'penobscot-river':
      bg='#d9f0dd';
      scene=path('M0 78Q160 64 320 78V192H0Z',grass,'none') +
        path('M124 72Q184 98 118 134Q74 158 128 192H208Q152 162 198 130Q254 96 184 72Z',blue) +
        line('M152 88q14 12-6 26m-14 26q-12 14 10 28',milk,3) +
        repeat(4,i=>group('translate('+(36+i*24)+' '+(66+(i%2)*24)+')',path('M0 0L-14 34H14Z',green,ink,1.8))) +
        repeat(3,i=>group('translate('+(238+i*28)+' '+(78+(i%2)*22)+')',path('M0 0L-14 34H14Z',green,ink,1.8)));
      points=[[164,34,162,118],[278,42,262,88]];
      break;
    case 'maine-wild-blueberries':
      bg='#e5f2d8';
      scene=ground +
        line('M160 166Q154 114 114 78M160 166Q168 116 212 82M160 166V96',brown,6) +
        oval(104,88,24,13,green) + oval(216,92,24,13,green) + oval(114,132,22,12,grass) + oval(208,134,22,12,grass) +
        disc(138,76,16,blue,navy) + disc(166,68,17,blue,navy) + disc(188,88,16,blue,navy) +
        disc(152,96,17,blue,navy) + disc(174,110,15,blue,navy) +
        disc(133,70,4,milk) + disc(160,62,4,milk) + disc(146,90,4,milk);
      points=[[76,34,148,70],[272,118,224,96]];
      break;
    case 'common-loon':
      bg='#d3edf5';
      scene=waves +
        path('M68 128Q98 84 176 92Q218 98 226 132H74Z',ink) +
        repeat(5,i=>box(100+i*20,104+(i%2)*8,10,8,milk,1,'none')) +
        path('M192 104Q208 62 224 58Q246 58 242 78L216 112Z',ink) +
        line('M206 86h22',milk,4) + path('M240 66L284 72L238 78Z',gray) +
        disc(228,66,5,red,milk);
      points=[[266,30,230,64],[64,62,140,108]];
      break;
    case 'harbor-seal':
      bg='#cdebf2';
      scene=waves + path('M24 148L92 124H236L294 152V192H24Z',gray) +
        path('M76 134Q104 82 174 88Q224 94 246 136Q194 148 94 142Z','#92a6b2') +
        disc(104,88,24,'#92a6b2',ink) + eye(94,84) + disc(80,92,4,ink) +
        line('M74 96l-12 2m12 4-10 6',ink,2) +
        disc(142,108,6,navy) + disc(168,118,7,navy) + disc(190,104,5,navy) + disc(156,128,5,navy) +
        path('M236 126L278 112L272 138L236 138Z','#7d929e');
      points=[[164,46,164,112],[288,78,266,122]];
      break;
    case 'black-bear':
      bg='#dfeed4';
      scene=ground +
        oval(172,110,64,42,ink) + box(122,134,24,42,ink,7) + box(198,134,24,42,ink,7) +
        disc(102,88,30,ink,ink) + disc(86,62,9,ink,ink) + disc(118,62,9,ink,ink) +
        oval(82,98,16,11,sand) + disc(70,95,5,ink) + eye(94,82) +
        line('M120 174l-6 8m10-8-4 8m10-8-2 8',sand,3);
      points=[[64,172,118,176],[244,44,186,88]];
      break;
    case 'casco-bay-islands':
      bg='#cdeaf7';
      scene=waves +
        path('M18 136Q66 96 124 136Z',gray) + path('M46 112L58 84L70 112Z',green) +
        path('M206 138Q258 98 308 138Z',gray) + path('M254 114L266 86L278 114Z',green) +
        path('M102 128H222L208 152H116Z',red) + box(118,104,88,24,milk,3) +
        box(144,86,36,18,blue,3) + repeat(4,i=>box(126+i*19,110,12,10,pale,1));
      points=[[162,40,162,96],[262,56,262,126]];
      break;
    case 'solar-system':
      bg='#1a3152';
      scene=repeat(18,i=>disc(14+(i*79)%296,12+(i*53)%170,1.5,milk)) +
        disc(56,96,34,sun,orange) +
        oval(56,96,74,34,'none',pale,1.5) + oval(56,96,126,56,'none',pale,1.5) + oval(56,96,186,78,'none',pale,1.5) +
        disc(128,84,10,blue,milk) + disc(180,108,14,red,milk) +
        oval(242,84,32,9,'none',sun,3) + disc(242,84,18,sand,ink);
      points=[[56,24,56,64],[242,32,242,70]];
      break;
    case 'planet-earth':
      bg='#1a3354';
      scene=repeat(18,i=>disc(12+(i*67)%296,14+(i*47)%166,1.6,milk)) + globe;
      points=[[76,42,136,88],[254,48,192,76]];
      break;
    case 'planet-mars':
      bg='#251d36';
      scene=repeat(14,i=>disc(16+(i*73)%290,14+(i*31)%80,1.5,milk)) +
        path('M0 124Q160 98 320 124V192H0Z',red,'none') +
        oval(74,154,28,9,brown) + oval(246,148,22,7,brown) +
        box(134,98,64,30,milk,5) + line('M164 98V68',gray,5) + box(152,58,24,14,blue,3) +
        disc(144,136,11,ink,milk) + disc(166,136,11,ink,milk) + disc(188,136,11,ink,milk);
      points=[[56,126,74,152],[252,48,176,84]];
      break;
    case 'planet-jupiter':
      bg='#1b2c4c';
      scene=repeat(16,i=>disc(14+(i*83)%296,12+(i*43)%168,1.5,milk)) +
        disc(160,96,68,sand,ink) +
        line('M102 68H218',orange,10) + line('M94 92H226',brown,11) +
        line('M98 118H222',milk,9) + line('M112 138H208',orange,8) +
        oval(188,118,22,13,red,brown);
      points=[[64,46,122,70],[266,136,198,120]];
      break;
    case 'stars-and-constellations':
      bg='#172b4b';
      scene=repeat(22,i=>disc(14+(i*61)%294,14+(i*37)%168,1.5,pale)) +
        line('M56 112L108 92L152 104L194 74L246 84L262 126L208 134L194 74',sun,2.5) +
        [[56,112],[108,92],[152,104],[194,74],[246,84],[262,126],[208,134]].map(([x,y]) =>
          disc(x,y,6,milk,sun)).join('') +
        path('M194 58l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z',sun);
      points=[[142,32,190,68],[74,158,130,100]];
      break;
    case 'astronauts-in-space':
      bg='#1a2f50';
      scene=repeat(16,i=>disc(14+(i*79)%296,12+(i*47)%168,1.5,milk)) +
        box(184,78,34,58,gray,6) +
        box(134,84,56,64,milk,12) + box(146,102,32,20,pale,4) +
        line('M134 98L104 120M190 98L218 118',milk,12) +
        line('M148 148V176M176 148V176',milk,14) +
        disc(162,56,28,milk,ink) + oval(162,56,20,16,navy,blue);
      points=[[84,36,148,54],[266,86,214,102]];
      break;
    case 'coral-reefs':
      bg='#b9e8f2';
      scene=path('M0 154Q160 140 320 154V192H0Z',sand,'none') +
        line('M64 166V102M64 128L42 104M64 118L88 94M88 166V118M88 138L110 116',red,12) +
        line('M226 168V114M226 138L202 116M226 128L252 108',orange,11) +
        oval(166,88,28,16,sun) + path('M138 88L118 74V102Z',orange) +
        line('M162 74v28M174 74v28',ink,4) + eye(182,84);
      points=[[46,48,66,106],[238,44,182,82]];
      break;
    case 'desert-habitats':
      bg='#fde9c4';
      scene=disc(264,42,22,sun,orange) +
        path('M0 144Q92 104 186 144Q254 114 320 144V192H0Z',sand,'none') +
        path('M0 166Q130 132 320 164V192H0Z','#d79758','none') +
        box(104,54,28,108,green,14) + line('M104 104H78V76',green,16) + line('M132 116H158V84',green,16) +
        line('M118 64v88',grass,3);
      points=[[52,42,106,76],[262,158,224,142]];
      break;
    case 'tropical-rainforests':
      bg='#d5f0d8';
      scene=box(56,64,22,128,brown,4) + box(228,68,24,124,brown,4) +
        disc(72,48,46,green,ink) + disc(156,42,56,grass,ink) + disc(244,50,48,green,ink) +
        line('M124 72Q156 128 206 106Q176 154 226 168',green,6) +
        repeat(6,i=>line('M'+(44+i*46)+' 102l-6 18',blue,3));
      points=[[64,142,118,56],[274,136,192,126]];
      break;
    case 'mountains-and-valleys':
      bg='#d3ebf7';
      scene=path('M0 156L84 44L154 144L228 42L320 156V192H0Z',gray) +
        path('M64 70L84 44L104 70L88 64L74 74ZM208 68L228 42L248 68L232 62L218 72Z',milk) +
        path('M0 148Q154 176 320 148V192H0Z',grass,'none') +
        path('M138 156Q158 170 148 192H172Q180 170 164 156Z',blue,'none');
      points=[[32,34,82,48],[160,114,158,162]];
      break;
    case 'fossils-and-dinosaurs':
      bg='#f3e6cf';
      scene=box(0,48,320,46,'#d8b48a',0,'none') + box(0,94,320,48,'#c19668',0,'none') +
        box(0,142,320,50,'#a27549',0,'none') +
        oval(146,112,56,42,'#e8d9be') +
        line('M112 114Q148 100 184 114',brown,6) +
        repeat(5,i=>line('M'+(118+i*14)+' 94q4 18 0 36',brown,4));
      points=[[56,54,132,102],[272,158,246,120]];
      break;
    case 'rivers-and-lakes':
      bg='#dff1d8';
      scene=path('M0 70Q160 58 320 70V192H0Z',grass,'none') +
        path('M58 66Q108 92 78 122Q62 138 108 148L134 140Q96 130 112 114Q142 86 92 66Z',blue) +
        oval(206,144,86,34,sea,blue,3) +
        line('M156 144h36m26 12h42',milk,3);
      points=[[46,38,88,92],[252,72,216,136]];
      break;
    case 'rocks-and-minerals':
      bg='#e9edf2';
      scene=ground +
        path('M48 152L76 82L108 62L134 94L118 152Z',lilac) +
        path('M84 152L108 42L138 78L124 152Z','#8f7ed6') +
        line('M108 42v110',milk,2.5) +
        path('M166 154L188 94H264L282 154Z',gray) +
        line('M178 114H270M172 134H276',brown,5);
      points=[[48,38,104,68],[274,62,232,118]];
      break;
    case 'glaciers-and-ice':
      bg='#d0ebf7';
      scene=waves +
        path('M0 54L118 42L144 96L128 142H0Z',milk) +
        path('M118 42L144 96L128 142L104 142L116 96Z',pale) +
        path('M186 142L218 86L258 102L282 142Z',milk) +
        path('M192 142L218 176L270 168L280 142Z',pale,blue,2);
      points=[[56,24,78,76],[268,48,236,104]];
      break;
    case 'rainbows':
      bg='#d9f0fa';
      scene=disc(54,48,24,sun,orange) + line('M76 58L136 86',sun,5) +
        path('M112 162A84 84 0 0 1 280 162','none',red,9) +
        path('M121 162A75 75 0 0 1 271 162','none',orange,9) +
        path('M130 162A66 66 0 0 1 262 162','none',sun,9) +
        path('M139 162A57 57 0 0 1 253 162','none',grass,9) +
        path('M148 162A48 48 0 0 1 244 162','none',blue,9) +
        path('M157 162A39 39 0 0 1 235 162','none',lilac,9) +
        group('translate(84 134) scale(.72)',cloud) + group('translate(232 134) scale(.72)',cloud);
      points=[[118,34,104,70],[272,46,230,96]];
      break;
    case 'sound-waves':
      bg='#f7eedc';
      scene=box(56,74,92,66,red,8) + oval(102,74,46,14,milk) + oval(102,140,46,14,red) +
        line('M74 88l28 40 28-40',sun,4) + line('M64 36L98 70',brown,5) + disc(100,72,6,ink) +
        path('M176 74Q198 106 176 138','none',blue,5) +
        path('M204 56Q234 106 204 156','none',sea,5) +
        path('M236 38Q274 106 236 174','none',green,5);
      points=[[42,162,92,116],[274,36,246,84]];
      break;
    case 'light-and-shadows':
      bg='#253b59';
      scene=box(28,84,56,28,sun,6) + path('M84 84L104 74V122L84 112Z',orange) +
        path('M104 76L294 34V162L104 120Z','#fff2b8','none') +
        box(164,74,34,48,blue,6) +
        path('M198 74L294 52V144L198 122Z',navy,'none');
      points=[[136,36,136,84],[266,162,246,108]];
      break;
    case 'wind-and-storms':
      bg='#cfdce6';
      scene=ground + group('translate(166 12) scale(1.2)',cloud) +
        path('M226 62L212 96H228L216 126L244 86H228L240 62Z',sun,orange) +
        line('M76 164Q98 118 114 96',brown,12) +
        disc(122,84,26,green,ink) + disc(144,96,22,grass,ink) +
        line('M22 72Q62 60 88 74M26 106Q68 96 96 108',blue,4);
      points=[[44,142,96,112],[146,26,204,42]];
      break;
    case 'seeds-and-sprouts':
      bg='#e5f3dc';
      scene=box(0,118,320,74,brown,0,'none') +
        oval(160,136,18,12,sun,ink) +
        line('M160 124V66',green,7) +
        path('M160 88Q126 64 118 82Q136 96 160 92ZM160 76Q194 52 204 70Q186 84 160 80Z',grass,green) +
        line('M160 148Q142 164 126 176M160 148V182M160 148Q178 164 196 176',sand,4);
      points=[[84,48,154,82],[248,166,184,164]];
      break;
    case 'states-of-matter':
      bg='#e1eff7';
      scene=box(32,102,54,54,pale,6,blue) + line('M42 114h24m-24 12h16',milk,3) +
        path('M132 108Q160 100 188 108L182 156H138Z',sea,blue) +
        line('M140 126Q160 120 180 126',milk,3) +
        line('M244 148Q234 126 248 106Q260 88 244 68M268 148Q258 126 272 106Q284 88 268 68',gray,4.5);
      points=[[58,48,58,104],[258,34,258,76]];
      break;
    case 'compost-and-recycling':
      bg='#e2f2dc';
      scene=ground +
        box(58,64,78,94,blue,8) + box(52,54,90,14,navy,4) +
        line('M82 104l15-16 15 16M112 122l-15 16-15-16',milk,3.5) +
        path('M174 156Q224 88 282 156Z',brown) +
        oval(214,132,12,7,grass) + oval(244,136,10,6,orange);
      points=[[42,40,86,74],[266,76,228,128]];
      break;
    case 'electricity-and-circuits':
      bg='#f9f2d8';
      scene=line('M88 66H232V142H88Z',orange,5) +
        box(66,78,44,52,blue,5) + box(78,68,20,10,gray,2) +
        disc(232,100,24,sun,orange) + box(220,122,24,18,gray,3) +
        repeat(6,i=>group('rotate('+(i*60)+' 232 100)',line('M232 64v8',orange,3)));
      points=[[46,42,82,86],[282,46,246,84]];
      break;
    case 'harriet-tubman':
      bg='#1b3152';
      scene=repeat(14,i=>disc(16+(i*79)%290,14+(i*37)%110,1.5,milk)) +
        path('M92 32l6 16 16 6-16 6-6 16-6-16-16-6 16-6Z',sun) +
        path('M0 156Q160 132 320 156V192H0Z',green,'none') +
        line('M204 72Q222 52 240 72',gray,4) + box(198,74,48,14,navy,3) +
        box(204,88,36,48,sun,6) + box(196,136,52,14,navy,3);
      points=[[162,38,108,52],[276,106,238,108]];
      break;
    case 'wangari-maathai':
      bg='#e0f2da';
      scene=box(0,142,320,50,brown,0,'none') +
        line('M112 146V86',green,7) +
        path('M112 104Q74 78 68 98Q86 112 112 108ZM112 92Q148 66 156 86Q138 100 112 96Z',grass,green) +
        box(188,88,62,48,blue,8) + line('M250 100Q274 96 270 120Q266 134 250 128',blue,6) +
        line('M188 108L152 84',blue,8) +
        repeat(4,i=>disc(144-i*8,92+i*10,3,sea));
      points=[[56,52,96,92],[274,56,226,96]];
      break;
    case 'helen-keller':
      bg='#f4ebd8';
      scene=book +
        [[102,102],[102,114],[114,102],[114,126],[194,102],[206,102],[194,114],[206,114],[194,126]].map(([x,y]) =>
          disc(x,y,4,navy)).join('');
      points=[[66,46,108,104],[264,52,226,104]];
      break;
    case 'roberto-clemente':
      bg='#dff1d8';
      scene=ground +
        path('M68 154L188 46Q200 38 206 48L90 162Z',sand) +
        path('M176 112Q184 74 218 76Q252 78 250 118Q246 154 210 156Q174 154 176 112Z',brown) +
        disc(214,116,18,milk,ink) + line('M202 108q12 8 0 18m24-18q-12 8 0 18',red,2.5);
      points=[[84,48,144,90],[276,146,238,124]];
      break;
    case 'ada-lovelace':
      bg='#e8ecf5';
      scene=disc(104,100,40,sand,ink) + disc(104,100,16,milk,ink) +
        repeat(8,i=>group('rotate('+(i*45)+' 104 100)',box(98,50,12,14,sand,2))) +
        box(174,44,96,114,milk,6) +
        repeat(5,i=>line('M190 '+(66+i*18)+'h62',blue,4));
      points=[[42,42,84,74],[286,44,234,76]];
      break;
    case 'louis-pasteur':
      bg='#e2f0f5';
      scene=path('M82 54H106V88L134 152H54L82 88Z',pale) +
        path('M64 130H124L132 150H56Z',sea,'none') +
        box(188,144,74,16,navy,4) + line('M226 144V74',gray,10) +
        group('rotate(-22 214 82)',box(204,44,22,56,blue,4)) +
        box(184,112,56,10,gray,2);
      points=[[44,64,86,110],[276,48,224,74]];
      break;
    case 'paramedics':
      bg='#f4e6e6';
      scene=ground +
        box(44,74,142,74,milk,10) + box(142,86,38,26,pale,3) +
        box(74,94,36,12,red,2,'none') + box(86,82,12,36,red,2,'none') +
        box(92,62,24,12,red,4) + busWheel(82) + busWheel(156) +
        box(212,96,74,52,red,8) + line('M236 96V84H262V96',ink,5) +
        box(238,116,22,8,milk,1,'none') + box(245,109,8,22,milk,1,'none');
      points=[[56,38,98,74],[272,56,248,104]];
      break;
    case 'bakers-and-chefs':
      bg='#faf0dc';
      scene=box(68,94,88,30,milk,4) + disc(84,72,24,milk,ink) + disc(112,62,28,milk,ink) + disc(140,72,24,milk,ink) +
        path('M174 146Q178 96 232 96Q286 96 290 146Z',sand) +
        line('M204 110l12 18m18-20 12 18m18-16 10 16',brown,4);
      points=[[44,46,90,66],[274,64,238,106]];
      break;
    case 'builders-and-engineers':
      bg='#eef2f7';
      scene=path('M48 118Q52 54 104 54Q156 54 160 118Z',sun) + box(38,114,132,14,orange,6) +
        box(184,48,98,106,blue,6) +
        line('M200 132V82L233 62L266 82V132ZM200 106H266',milk,3);
      points=[[54,34,94,64],[276,166,240,124]];
      break;
    case 'park-rangers':
      bg='#dff1d8';
      scene=ground +
        line('M98 168V52',brown,10) + path('M62 66H146L160 80L146 94H62Z',sand) +
        line('M78 80h58',brown,4) +
        box(194,76,34,68,navy,8) + box(238,76,34,68,navy,8) + box(222,94,22,18,gray,3) +
        disc(211,138,14,sea,ink) + disc(255,138,14,sea,ink);
      points=[[44,42,96,76],[278,48,246,84]];
      break;
    case 'veterinarians':
      bg='#e5f3ee';
      scene=line('M58 46Q42 86 78 96Q114 86 98 46',gray,7) + line('M78 96V138Q78 158 104 152',ink,6) +
        disc(112,150,14,gray,ink) +
        oval(212,126,44,32,sand) + disc(188,88,28,sand,ink) +
        oval(164,90,10,18,brown) + oval(212,90,10,18,brown) +
        eye(180,82) + eye(198,82) + disc(189,94,5,ink);
      points=[[42,146,104,148],[266,52,202,86]];
      break;
    case 'sanitation-workers':
      bg='#e5f1ea';
      scene=ground +
        box(46,74,104,68,green,6) + box(150,92,46,50,sun,6) + box(162,100,26,20,pale,2) +
        busWheel(82) + busWheel(172) +
        box(226,84,54,68,blue,6) + box(220,74,66,12,navy,4);
      points=[[56,42,104,84],[278,48,252,88]];
      break;
    case 'amazing-heart':
      bg='#fbe8e8';
      scene=line('M148 48V74M172 44V72M188 54L178 76',blue,9) +
        path('M160 156C68 102 108 42 160 76C212 42 252 102 160 156Z',red) +
        line('M124 106H146L154 88L164 122L176 96L184 106H202',milk,4);
      points=[[64,126,128,112],[246,42,174,56]];
      break;
    case 'lungs-and-breathing':
      bg='#e4f1f8';
      scene=box(150,30,20,56,pale,6) + line('M160 84L132 102M160 84L188 102',blue,8) +
        path('M146 78Q92 78 88 136Q88 164 146 154Z','#f29f9f') +
        path('M174 78Q228 78 232 136Q232 164 174 154Z','#f29f9f');
      points=[[94,38,154,54],[268,128,218,124]];
      break;
    case 'brain-and-senses':
      bg='#efe9fa';
      scene=oval(134,92,56,42,'#f2b2be') +
        line('M102 82q18-16 32 4q16-14 30 4M104 106q18 14 32-4q14 14 28-4',red,3) +
        line('M186 84L262 56M190 96H268M186 108L262 136',sun,5) +
        disc(266,56,8,blue) + disc(272,96,8,green) + disc(266,136,8,orange);
      points=[[56,42,114,74],[248,26,232,68]];
      break;
    case 'bones-and-skeleton':
      bg='#e8eef5';
      scene=line('M134 42V156',milk,12) +
        repeat(4,i=>oval(134,64+i*22,42,9,'none',milk,6)) +
        line('M134 42V156',ink,2.5) +
        line('M224 54V152',milk,14) + disc(218,52,9,milk,ink) + disc(230,52,9,milk,ink) +
        disc(218,154,9,milk,ink) + disc(230,154,9,milk,ink);
      points=[[46,56,102,76],[274,98,228,104]];
      break;
    case 'muscles-and-movement':
      bg='#faeadd';
      scene=path('M76 144Q94 114 156 122Q194 108 214 68L244 82Q218 144 156 156Q104 162 76 144Z',sand) +
        oval(146,112,34,20,red) + line('M124 112q22-8 44 0',milk,3) +
        disc(230,68,16,sand,ink);
      points=[[268,48,226,76],[74,64,142,106]];
      break;
    case 'healthy-teeth':
      bg='#dff2f8';
      scene=path('M82 64Q112 48 134 64Q154 48 180 64Q186 118 164 156Q150 162 138 128Q126 162 108 156Q80 120 82 64Z',milk) +
        line('M112 94q20 14 40 0',blue,3) +
        line('M196 154L264 56',blue,10) + box(246,42,26,24,sun,4) +
        disc(226,48,8,pale,blue) + disc(238,38,6,pale,blue);
      points=[[46,52,100,78],[282,118,242,86]];
      break;
    case 'sleep-and-rest':
      bg='#23395d';
      scene=repeat(12,i=>disc(16+(i*79)%290,14+(i*37)%96,1.6,milk)) +
        path('M94 34A32 32 0 1 0 116 88A24 24 0 1 1 94 34Z',sun) +
        box(134,106,136,52,lilac,16) + line('M152 124q50 14 100 0',milk,3);
      points=[[44,44,82,58],[266,68,214,116]];
      break;
    case 'handwashing-and-germs':
      bg='#d9f1f7';
      scene=box(196,26,78,18,gray,6) + box(196,26,18,40,gray,6) +
        line('M205 66V154M196 76V146M214 76V146',sea,5) +
        oval(118,128,48,30,sand) +
        disc(86,98,14,milk,blue) + disc(114,84,18,milk,blue) + disc(144,98,12,milk,blue) + disc(126,112,10,pale,blue);
      points=[[46,56,104,88],[274,112,212,112]];
      break;
    case 'healthy-foods':
      bg='#f7f2dc';
      scene=disc(124,104,64,milk,ink) + disc(124,104,48,'#faf8f0',gray) +
        path('M124 104V56A48 48 0 0 0 76 104Z',grass,'none') +
        path('M124 104V56A48 48 0 0 1 172 104Z',red,'none') +
        path('M124 104H76A48 48 0 0 0 124 152Z',sun,'none') +
        path('M124 104H172A48 48 0 0 1 124 152Z',orange,'none') +
        disc(248,118,32,red,ink) + line('M248 86V68',brown,5) + oval(262,74,12,6,green);
      points=[[44,40,98,82],[276,48,252,96]];
      break;
    case 'calm-feelings':
      bg='#e2f2ee';
      scene=path('M24 114Q64 62 104 114T184 114','none',sea,7) +
        path('M24 136Q64 84 104 136T184 136','none',blue,5) +
        path('M242 146C184 108 212 62 242 86C272 62 300 108 242 146Z',lilac);
      points=[[64,46,94,94],[272,46,252,88]];
      break;
    case 'drinking-water':
      bg='#dcf1fa';
      scene=path('M82 54H168L154 162H96Z',milk) +
        path('M88 86H162L152 158H98Z',sea,'none') +
        line('M94 104q30-8 60 0',milk,3) +
        path('M236 62Q272 114 236 146Q200 114 236 62Z',blue);
      points=[[52,44,104,96],[276,58,242,102]];
      break;
    case 'exercise-and-play':
      bg='#e5f3dc';
      scene=ground +
        path('M64 136C64 26 176 26 176 136','none',orange,6) +
        box(56,126,16,32,red,5) + box(168,126,16,32,red,5) +
        path('M206 146H294Q292 124 268 122L244 102H214Z',blue) +
        line('M206 146H294',milk,6) + line('M232 112l16 8m-6-16 14 8',milk,3);
      points=[[46,56,88,68],[266,68,248,118]];
      break;
    default:
      return '';
  }
  function marker(point, index) {
    const [x, y, destX, destY] = point;
    const stem = 'M' + x + ' ' + y + 'L' + destX + ' ' + destY;
    return line(stem,milk,5) + line(stem,ink,2) + disc(destX,destY,3.8,ink,milk) + disc(x,y,13,ink,milk) +
      '<text x="' + x + '" y="' + (y+5.5) + '" text-anchor="middle" fill="white" font-size="16" font-weight="bold">' + (index+1) + '</text>';
  }
  const a11y = thumbnail ? 'aria-hidden="true"' : 'role="img" aria-label="' + esc(art.altText) + '"';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 192" focusable="false" ' + a11y +
    ' stroke-linecap="round" stroke-linejoin="round" font-family="sans-serif" direction="ltr">' +
    box(0,0,320,192,bg,0,'none') + scene + (thumbnail ? '' : points.map(marker).join('')) + '</svg>';
}
