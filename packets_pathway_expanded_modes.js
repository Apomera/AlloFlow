// Expanded Offline Generators, Zero-Reading Audio-Picture Mode, Phrase-Scoop Fluency,
// and Evidence-Highlighting Form C Capstones for the Guided Reading Pathway (Wave 5).
// Plain UMD script (window.AlloReadingPathwayExpandedModes / module.exports).
// Zero AI, zero network, pure DOM nodes only, zero grade labels on K-5 student copy.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-reading-pathway-expanded-modes/1';

  function hashSeed(str) {
    var s = String(str || 'exp');
    var h = 2166136261;
    for (var i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function shuffle(list, seedStr) {
    var arr = Array.isArray(list) ? list.slice() : [];
    var s = hashSeed(seedStr);
    for (var i = arr.length - 1; i > 0; i -= 1) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      var j = s % (i + 1);
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  // ==================== 1. PURE-DATA SVG PICTURE SPECS (ZERO MARKUP STRINGS, STRICT CSP SAFE) ====================
  // Each icon is a list of pure geometric primitives rendered via document.createElementNS.
  // Simple silhouettes with distinguishing details. The same primitives render
  // in the browser and the disconnected lesson, even when fonts are unavailable.
  function pictureCards() {
    var ink = '#23364d', cream = '#fffaf0', white = '#ffffff';
    var sky = '#ddf2ff', mint = '#def5ea', apricot = '#fff1d6', lilac = '#efebff', pink = '#ffe8eb';
    var red = '#f55c51', blue = '#3388d5', aqua = '#35bebc', gold = '#ffc440', orange = '#f49331', stem = '#388569';
    var cards = {};
    function picture(name, bg, shapes) { cards[name] = { label: name, bg: bg, shapes: shapes }; }
    function shape(kind, attr, fill, edge, width) {
      attr.fill = fill || 'none';
      if (edge !== false) {
        attr.stroke = edge || ink;
        attr['stroke-width'] = width || 1.8;
        attr['stroke-linecap'] = 'round';
      }
      return [kind, attr];
    }
    function pad(d, fill, edge, width) { return shape('path', { d: d }, fill, edge, width); }
    function line(d, edge, width) { return pad(d, null, edge, width); }
    function dot(x, y, r, fill, edge, width) { return shape('circle', { cx: x, cy: y, r: r }, fill, edge, width); }
    function oval(x, y, rx, ry, fill, edge, width) { return shape('ellipse', { cx: x, cy: y, rx: rx, ry: ry }, fill, edge, width); }
    function box(x, y, w, h, r, fill, edge, width) {
      return shape('rect', { x: x, y: y, width: w, height: h, rx: r }, fill, edge, width);
    }
    function pupil(x, y) { return dot(x, y, 2.1, ink, false); }
    function shade(x, y, w) { return oval(x, y, w, 2.3, '#c4d5dc', false); }

    picture('sock', sky, [
      pad('M15 10H37V30L49 34C62 39 54 56 43 55L23 49Q15 47 15 37Z', blue),
      pad('M15 34Q27 35 23 49Q15 47 15 37ZM47 34C61 36 57 54 46 55Q36 47 47 34Z', orange),
      box(13, 8, 26, 9, 2, cream), line('M16 22H36', white, 2.5), line('M16 27H36', '#69d5f8', 2)
    ]);
    picture('moon', '#202951', [
      pad('M39 8A24 24 0 1 0 56 42A23 23 0 0 1 39 8Z', '#ffe577', '#fff7d2', 1.3),
      pad('M48 11L50 19L57 21L50 23L48 30L46 23L39 21L46 19Z', white, false),
      dot(14, 12, 1.5, white, false), dot(56, 34, 1.2, white, false), dot(21, 38, 4, gold, false),
      dot(31, 48, 2.1, gold, false)
    ]);
    picture('house', mint, [
      box(41, 11, 8, 15, 1, '#bd6950'), box(11, 25, 42, 30, 1, '#ffd477'),
      pad('M5 28L32 6L59 28L55 33L32 15L9 33Z', red), box(18, 34, 12, 21, 1, '#84503c'),
      dot(27, 45, 1, gold, false), box(36, 33, 12, 12, 1, sky), line('M42 34V44M37 39H47', blue, 1.6),
      line('M6 55H58', stem, 2.5)
    ]);
    picture('duck', sky, [
      line('M7 46Q13 49 20 46T34 46T48 46T61 46M21 53H42', blue, 2.5),
      pad('M7 26Q16 34 29 29C23 15 38 5 49 14Q58 22 49 31C52 52 10 53 7 26Z', gold),
      pad('M48 21L60 24L55 28L48 28Z', orange), pupil(43, 20),
      pad('M16 33Q30 33 34 29Q44 38 30 41Q20 42 16 33Z', '#fff2a5', '#c47817', 1.5)
    ]);
    picture('sun', sky, [
      line('M32 6V13M32 51V58M6 32H13M51 32H58M14 14L19 19M45 45L50 50M50 14L45 19M19 45L14 50', '#e0780e', 4),
      dot(32, 32, 14, gold, '#ab5a08', 2), line('M22 32Q24 23 32 22', '#fff5c9', 2.7)
    ]);
    picture('cat', mint, [
      pad('M12 29L10 10Q10 7 13 9L25 17Q32 15 39 17L51 9Q54 7 54 11L52 29C63 61 3 61 12 29Z', orange),
      pad('M15 15L22 20L16 24ZM49 15L42 20L48 24Z', '#ffb5aa', false),
      line('M26 18L28 23M32 17V24M38 18L36 23','#99511f',2.2),
      oval(32, 42, 11, 8, cream, false), pupil(23, 31), pupil(41, 31),
      pad('M28 36H36Q32 44 28 36Z', '#ff8a87', ink, 1.4),
      line('M32 40Q30 46 26 43M32 40Q34 46 38 43M5 35L18 37M5 43L18 41M59 35L46 37M59 43L46 41', ink, 1.5)
    ]);
    picture('hat', lilac, [
      shade(32, 52, 23), pad('M15 41L18 22Q20 12 29 15L34 16Q45 11 47 22L50 41Z', blue),
      pad('M16 31Q30 35 48 31L50 40H15Z', gold), pad('M6 37Q32 44 58 37Q61 45 51 47Q31 52 13 47Q4 45 6 37Z','#275a9b'),
      line('M22 26L23 22Q24 19 28 20', '#b6edff', 2)
    ]);
    picture('dog', sky, [
      box(18, 42, 28, 11, 5, red), dot(32, 53, 4.3, gold),
      pad('M13 30Q13 10 32 10Q52 10 52 32Q52 48 32 49Q12 48 13 30Z', '#f6bd78'),
      pad('M21 14Q12 9 6 30Q3 42 13 40Q18 38 21 14ZM43 14Q52 9 58 30Q61 42 51 40Q46 38 43 14Z','#87543c'),
      pupil(24, 27),pupil(40, 27), oval(32, 38, 11, 8, cream, false),
      oval(32, 33, 5, 3.8, ink, false), pad('M28 41Q32 39 36 41V44Q32 53 28 44Z','#ff9196',ink,1.3),
      line('M32 36V38Q28 44 25 40M32 38Q36 44 39 40',ink,1.4)
    ]);
    picture('fish', sky, [
      pad('M24 18L32 10Q42 12 41 25M29 42L39 51L40 40Z', orange),
      pad('M42 32L57 18Q55 32 57 46Z', orange), pad('M5 32Q21 4 47 32Q22 61 5 32Z', aqua),
      line('M22 21Q28 32 22 43M9 36L14 35',ink,1.6), dot(16,29,3.8,white,ink,1.4),pupil(15,29),
      pad('M27 32L38 27L36 37Z', gold,ink,1.5),dot(9,18,2,white,blue,1.2), dot(14,12,2.6,white,blue,1.2)
    ]);
    picture('bus', sky, [
      shade(32, 52, 26), box(6, 15, 42, 29, 5, gold), pad('M45 19H50L55 30L59 32V43H45Z', gold),
      box(10, 20, 9, 10, 1.3, '#eeffff', ink, 1.4), box(21, 20, 9, 10, 1.3, '#eeffff', ink, 1.4),
      box(33, 20, 9, 21, 1.2, '#5397c4'), pad('M46 21H49L53 29H46Z', '#eeffff',ink,1.3),
      line('M37 21V40M7 35H30M45 35H56',ink,1.6), box(5,40,54,5,1.3,orange),dot(17,45,6,ink),dot(48,45,6,ink),
      dot(17,45,2.9,white,false),dot(48,45,2.9,white,false),box(54,35,4,3,1,cream,false)
    ]);
    picture('cup', mint, [
      shade(32, 54, 20),pad('M13 15H51L45 49Q32 57 19 49Z',red),oval(32,15,19,5,cream),
      line('M17 28Q32 32 47 28M18 34Q32 38 46 34','#ff9d86',2.3),line('M20 23L23 42','#ffbe9f',2.5)
    ]);
    picture('bed', lilac, [
      shade(32, 52, 26),box(10, 26, 45, 14, 4, cream),
      pad('M11 27Q10 18 20 20Q29 20 28 27Z',white),pad('M24 26Q27 23 32 24H50Q55 24 55 29V41H24Z',blue),
      box(24, 24, 6, 16, 1.5, aqua, ink, 1.3), line('M34 28H48','#bde7ff',2.1),
      box(9,39,46,6,1,'#aa693f'), box(6,14,6,37,2,'#b57c54'), box(52,28,6,23,2,'#b57c54')
    ]);
    picture('pig', mint, [
      pad('M12 28Q4 19 8 10Q18 8 24 18M52 28Q60 19 56 10Q46 8 40 18Z','#e0798e'),
      pad('M9 33Q9 14 32 14Q55 14 55 33C59 60 5 60 9 33Z','#ffa8b3'),
      pupil(21,29),pupil(43,29),oval(32,39,12.6,8,'#ff788d'),oval(27,39,2.1,3,ink,false),oval(37,39,2.1,3,ink,false),
      line('M14 34H17M47 34H50','#d3587c',2.1)
    ]);
    picture('map', sky, [
      pad('M6 16L22 10L40 16L57 10V48L40 54L22 48L6 54Z','#98db91'),
      pad('M7 34L21 27L40 31L56 24V31L40 38L22 34L7 41Z','#57b1e3',false),
      pad('M22 11L40 17V53L22 47Z',cream,false),line('M22 11V48M40 17V53',ink,1.4),
      line('M9 45L14 39L26 43L36 33L45 35L54 29',orange,2.6),
      pad('M32 35C29 31 22 23 22 18A10 10 0 1 1 42 18Q42 23 32 35Z',red),dot(32,18,3.7,white,false)
    ]);
    picture('bug', apricot, [
      line('M22 16Q21 11 16 8M42 16Q43 11 48 8M17 26L10 22L8 17M47 26L54 22L56 17M16 35H6M48 35H58M16 44L10 49V53M48 44L54 49V53',ink,2.4),
      dot(16,8,2,ink,false),dot(48,8,2,ink,false),oval(32,21,11,10,ink),oval(32,37,18,20,red),
      line('M32 18V57',ink,2.5),dot(24,29,3.3,ink,false),dot(40,29,3.3,ink,false),
      dot(21,41,3.7,ink,false),dot(43,41,3.7,ink,false),pupil(26,49),pupil(38,49)
    ]);
    picture('net', mint, [
      pad('M14 14L14 29Q16 47 33 40L50 28Z',white),
      line('M15 24L28 41M18 19L38 37M28 22L43 34M15 30L24 20M18 37L33 23M24 41L39 26M34 39L44 29','#2e7091',1.45),
      line('M39 30L55 54',ink,6.8),line('M39 30L55 54',orange,3.6),
      pad('M12 14C15 2 55 15 52 27C49 39 9 26 12 14Z',sky,ink,5.3),
      pad('M12 14C15 2 55 15 52 27C49 39 9 26 12 14Z',sky,'#47aaca',2.3)
    ]);
    picture('fan', sky, [
      box(28, 38, 8, 15, 2,'#8ba1b3'),pad('M15 56Q15 50 23 50H41Q49 50 49 56Z',aqua),dot(32,26,20,white),
      dot(32,26,17.5,'#daeffd','#93b6ca',1.3),
      pad('M31 24C20 21 25 7 36 11Q43 14 34 26Z M34 25C47 20 52 34 41 39Q34 41 32 28Z M31 28C30 41 16 40 17 29Q18 20 31 25Z',aqua,ink,1.35),
      dot(32,26,4.2,gold), line('M37 53H40',ink,2)
    ]);
    picture('log', apricot, [
      shade(31,49,24),pad('M14 18H48V45H14C1 43 1 20 14 18Z','#a86438'),
      pad('M21 22L27 10L34 14L29 23','#a86438'),line('M29 11L33 13','#ffd087',2.2),
      line('M8 26H22L27 24M14 35L19 32H30M14 40H31M32 22H41','#68371e',1.9),
      oval(47,31.5,10.8,13.5,'#ffd78c'),oval(47,31.5,6.2,9,'#ffcb76','#a66029',1.7),
      oval(47,31.5,2.2,4,'#ae682f',false),line('M51 39L55 42','#814623',1.6)
    ]);
    picture('pan', pink, [
      shade(28,51,19),pad('M36 30L53 15Q59 11 60 18L42 36Z',ink),line('M52 19L56 16','#99b3c8',2.1),
      pad('M6 32Q8 49 25 49Q43 49 45 32Z','#588099'),oval(25.5,31,19.6,11.4,'#a7bdcc'),
      oval(25.5,31,16.1,8.4,'#38566d',ink,1.4),line('M13 32Q15 27 23 27','#aecbda',1.7)
    ]);
    picture('rug', apricot, [
      line('M9 17H5M9 23H5M9 29H5M9 35H5M9 41H5M9 47H5M55 17H59M55 23H59M55 29H59M55 35H59M55 41H59M55 47H59','#955233',2),
      box(9,14,46,36,1.2,red),box(13,18,38,28,.5,cream,ink,1.1),box(16,21,32,22,.5,aqua,ink,1.1),
      pad('M32 21L45 32L32 43L19 32Z',gold,ink,1.3),pad('M32 27L38 32L32 37L26 32Z',red,ink,1.1)
    ]);
    // A second example of the same sound can use a different drawing and word.
    picture('ring', lilac, [
      shade(32,54,15), dot(32,37,16,gold),dot(32,37,11,lilac,ink,1.6),
      pad('M19 15L25 8H39L45 15L32 29Z','#9ce8ff'),line('M19 15H45M30 9L26 15L32 28L38 15L34 9','#297499',1.3),
      line('M13 9V17M9 13H17M50 19V26M47 22H53', '#896021',1.7)
    ]);
    picture('rain', '#e5eeff', [
      pad('M13 34C3 34 3 19 15 19C17 5 40 4 43 18C57 12 65 33 51 34Z','#9abbd6'),
      line('M19 15Q25 9 33 13','#e0f7ff',2.5),
      line('M18 39L14 46M30 39L26 46M42 39L38 46M53 39L49 46M22 50L19 55M34 50L31 55M46 50L43 55','#256eb4',3.3)
    ]);
    picture('leaf', apricot, [
      pad('M15 47Q4 29 24 18Q34 13 54 7Q56 37 37 47Q27 53 15 47Z','#67bd61'),
      line('M9 55L43 20M21 42L20 29M29 34L29 22M22 41L38 40M32 31L46 28','#215d46',2)
    ]);
    picture('lamp', lilac, [
      shade(32,55,20),box(29,26,6,24,2,'#d99233'),line('M44 29V41', ink,1.3),dot(44,42,2,gold),
      pad('M17 53Q17 47 32 47Q47 47 47 53Z',blue),dot(32,28,8,'#ffea91'),
      pad('M19 10H45L54 32H10Z',gold),line('M13 27H51','#fa8b2a',2.7),line('M23 14L20 22',cream,2)
    ]);
    picture('nest', mint, [
      line('M10 30L6 23M18 33L17 24M47 30L57 18M52 31L60 28', '#8c522f',2),
      oval(32,31,24,9,'#925130'),oval(21,26,8,11,'#9aebff'),oval(43,26,8,11,'#9aebff'),oval(32,29,8,12,'#b9f0fd'),
      pad('M6 29Q32 41 58 29L53 42Q31 61 11 42Z','#ca8344'),
      line('M12 36L24 44L46 38M17 45L29 41M35 48L49 43M18 35L34 38','#744122',2.1),
      line('M10 32L19 39M25 46L35 44M42 35L54 32','#ffd284',1.7)
    ]);
    picture('nose', sky, [
      // Front view in the context of a face. The pointer ends at the nose.
      pad('M13 23Q12 7 28 7Q42 7 43 23V35Q41 53 28 55Q11 50 13 23Z','#e5aa7b'),
      pad('M11 25Q6 6 27 5Q46 3 45 23Q35 20 32 13Q24 20 11 25Z','#754632'),
      pupil(20,26),pupil(35,26),line('M26 29L22 35Q26 38 31 35M21 43Q27 47 34 42',ink,1.8),
      pad('M58 29H47V24L33 34L47 44V39H58Z',red,ink,1.6)
    ]);
    picture('tent', sky, [
      line('M6 51L58 51',stem,2.5),pad('M5 50L23 13H41L59 50Z',orange),
      pad('M5 50L23 13L41 50Z',gold),pad('M16 50L23 26L31 50Z','#365674'),
      line('M20 7L25 17M26 7L21 17M21 13H43M42 20L53 45',ink,1.7)
    ]);
    picture('tub', mint, [
      box(11,10,8,26,3,'#7a9bac'),pad('M15 23V14Q15 7 25 10Q31 12 30 18H25Q25 13 20 15V23Z','#97b4cc'),
      line('M16 45V54M48 45V54',ink,4),pad('M8 29H56Q56 49 43 50H21Q8 49 8 29Z',white),
      pad('M7 30Q6 22 19 23Q23 13 34 21Q44 13 52 24Q59 23 58 30Z','#9fe7fa',ink,1.3),
      box(5,27,54,7,3,blue),dot(46,11,3,white,blue,1.3),dot(38,15,2.2,white,blue,1.3),
      line('M15 38Q16 44 25 45','#81bdcf',1.9)
    ]);
    picture('goat', sky, [
      pad('M17 21Q7 11 16 6L25 16M39 16L48 6Q57 11 47 21Z','#b18652'),
      pad('M19 21Q12 14 5 21Q6 31 19 31M45 21Q52 14 59 21Q58 31 45 31Z','#f3c099'),
      pad('M25 43L28 56L32 53L36 58L40 43Z',cream),
      pad('M15 25Q13 13 32 13Q51 13 49 25L42 43Q32 53 22 43Z',cream),
      line('M17 12L19 9M47 12L45 9M20 25H26M38 25H44',ink,2),
      oval(32,39,10,7,'#e8c093',ink,1.5),pupil(28,37),pupil(36,37),line('M30 42H34',ink,1.25)
    ]);
    picture('gift', mint, [
      pad('M32 22C9 22 11 2 23 9Q29 13 32 22C55 22 53 2 41 9Q35 13 32 22Z',red),
      box(11,24,42,31,2,gold),box(7,19,50,10,2,'#ffda6b'),box(27,19,10,36,1,red),
      dot(32,18,4.6,red),line('M14 33H24M14 37H20',cream,1.8)
    ]);
    picture('web', '#262f52', [
      line('M32 5V59M5 32H59M12 12L52 52M12 52L52 12','#fff',1.6),
      line('M32 8Q39 16 50 14Q48 25 56 32Q48 39 50 50Q39 48 32 56Q25 48 14 50Q16 39 8 32Q16 25 14 14Q25 16 32 8Z M32 18L42 22L46 32L42 42L32 46L22 42L18 32L22 22Z M32 25L39 32L32 39L25 32Z','#9ee9fb',1.7)
    ]);
    picture('watch', apricot, [
      box(23,5,18,54,3,blue), box(47,28,6,8,2,'#77899a'),dot(32,32,17.5,'#a8becd'), dot(32,32,14,white,ink,1.4),
      line('M32 20V22M32 42V44M20 32H22M42 32H44M32 25V32L38 35',ink,2.1),
      dot(32,32,2,red,false),line('M29 54H35M29 9H35',cream,1.6)
    ]);
    picture('van', sky, [
      shade(32,52,26),pad('M6 43V21Q6 16 12 16H40Q46 16 49 22L53 29L58 33V44H6Z', blue),
      box(11,21,20,10,1.5,sky,ink,1.4),pad('M36 21H44L50 30H36Z',white,ink,1.4),
      line('M21 21V30M34 19V41M37 34H40',ink,1.5),line('M9 37H31','#9feafb',2.4),
      dot(17,44,6.2,ink),dot(47,44,6.2,ink),dot(17,44,2.8,white,false),dot(47,44,2.8,white,false),
      box(54,35,4,4,1,gold,false)
    ]);
    picture('vest', mint, [
      pad('M20 9L26 7L32 23L38 7L48 10Q43 26 53 30V55L36 57L32 52L28 57L11 55V30Q21 25 16 10Z',orange),
      pad('M18 10L25 7L32 23L27 28Z M46 10L39 7L32 23L37 28Z','#ffdf86',ink,1.5),
      line('M32 23V52M18 42H26V48H18ZM38 42H46V48H38Z',ink,1.4),
      line('M13 34H31M33 34H51','#fff3bf',3.2)
    ]);
    picture('boat', sky, [
      line('M30 7V43',ink,2.4), pad('M29 11L10 36H29Z',white),pad('M34 15L51 36H34Z',gold),
      pad('M31 7H44L31 13Z',red,ink,1.2),pad('M6 40H59L49 52H16Z',red),line('M13 44H52',cream,2),
      line('M5 54Q11 50 18 54T32 54T46 54T60 54',blue,2.5)
    ]);
    picture('ball', mint, [
      shade(32,55,19),dot(32,31,22,orange),pad('M13 20Q29 30 49 17Q54 23 54 31Q30 29 19 48Q7 38 13 20Z',white,ink,1.5),
      pad('M16 16Q35 4 44 13Q32 19 32 28Q22 23 16 16Z',blue,ink,1.4),
      pad('M32 28Q49 34 45 49Q32 56 24 51Q34 41 32 28Z',red,ink,1.4),
      oval(32,28,6,5,gold),line('M16 26L14 31',white,2.1)
    ]);
    picture('shell', sky, [
      pad('M22 48L8 31Q2 19 13 18Q13 9 23 12Q32 4 41 12Q51 9 51 18Q62 19 56 31L42 48L46 53Q39 58 32 53Q25 58 18 53Z','#ffb19e'),
      line('M13 18L25 44M23 12L29 44M32 11V44M41 12L35 44M51 18L39 44M22 48Q32 43 42 48','#a64949',1.8),
      line('M16 15H20M27 13L30 12M44 15L47 16',cream,1.7)
    ]);
    picture('ship', '#dcecfb', [
      box(15,12,8,15,1,red),box(28,12,8,15,1,red),box(12,22,32,15,2,white),box(9,29,42,12,1.5,white),
      pad('M6 36H28L33 32H59L50 51H16Z','#4072a6'),line('M13 46H52',red,3.8),
      line('M16 26H21M25 26H30M34 26H39',blue,2.1),dot(37,38,2.4,white,ink,1.2),dot(45,38,2.4,white,ink,1.2),
      line('M5 53Q11 49 18 53T32 53T46 53T60 53',blue,2.6)
    ]);
    picture('cheese', mint, [
      pad('M9 29L46 12Q56 16 56 29V49H9V40Q20 36 9 33Z',gold),
      pad('M9 29L46 12Q56 16 56 29Z','#ffe98e'),
      dot(28,38,4,'#d47a17',false),dot(41,44,2.8,'#d47a17',false),
      dot(48,35,3.3,'#d47a17',false),oval(40,22,5,2.8,orange,false),oval(22,26,2.4,1.2,orange,false)
    ]);
    picture('chick', sky, [
      line('M25 46V55M39 46V55M20 56L25 53L30 56M34 56L39 53L44 56', '#ae5119',2.7),
      oval(32,37,16,13,gold),pad('M15 33Q6 39 12 46L20 42M49 33Q58 39 52 46L44 42Z','#f5a52a'),
      pad('M15 25Q15 12 27 11L25 6L34 10L40 6L39 12Q50 16 49 26C49 43 15 43 15 25Z','#ffdc62'),
      pupil(24,24),pupil(40,24),pad('M27 29L32 26L37 29L32 33Z',orange,ink,1.4)
    ]);
    picture('jet', sky, [
      line('M5 45L15 41M7 52L23 46M14 56L22 53','#5fa0c9',1.5),
      pad('M19 38L10 32L15 29L24 32L31 24L9 14L14 9L40 16L50 8Q60 2 57 13L49 24L54 49L49 55L40 32L30 39L34 49L29 54L23 44L16 46Z',white),
      pad('M42 15L48 11Q54 11 53 17L49 22Z',blue,ink,1.4),
      line('M22 11L16 17M53 41L46 45M34 30L28 36',red,3)
    ]);
    picture('jar', apricot, [
      pad('M19 15H45V22Q51 25 51 31V50Q51 56 44 56H20Q13 56 13 50V31Q13 25 19 22Z','#c1e9f6'),
      pad('M16 32Q22 30 32 33Q43 35 48 32V50Q48 53 44 53H20Q16 53 16 50Z','#df6173',false),
      box(16,8,32,10,2,blue),line('M21 11V15M27 11V15M33 11V15M39 11V15M44 11V15','#c6f4ff',1.7),
      line('M23 25Q18 26 18 30M18 34V45',white,2.3),oval(33,42,10,7,cream,ink,1.3)
    ]);
    picture('apple', sky, [
      pad('M32 21C52 9 60 28 49 49Q42 60 32 54Q20 60 14 49C2 26 13 11 32 21Z',red),
      line('M31 24Q34 12 27 7','#734422',3.3),pad('M32 16Q36 3 50 8Q45 19 32 16Z','#60aa4b',ink,1.6),
      line('M22 23Q14 24 15 34','#ffd1af',3)
    ]);
    picture('egg', mint, [
      shade(32,55,17),pad('M15 36C15 24 23 8 32 8C41 8 49 24 49 36C49 61 15 61 15 36Z','#fff9df'),
      pad('M24 49Q42 48 43 29Q49 46 35 51Q29 53 24 49Z','#f7c585',false),line('M20 32Q21 23 27 18',white,3.4)
    ]);
    picture('cake', lilac, [
      oval(32,52,26,5,cream),box(10,28,44,23,4,'#d59159'),box(11,39,42,5,0,'#ffe7c7',false),
      pad('M10 28Q10 22 16 22H48Q54 22 54 28V34Q48 39 44 32Q40 44 33 32Q25 39 21 32Q16 39 10 34Z','#fa8da4'),
      box(29,14,6,11,1,aqua),pad('M31 14Q25 10 33 5Q39 12 34 14Z',gold,ink,1.4),
      line('M16 27L19 29M25 26L27 27M40 28L42 26M47 30L49 29',cream,2)
    ]);
    picture('cone', mint, [
      shade(32,55,24), box(8,46,48,7,2,orange),
      pad('M15 46L28 11Q32 6 36 11L49 46Q32 50 15 46Z', orange),
      pad('M25 19Q32 21 39 19L42 27Q32 30 22 27Z',white,false),
      pad('M20 33Q32 36 44 33L47 41Q32 44 17 41Z',white,false)
    ]);
    picture('kite', sky, [
      line('M33 45C33 60 11 43 12 58',ink,1.6),pad('M33 5L51 19L33 46L15 19Z',gold),
      pad('M33 6L50 19H33Z',red,false), pad('M16 19H33V45Z',blue,false),
      line('M33 5V46M15 19H51',ink,1.6),pad('M20 46L25 50L30 46V55L25 51L20 55Z',red,ink,1.2),
      pad('M7 49L13 52L18 49V57L13 54L7 57Z',orange,ink,1.3)
    ]);
    picture('frog', '#ddf3fd', [
      oval(32,51,26,5,stem,false),oval(32,39,17,14,'#89bf56'), oval(32,43,10,8,'#d7e978',false),
      pad('M23 48Q12 30 8 41Q6 46 16 50L10 54H25ZM41 48Q52 30 56 41Q58 46 48 50L54 54H39Z','#89bf56'),
      pad('M9 26Q9 20 14 19C9 7 28 4 29 16H35C36 4 55 7 50 19Q55 20 55 26C55 44 9 44 9 26Z','#8dd064'),
      dot(21,17,5.5,white),dot(43,17,5.5,white),pupil(21,17),pupil(43,17),
      line('M17 27Q32 39 47 27',ink,1.8),dot(29,25,1,ink,false),dot(35,25,1,ink,false)
    ]);
    picture('clock', mint, [
      dot(32,32,24,red), dot(32,32,19,white),
      line('M32 16V19M32 45V48M16 32H19M45 32H48M21 21L23 23M43 21L41 23M21 43L23 41M43 43L41 41',ink,1.9),
      line('M32 21V32L39 36',ink,3.1),dot(32,32,2.6,red,ink,1.3)
    ]);
    picture('flag', sky, [
      shade(22,56,15),line('M15 10V54',ink,4.6),line('M15 10V54','#a3b7c2',1.5),dot(15,9,3,gold),
      pad('M17 12C31 2 40 23 55 12V36C41 47 32 26 17 36Z',red),pad('M18 19C31 11 41 29 54 19V27C41 37 31 18 18 27Z',white,false)
    ]);
    picture('pen', lilac, [
      line('M8 56Q20 51 33 55T54 54',blue,1.8),
      pad('M17 38L43 10L53 20L27 47L10 54Z',blue),pad('M17 38L27 47L10 54Z','#ffdb95'),
      pad('M12 48L16 52L9 55Z',ink),pad('M35 17L46 6Q49 4 54 9Q59 14 57 17L46 28Z','#2366af'),
      line('M39 20L50 9M20 39L33 26','#dbf4fe',2),line('M49 11L35 9L26 19',ink,2)
    ]);
    picture('bell', sky, [
      dot(32,12,5,gold),dot(32,48,7,orange),
      pad('M11 45C22 34 10 15 32 13C54 15 42 34 53 45Z',gold),box(10,43,44,6,3,orange),
      line('M22 31Q22 20 30 19',cream,2.7),line('M10 20L6 17M10 27H5M54 20L58 17M54 27H59','#256a9c',2.5)
    ]);
    picture('mug', apricot, [
      shade(28,54,20),pad('M41 24H49C64 24 58 48 41 44',null,ink,8.3),
      line('M41 24H49C64 24 58 48 41 44',aqua,4),box(9,15,34,38,5,aqua),
      oval(26,16,17,4,white),oval(26,17,13,2.6,'#955533',false),
      line('M15 24V42M18 49H34','#9aeee3',2.3),
      pad('M27 30C21 23 16 32 27 39C39 32 33 23 27 30Z',white,false)
    ]);
    picture('box', mint, [
      pad('M12 23L34 15L53 23V46L32 56L12 45Z','#be783d'),
      pad('M12 23L32 32L53 23V46L32 56L12 45Z','#e8a557'),
      pad('M32 32L53 23V46L32 56Z','#be783d'),
      pad('M5 15L25 8L34 15L12 23Z M34 15L42 8L59 15L53 23Z M12 23L32 32L24 40L5 31Z M32 32L53 23L59 31L40 40Z','#ffce79')
    ]);
    picture('fox', '#dcf5eb', [
      pad('M14 27L10 7L27 19H37L54 7L50 27L57 35L32 55L7 35Z', orange),
      pad('M16 24L14 14L23 20Z M48 24L50 14L41 20Z','#995339',false),
      pad('M7 35Q20 30 32 46Q44 30 57 35L32 55Z',cream),
      pupil(23,30),pupil(41,30),oval(32,46,5,3.3,ink,false)
    ]);
    picture('snail', mint, [
      line('M48 30L44 16M53 30L57 17',ink,2.3),
      pad('M6 49L14 39L40 39Q42 24 51 24C65 26 60 52 44 52Q18 54 6 49Z','#86cc6c'),
      dot(20,33,15.7,'#e9a44b'),line('M23 46C5 47 3 24 20 23C33 22 34 40 21 40C13 40 13 30 20 30Q25 30 22 35','#873e27',2.3),
      dot(44,15,3.8,white),dot(57,16,3.8,white),pupil(44,15),pupil(57,16),line('M49 33Q53 37 56 33',ink,1.5)
    ]);
    picture('tree', sky, [
      line('M12 55H52',stem,2.5),pad('M27 29H37L36 49L42 55H22L28 49Z','#995b35'),
      pad('M16 18Q16 6 30 7Q42 5 46 16C62 14 63 40 47 38Q41 45 32 40Q23 45 16 38C3 40 2 19 16 18Z','#6eba56'),
      line('M32 45V26M32 34L23 28M32 30L40 23','#634227',2.7),line('M18 24Q22 21 24 23M32 16Q39 15 40 18','#cce884',2.2)
    ]);
    // The word in the question gets a picture of its own. These are examples,
    // kept out of the answer grid and available for side-by-side listening.
    picture('soap', sky, [
      shade(31,52,24),box(8,28,45,22,8,'#e67fa0'),box(8,23,45,21,9,'#ffafc6'),
      oval(30,33,13,5,'#ffcad9','#c4567b',1.2),dot(47,17,8,'#cdffff',blue,1.4),
      dot(29,12,5,white,blue,1.2),dot(17,19,3,white,blue,1.2),line('M43 16Q44 13 47 13',white,2.4)
    ]);
    picture('sand',sky,[
      pad('M3 47Q14 35 20 39Q32 24 46 39Q62 42 61 53H3Z','#f6c56e','#9b652d'),
      pad('M19 23H42L39 40H22Z',red),box(17,20,27,5,1.5,gold),line('M18 19Q28 2 42 19',ink,2),
      line('M46 41L53 23','#925629',3),pad('M49 24L48 15L58 18L53 26Z',blue),
      line('M10 50H56','#bf8737'),dot(16,45,1.3,orange,false),dot(37,46,1.5,orange,false),dot(32,48,1,orange,false)
    ]);
    picture('milk',lilac,[
      shade(32,56,22),pad('M14 20L22 10H43L51 20V55H14Z',white),
      pad('M39 20L43 10L51 20V55H39Z','#9ed4fb'),box(21,6,23,6,1,blue),
      pad('M14 20H39V46H14Z',blue),pad('M26 25C23 30 16 37 26 41C36 38 31 32 26 25Z',white,false),
      line('M42 23H48M42 27H48','#5290c2')
    ]);
    picture('mouse',apricot,[
      line('M39 40C58 47 64 21 54 21C49 21 48 28 55 28','#de8091',2.7),
      oval(34,37,18,12,'#98a5bb'),dot(19,23,8,'#c3ccdd'),dot(30,24,9,'#b4bed3'),
      dot(30,24,5,'#f4a3a8',false),pad('M30 31Q17 25 7 41Q21 53 33 42','#c8d1dd'),
      pupil(18,36),dot(8,41,2.7,'#ea779c'),line('M13 43L6 49M13 40L5 37M26 49H32M41 49H45',ink,1.4)
    ]);
    picture('hill',sky,[
      dot(47,15,8,gold,'#d67b18'),pad('M4 45Q20 38 29 40Q54 32 60 38V55H4Z','#7dc485',stem),
      pad('M4 52Q25 1 47 34Q54 47 60 52V55H4Z','#70ba58',ink),line('M30 24V7',ink,2),
      pad('M30 8H44L40 13L44 17H30Z',red),pad('M30 26Q22 32 33 38Q45 47 29 55H20Q36 47 27 41Q17 35 30 26Z','#ffe0a3',false)
    ]);
    picture('hand',mint,[
      pad('M21 56V48Q18 46 13 37L7 29C5 24 11 21 15 26L20 31V14Q23 7 27 14V25V9Q31 3 34 9V24V12Q38 6 41 12V27V18Q46 13 48 19V37Q48 44 42 48V56Z','#df9a69'),
      line('M27 25V16M34 24V13M41 27V20M20 31Q28 30 31 38','#a35537',1.4),box(19,51,26,7,2,blue)
    ]);
    picture('door',apricot,[
      box(12,6,40,51,1,'#bd7758'),box(17,10,30,47,1,'#944b38'),box(21,15,22,14,1,'#aadffc'),
      line('M32 16V28M22 22H42M7 57H57'),box(22,41,20,11,1,'#b9684a'),dot(41,35,2.8,gold)
    ]);
    picture('dish',mint,[
      shade(32,47,26),pad('M5 30Q10 49 32 49Q54 49 59 30Z','#97bed4'),oval(32,30,27,13,white),
      oval(32,30,20,8,sky,blue,1.5),oval(32,32,15,5,white,false)
    ]);
    picture('feet',sky,[
      pad('M10 25Q17 17 25 24C30 30 23 34 25 45C30 58 12 58 13 44Q7 32 10 25Z','#bd7650'),
      pad('M54 25Q47 17 39 24C34 30 41 34 39 45C34 58 52 58 51 44Q57 32 54 25Z','#bd7650'),
      dot(25,14,4.5,'#bd7650'),dot(16,15,3,'#bd7650'),dot(9.5,19,2.4,'#bd7650'),
      dot(39,14,4.5,'#bd7650'),dot(48,15,3,'#bd7650'),dot(54.5,19,2.4,'#bd7650')
    ]);
    picture('fork',lilac,[
      pad('M19 8V23Q18 30 28 32L26 53Q27 61 35 57Q39 56 37 51L36 32Q45 29 45 23V8H41V22H37V8H33V22H30V8H26V22H23V8Z','#a9c2d5'),
      line('M22 26Q27 31 31 30M30 51V43',white,1.8)
    ]);
    picture('pie',pink,[
      shade(32,51,24),pad('M6 29L14 46Q31 54 51 46L58 29Z','#8296b7'),oval(32,29,26,12,'#ed9a42'),
      oval(32,27,21,10,'#bd4332'),line('M17 22L31 36M27 19L43 34M39 20L49 30M18 32L31 19M29 36L45 21M40 35L50 25','#ffcc6a',3.2),
      line('M25 12Q22 10 26 6M35 12Q32 9 36 6','#8f6a74')
    ]);
    picture('rope',sky,[
      line('M7 50Q28 54 31 32C36 5 7 9 14 30C19 45 50 47 51 27C53 5 23 9 31 32Q35 52 56 51','#70451e',7),
      line('M7 50Q28 54 31 32C36 5 7 9 14 30C19 45 50 47 51 27C53 5 23 9 31 32Q35 52 56 51','#efb047',4),
      line('M13 47L16 52M22 43L26 47M18 32L15 36M35 37L37 42M47 32L52 34M46 15L43 19M20 11L23 17M44 46L41 51','#935527',1.2)
    ]);
    picture('road',sky,[
      pad('M3 30L13 19L26 27L43 16L61 29V55H3Z','#77be6c',stem),pad('M28 28H36L56 55H8Z','#576574'),
      line('M32 30V33M32 37V42M32 48V54',gold,2.3),line('M26 36L14 52M39 36L50 52',white,1.2)
    ]);
    picture('leg',mint,[
      pad('M24 7H44L39 28L44 49L58 50Q60 56 53 57H33L27 32L21 25Z','#c0754e'),
      pad('M20 6H46L43 20H21Z',blue),pad('M31 46H43L45 49L56 50Q63 52 57 57H32Z',gold),
      pad('M5 30H15V25L24 33L15 41V36H5Z',red)
    ]);
    picture('lion',apricot,[
      pad('M32 4L39 10L49 8L52 18L60 23L56 32L60 41L51 46L47 56L38 54L32 60L25 54L16 56L13 46L5 41L8 32L5 24L13 17L16 8L25 10Z','#b75226'),
      dot(19,20,6,gold),dot(45,20,6,gold),oval(32,32,18,17,gold),
      dot(25,29,2,ink,false),dot(39,29,2,ink,false),oval(32,39,10,7,cream,false),
      pad('M27 34H37L32 39Z',ink),line('M32 39Q30 44 26 40M32 39Q35 44 38 40',ink,1.3)
    ]);
    picture('night','#202950',[
      pad('M44 8Q23 27 50 36C23 45 15 12 44 8Z','#ffe383',cream,1.2),
      pad('M4 49Q18 37 32 48Q49 41 60 51V58H4Z','#20705b',false),
      pad('M13 11L15 16L20 18L15 20L13 25L11 20L6 18L11 16ZM53 15L54 18L57 19L54 20L53 23L52 20L49 19L52 18Z',white,false),
      dot(14,33,1.5,white,false),dot(40,48,1.3,gold,false)
    ]);
    picture('nap',lilac,[
      box(6,25,52,26,9,white),oval(28,31,15,14,'#cb8253'),
      pad('M13 30Q11 13 30 15Q44 16 44 30L34 23Q21 29 13 30Z','#5f3626'),
      line('M19 32Q22 35 25 32M31 32Q34 35 37 32M25 39Q28 41 31 39',ink,1.45),
      pad('M5 45Q22 38 35 43Q49 45 59 37V54H5Z',blue),
      line('M43 14H48L43 20H48M50 6H57L50 13H57','#51518a',1.7)
    ]);
    picture('top',sky,[
      shade(32,55,16),box(28,9,8,15,2,gold),pad('M13 28Q32 6 51 28L32 53Z',red),
      pad('M13 28Q32 32 51 28L46 35Q31 39 18 35Z',gold),pad('M21 39Q32 41 43 39L32 52Z',blue),
      line('M10 21Q0 26 10 35M55 22Q64 28 55 33','#4274ad',2.4)
    ]);
    picture('toy',pink,[
      dot(14,19,9,'#ac653c'),dot(50,19,9,'#ac653c'),oval(32,43,14,15,'#c88646'),
      oval(15,40,8,6,'#c88646'),oval(49,40,8,6,'#c88646'),dot(19,53,7,'#dea66f'),dot(45,53,7,'#dea66f'),
      oval(32,23,19,16,'#dea66f'),oval(32,29,9,7,cream,false),pupil(25,21),pupil(39,21),oval(32,26,3.5,2.3,ink,false),
      pad('M32 41L23 37V46L32 43L41 46V37Z',red)
    ]);
    picture('gate',mint,[
      box(10,24,44,7,1,'#bd7848'),box(10,42,44,7,1,'#bd7848'),
      pad('M16 53V20L21 14L26 20V53ZM28 53V20L33 14L38 20V53ZM40 53V20L45 14L50 20V53Z','#f5bb75'),
      pad('M5 56V13L9 8L14 13V56ZM51 56V13L55 8L60 13V56Z','#a46740'),
      line('M14 48L48 24','#71472c',4),dot(44,34,3,gold)
    ]);
    picture('gum',sky,[
      pad('M7 29L36 16L46 30L17 45Z','#f377aa'),pad('M7 29L13 20L38 9L36 16ZM17 45L46 30V36L17 51Z',white),
      box(29,35,25,8,2,'#ffbad0'),box(29,45,25,8,2,'#ffbad0'),
      dot(49,18,10,'#fb9ac6'),line('M44 17Q44 12 49 12',white,2.2)
    ]);
    picture('wig',pink,[
      box(23,31,18,20,5,'#b8cdd4'),box(15,48,34,7,2,white),
      pad('M9 41C1 33 9 25 9 22C8 12 20 8 27 10Q33 4 41 10C55 9 60 21 55 30Q64 49 42 44L42 29Q35 31 28 21Q26 28 21 29V44Q11 48 9 41Z','#864635'),
      line('M18 17Q11 21 15 28Q12 34 16 39M32 14Q36 23 45 21M47 18Q54 22 48 29Q54 35 49 40','#d98a56',2.1)
    ]);
    picture('water',sky,[
      pad('M32 6C28 16 12 30 12 40C12 62 52 62 52 40C52 30 36 16 32 6Z','#389bec'),
      line('M22 33Q14 45 27 49',white,3.3),dot(26,27,1.7,white,false),
      line('M5 54Q9 51 14 54M50 54Q55 51 59 54',blue,2.2)
    ]);
    picture('vine',mint,[
      line('M32 56Q44 42 29 32Q19 22 32 8M36 44L45 38M28 30L20 26M26 23L37 18','#397d43',3.6),
      pad('M37 19Q32 6 55 7Q54 25 37 19ZM25 28Q9 33 7 13Q22 11 25 28ZM42 39Q39 28 58 25Q58 43 42 39ZM32 47Q23 55 11 40Q22 33 32 47Z','#66b759'),
      line('M14 20L24 27M38 18L48 12M42 38L52 32','#3c754a',1.4)
    ]);
    picture('vet',lilac,[
      pad('M7 56L11 38Q31 26 49 38L54 56Z',white),dot(28,21,13,'#bb7853'),
      pad('M15 20Q13 5 29 6Q43 5 41 20L32 14Q25 19 15 20Z','#4a3026'),
      pupil(23,22),pupil(33,22),line('M24 28Q28 31 32 28M18 35Q17 50 27 47Q38 49 36 34M27 47V52',ink,1.4),
      dot(27,53,2.8,blue),pad('M36 49V32L43 38H51L58 32V49Q49 61 36 49Z',orange),
      dot(42,45,1.5,ink,false),dot(52,45,1.5,ink,false),line('M46 49H48',ink,2)
    ]);
    picture('shoe',sky,[
      shade(32,52,26),pad('M7 26L15 27L22 19L33 29Q40 35 54 36Q61 38 58 47H6Z',blue),
      pad('M6 44Q30 47 59 44L58 51H6Z',white),pad('M42 44Q43 31 56 37L59 44Z',cream),
      line('M23 28L19 33M28 31L24 36M33 34L29 39',white,2.6),line('M11 31V39',gold,3)
    ]);
    picture('shop',apricot,[
      box(10,22,44,34,1,cream),box(15,32,15,15,1,sky),box(35,31,13,25,1,blue),
      pad('M6 22L12 10H52L58 22Q54 30 48 24Q43 30 38 24Q32 31 26 24Q20 30 16 24Q10 30 6 22Z',white),
      pad('M7 22L13 11H20L16 23Q11 28 7 22ZM26 23L28 11H36L38 23Q32 29 26 23ZM48 23L44 11H51L57 22Q54 28 48 23Z',red,false),
      line('M5 56H59M22 32V47'),dot(39,44,1.5,white,false)
    ]);
    picture('chair',lilac,[
      box(15,7,32,22,5,orange),line('M18 27V54M45 27V54M22 40L20 57M49 40L52 57',ink,3),
      pad('M16 32H46L54 39V44H12V39Z',gold),line('M12 39H53M22 13H40',ink,2)
    ]);
    picture('chin',sky,[
      pad('M13 7H45V21Q42 44 29 44Q16 44 13 21Z','#dda077'),pupil(21,16),pupil(36,16),
      line('M29 19L26 24H30M23 30Q29 34 35 30M23 39Q29 42 35 39','#7c472e',1.8),
      pad('M39 54L31 46L40 38V43H57V50H39Z',red)
    ]);
    picture('jam',apricot,[
      shade(32,55,20),box(14,13,36,40,7,'#e5f6ff'),box(17,22,30,29,5,'#cb2459',false),box(13,8,38,10,2,red),
      line('M19 10V15M24 10V15M29 10V15M34 10V15M39 10V15M44 10V15',cream,1.4),
      box(15,27,34,18,2,cream,'#883951',1),pad('M25 34Q32 28 39 34Q32 50 25 34Z',red,ink,1.3),line('M28 31L33 33L36 30',stem,2.7)
    ]);
    picture('jump',mint,[
      shade(31,57,14),dot(32,12,7,'#b9734b'),line('M24 26L12 13M40 26L52 13M28 36L19 46L8 40M36 36L45 46L56 40','#8d5233',5),
      pad('M23 23Q31 17 41 23L39 39H25Z',blue),line('M24 38H40',ink,4),
      line('M7 36L6 43M57 36L58 43',red,4),line('M15 31V23M11 27L15 23L19 27M49 31V23M45 27L49 23L53 27',stem,2)
    ]);
    picture('seed',apricot,[
      pad('M6 49Q19 39 31 47Q44 42 58 49V56H6Z','#985739','#6c4129'),
      pad('M14 43Q8 19 34 14C37 37 24 46 14 43Z','#d28d4d'),
      pad('M33 44Q23 33 48 26C51 40 44 47 33 44Z','#a56737'),
      line('M17 38Q21 27 28 23M35 41L45 31','#ffe0b0',2),
      line('M44 15Q38 11 43 7Q49 6 51 16Q42 20 44 15',stem,2)
    ]);
    picture('bird',sky,[
      line('M11 52Q37 53 54 46','#905533',4),line('M32 43V51M39 42L42 49','#bf651d',2.5),
      pad('M16 35L5 26L8 40L18 42C27 54 48 43 49 26C52 6 28 7 27 24Z',blue),
      pad('M48 19L59 25L48 28Z',gold),pad('M18 32Q32 20 36 39Q26 47 18 32Z',aqua),pupil(41,20),line('M38 14L34 9M35 16L29 13',ink,1.6)
    ]);
    picture('book',mint,[
      pad('M6 18Q22 12 32 22Q42 12 58 18V53Q42 47 32 55Q22 47 6 53Z',red),
      pad('M8 12Q22 7 32 16Q43 7 56 12V47Q42 43 32 51Q22 43 8 47Z',cream),line('M32 16V51'),
      line('M13 19Q19 17 27 21M13 25Q19 23 27 27M13 31Q19 29 27 33M37 21Q42 18 51 19M37 27Q42 24 51 25M37 33Q42 30 51 31','#7d96b2',1.5),
      pad('M43 11V24L46 20L49 23V11Z',red,ink,1)
    ]);
    picture('five',lilac,[
      line('M46 12H22L20 30Q47 20 47 41Q45 59 18 49',ink,12),
      line('M46 12H22L20 30Q47 20 47 41Q45 59 18 49',gold,8)
    ]);
    picture('cap',sky,[
      shade(32,48,26),pad('M10 37Q8 12 31 12Q50 12 52 38Z',red),pad('M29 13Q38 20 36 35H52Q50 13 29 13Z','#c43841'),
      pad('M12 35Q28 33 48 35L58 42Q59 50 40 46L6 41Q3 38 12 35Z',blue),
      oval(30,12,4,2,ink),dot(21,25,5,cream),line('M21 17Q16 21 15 30','#fc9382',1.4)
    ]);
    picture('mud',mint,[
      pad('M6 40Q4 30 18 31Q24 19 36 29Q60 24 54 37C66 45 47 51 40 47C35 57 14 52 15 46Q3 48 6 40Z','#8e542e'),
      line('M12 39Q18 37 25 40M34 34Q47 31 49 36M28 47Q34 44 39 45','#cf9763',2.5),
      dot(14,23,4,'#854523'),dot(52,19,3,'#854523'),pad('M24 18Q16 13 17 7Q28 8 24 18Z','#995832')
    ]);
    picture('pin',lilac,[
      pad('M7 57L29 28L36 34Z','#b8cfdb'),pad('M22 28L39 15L50 24L37 43Q37 31 22 28Z',blue),
      oval(44,19,11,11,red),line('M40 16Q42 12 46 13',cream,2.5),
      line('M21 27L37 43',ink,3),line('M32 26L38 21','#8ccff6',1.8)
    ]);
    picture('pot',apricot,[
      shade(32,52,23),box(4,28,56,6,3,'#607088'),pad('M11 26H53L50 46Q49 51 45 51H19Q14 51 14 46Z',red),
      box(26,13,12,6,3,'#607088'),pad('M10 25Q14 17 32 17Q50 17 54 25Z','#b7cfdb'),
      line('M10 25H54M17 33L19 44',ink,2.6),line('M20 11L22 6M43 11L41 6','#886d69',2)
    ]);
    picture('dig',mint,[
      pad('M4 46Q13 42 20 49L29 50Q40 42 47 48L60 45V57H4Z','#c28850',ink),
      pad('M16 31L31 40Q25 53 13 49Q8 43 16 31Z','#b8cadb'),
      line('M23 39L43 14',ink,6),line('M23 39L43 14','#ca8044',3),
      pad('M39 11L43 6L55 14L51 19Q45 23 39 11Z',red),
      line('M42 11L50 16',white,2),dot(40,40,3,'#89502d'),dot(50,33,2,'#89502d')
    ]);
    picture('bun',sky,[
      shade(32,49,25),pad('M7 37C3 11 57 5 57 37Q57 49 32 49Q7 49 7 37Z','#ef9c42'),
      pad('M7 36Q29 42 57 36Q56 48 32 49Q7 49 7 36Z','#fbd891'),line('M19 27Q20 23 23 22M29 28L33 20M39 28L44 22',cream,2.5)
    ]);
    picture('red',sky,[
      pad('M7 18H45V41Q45 51 26 51Q7 51 7 41Z','#bbd4e3'),oval(26,18,19,7,'#ec2537'),
      pad('M8 18Q10 22 18 22V35Q19 41 23 35V23H28V30Q33 37 35 30L36 22Q41 20 45 18L45 42Q40 48 25 47Q10 47 8 42Z','#ee2434',false),
      line('M49 32L55 13',ink,6),line('M49 32L55 13','#de9241',3),
      pad('M45 28L55 31L51 48L41 45Z','#f12236'),dot(49,54,3,'#ea2537',false)
    ]);
    picture('bag',apricot,[
      shade(32,55,22),pad('M11 20H49L55 54H8Z','#f3b84f'),pad('M43 20H49L55 54H45Z','#c17437'),
      line('M21 25V16Q21 8 29 8Q37 8 37 16V25',ink,3),dot(21,25,2,'#784124'),dot(37,25,2,'#784124'),
      pad('M21 32Q28 28 33 36Q38 29 41 37Q40 41 33 46Q23 41 21 32Z',red,false)
    ]);
    picture('lip',pink,[
      pad('M6 28Q16 15 23 15Q27 14 32 19Q37 14 41 15Q48 15 58 28Q50 42 32 42Q14 42 6 28Z','#ee6d76'),
      pad('M9 28Q25 23 32 26Q39 23 55 28Q31 34 9 28Z',white,ink,1.5),line('M22 36Q31 40 41 36','#ffc7bc',2.3),
      pad('M29 58V51H24L32 43L40 51H35V58Z',blue)
    ]);
    picture('sit',mint,[
      line('M15 17V52M15 41H41V54','#935832',4),dot(28,11,7,'#754935'),
      pad('M22 22Q30 15 34 23L32 36H20Z',gold),line('M22 36H44L46 54',ink,7),
      line('M46 54H55',red,5),line('M29 24L37 32H47','#754935',4)
    ]);
    picture('coat',sky,[
      pad('M20 12L27 7H37L44 12L56 17L60 42L50 45L44 28L47 56H17L20 28L14 45L4 42L8 17Z',blue),
      pad('M20 12L26 7L32 16L38 7L44 12L38 24L32 17L26 24Z',gold),
      line('M32 18V55M21 39H28M36 39H43',ink,2.2),line('M7 38L14 40M51 40L57 38',white,2.4)
    ]);
    picture('float',sky,[
      pad('M5 34H59V55H5Z','#93e2fb',false),line('M4 34Q10 30 17 34M47 34Q54 30 60 34M6 46Q12 42 20 46Q28 50 37 46Q42 43 51 47',blue,2.6),
      oval(32,31,20,9,red),oval(32,29,10,4,sky),line('M17 28L22 30M42 31L48 34M28 35L29 39M36 23L37 26',white,3.5)
    ]);
    picture('well',mint,[
      pad('M9 37H55V52Q34 60 9 52Z','#a9b8c6'),line('M10 45Q35 52 54 45M22 39V47M40 39V47M31 49V56'),
      oval(32,37,23,6,cream),oval(32,37,17,3,blue),line('M15 19V36M49 19V36','#805134',4),
      line('M16 25H53M31 25V34',ink,2),pad('M6 19L32 6L58 19Z',red),box(26,29,11,8,1,'#b66e3c')
    ]);
    picture('tell',sky,[
      pad('M5 56Q5 43 18 41Q32 43 32 56Z',orange),dot(19,33,10,'#ad663d'),pupil(23,31),oval(25,37,2,1,ink,false),
      pad('M35 56Q36 44 47 44Q60 44 60 56Z',blue),dot(47,35,9,'#f0bc8a'),pupil(42,33),
      pad('M25 8H53Q58 8 58 13V18Q58 23 53 23H36L28 28L29 23H25Q21 23 21 19V12Q21 8 25 8Z',white),
      pupil(31,15),pupil(39,15),pupil(47,15)
    ]);
    picture('bee',sky,[
      oval(23,20,10,12,white),oval(38,18,9,12,white),pad('M12 33L5 37L13 41Z',ink),
      oval(30,37,19,13,gold),line('M20 28Q15 36 20 45M30 26Q25 36 30 48',ink,4),
      line('M42 26Q39 17 36 17M48 24Q54 16 58 19',ink,1.5),dot(46,34,11,gold),
      pupil(42,32),pupil(50,32),line('M43 38Q46 41 49 38',ink,1.4)
    ]);
    picture('light','#243153',[
      pad('M25 44Q25 39 20 35C3 10 59 3 47 32Q40 42 39 44Z','#ffe275','#fff3bc'),
      line('M29 43L26 28L32 33L38 28L35 43','#b27127',1.7),
      box(24,43,16,12,3,'#bcd7ef'),line('M26 47H38M26 51H38'),line('M9 26H4M60 26H55M16 12L12 8M48 12L52 8M32 8V4',gold,2.6)
    ]);
    picture('lake',sky,[
      pad('M3 31L18 12L29 24L39 13L61 31V55H3Z','#83bb69',stem),
      pad('M6 37Q19 27 47 32Q59 35 54 41Q38 41 40 48Q16 56 8 44Q15 39 6 37Z',blue,'#24649c'),
      line('M16 37H33M22 44H34M38 36H46',sky,1.8),dot(49,12,6,gold,'#eea10e')
    ]);
    picture('tail',apricot,[
      pad('M25 48C48 56 48 41 44 25C39 12 46 6 53 11',null,ink,9),
      line('M25 48C48 56 48 41 44 25C39 12 46 6 53 11',orange,5),
      oval(20,40,12,14,orange),pad('M8 22L7 11L15 16H23L32 11L30 25Q22 35 10 26Z',orange),line('M15 43H20M15 37H23M42 22H47',ink,2),
      pad('M59 30H55V25L48 33L55 40V35H59Z',red)
    ]);
    picture('lock',lilac,[
      pad('M18 30V21C18 2 46 2 46 21V30H39V21C39 11 25 11 25 21V30Z','#abc1dc'),
      box(12,26,40,30,5,gold),dot(32,37,4,ink),pad('M31 37L28 48H36L33 37Z',ink),line('M18 31H24',cream,2.5)
    ]);
    picture('wet',sky,[
      pad('M6 27Q9 4 32 8Q55 4 58 28Z','#86a8c7'),dot(21,21,12,'#86a8c7',false),dot(38,21,12,'#86a8c7',false),
      line('M15 33L12 38M29 33L26 38M44 33L41 38M53 33L50 38M23 40L20 45M36 40L33 45',blue,3),
      oval(32,51,25,6,'#83d7fb',blue),line('M17 50H29M36 53H48',white,2)
    ]);
    picture('get',mint,[
      pad('M5 41L20 35Q28 34 37 40L52 34Q57 33 58 38L37 51L23 52L6 56Z','#bb704a'),
      pad('M5 39L16 36L20 53L5 57Z',blue),box(23,12,23,20,2,red),box(20,10,29,6,1,gold),line('M34 11V31',gold,4),
      line('M21 41L34 44L42 41','#783829',1.5)
    ]);
    picture('hug',pink,[
      pad('M9 55Q8 31 24 31Q44 33 40 55Z',blue),pad('M25 55Q23 31 42 31Q58 34 55 55Z',orange),
      dot(21,23,12,'#8d5035'),dot(43,23,12,'#efbb85'),
      line('M23 22Q25 24 27 22M37 22Q39 24 41 22',ink,1.4),
      line('M49 38Q34 48 19 42',ink,8),line('M49 38Q34 48 19 42','#f9c68f',5),
      line('M14 35Q27 45 45 36',ink,8),line('M14 35Q27 45 45 36','#995c3d',5)
    ]);
    picture('train',sky,[
      box(9,10,20,28,2,red),box(6,8,26,6,2,blue),box(14,18,10,11,1,white),box(40,15,8,13,1,ink),
      box(37,12,14,6,1,gold),box(26,24,27,16,3,blue),box(6,37,50,7,1,gold),
      dot(18,45,9,'#57708e'),dot(37,46,7,'#57708e'),dot(50,46,6,'#57708e'),
      line('M18 45L37 46H50',white,2.5),line('M4 55H60',ink,2.2)
    ]);
    picture('king',lilac,[
      pad('M9 57Q11 39 32 38Q55 39 55 57Z','#7855b0'),oval(32,32,15,16,'#ac6c43'),
      pad('M16 22L12 7L24 15L32 5L40 15L52 7L48 23Z',gold),dot(32,16,2.5,red),pupil(26,31),pupil(38,31),
      pad('M17 34Q23 37 32 35Q40 37 47 34Q46 48 32 52Q17 47 17 34Z','#50372c'),
      line('M27 40Q32 43 37 40',white,1.4),dot(32,55,3,gold)
    ]);
    picture('tap',sky,[
      box(9,19,14,38,2,'#7892a7'),box(6,51,20,6,2,'#abc4d5'),
      pad('M17 23V13H38Q54 13 54 31H42Q43 24 37 23Z','#c2d5e1'),
      line('M17 13V7M8 7H26',ink,4),box(42,29,13,6,1,blue),
      pad('M48 39C44 46 38 52 48 55C58 52 52 46 48 39Z',blue)
    ]);
    picture('sad',lilac,[
      dot(32,32,23,gold),dot(23,28,2.5,ink,false),dot(41,28,2.5,ink,false),
      line('M18 22L25 19M39 19L46 22M23 45Q32 36 41 45',ink,2.3),
      pad('M44 31Q36 41 44 42Q52 41 44 31Z',blue,'#205686',1)
    ]);
    picture('big',sky,[
      dot(22,32,18,red),dot(51,44,6,blue),line('M7 54H58',ink,2),
      line('M14 26Q17 21 22 21M49 43Q50 41 52 41',cream,1.9),
      pad('M58 18H50V13L41 21L50 29V24H58Z',gold)
    ]);
    picture('hop',mint,[
      shade(36,55,16),oval(29,34,14,10,white),oval(40,15,4,10,white),oval(49,16,4,10,white),
      dot(45,27,10,white),pupil(49,25),dot(55,29,1.8,'#fb889b'),dot(14,30,5,cream),
      line('M29 39L23 44L34 45M40 37L49 39',ink,4),line('M7 49L14 44M10 53L17 48',stem,2)
    ]);
    picture('run',apricot,[
      shade(35,57,17),dot(41,12,7,'#a26042'),
      line('M32 23L20 21L13 29M40 27L47 32L56 25M29 38L23 45L10 40M32 37L45 43L38 54','#925138',4),
      pad('M35 18L44 23L33 40L22 34Z',blue),line('M12 36L8 44M37 54L46 54',red,4),
      line('M7 16H22M9 21H14M10 48H17',blue,1.8)
    ]);
    picture('hen',mint,[
      line('M28 43V53L23 55M39 43V53L44 55','#be6919',2.3),
      pad('M20 28L6 18L9 36Q16 51 39 46Q50 44 50 23L36 21Z',cream),
      pad('M33 16Q28 7 38 10Q45 3 48 11Q58 10 51 20Z',red),
      oval(43,23,11,10,cream),pad('M53 21L60 25L53 28Z',orange),pupil(47,21),
      pad('M15 31Q27 26 36 35Q31 47 15 31Z','#e8c9a5')
    ]);
    picture('pet',lilac,[
      pad('M13 29Q9 4 23 14L32 20L42 12Q55 5 53 29Z','#6f4837'),
      oval(32,32,19,17,'#d69351'),pupil(24,28),pupil(40,28),oval(32,37,10,7,cream,false),
      oval(32,34,4,3,ink,false),line('M32 37V41',ink,1.5),box(18,46,28,6,3,red),
      dot(32,54,5,gold),pad('M32 54C25 48 31 45 32 48C35 45 40 48 32 54Z',red,false)
    ]);
    // Word anchors for the Sound Wall and for guided letter feedback.
    picture('bat',sky,[
      shade(32,55,24),
      pad('M10 50L39 11Q47 2 54 9Q61 16 51 24L15 53Z','#db8a39'),
      line('M46 11L31 30','#ffda8e',3),line('M22 36L28 42M25 32L32 39','#98571b',1.5),
      pad('M9 48L18 37L25 44L14 54Z','#315489'),line('M8 48L16 56',ink,5),
      dot(47,45,10,white),line('M41 38Q51 43 43 53M51 37Q46 44 56 47',red,1.5)
    ]);
    picture('igloo',sky,[
      pad('M2 44Q16 36 31 43Q50 37 62 45V59H2Z',white,false),
      pad('M5 46Q5 13 28 13Q52 13 52 46Z','#e6f9ff'),
      line('M12 21H44M8 30H49M6 38H49M24 14V21M16 21V30M33 21V30M12 30V38M25 30V38M17 38V46','#76adce',1.8),
      pad('M28 49V41Q28 28 42 28H47Q59 28 59 43V51H43Z','#bbdded'),
      pad('M36 51V42Q36 29 47 29Q58 29 58 42V51Z',white),
      pad('M41 51V42Q41 35 47 35Q53 35 53 42V51Z','#254b75'),
      line('M7 10H15M11 6V14M46 10H52M49 7V13',white,2.6)
    ]);
    picture('otter',sky,[
      pad('M4 47Q17 44 32 48Q45 40 61 48V58H4Z','#91daf2',false),
      pad('M25 48Q34 64 56 43Q58 38 54 40L39 44Z','#83482d'),
      oval(31,37,13,18,'#a36136'),oval(31,39,9,13,'#f7d5a5',false),
      dot(19,15,5,'#96502f'),dot(43,15,5,'#96502f'),oval(31,21,15,12,'#bb7945'),
      pupil(25,19),pupil(37,19),oval(31,25,9,6,cream,false),oval(31,23,3.6,2.1,ink,false),
      line('M31 24V27M29 27Q31 29 33 27M21 23L11 21M21 26L10 28M41 23L51 21M41 26L52 28',ink,1.25),
      pad('M31 45L24 39Q22 32 31 32Q40 32 38 39Z','#fa9d8f'),
      oval(22,38,4,6,'#995833'),oval(40,38,4,6,'#995833'),
      line('M5 51Q12 48 19 52T34 52T50 52T61 52','#367bb0',2.4)
    ]);
    picture('umbrella',sky,[
      line('M31 6V47Q31 60 43 54Q46 52 46 47',ink,4),
      line('M31 39V48Q31 60 43 54Q46 52 46 47',orange,2),
      pad('M5 32Q7 12 31 10Q54 12 59 32Q49 24 42 32Q32 24 21 32Q14 24 5 32Z',red),
      pad('M21 32Q21 17 31 10Q42 17 42 32Q32 24 21 32Z',gold),
      line('M12 38L9 44M23 40L20 46M55 38L52 44M13 7L11 12M49 7L47 12',blue,2.5)
    ]);
    picture('yarn',apricot,[
      shade(30,53,22),line('M27 49Q46 55 49 49C60 34 63 56 53 56','#973456',4),
      dot(28,30,21,'#e05a89'),line('M24 10Q42 17 49 33M16 13Q40 21 47 39M12 17Q33 23 44 44M10 23Q27 28 39 48','#943357',2),
      line('M7 33Q26 34 40 13M9 40Q30 38 44 17M13 45Q31 44 47 21M19 49Q32 47 48 29','#ffd0df',2.75),
      line('M13 43Q23 33 22 20M17 46Q30 36 29 23','#85274e',1.6)
    ]);
    picture('zip',mint,[
      pad('M8 6H16L29 27H35L48 6H56V58H8Z',blue),
      line('M15 6L29 27V57M49 6L35 27V57',ink,5),
      line('M16 10L20 8M20 16L24 14M24 22L28 20M44 8L48 10M40 14L44 16M36 20L40 22M27 41H36M29 46H38M27 51H36M29 56H38',white,2.4),
      box(24,23,16,13,4,'#dce8ef'),box(28,27,8,18,3,gold),box(30,36,4,6,1,'#555e6a',false)
    ]);
    picture('quilt',lilac,[
      box(8,7,48,51,3,'#314477'),box(11,10,42,42,1,cream,false),
      pad('M11 10H32L11 31ZM53 10V31L32 10ZM11 31L32 52H11ZM53 31V52H32Z',aqua,false),
      pad('M11 31L32 10L53 31L32 52Z',red,ink,1.2),
      pad('M22 21L32 21L42 21V41H22Z',cream,ink,1.2),pad('M32 21L42 31L32 41L22 31Z',gold,ink,1.2),
      line('M13 55H17M21 55H25M29 55H33M37 55H41M45 55H49',white,1.3)
    ]);
    picture('octopus',sky,[
      pad('M12 30Q9 5 32 5Q55 5 52 30Q51 38 45 39Q56 49 58 36Q66 53 49 50Q57 60 44 55Q40 55 38 48Q40 62 32 58Q27 64 25 48Q17 62 11 54Q8 51 14 48Q2 50 5 37Q10 47 19 38Q14 36 12 30Z','#ef7c87'),
      line('M11 50Q17 50 22 42M25 49V43M32 58V47M38 48L37 44M49 50L42 42','#972b54',1.75),
      dot(23,26,5,white),dot(41,26,5,white),pupil(24,26),pupil(40,26),
      line('M28 33Q32 38 36 33',ink,2),line('M19 16Q21 12 26 12','#ffd6db',3),
      dot(16,34,2,'#cd3d65',false),dot(47,34,2,'#cd3d65',false),
      dot(6,16,2.5,white,blue,1.2),dot(56,9,3.5,white,blue,1.2)
    ]);
    picture('star',lilac,[
      pad('M32 5L40 23L60 25L45 38L49 57L32 47L15 57L19 38L4 25L24 23Z',gold),
      pad('M32 12L32 33L11 28L26 26Z','#ffea88',false),
      pad('M32 33L45 51L32 43L19 51Z','#ef8b2b',false)
    ]);
    picture('coin',sky,[
      shade(33,55,21),dot(34,32,23,'#cb7b1d'),dot(30,30,22,gold),
      dot(30,30,17,'#ffdf76','#c67d10',1.5),
      pad('M30 18L34 26L43 27L36 33L38 42L30 37L22 42L24 33L17 27L26 26Z','#e69312','#99600b',1.5),
      line('M13 24Q15 16 24 13M49 7V17M44 12H54',white,2.7)
    ]);
    picture('flute',mint,[
      pad('M5 51L51 5L59 13L13 59Z','#acc7d8'),
      line('M10 50L51 9',white,2.7),
      line('M10 46L18 54M37 19L45 27M47 9L55 17',ink,1.8),
      dot(47,17,3.2,ink,false),dot(18,46,3.1,white),dot(24,40,3.1,white),dot(30,34,3.1,white),dot(36,28,3.1,white),
      line('M44 43V34L55 32V41',ink,2.4),oval(41,44,4,3,ink,false),oval(52,42,4,3,ink,false)
    ]);
    picture('chip',apricot,[
      shade(32,50,23),pad('M8 43Q13 19 27 30Q41 41 54 30Q57 43 46 49Q26 55 8 43Z','#eba82b'),
      pad('M7 38C14 31 17 7 31 13Q42 13 43 24Q43 36 57 26C56 44 23 52 7 38Z','#ffd35b'),
      line('M16 37Q24 16 30 19M25 38Q31 31 32 25M32 40L37 35','#df9024',2.3),
      dot(19,29,1.5,cream,false),dot(35,19,1.6,cream,false),dot(47,38,1.6,cream,false)
    ]);
    picture('thin',sky,[
      pad('M8 52V21L14 9L20 21V52Z','#bbd0db'),
      pad('M8 21L14 9L20 21Z','#f8c183'),pad('M12 13L14 9L16 13Z',ink,false),box(8,49,12,7,2,'#ed8d93'),
      pad('M42 54V20L45 9L48 20V54Z',gold),pad('M42 20L45 9L48 20Z','#d5864f'),box(42,49,6,7,1,red),
      line('M25 33H38M32 28L38 33L32 38M61 33H52M57 28L52 33L57 38','#a52336',3)
    ]);
    picture('edge',mint,[
      pad('M6 30L38 17L58 29L26 44Z','#edb87d'),
      pad('M6 30L26 44V52L6 39Z','#af6c37'),pad('M26 44L58 29V36L26 52Z','#cc844a'),
      line('M27 43L57 29','#a82137',4),
      line('M25 7L39 30M28 27L39 30L41 19','#a82137',3.8)
    ]);

    // Additional word models. These appear with a worked example after
    // help has begun, so a picture cannot give away a spelling on entry.
    picture('basket', mint, [
      shade(32,55,22),line('M13 32C13 1 51 1 51 32',ink,7),line('M13 32C13 1 51 1 51 32','#d8954c',3.5),
      pad('M7 30H57L51 49Q50 54 45 54H19Q14 54 13 49Z','#edaf64'),
      line('M10 36H54M12 43H52M15 50H49M18 31L22 53M27 31L28 53M37 31L36 53M46 31L42 53','#9b5428',1.7),
      box(5,24,54,7,3,'#f9ce8a'),line('M10 27H30',cream,2.5)
    ]);
    picture('pancake', sky, [
      oval(32,47,28,9,white),oval(32,45,24,7,'#c6e4f4',false),
      pad('M11 26V40C11 54 53 54 53 40V26Z','#d68634'),
      line('M11 37C11 49 53 49 53 37M11 31C11 43 53 43 53 31','#8c461c',2),
      oval(32,25,21,10,'#f6be65'),
      pad('M19 26Q18 19 28 20Q38 17 46 25L42 29V40Q39 45 36 39V32Q31 26 29 33V36Q27 40 24 36L24 29Z','#a65520',false),
      pad('M24 20L32 16L40 20V24L32 28L24 24Z',gold),pad('M24 20L32 16L40 20L32 24Z','#ffe996',false)
    ]);
    picture('tiger', apricot, [
      dot(14,17,9,orange),dot(50,17,9,orange),dot(14,17,5,pink),dot(50,17,5,pink),
      pad('M7 35C4 4 60 4 57 35Q63 51 44 54Q32 62 20 54Q1 51 7 35Z',orange),
      pad('M18 16L26 23L23 13M29 11L32 25L35 11M41 13L38 23L46 16M7 30L17 35L6 35M58 30L47 35L58 35M8 41L17 41L10 46M54 46L47 41H56',ink,false),
      pupil(22,31),pupil(42,31),oval(32,44,14,10,cream,false),
      pad('M27 37Q32 34 37 37L32 42Z','#71392b'),line('M32 41Q28 49 24 44M32 41Q36 49 40 44'),
      line('M5 48L17 44M59 48L47 44',ink,1.2)
    ]);
    picture('peg', sky, [
      line('M2 25Q32 30 62 25','#38556b',1.7),
      pad('M21 28H41L38 43L50 45C59 48 54 60 46 59L29 56Q18 55 19 45Z',red),
      pad('M43 44L50 45C59 48 54 60 46 59L40 58Z',cream),
      box(19,26,24,7,2,cream),
      pad('M22 5L28 4L32 17L36 4L42 5L36 20L37 31L33 32L32 25L31 32L27 31L28 20Z','#f2bc6a'),
      line('M26 8L29 17M38 8L35 17','#b96b29',1.5),
      dot(32,20,4,'#b5d0d9'),dot(32,20,1.5,ink,false),
      line('M9 11L22 16M17 10L22 16L14 18','#ae263a',2.8)
    ]);
    picture('cub', mint, [
      shade(32,56,19),dot(17,17,10,'#a56a3b'),dot(47,17,10,'#a56a3b'),
      dot(17,17,5,'#f6bf93',false),dot(47,17,5,'#f6bf93',false),
      oval(32,35,24,21,'#bd8046'),oval(32,43,13,10,'#ffe3c0',false),
      pupil(22,32),pupil(42,32),oval(32,39,5,3,ink,false),
      line('M27 44Q29 48 32 43Q35 48 37 44M32 40V43',ink,1.5),
      dot(15,39,3,'#faac87',false),dot(49,39,3,'#faac87',false)
    ]);
    picture('path', sky, [
      dot(45,13,7,gold,false),pad('M3 33Q13 18 33 29Q49 21 61 35V54H3Z','#97ce85',false),
      pad('M37 26Q23 30 32 33C60 41 43 45 48 59H12Q12 48 29 43C49 38 9 37 32 26Z','#f1c98d','#88552f',1.3),
      line('M13 24V40',ink,3),oval(13,21,8,11,stem),line('M54 29V42',ink,2.6),oval(54,29,5,7,'#55a966'),
      line('M6 48L9 51L12 46M51 50L55 54L58 48',stem,2)
    ]);
    picture('whale', sky, [
      pad('M5 36C8 14 41 19 44 36Q49 37 52 30Q44 29 44 22Q53 20 55 26Q55 17 61 18Q63 29 56 32Q55 54 27 54Q5 54 5 36Z',blue),
      pad('M7 43Q17 49 35 46Q35 53 24 53Q12 52 7 43Z',cream,false),
      pad('M29 39Q31 54 41 47Q37 45 38 41','#3480c7'),
      pupil(15,34),line('M6 40Q11 44 19 39',ink,1.9),
      line('M26 19Q23 8 17 12M28 18Q30 5 35 9M27 15V6','#1478a9',2.8),dot(13,15,1.8,aqua,false)
    ]);
    picture('plant', apricot, [
      shade(32,57,17),line('M31 40Q34 27 32 11',stem,3.2),
      pad('M32 26C19 28 9 22 8 10Q30 5 32 26Z','#77c278'),
      line('M15 14L31 25',stem,1.8),pad('M33 33Q33 14 55 15Q56 31 33 33Z','#62ba77'),line('M34 32L49 21',stem,2),
      pad('M32 16Q28 4 43 4Q45 15 32 16Z',stem),
      pad('M16 37H48L44 55H20Z','#e77b4d'),box(13,34,38,7,2,'#ffab6e'),
      line('M23 44L24 52','#ffcf96',2.5)
    ]);
    picture('strap', mint, [
      box(12,28,42,27,6,'#aab6ce'),box(17,35,32,15,3,'#d1d8e6'),line('M30 36V48M36 36V48','#8298b4',1.5),
      pad('M10 32C10 -2 58 -2 57 32H50C50 8 17 8 17 32Z',orange),
      line('M17 23L23 26M16 27L22 30',ink,1.7),
      box(10,27,9,8,2,gold),box(49,27,9,8,2,gold),
      line('M35 26V16M30 21L35 15L40 21','#b92e39',3)
    ]);
    picture('bench', sky, [
      oval(32,52,27,5,'#b5d7c7',false),
      box(12,14,4,38,1,'#45767e'),box(48,14,4,38,1,'#45767e'),
      box(7,13,50,7,2,'#f7a74c'),box(7,22,50,7,2,'#d8893c'),
      pad('M9 33H55L60 39H4Z','#ffcb75'),box(4,39,56,5,1,'#cf702e'),
      pad('M9 44H15L12 54H7ZM49 44H55L57 54H52Z','#427083'),
      dot(13,16,1.3,ink,false),dot(51,16,1.3,ink,false)
    ]);
    picture('cape', lilac, [
      shade(30,55,22),pad('M26 15Q16 29 6 48C19 57 38 56 55 49Q45 35 38 15Z','#c63b4e'),
      pad('M23 14Q11 17 11 26Q18 28 21 24Q19 37 7 48Q22 43 28 32L32 17Z',red),
      pad('M41 14Q53 17 53 26Q46 28 43 24Q45 37 56 48Q42 43 36 32L32 17Z',red),
      pad('M23 14Q26 4 32 5Q38 4 41 14L32 18Z',cream),
      line('M22 13L32 18L42 13',ink,2.3),dot(32,18,4,gold),line('M31 30L27 47M35 34L39 49','#88283f',1.8)
    ]);
    picture('cube', mint, [
      shade(33,56,21),pad('M10 18L33 6L55 18L32 30Z','#ffe48a'),
      pad('M10 18L32 30V56L10 44Z',gold),pad('M32 30L55 18V44L32 56Z','#e8862d'),
      line('M15 26V40L21 43','#fff5b1',2.3)
    ]);
    picture('stone', lilac, [
      shade(32,50,25),pad('M8 41Q7 30 19 19L39 15L53 23L58 39L49 48L24 51Q14 50 8 41Z','#91a3b8'),
      pad('M13 30L20 20L39 16L50 23L31 31Z','#c3d1db',false),
      pad('M31 32L50 24L57 39L48 47L25 50L39 38Z','#6b829b',false),
      line('M21 24L32 21',white,2.4),dot(21,40,2,'#6b829b',false),dot(25,36,1,'#6b829b',false)
    ]);
    picture('make', sky, [
      shade(32,54,24),box(10,40,18,12,2,red),box(31,40,20,12,2,blue),box(15,27,31,12,2,gold),
      pad('M32 9L18 23H46Z',aqua),line('M9 11H17M13 7V15M49 9H57M53 5V13','#b6591b',2.5),
      line('M54 21V33M50 29L54 34L58 29',stem,2.6),line('M18 31H35',cream,2)
    ]);
    picture('horn', sky, [
      pad('M8 36Q38 38 52 13V51Q39 39 8 41Z',gold),oval(52,32,6,19,'#dc9129'),
      oval(53,32,3,15,'#9e4f20',false),box(5,34,5,9,2,'#afc6cc'),
      line('M14 40V45C14 58 39 56 39 44V38',ink,6),
      line('M14 40V45C14 58 39 56 39 44V38',gold,2.5),
      line('M21 38V28M27 37V27M33 37V25M19 28H23M25 27H29M31 25H35',ink,2.1),
      line('M14 19V10L25 8V16',blue,2.1),oval(11,19,3.5,2.8,blue,false),oval(22,17,3.5,2.8,blue,false)
    ]);
    picture('fern', mint, [
      line('M14 57Q27 23 49 7','#356c51',2.5),
      pad('M20 44Q8 40 10 25Q23 31 20 44ZM26 34Q14 27 20 15Q30 23 26 34ZM33 24Q25 13 31 9Q39 16 33 24ZM41 15Q43 4 55 5Q52 13 41 15Z','#69b26f',ink,1.4),
      pad('M20 45Q31 36 45 46Q32 56 20 45ZM26 34Q38 24 50 35Q39 42 26 34ZM34 24Q45 16 55 22Q47 30 34 24Z','#309b71',ink,1.4),
      line('M31 57Q51 43 58 48',stem,1.5)
    ]);
    picture('cloud', '#c4e7ff', [
      pad('M15 47C2 47 0 29 14 27Q16 16 25 18C33 5 50 17 49 29C64 27 64 47 51 47Z','#b6d4ef'),
      pad('M14 42Q5 42 6 34Q9 27 15 28Q18 17 26 19Q36 6 46 21Q49 25 48 30C60 27 61 42 51 42Z',white,false),
      line('M18 27Q20 21 27 23M46 30Q46 36 41 37','#afd4eb',2)
    ]);
    picture('bridge', sky, [
      pad('M3 42H61V52Q59 58 51 58H13Q4 58 3 52Z','#61c8de',false),
      line('M8 48H19M34 53H43M45 46H53M20 54H27',white,2.3),
      line('M5 32Q13 32 17 13C20 37 44 37 47 13Q50 32 59 32','#b0432f',2.2),
      line('M11 29V37M23 26V37M29 30V37M35 30V37M41 26V37M53 29V37','#90382b',1.6),
      box(14,10,6,37,1,red),box(44,10,6,37,1,red),box(4,36,56,5,2,'#efab54')
    ]);
    picture('knot', apricot, [
      shade(32,50,20),
      line('M6 46L29 24Q39 12 47 23Q55 34 38 43Q22 52 16 39Q11 27 26 24Q36 21 46 34L58 44',ink,10),
      line('M6 46L29 24Q39 12 47 23Q55 34 38 43Q22 52 16 39Q11 27 26 24Q36 21 46 34L58 44','#e3aa57',6),
      line('M10 42L29 24',ink,10),line('M7 45L31 22','#e3aa57',6),
      line('M7 40L12 45M13 34L18 40M19 28L24 34M25 22L30 28M35 17L36 23M47 21L42 25M51 30L45 29M53 36L48 41M59 41L54 46M41 23L36 29M31 20L30 27M37 40L41 45M29 43L31 49M19 41L23 47','#895121',1.6)
    ]);
    picture('city', sky, [
      dot(46,14,8,gold,false),box(6,27,17,27,1,'#8cb7d4'),box(39,23,19,31,1,'#5cb9ad'),
      box(20,13,21,41,2,'#356892'),box(26,7,9,7,1,'#7b97b0'),line('M31 7V3M5 55H59',ink,2.3),
      line('M26 20H29M33 20H36M26 28H29M33 28H36M26 36H29M33 36H36M12 33H15M12 40H15M47 30H51M47 37H51M47 45H51',cream,3.4),
      box(26,43,9,11,1,ink,false)
    ]);
    picture('hawk', lilac, [
      pad('M14 56Q20 44 13 29C10 7 45 3 49 26L41 42L37 56Z','#a76842'),
      pad('M22 54Q32 37 25 25Q38 32 46 25L40 43L37 55Z','#f5cc9e',false),
      pad('M40 26Q60 25 56 43Q52 35 38 36L33 31Z',gold),
      dot(34,23,5,cream),pupil(36,23),line('M25 17L41 21',ink,3),
      line('M16 31L22 36M16 39L21 43M28 43L31 46M35 39L37 41','#733f29',2.4)
    ]);
    picture('fin', sky, [
      pad('M9 43Q21 35 22 15Q39 18 52 44Z','#7593ae'),
      pad('M14 43Q27 32 24 19Q33 31 31 42Z','#9dc1d4',false),
      pad('M4 40Q11 35 18 41Q24 46 32 40Q39 35 46 41Q54 46 60 40V53H4Z','#43b4df','#215f98',1.4),
      line('M10 47Q15 44 21 48M37 47Q41 44 48 48',white,2.2),
      line('M49 9L37 21M38 14L37 21L45 21','#b52f2b',3)
    ]);
    picture('banana', lilac, [
      shade(31,55,22),
      pad('M6 32Q33 47 45 16L46 9L52 8L53 16C57 42 31 64 10 42Z','#ffda49'),
      line('M13 38Q41 52 50 20','#dfa11e',3),pad('M45 10L45 6L53 5L53 10Z','#8c6433'),
      pad('M5 32L9 30L12 34L8 37Z','#754433'),line('M38 35L42 31',cream,2.6)
    ]);
    picture('rabbit', mint, [
      oval(20,19,7,16,cream),oval(43,19,7,16,cream),oval(20,20,3,11,'#f6a7ae',false),oval(43,20,3,11,'#f6a7ae',false),
      pad('M12 42C10 19 53 19 52 42Q54 58 32 58Q10 58 12 42Z',cream),
      pupil(23,39),pupil(41,39),pad('M28 43H36L32 47Z','#f09695',ink,1.3),
      line('M27 48Q30 51 32 47Q34 51 37 48M7 43L17 45M8 50L17 48M47 45L57 43M47 48L56 50',ink,1.4)
    ]);
    picture('sat', apricot, [
      box(10,16,6,39,2,'#b87440'),box(12,38,28,5,2,'#efac6f'),box(33,42,5,13,1,'#b87440'),
      pad('M20 29V37H41L44 52H51L49 33Q49 29 44 29Z',blue),
      box(18,19,15,16,5,stem),dot(26,13,8,'#96532e'),
      pad('M19 17Q12 5 25 4Q31 2 34 9H24L22 17Z',ink,false),
      dot(29,13,1.2,ink,false),line('M28 23L30 29H40',ink,6),line('M28 23L30 29H40','#b97146',3.6),
      box(43,49,14,6,2,red),line('M46 12V24M42 20L46 24L50 20','#b73926',2.6)
    ]);
    picture('ham', mint, [
      shade(28,53,22),
      pad('M36 23L46 14C44 6 55 5 55 12C63 10 63 22 54 21L43 31Z',cream),
      pad('M10 33Q16 15 36 16Q55 18 50 34Q48 43 34 49Z','#a54934'),
      line('M19 22L29 18M29 18L43 30M37 19L46 25M34 26L40 19','#ffb270',1.8),
      oval(24,37,18,15,cream),oval(24,37,15,12,'#e88884','#c55f55',1.5),dot(24,37,4,cream),dot(24,37,1.7,'#b87848',false)
    ]);
    picture('lid', sky, [
      box(12,32,40,22,6,aqua),box(5,34,8,5,2,'#256880'),box(51,34,8,5,2,'#256880'),
      oval(32,32,20,6,'#226477'),line('M18 40V49','#bcf4eb',3),
      box(27,7,10,6,2,ink),pad('M10 21Q14 13 31 12Q49 12 54 21Z','#ef9d2f'),box(9,20,46,4,2,gold),
      line('M54 7L46 14M46 9V14H52','#aa2834',2.6)
    ]);
    picture('chat', lilac, [
      pad('M15 9H36Q44 9 44 17V27Q44 35 36 35H24L14 43V35Q5 35 5 27V17Q5 9 15 9Z',white),
      dot(15,22,2.3,blue,false),dot(24,22,2.3,blue,false),dot(33,22,2.3,blue,false),
      pad('M32 29H51Q59 29 59 37V43Q59 50 52 50V57L42 50H32Q24 50 24 43V36Q24 29 32 29Z',blue),
      line('M32 37H51M32 43H46',white,2.6)
    ]);
    picture('clap', sky, [
      pad('M23 51L10 36L10 24Q11 19 15 22L18 29L24 11Q26 8 29 12L27 23L32 9Q37 7 37 13L33 28L39 16Q43 14 44 19L38 42Z','#9a5e3e'),
      pad('M39 55Q23 49 22 39L19 29Q21 25 24 27L30 34L40 17Q44 14 45 18L39 30L49 17Q53 15 53 20L44 33L54 24Q58 22 58 27L48 39L55 34Q59 33 58 38Q53 49 39 55Z','#efad73'),
      line('M8 10L14 16M17 5L19 11M32 52L28 58M24 49L19 54','#bb4921',2.8)
    ]);
    picture('spin', mint, [
      shade(32,56,10),box(28,11,8,13,3,blue),
      pad('M12 31Q15 21 32 19Q49 21 52 31L32 54Z',gold),
      pad('M11 30Q32 38 53 30L49 38Q32 44 15 38Z',red),
      line('M20 27L26 24',cream,2.4),line('M15 44Q-3 40 7 28M48 43Q64 39 57 27M8 17Q16 7 26 8M25 4L27 8L23 12M49 16L56 19L55 13M41 9Q52 11 56 19',blue,2.2)
    ]);
    picture('stop', sky, [
      box(29,28,6,31,2,'#adbec5'),pad('M23 5H41L54 18V36L41 49H23L10 36V18Z','#d93232'),
      line('M24 9H40L50 19V35L40 45H24L14 35V19Z',white,1.5),
      pad('M23 27V17Q25 13 27 17V24V13Q29 10 31 13V23V13Q33 10 35 13V24V16Q37 13 39 16V27L42 24Q47 22 45 27L38 38Q32 44 25 37Q22 34 23 27Z',white,false)
    ]);
    picture('home', mint, [
      shade(32,54,24),box(12,24,40,30,2,'#fff3c8'),box(42,10,7,14,1,'#c97641'),
      pad('M5 27L32 6L59 27L55 32L32 14L9 32Z','#e76143'),
      box(18,33,10,21,1,blue),box(34,32,12,12,1,sky),line('M40 32V44M34 38H46',ink,1.1),dot(25,43,1,gold,false),
      pad('M27 24Q27 19 32 22Q37 19 37 24Q37 26 32 29Q27 26 27 24Z','#ca3b45',false)
    ]);
    picture('play', sky, [
      oval(31,55,27,4,'#94d49d',false),
      line('M20 30L17 40L9 49M21 34L30 42L40 37',ink,7),
      pad('M14 18Q20 15 25 19L27 33L15 36L10 31Z',gold),
      line('M11 21L6 31M24 21L34 28',ink,6),line('M11 21L6 31M24 21L34 28','#d79361',3.2),
      dot(19,12,8,'#e5a275'),pad('M12 15L10 9L13 5L20 3L27 6L29 10L19 8L16 14Z','#62371c',false),
      dot(23,13,1,ink,false),dot(50,28,9,white),pad('M50 24L54 27L52 32H47L46 27Z',ink,false),
      line('M50 26V20M47 29L42 32M53 29L58 33',ink,1.6),line('M43 15L48 11M37 18L40 12',blue,2.1)
    ]);
    picture('sunset', '#ffe1cb', [
      dot(32,36,15,'#ff8a46','#dc530f',2),pad('M4 37H60V52Q60 59 53 59H10Q4 58 4 52Z','#5595bf',false),
      line('M4 37H60',ink,1.8),line('M20 41H45M23 46H36M29 51H41','#ffe392',2.6),
      line('M7 19H19M43 12H55',white,4),
      line('M32 5V17M26 12L32 18L38 12',ink,2.6)
    ]);
    picture('table', sky, [
      box(15,26,5,17,1,'#97613d'),box(43,22,5,18,1,'#97613d'),
      box(10,32,6,22,1,'#cb804e'),box(49,32,6,22,1,'#cb804e'),
      pad('M7 28L17 14H48L58 28V34H7Z','#f3be7d'),box(6,28,53,7,1,'#ca8041'),
      line('M20 19H30M25 23H45','#ffe3a9',2)
    ]);
    picture('replay', mint, [
      dot(32,32,24,white,false),
      line('M15 18A22 22 0 1 1 10 33','#156778',5),
      pad('M10 7L10 23L26 22Z','#156778',false),
      pad('M26 22V42L43 32Z',blue)
    ]);
    picture('helpful', apricot, [
      pad('M33 29C8 16 25 3 32 13C43 1 56 18 33 29Z',red),
      pad('M8 36H17L24 31Q27 29 32 30L43 34Q47 38 41 40L31 39L39 40L52 32Q58 29 59 35L42 49L34 51L16 47H8Z','#d99365'),
      line('M28 38L40 40',ink,1.4),box(5,32,12,20,2,blue),dot(11,45,1.7,white,false)
    ]);

    // These scenes are paired with the completed sentence after a clue.
    picture('sky', '#bce5fa', [
      dot(43,19,10,'#ffdb68','#d88510',1.5),
      line('M43 4V1M57 19H61M32 8L30 6M54 8L57 5M28 19H25','#df8316',2),
      pad('M12 39C3 39 3 26 12 26C15 14 32 15 34 26C44 25 48 39 37 39Z',white,'#3e7596',1.6),
      pad('M5 55Q19 45 32 51Q45 44 59 53V60H5Z','#73c58f',false),
      line('M36 40Q40 37 43 41Q46 37 50 39M45 32Q48 30 51 33Q53 30 56 31',ink,1.9)
    ]);
    picture('swim', sky, [
      pad('M4 41Q12 36 19 41T34 41T49 41Q56 37 60 41V56H4Z','#55c7d9',false),
      pad('M23 43L13 30Q10 27 13 23L23 13Q27 10 30 14L36 19Q37 24 32 24L26 21L20 27L32 36L43 40Z','#b6744c'),
      dot(43,30,11,'#d9905e'),
      pad('M33 31C29 18 45 12 52 22L40 28Z',gold),
      line('M37 26L53 31',ink,3),box(43,26,10,7,3,blue),
      line('M6 41Q12 36 19 41T34 41T49 41Q55 37 59 41M8 51Q15 46 22 51T37 51T52 51','#176487',2.6),
      line('M15 45H25M35 46H44',white,2)
    ]);
    picture('soup', mint, [
      shade(32,54,21),pad('M7 32H57Q54 52 32 54Q10 52 7 32Z','#f16345'),
      oval(32,31,25,9,cream),oval(32,31,21,6,'#f8bc42',false),box(20,28,7,5,1,'#df5b26',false),
      dot(31,33,2.6,stem,false),dot(17,32,2.3,stem,false),
      line('M40 30L55 11',ink,5.8),line('M40 30L55 11','#c0d4e4',3),
      line('M17 16Q13 13 18 8M28 18C24 13 32 11 28 6M38 16Q35 11 39 9','#518192',2.3),
      line('M14 42Q27 51 45 45',cream,2.2)
    ]);
    picture('pear', apricot, [
      shade(32,56,19),line('M31 19Q30 12 36 5','#774828',4),
      pad('M33 10Q43 2 53 9Q47 20 33 10Z','#4f9d54'),line('M36 10L46 9','#266a47',1.5),
      pad('M22 22C24 11 39 11 42 22C43 31 55 35 51 46C47 60 17 60 13 46C9 35 21 31 22 22Z','#bfda58'),
      line('M26 24Q25 31 20 35','#f6f9a9',3.6),dot(42,43,1.3,'#8d8031',false),dot(37,48,1,'#8d8031',false)
    ]);
    picture('helmet', lilac, [
      line('M12 35L26 53H42L51 36M34 34L26 53',ink,4),
      box(31,49,9,8,2,gold),pad('M6 35C6 2 52 2 56 29L61 34L49 37L26 34L18 41L7 39Z',blue),
      pad('M7 29L27 28L51 31L60 34L49 37L26 34L18 41L7 39Z',gold),
      line('M16 23L23 19M28 17L35 17M40 19L46 23',ink,3.7),dot(17,34,2.3,ink,false)
    ]);
    picture('friend', sky, [
      pad('M4 55V48Q6 37 19 37Q31 37 34 48L34 55Z','#f8b333'),
      pad('M30 55V49Q33 37 44 37Q58 37 60 48V55Z','#36b8a0'),
      dot(19,28,12,'#a35f40'),dot(45,28,12,'#ffd1aa'),
      pad('M7 28C1 21 6 12 12 13C15 7 23 9 26 13Q34 14 31 26L25 21Q21 25 13 22Z','#403347'),
      pad('M33 27C32 14 43 11 48 14L53 9V16Q60 19 57 27L52 22Q47 24 43 20Z','#804224'),
      pupil(15,28),pupil(23,28),pupil(41,28),pupil(49,28),
      line('M16 33Q19 36 22 33M42 33Q45 36 48 33',ink,1.6),
      pad('M32 56C14 44 27 37 32 43C37 37 50 44 32 56Z',red)
    ]);
    picture('lunch', mint, [
      shade(32,55,22),box(6,24,44,29,6,blue),line('M18 24V17Q18 14 22 14H34Q38 14 38 17V24',ink,3.4),
      line('M7 35H48',ink,2),box(22,31,11,7,2,gold),
      pad('M42 55C35 54 30 41 35 37Q39 33 44 36Q50 32 56 37C62 43 56 58 48 55L45 54Z',red),
      line('M44 37L42 28',ink,2),pad('M43 32Q45 23 56 27Q55 34 43 32Z','#64b660'),
      line('M38 40L37 43',cream,2.4)
    ]);
    picture('world', apricot, [
      line('M32 46V55M20 57H44M14 10A24 24 0 0 0 50 42',ink,3),
      dot(32,26,19,'#3b9de6'),pad('M17 16L25 11L30 15L29 19L34 21L27 26L22 24L20 31L16 27L14 22Z','#9ddc79',false),
      pad('M25 28L35 27L40 31L34 37L32 43L29 42L29 36L24 33Z','#9ddc79',false),
      pad('M43 16L46 17L50 25L46 29L42 27L38 23Z','#9ddc79',false),
      line('M24 13Q32 10 39 14','#c9effd',2)
    ]);
    picture('tunnel', sky, [
      pad('M3 49L15 24L20 25L30 9L42 21L46 19L61 48V53H3Z','#71978a',false),
      pad('M11 48V36C11 9 53 9 53 36V48Z','#b8b7ac'),
      pad('M18 48V36C18 18 46 18 46 36V48Z',ink),
      line('M32 17V23M17 22L22 27M47 22L42 27M11 36H17M47 36H53','#67737a',2),
      pad('M28 36H36L49 60H16Z','#767f8f',false),line('M32 39V42M32 47V50M32 55V59','#ffe087',2),
      dot(25,32,1.7,gold,false),dot(39,32,1.7,gold,false)
    ]);
    picture('heart', pink, [
      shade(32,55,18),pad('M32 54C24 48 6 34 6 22C6 6 24 4 32 17C40 4 58 6 58 22C58 34 40 48 32 54Z','#df334e'),
      line('M13 20Q14 14 21 15','#ffadba',3.8),
      line('M11 31H23L27 26L32 42L37 22L41 31H53',white,2.8)
    ]);
    picture('soil', sky, [
      pad('M3 26H61V54Q61 60 55 60H9Q3 60 3 54Z','#ad7044',false),
      line('M3 26H61',stem,4),line('M31 26Q31 19 29 10',stem,3),
      pad('M30 20Q18 22 12 10Q28 8 30 20Z','#86c46c',stem,1.7),
      pad('M31 16Q36 4 50 7Q43 20 31 16Z','#73b84d',stem,1.7),
      line('M31 27L32 36L25 43L23 52M32 36L39 42L42 51M25 43L14 45M39 42L48 38L53 39M31 39L31 53','#f9dfaa',2.2),
      dot(12,33,2,'#744020',false),dot(51,51,2.1,'#7e482a',false),dot(15,53,1.4,'#f4c492',false)
    ]);
    picture('island', '#d4eeff', [
      dot(48,15,9,gold,false),pad('M3 38H61V52Q61 58 55 58H9Q3 58 3 52Z','#3aa8c9',false),
      oval(32,42,24,7,'#ffd36c'),
      pad('M32 42Q32 25 24 16L29 16Q39 31 38 42Z','#bb7035'),
      pad('M26 18Q9 8 6 24Q15 17 26 18Q9 21 16 34Q20 23 26 18Q37 18 43 30Q48 16 26 18Q34 10 41 10Q31 5 26 18Q24 6 12 8Q22 12 26 18Z','#45ae71','#26634b',1.6),
      dot(28,19,3.6,'#8e521b'),line('M12 52H26M39 53H50M47 34H59',white,2.3)
    ]);
    picture('castle', mint, [
      box(23,17,18,34,1,'#c6cbee'),line('M32 18V4',ink,2.4),pad('M33 4L47 8L33 12Z',red),
      pad('M7 51V23H12V28H17V23H23V29H27V23H37V29H41V23H47V28H52V23H57V51Z','#ebd6ad'),
      box(8,34,48,19,1,'#bdafb0'),line('M17 35V52M47 35V52M9 44H17M47 44H56','#866674',1.8),
      pad('M25 53V44Q25 37 32 37Q39 37 39 44V53Z','#6f4744'),
      line('M32 42V51','#e9a96b',1.8),line('M5 54H59',stem,3.3),
      box(14,30,4,6,2,ink,false),box(46,30,4,6,2,ink,false)
    ]);
    picture('calendar', sky, [
      shade(32,55,20),box(8,12,48,43,5,white),box(8,12,48,13,3,red),
      line('M20 8V16M44 8V16',ink,4),
      box(15,31,5,4,1,blue,false),box(25,31,5,4,1,blue,false),
      box(35,31,5,4,1,blue,false),box(45,31,5,4,1,blue,false),
      box(15,41,5,4,1,blue,false),box(25,41,5,4,1,blue,false),
      box(35,41,5,4,1,blue,false),box(45,41,5,4,1,blue,false),
      oval(37,43,7,7,'none','#c12f35',2.6)
    ]);
    picture('eclipse', '#203855', [
      dot(32,32,23,'#395171',false),dot(32,32,20,'#f3a54b',false),dot(32,32,18,'#ffe7a5',false),
      dot(34,31,17,'#121d38',false),line('M13 15L9 11M44 11L47 6M55 37H59M9 44L5 46M32 55L31 60','#ffde93',1.4),
      dot(51,52,1.6,white,false),dot(13,53,1.2,white,false),dot(27,6,1,white,false),dot(56,17,1,white,false),
      line('M20 45L15 52M13 45L21 51','#fffad6',2.1)
    ]);
    return cards;
  }
  var PICTURE_SPECS = pictureCards();

  // ==================== 2. TACTILE MODE #6: ZERO-READING AUDIO-PICTURE MATCH (48 ITEMS, STEPS 1-2) ====================
  // id, step, sound, picture, foils, anchor, tip, new anchor, new picture, new foil.
  // Spoken anchors keep letter names out of sound-matching questions.
  var PICTURE_MATCH_ROWS = [
    ['pic_s1_sun', 1, 's', 'sun', ['cat', 'bed', 'dog'], 'soap', 'Soap and sun start with the same sound. Start slowly and let the air hiss.', 'sand', 'sock', 'pig'],
    ['pic_s1_map', 1, 'm', 'map', ['sun', 'hat', 'cup'], 'milk', 'Milk and map start with the same sound. Close your lips and hum.', 'mouse', 'moon', 'bus'],
    ['pic_s1_cat', 1, 'k', 'cat', ['fish', 'bus', 'log'], 'kite', 'Kite and cat start with the same quick sound at the back of your mouth.', 'cake', 'cup', 'hat'],
    ['pic_s1_hat', 1, 'h', 'hat', ['pig', 'net', 'bug'], 'hill', 'Hill and hat start with the same sound. Feel your warm breath.', 'hand', 'house', 'fan'],
    ['pic_s1_dog', 1, 'd', 'dog', ['sun', 'fan', 'map'], 'door', 'Door and dog start with the same sound. Tap your tongue just behind your teeth.', 'dish', 'duck', 'net'],
    ['pic_s1_fish', 1, 'f', 'fish', ['bed', 'rug', 'cat'], 'feet', 'Feet and fish start with the same sound. Let air pass between your top teeth and bottom lip.', 'fork', 'fan', 'dog'],
    ['pic_s1_bus', 1, 'b', 'bus', ['pan', 'log', 'hat'], 'bell', 'Bell and bus begin alike. Start with your lips together and let your voice pop out.', 'ball', 'bed', 'cat'],
    ['pic_s1_pig', 1, 'p', 'pig', ['dog', 'sun', 'net'], 'pen', 'Pen and pig start with the same sound. Let a little puff of air out.', 'pie', 'pan', 'log'],
    ['pic_s1_ring', 1, 'r', 'ring', ['web', 'cake', 'mug'], 'rope', 'Rope and ring begin alike. Round your lips a little and keep your voice on.', 'road', 'rain', 'vest'],
    ['pic_s1_leaf', 1, 'l', 'leaf', ['flag', 'net', 'bell'], 'leg', 'Leg and leaf start alike. Put the tip of your tongue just behind your top teeth.', 'lion', 'lamp', 'jet'],
    ['pic_s1_nose', 1, 'n', 'nose', ['goat', 'duck', 'tree'], 'night', 'Night and nose start alike. Touch your tongue behind your top teeth. Feel the hum in your nose.', 'nap', 'nest', 'pan'],
    ['pic_s1_tent', 1, 't', 'tent', ['boat', 'sock', 'leaf'], 'top', 'Top and tent start alike. Make a quick tap just behind your top teeth. Keep your voice off.', 'toy', 'tub', 'ball'],
    ['pic_s1_goat', 1, 'g', 'goat', ['van', 'box', 'fish'], 'gate', 'Gate and goat start alike. Use the back of your tongue and turn your voice on.', 'gum', 'gift', 'pen'],
    ['pic_s1_web', 1, 'w', 'web', ['ring', 'lamp', 'house'], 'wig', 'Wig and web start alike. Round your lips, then open them as you start the word.', 'water', 'watch', 'ball'],
    ['pic_s1_van', 1, 'v', 'van', ['fan', 'jet', 'moon'], 'vine', 'Vine and van begin alike. Let your top teeth touch your bottom lip and feel your voice buzz.', 'vet', 'vest', 'fish'],
    ['pic_s1_ship', 1, 'sh', 'ship', ['sun', 'boat', 'gift'], 'shoe', 'Shoe and ship begin alike. Round your lips for the quiet sound you make to ask for silence.', 'shop', 'shell', 'sock'],
    ['pic_s1_chick', 1, 'ch', 'chick', ['ship', 'duck', 'log'], 'chair', 'Chair and chick start with the same quick burst of air. Listen to the start of each word.', 'chin', 'cheese', 'shell'],
    ['pic_s1_jet', 1, 'j', 'jet', ['goat', 'nest', 'hat'], 'jam', 'Jam and jet start alike. Use your voice for the short sound at the start of both words.', 'jump', 'jar', 'tent'],
    ['pic_s1_sock', 1, 's', 'sock', ['shell', 'bed', 'kite'], 'sand', 'Sand and sock both begin with a hiss. Let air pass through a small gap between your teeth.', 'seed', 'sun', 'van'],
    ['pic_s1_ball', 1, 'b', 'ball', ['pan', 'ring', 'fox'], 'bird', 'Bird and ball start alike. Press your lips together and turn your voice on as they open.', 'book', 'boat', 'pen'],
    ['pic_s1_fan', 1, 'f', 'fan', ['van', 'moon', 'gift'], 'fork', 'Fork and fan both start with air moving past your teeth and lip. Keep your voice off.', 'five', 'fish', 'vest'],
    ['pic_s1_cake', 1, 'k', 'cake', ['goat', 'bed', 'lamp'], 'cap', 'Cap and cake both start with a quick sound at the back of your mouth. Keep your voice off.', 'cup', 'kite', 'gift'],
    ['pic_s1_moon', 1, 'm', 'moon', ['nose', 'bell', 'apple'], 'mud', 'Mud and moon start with a hum. Press your lips together gently.', 'mouse', 'map', 'nest'],
    ['pic_s1_pan', 1, 'p', 'pan', ['ball', 'sock', 'duck'], 'pin', 'Pin and pan begin with a quiet puff. Hold a hand by your lips to feel it.', 'pot', 'pig', 'bed'],
    ['pic_s2_rhyme_cat', 2, 'a', 'hat', ['dog', 'bus', 'cup'], 'cat', 'Cat and hat rhyme. Say them slowly. Listen for the same ending.', 'dig', 'pig', 'bed'],
    ['pic_s2_rhyme_bug', 2, 'u', 'rug', ['fan', 'bed', 'fish'], 'bug', 'Bug and rug rhyme. Listen to the part after the first sound.', 'bun', 'sun', 'cup'],
    ['pic_s2_rhyme_pan', 2, 'a', 'fan', ['pig', 'log', 'net'], 'pan', 'Pan and fan rhyme. The first sound changes, but the ending stays the same.', 'red', 'bed', 'dog'],
    ['pic_s2_mid_a', 2, 'a', 'map', ['bed', 'pig', 'bus'], 'bag', 'Say bag and map. Listen to the vowel in the middle. It sounds the same.', 'jam', 'hat', 'rug'],
    ['pic_s2_mid_e', 2, 'e', 'net', ['cat', 'dog', 'cup'], 'leg', 'Say leg and net. The sounds at the ends change, but the middle sounds the same.', 'web', 'bed', 'fish'],
    ['pic_s2_mid_i', 2, 'i', 'fish', ['sun', 'hat', 'log'], 'lip', 'Say lip and fish. Listen for the short vowel sound in the middle.', 'sit', 'pig', 'pan'],
    ['pic_s2_mid_o', 2, 'o', 'log', ['cup', 'bed', 'map'], 'top', 'Say top and log slowly. Listen to the vowel in the middle of each word.', 'pot', 'sock', 'net'],
    ['pic_s2_mid_u', 2, 'u', 'cup', ['pan', 'net', 'pig'], 'mud', 'Say mud and cup. The vowel sound in the middle stays the same.', 'gum', 'bus', 'map'],
    ['pic_s2_rhyme_goat', 2, 'oa', 'goat', ['duck', 'rain', 'kite'], 'coat', 'Coat and goat rhyme. Listen for the same ending after the first sound.', 'float', 'boat', 'log'],
    ['pic_s2_rhyme_bell', 2, 'e', 'bell', ['bus', 'mug', 'pig'], 'well', 'Well and bell rhyme. Keep the ending and change the first sound.', 'tell', 'shell', 'ship'],
    ['pic_s2_rhyme_tree', 2, 'ee', 'tree', ['flag', 'bed', 'bus'], 'bee', 'Bee and tree have the same ending. That makes these words rhyme.', 'light', 'kite', 'leaf'],
    ['pic_s2_rhyme_cake', 2, 'ay', 'cake', ['lamp', 'dog', 'tree'], 'lake', 'Lake and cake rhyme. Say both slowly and listen after the first sound.', 'tail', 'snail', 'egg'],
    ['pic_s2_rhyme_fox', 2, 'o', 'fox', ['fish', 'fan', 'frog'], 'box', 'Box and fox rhyme. Listen for the whole ending, all the way to the last sound.', 'lock', 'clock', 'cup'],
    ['pic_s2_rhyme_jet', 2, 'e', 'jet', ['jar', 'flag', 'ring'], 'wet', 'Wet and jet rhyme. They sound the same after the first sound.', 'get', 'net', 'nose'],
    ['pic_s2_rhyme_mug', 2, 'u', 'mug', ['moon', 'ring', 'fox'], 'hug', 'Hug and mug rhyme. Hold the ending of each word in your mind.', 'bell', 'shell', 'box'],
    ['pic_s2_rhyme_rain', 2, 'ay', 'rain', ['rug', 'leaf', 'goat'], 'train', 'Train and rain rhyme. Listen to how both words end.', 'king', 'ring', 'lamp'],
    ['pic_s2_mid_a2', 2, 'a', 'van', ['bed', 'pig', 'log'], 'tap', 'Say tap and van. Listen after the first sound. Their middle vowel is the same.', 'sad', 'pan', 'cup'],
    ['pic_s2_mid_e2', 2, 'e', 'pen', ['log', 'map', 'cup'], 'red', 'Red and pen share a middle vowel. Say each word slowly and listen between the ends.', 'web', 'jet', 'pan'],
    ['pic_s2_mid_i2', 2, 'i', 'pig', ['cup', 'bed', 'hat'], 'sit', 'Sit and pig share a middle vowel. Listen between the first and last sounds.', 'big', 'fish', 'box'],
    ['pic_s2_mid_o2', 2, 'o', 'sock', ['jet', 'pig', 'rug'], 'pot', 'Say pot and sock. The vowel between the other sounds stays the same.', 'hop', 'fox', 'bed'],
    ['pic_s2_mid_u2', 2, 'u', 'tub', ['fan', 'jet', 'sock'], 'run', 'Run and tub have the same vowel. Listen for the sound in the middle.', 'sun', 'mug', 'fish'],
    ['pic_s2_mid_a3', 2, 'a', 'hat', ['cup', 'net', 'pig'], 'jam', 'Say jam and hat. Listen to the vowel between the first and last sounds.', 'tap', 'map', 'bed'],
    ['pic_s2_mid_e3', 2, 'e', 'web', ['cup', 'cat', 'sock'], 'hen', 'Hen and web have the same vowel. Listen for the sound in the middle.', 'pet', 'bed', 'hat'],
    ['pic_s2_mid_u3', 2, 'u', 'bug', ['fox', 'cat', 'pen'], 'gum', 'Gum and bug have the same sound in the middle. The first and last sounds change.', 'mud', 'duck', 'log'],
  ];

  // Compact playback plans travel with the question to single-file downloads.
  // Only a sound-bank recording may represent an isolated sound. A rhyme is
  // modeled with two spoken words, never with a vowel clip alone.
  function pictureListening(row, task) {
    var rhyme = task === 'rhyme';
    var sound = rhyme ? '' : row[2];
    var focus = rhyme ? 'Listen to the endings.' :
      task === 'first' ? 'Listen to the first sound.' : 'Listen to the middle sound.';
    var anchor = row[5], word = row[3], fresh = row[7];
    var compare = {};
    function key(w) {
      // The middle-sound pool contains short CVC vowels. Initial ch and sh
      // each use a single recording, and the c in cat, cake and cup says k.
      return task === 'middle' ? w.charAt(1) :
        /^(sh|ch)/.test(w) ? w.slice(0, 2) : w.charAt(0) === 'c' ? 'k' : w.charAt(0);
    }
    function line(text) { return ['lines', text]; }
    function label(text) { return ['words', text]; }
    function clip(code) { return ['sounds', code]; }
    var model = [line(focus), label(anchor)];
    if (!rhyme) model.push(clip(sound));
    else model.push(label(word));
    row[4].forEach(function (other) {
      compare[other] = rhyme
        ? [line(focus), label(other), label(anchor), line('These endings are different.')]
        : [line(focus), label(other), clip(key(other)), line('Now listen for this sound.'), label(anchor), clip(sound)];
    });
    var check = [line(row[6])];
    if (!rhyme) check.push(clip(sound));
    check.push(line('Now you try.'));
    return {
      focus: focus,
      compare: compare,
      model: model,
      example: rhyme ? [label(anchor), label(word)] : [clip(sound)],
      transfer: rhyme ? [label(fresh)] : [label(fresh), clip(sound)],
      check: check
    };
  }

  function buildPictureSoundMatchItems() {
    // Give each position a turn in every four-picture set. Keep the two
    // choices after a clue independent of the original button positions.
    var seen = {};
    return PICTURE_MATCH_ROWS.map(function (r) {
      var n = seen[r[1]] || 0;
      seen[r[1]] = n + 1;
      var group = 'pictures/' + r[1] + '/' + Math.floor(n / 4);
      var answer = shuffle([0, 1, 2, 3], group + '/first')[n % 4];
      var guided = shuffle([0, 1, 1, 0], group + '/clue')[n % 4];
      var cards = shuffle(r[4], r[0] + ':cards');
      cards.splice(answer, 0, r[3]);
      var gCards = guided === 0 ? [r[3], r[4][0]] : [r[4][0], r[3]];
      var rhyme = r[0].indexOf('_rhyme_') >= 0;
      var name = rhyme ? 'Rhyming words' : (r[1] === 1 ? 'First sounds' : 'Middle vowels');
      var lead = rhyme ? 'Which picture rhymes with ' : (r[1] === 1 ?
        'Which picture starts with the same sound as ' : 'Which picture has the same middle sound as ');
      var check = shuffle([r[8], r[9]], r[0] + ':check');
      var task = rhyme ? 'rhyme' : (r[1] === 1 ? 'first' : 'middle');
      var listening = pictureListening(r, task);
      return {
        id: r[0],
        source: 'expanded_picture_mode',
        itemType: 'picture_sound_match',
        audioFirst: true,
        phonemeKey: rhyme ? '' : r[2],
        anchorWord: r[5],
        soundTask: task,
        listening: listening,
        step: r[1],
        strand: r[1] === 1 ? 'phonological' : 'phonics',
        skillCode: 'pic_match_' + r[2] + '_' + r[3],
        skillName: name + ' (' + r[3] + ')',
        targetWord: r[3],
        prompt: lead + r[5] + '?',
        stimulus: r[5],
        pictureChoices: cards,
        guidedPictureChoices: gCards,
        choices: cards,
        answer: answer,
        guidedChoices: gCards,
        guidedAnswer: gCards.indexOf(r[3]),
        visualCue: listening.focus,
        guidedHint: r[6],
        microLesson: {
          ruleTitle: name,
          ruleBody: r[6],
          workedExamples: [{ word: r[3], breakdown: r[5] + ' and ' + r[3], cue: r[6] }],
          checkPrompt: lead + r[7] + '?',
          checkStimulus: r[7],
          checkChoices: check,
          checkAnswer: check.indexOf(r[8]),
        },
      };
    });
  }


  // ==================== 3. TACTILE MODE #7: FLUENCY PHRASE-SCOOP PROSODY (16 ITEMS, STEPS 3-10) ====================
  // Tuple: [id, step, words[], correctBreakAfterIndices[], promptCue, hint]
  // Break index k means insert a phrase pause AFTER words[k] (0-indexed).
  var PHRASE_SCOOP_ROWS = [
    ['scoop_s3_1', 3, ['The', 'red', 'fox', 'sat', 'on', 'a', 'mat.'], [2, 3], 'Tap between words to scoop this sentence into 3 smooth reading phrases (Who / Action / Where).', 'Group "The red fox" | "sat" | "on a mat."'],
    ['scoop_s3_2', 3, ['My', 'big', 'pup', 'ran', 'in', 'the', 'sun.'], [2, 3], 'Scoop this sentence into 3 natural phrases.', 'Read "My big pup" | "ran" | "in the sun."'],
    ['scoop_s4_1', 4, ['The', 'thin', 'ship', 'sailed', 'past', 'the', 'dock.'], [2, 3], 'Scoop this digraph sentence into 3 smooth phrases.', 'Pause gently after "The thin ship" and "sailed".'],
    ['scoop_s4_2', 4, ['Beth', 'and', 'Chad', 'ate', 'fresh', 'fish', 'chips.'], [2, 3], 'Scoop Who / Action / What into smooth chunks.', 'Read "Beth and Chad" | "ate" | "fresh fish chips."'],
    ['scoop_s5_1', 5, ['A', 'swift', 'frog', 'jumped', 'onto', 'the', 'plant.'], [2, 3], 'Scoop this blend sentence so it sounds like smooth speech.', 'Group "A swift frog" | "jumped" | "onto the plant."'],
    ['scoop_s5_2', 5, ['Grant', 'packed', 'crisp', 'snacks', 'for', 'the', 'trip.'], [0, 3], 'Scoop into smooth phrases: Who / Did What / Why.', 'Read "Grant" | "packed crisp snacks" | "for the trip."'],
    ['scoop_s6_1', 6, ['June', 'rode', 'her', 'bike', 'beside', 'the', 'lake.'], [0, 3], 'Scoop Who / Action+What / Where for fluent reading.', 'Group "June" | "rode her bike" | "beside the lake."'],
    ['scoop_s6_2', 6, ['A', 'bright', 'kite', 'rose', 'above', 'the', 'pines.'], [2, 3], 'Mark the two natural breath pauses in this sentence.', 'Read "A bright kite" | "rose" | "above the pines."'],
    ['scoop_s7_1', 7, ['The', 'wooden', 'boat', 'steered', 'along', 'the', 'coast.'], [2, 3], 'Scoop Subject / Verb / Prepositional Phrase smoothly.', 'Group "The wooden boat" | "steered" | "along the coast."'],
    ['scoop_s7_2', 7, ['Warm', 'spring', 'rain', 'soaked', 'the', 'garden', 'soil.'], [2, 3], 'Tap where a fluent reader pauses naturally.', 'Read "Warm spring rain" | "soaked" | "the garden soil."'],
    ['scoop_s8_1', 8, ['The', 'gentle', 'osprey', 'glided', 'over', 'the', 'bridge.'], [2, 3], 'Scoop this sentence into three expressive chunks.', 'Group "The gentle osprey" | "glided" | "over the bridge."'],
    ['scoop_s8_2', 8, ['Our', 'science', 'club', 'sketched', 'shells', 'at', 'dawn.'], [2, 4], 'Mark the natural phrasing breaks (Who / What / When).', 'Read "Our science club" | "sketched shells" | "at dawn."'],
    ['scoop_s9_1', 9, ['Local', 'volunteers', 'planted', 'native', 'maple', 'trees', 'yesterday.'], [1, 5], 'Scoop this multisyllabic sentence for calm academic prosody.', 'Group "Local volunteers" | "planted native maple trees" | "yesterday."'],
    ['scoop_s9_2', 9, ['The', 'rain', 'garden', 'captures', 'storm', 'water', 'efficiently.'], [2, 5], 'Scoop Subject / Predicate / How cleanly.', 'Read "The rain garden" | "captures storm water" | "efficiently."'],
    ['scoop_s10_1', 10, ['Coastal', 'researchers', 'analyzed', 'daily', 'tide', 'records', 'carefully.'], [1, 5], 'Mark the 2 phrasing pauses in this academic sentence.', 'Group "Coastal researchers" | "analyzed daily tide records" | "carefully."'],
    ['scoop_s10_2', 10, ['Portable', 'harbor', 'sensors', 'provide', 'reliable', 'water', 'data.'], [2, 3], 'Scoop Subject / Action / Object smoothly.', 'Read "Portable harbor sensors" | "provide" | "reliable water data."'],
  ];

  function formatScooped(words, breaks) {
    var parts = [];
    var cur = [];
    words.forEach(function (w, idx) {
      cur.push(w);
      if (breaks.indexOf(idx) >= 0) {
        parts.push(cur.join(' '));
        cur = [];
      }
    });
    if (cur.length) parts.push(cur.join(' '));
    return parts.join('  /  ');
  }

  function buildPhraseScoopItems() {
    return PHRASE_SCOOP_ROWS.map(function (r) {
      var scooped = formatScooped(r[2], r[3]);
      var choppy = r[2].slice(0, 1).join(' ') + ' / ' + r[2].slice(1).join(' ');
      return {
        id: r[0],
        source: 'expanded_phrase_fluency',
        itemType: 'fluency_phrase_scoop',
        step: r[1],
        strand: 'fluency',
        skillCode: 'prosody_scoop_s' + r[1],
        skillName: 'Phrased Reading & Prosody',
        targetWord: r[2][0],
        prompt: r[4],
        stimulus: r[2].join(' '),
        phraseWords: r[2],
        expectedBreaks: r[3].slice().sort(function (a, b) { return a - b; }),
        choices: [scooped, choppy],
        answer: 0,
        guidedChoices: [scooped, choppy],
        guidedAnswer: 0,
        visualCue: scooped,
        guidedHint: r[5],
        microLesson: {
          ruleTitle: 'Scoop Meaning Chunks Together',
          ruleBody: 'Fluent readers do not read word-by-word like a robot. Group Who/What, Action, and Where/When into smooth scoops.',
          workedExamples: [{ word: 'Smooth phrasing', breakdown: scooped, cue: r[5] }],
          checkPrompt: 'Which phrasing sounds smoother when read aloud?',
          checkStimulus: r[2].join(' '),
          checkChoices: [scooped, choppy],
          checkAnswer: 0,
        },
      };
    });
  }

  // ==================== 4. FORM C CAPSTONES WITH EVIDENCE SENTENCE HIGHLIGHTING (STEPS 1-10) ====================
  var FORM_C_CAPSTONES = {
    1: {
      step: 1, form: 'C', audioFirst: true, title: 'The Big Dog in the Sun (Evidence Listening)',
      sentences: [
        'A big brown dog sat in the warm sun.',
        'A tiny red bug landed on a flat log.',
        'The dog wagged his tail and took a calm nap.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Where did the tiny red bug land?', choices: ['On a flat log', 'By a tall tree', 'On a bed'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that tells what the dog did at the end.', evidenceIndex: 2 },
      ],
    },
    2: {
      step: 2, form: 'C', audioFirst: true, title: 'Pam and the Red Net (Evidence Listening)',
      sentences: [
        'Pam held a small red net beside the pond.',
        'A green frog sat on a wide wet pad.',
        'Pam smiled softly and let the frog hop away.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What color was Pam\'s net?', choices: ['Red', 'Blue', 'Yellow'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that shows Pam was gentle with the frog.', evidenceIndex: 2 },
      ],
    },
    3: {
      step: 3, form: 'C', title: 'Dan\'s Tin Box',
      sentences: [
        'Dan kept six flat rocks inside a small tin box.',
        'He set the box on a wooden shelf by his bed.',
        'When his pal Kim visited, Dan let her pick one shiny rock.',
      ],
      questions: [
        { kind: 'mc', prompt: 'How many rocks did Dan keep inside his box?', choices: ['Six', 'Two', 'Ten'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that tells where Dan placed the tin box.', evidenceIndex: 1 },
      ],
    },
    4: {
      step: 4, form: 'C', title: 'Rich\'s Shell Path',
      sentences: [
        'Rich walked along a thin shell path near the fresh bay.',
        'He spotted a white crab tucked behind a flat rock.',
        'Rich kept a calm step so the crab stayed unbothered.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Where was the white crab hiding?', choices: ['Behind a flat rock', 'Inside a red bucket', 'Under a ship'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that explains why Rich walked calmly.', evidenceIndex: 2 },
      ],
    },
    5: {
      step: 5, form: 'C', title: 'The Frosty Camp Lamp',
      sentences: [
        'At dusk, a crisp chill swept across the flat pine camp.',
        'Tessa switched on her brass camp lamp inside the green tent.',
        'The warm glow helped her sketch three animal tracks in her pad.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What did Tessa do with the lamp light?', choices: ['Drew animal tracks', 'Cooked soup for the group', 'Fixed a flat tire'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that describes the evening weather.', evidenceIndex: 0 },
      ],
    },
    6: {
      step: 6, form: 'C', title: 'Kate\'s Pine Frame',
      sentences: [
        'Kate measured four smooth pine strips to build a sturdy picture frame.',
        'She used pale wood glue and a tight metal clamp so each corner stayed square.',
        'When the glue dried, Kate hung her lake painting beside the wide window.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Why did Kate use a metal clamp?', choices: ['To hold the corners square', 'To cut thicker boards', 'To smooth the wooden strips'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that tells where Kate hung her finished painting.', evidenceIndex: 2 },
      ],
    },
    7: {
      step: 7, form: 'C', title: 'The Harbor Ferry Horn',
      sentences: [
        'Thick gray fog rolled across the northern bay before school began.',
        'The harbor ferry sounded two deep horn blasts to signal nearby fishing boats.',
        'Passengers stayed warm inside the bright cabin while watching buoys float past.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Why did the ferry blow two deep horn blasts?', choices: ['To signal nearby fishing boats', 'To call seagulls to the pier', 'To alert passengers to board'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that tells what happened before school began.', evidenceIndex: 0 },
      ],
    },
    8: {
      step: 8, form: 'C', title: 'The Stone Arch Bridge',
      sentences: [
        'Local masons built the stone arch bridge more than a century ago.',
        'Each wedged granite block transfers weight gently downward into the riverbanks.',
        'Because the design balances pressure so well, bicycles and walkers still cross it daily.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What keeps the century-old bridge strong today?', choices: ['The arch directs weight into the banks.', 'Cables hold the stones up.', 'Paint seals the gaps between the blocks.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that tells how old the stone arch bridge is.', evidenceIndex: 0 },
      ],
    },
    9: {
      step: 9, form: 'C', title: 'Pollinator Corners',
      sentences: [
        'Students transformed a sunny schoolyard strip into a native pollinator corner.',
        'They planted milkweed, clover, and purple asters that bloom across three seasons.',
        'Weekly student observations revealed a steady rise in bumblebees and monarch butterflies.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Why did students choose three different flowering plants?', choices: ['To offer nectar in three seasons', 'To keep insects away from the school', 'To shade a nearby path all summer'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that gives evidence the project worked.', evidenceIndex: 2 },
      ],
    },
    10: {
      step: 10, form: 'C', title: 'Tracking Tidal Marsh Recovery',
      sentences: [
        'After a narrow culvert was replaced with a wide bridge, seawater reentered the upper marsh.',
        'Within two summers, native cordgrass reclaimed bare mudflats and stabilized the shoreline.',
        'Hydrologists confirmed that restoring natural tidal exchange improved habitat resilience during storms.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What triggered the recovery of the upper marsh?', choices: ['Restoring the flow of seawater', 'Pumping fresh water onto mudflats', 'Building a taller concrete seawall'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that explains the long-term storm benefit.', evidenceIndex: 2 },
      ],
    },
  };

  Object.keys(FORM_C_CAPSTONES).forEach(function (k) {
    FORM_C_CAPSTONES[k].passage = FORM_C_CAPSTONES[k].sentences.join(' ');
  });

  // ==================== 5. WORD_SOUNDS_WORDLIST_EN.JS GENERATOR (~3,000+ RECORDED WORDS!) ====================

  var irregularShort = { put: 1, son: 1, ton: 1, won: 1 };
  var IRREGULAR_VCE_SKIP = { dove: 1, vase: 1, glove: 1, shove: 1, have: 1, come: 1, some: 1, done: 1, love: 1, move: 1, give: 1, live: 1, gone: 1, none: 1, one: 1, were: 1, sure: 1, lose: 1, whose: 1 };

  function classifyWordlistByStep(wordlistApi) {
    var buckets = { 3: [], 4: [], 5: [], 6: [], 7: [], 8: [] };
    if (!wordlistApi || typeof wordlistApi.rows !== 'function') return buckets;
    var rows = wordlistApi.rows();
    for (var i = 0; i < rows.length; i += 1) {
      var r = rows[i];
      if (!r || !r.hasClip || r.blocked || r.nearBlocked || r.dropBlocked || r.british) continue;
      if (Number(r.books || 0) < 20) continue;
      var w = String(r.word || '').toLowerCase();
      if (!/^[a-z]{3,8}$/.test(w)) continue;

      if (r.syllables === 1 && w.length === 3 && /^[bcdfghjklmnpqrstvwxyz][aeiou][bcdfgklmnptz]$/.test(w) && !/[aeiou][rwy]$/.test(w) && r.sounds === 3) {
        if (!irregularShort[w]) buckets[3].push(r);
      } else if (r.syllables === 1 && w.length <= 5 && /^(?:sh|ch|th|wh)[aeiou][bcdfgklmnptz]$|^[bcdfghjklmnpqrstvwxyz][aeiou](?:sh|ch|th|ck)$/.test(w)) {
        buckets[4].push(r);
      // A consonant cluster must be visible in the spelling. Counting only
      // sounds would admit cube (the vowel can have a glide) and coax.
      } else if (r.syllables === 1 && w.length >= 4 && w.length <= 5 && r.sounds === w.length &&
          r.shape && /CC/.test(r.shape) && /^[^aeiou]*[aeiou][^aeiou]+$/.test(w) &&
          /[^aeiou]{2}/.test(w) && !/(sh|ch|th|wh|ck|qu|[aeiou]r)/.test(w)) {
        buckets[5].push(r);
      } else if (r.syllables === 1 && /^[bcdfghjklmnpqrstvwxyz]{1,2}[aeiou][bcdfgklmnpstvz]e$/.test(w) && !IRREGULAR_VCE_SKIP[w] && !/[aeiou]re$/.test(w)) {
        buckets[6].push(r);
      } else if (r.syllables === 1 && w.length >= 4 && w.length <= 6 && /(ai|ay|ee|ea|oa|ar|or|ir|ur)/.test(w) && !/^(are|ear|air|our)$/.test(w)) {
        buckets[7].push(r);
      } else if (r.syllables <= 2 && w.length >= 4 && w.length <= 7 && /(oi|oy|ou|ow|au|aw|dge|tch|^kn|^wr)/.test(w)) {
        buckets[8].push(r);
      }
    }
    return buckets;
  }

  var wordModels = root && root.AlloPathwayWordModels;
  function sameSound(a, b) {
    if (!wordModels && typeof module === 'object' && module.exports && typeof require === 'function') {
      wordModels = require('./packets_pathway_word_models.js');
    }
    var matches = wordModels && wordModels.homophones[a];
    return Array.isArray(matches) && matches.indexOf(b) >= 0;
  }

  function generateFromWordlist(wordlistApi, step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 3);
    if (s < 3 || s > 8 || !wordlistApi || typeof wordlistApi.rows !== 'function') return [];
    var buckets = opts._cachedBuckets || classifyWordlistByStep(wordlistApi);
    var pool = buckets[s] || [];
    if (pool.length < 4) return [];

    var seed = String(opts.seed || 'wl') + ':step' + s;
    var limit = Math.max(1, Math.min(200, Number(opts.limit) || 36));
    var picked = shuffle(pool, seed).slice(0, limit);
    var ruleLabels = {
      3: ['Short Vowel CVC Word', 'Listen for three sounds. Check the short vowel in the middle.'],
      4: ['Consonant Digraph Word', 'Look for two letters that work together to spell one consonant sound.'],
      5: ['Consonant Blend Word', 'Listen for the consonants next to each other. Keep each sound as you blend.'],
      6: ['Silent-e Long Vowel Word', 'Check the vowel sound. Look at the end of the word for a silent letter.'],
      7: ['Vowel Team or R-Controlled Word', 'Find the vowel and the letter beside it. Listen to how they sound together.'],
      8: ['Complex Spelling Pattern Word', 'Listen to the whole word. Look for a group of letters that spells one sound.'],
    };
    var info = ruleLabels[s];
    var out = [];

    picked.forEach(function (row, idx) {
      var w = row.word;
      // Prefer a close contrast from the same pattern. Walk the entire pool
      // once, even when its length shares factors with a fixed stride.
      var dists = [];
      var near = [];
      for (var d = 0; d < pool.length; d += 1) {
        var candidate = pool[(idx * 7 + d) % pool.length];
        var cand = candidate.word;
        if (cand === w || sameSound(w, cand) || dists.indexOf(cand) >= 0 || near.indexOf(cand) >= 0) continue;
        if (candidate.shape === row.shape && cand.length === w.length && cand[0] !== w[0] &&
            cand.slice(1) === w.slice(1) && !/^[cskgjwy]/.test(w) && !/^[cskgjwy]/.test(cand)) near.push(cand);
        else if (dists.length < 4) dists.push(cand);
      }
      dists = near.slice(0, 1).concat(dists, near.slice(1)).slice(0, 3);
      if (dists.length < 3) return;
      var choices = shuffle([w].concat(dists), 'wl_mc:' + w);
      var gPair = shuffle([w, dists[0]], 'wl_g:' + w);
      // A follow-up uses an unheard word from this pattern, without
      // displaying its first or last letter or reusing an earlier option.
      var testWords = [];
      for (var j = 0; j < pool.length && testWords.length < 2; j += 1) {
        var again = pool[(idx * 7 + 5 + j) % pool.length].word;
        if (choices.indexOf(again) < 0 && !sameSound(w, again) && testWords.indexOf(again) < 0 &&
            (!testWords.length || !sameSound(testWords[0], again))) testWords.push(again);
      }
      if (testWords.length < 2) testWords = dists.slice(1, 3);
      var check = shuffle(testWords, 'wl_check:' + w);
      out.push({
        id: 'wl_s' + s + '_' + w,
        source: 'wordlist_bank',
        itemType: 'mc',
        step: s,
        strand: 'phonics',
        skillCode: 'wl_step' + s + '_' + (row.shape || 'pattern').toLowerCase(),
        skillName: info[0],
        targetWord: w,
        prompt: 'Listen to the word and select the matching spelling.',
        stimulus: 'Tap "Hear word" to listen carefully.',
        choices: choices,
        answer: choices.indexOf(w),
        guidedChoices: gPair,
        guidedAnswer: gPair.indexOf(w),
        visualCue: w.toUpperCase() + ' (' + row.sounds + ' sounds)',
        guidedHint: info[1],
        microLesson: {
          ruleTitle: info[0],
          ruleBody: info[1],
          workedExamples: [{ word: w, breakdown: w, cue: 'Listen again. Check the spelling from left to right.' }],
          checkPrompt: 'Listen for a new word. Which spelling matches?',
          checkAudioWord: testWords[0],
          checkStimulus: 'Hear the new word.',
          checkChoices: check,
          checkAnswer: check.indexOf(testWords[0]),
        },
      });
    });
    return out;
  }

  // ==================== 6. VOCAB BANK SHARD ADAPTER ====================
  function generateFromVocabBank(vocabEntries, step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 5);
    if (!vocabEntries || typeof vocabEntries !== 'object') return [];
    var keys = Object.keys(vocabEntries);
    var raw = [];
    for (var i = 0; i < keys.length; i += 1) {
      var word = keys[i];
      var rec = vocabEntries[word];
      if (!rec || typeof rec.def !== 'string' || !Array.isArray(rec.wrong) || rec.wrong.length < 3) continue;
      if (s <= 5 && word.length > 7) continue;
      if (s >= 8 && word.length < 6) continue;
      var choices = shuffle([rec.def].concat(rec.wrong.slice(0, 3)), 'vb:' + word);
      var gPair = shuffle([rec.def, rec.wrong[0]], 'vbg:' + word);
      raw.push({
        id: 'vb_s' + s + '_' + word.toLowerCase(),
        source: 'vocab_bank',
        itemType: 'mc',
        step: s,
        strand: 'vocabulary',
        skillCode: 'vocab_bank_' + word.toLowerCase(),
        skillName: 'Word Meaning (' + word + ')',
        targetWord: word,
        prompt: 'What does ' + word.toUpperCase() + ' mean?',
        stimulus: rec.example || word,
        choices: choices,
        answer: choices.indexOf(rec.def),
        guidedChoices: gPair,
        guidedAnswer: gPair.indexOf(rec.def),
        visualCue: rec.example ? ('Context: ' + rec.example) : word.toUpperCase(),
        guidedHint: 'Test each definition inside the sentence to see which one fits.',
        microLesson: {
          ruleTitle: 'Match Meaning in Context',
          ruleBody: word + ' means: ' + rec.def,
          workedExamples: [{ word: word, breakdown: rec.def, cue: rec.example || '' }],
          checkPrompt: 'Which meaning fits ' + word.toUpperCase() + '?',
          checkStimulus: rec.example || word,
          checkChoices: [rec.def, rec.wrong[1] || rec.wrong[0]],
          checkAnswer: 0,
        },
      });
    }
    var limit = Math.max(1, Math.min(60, Number(opts.limit) || 15));
    return shuffle(raw, String(opts.seed || 'vb') + ':s' + s).slice(0, limit);
  }

  var PICTURE_SOUND_ITEMS = buildPictureSoundMatchItems();
  var PHRASE_SCOOP_ITEMS = buildPhraseScoopItems();

  function getExpandedTactileForStep(step) {
    var s = Math.round(Number(step) || 1);
    return PICTURE_SOUND_ITEMS.concat(PHRASE_SCOOP_ITEMS).filter(function (it) { return it.step === s; });
  }

  function getFormCCapstone(step) {
    var s = Math.round(Number(step) || 1);
    return FORM_C_CAPSTONES[s] || null;
  }

  var api = {
    VERSION: VERSION,
    PICTURE_SPECS: PICTURE_SPECS,
    PICTURE_SOUND_ITEMS: PICTURE_SOUND_ITEMS,
    PHRASE_SCOOP_ITEMS: PHRASE_SCOOP_ITEMS,
    FORM_C_CAPSTONES: FORM_C_CAPSTONES,
    classifyWordlistByStep: classifyWordlistByStep,
    generateFromWordlist: generateFromWordlist,
    generateFromVocabBank: generateFromVocabBank,
    getExpandedTactileForStep: getExpandedTactileForStep,
    getFormCCapstone: getFormCCapstone,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayExpandedModes = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
