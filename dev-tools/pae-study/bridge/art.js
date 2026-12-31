// Inline, high-contrast pictograms. No font, image host or emoji glyph is required.
const marks = {
  book: '<path d="M12 6C9 4 5 4 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1M5 13l4 1M16 11l1 1 3-3"/>',
  listen: '<path d="M4 9h3l5-5v16l-5-5H4zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  expand: '<path d="m5 9 7 7 7-7"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  people: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4q6 4 0 8m1 3q5 1 5 6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
  home: '<path d="m2 11 10-9 10 9m-17-2v12h5v-7h4v7h5V9"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.4"/>',
  check: '<path d="m4 13 5 5 11-12"/>',
  timer: '<circle cx="12" cy="13" r="9"/><path d="M12 8v5l4 2M10 1h4"/>',
  speed: '<path d="M3 18a10 10 0 1 1 18 0H3ZM5 10l2 1m5-6v3m6 2-2 1m-4 4-4-3"/><circle cx="12" cy="15" r="1"/>',
  replay: '<path d="M4 4v6h6M4 10a9 9 0 1 1 1 7"/><path d="M11 9v6l5-3z" fill="currentColor"/>',
  englishReply: '<path d="M3 4h18v12h-9l-6 5v-5H3zM7 10h.2m4.8 0h.2m4.8 0h.2"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1"/>',
  record: '<path d="M8 5H5v16h14V5h-3m-8 6h8m-8 5h5"/><rect x="8" y="2" width="8" height="5" rx="2"/>',
  print: '<path d="M6 9V3h12v6M6 18H2V9h20v9h-4M6 14h12v8H6z"/>',
  share: '<path d="M4 12v9h16v-9M12 3v12M6 9l6-6 6 6"/>',
  download: '<path d="M4 16v5h16v-5M12 3v13M6 10l6 6 6-6"/>',
  wifi: '<path d="M2 8q10-9 20 0M5 12q7-6 14 0M9 16q3-3 6 0m-3 4v.1"/>',
  star: '<path fill="#ffcf65" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
  bookmark: '<path d="M5 3h14v18l-7-5-7 5z"/>',
  kept: '<path fill="#ffcf65" d="M5 3h14v18l-7-5-7 5z"/><path d="m9 10 2 2 4-5"/>',
  eye: '<path d="M1 12Q12-3 23 12 12 27 1 12Z"/><circle cx="12" cy="12" r="3.5"/>',
  play: '<path d="M7 4v16l13-8z" fill="currentColor"/>'
};
function icon(id) {
  return '<svg class="icon i-' + id + '" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">' + marks[id] + '</svg>';
}

// Portland harbor, drawn once for the welcome and return screens.
const coast = `<svg class="coast" aria-hidden="true" focusable="false" viewBox="0 0 480 250" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path fill="#cfebe4" d="M5 196C22 99 77 37 151 61c71 22 83-75 186-53 76 16 101 88 138 188z"/>
  <circle cx="315" cy="101" r="59" fill="#ffba4c"/>
  <path fill="#fffdf5" d="M33 93h103c-5-16-21-13-24-12-6-33-54-29-56 0-12-2-20 3-23 12Zm293-32h108c-15-16-27-9-31-11-7-26-46-27-50 1-11 0-18 1-27 10Z"/>
  <path fill="#69af9d" d="M11 177q26-47 63-38 37-28 95-8 38-20 91 4 34 2 59 23 96-40 153 23Z"/>
  <path d="M220 46q10-2 14 6 4-10 15-11M60 41q9-2 13 4 3-8 11-8m290 67q9-2 13 4 3-8 11-8" stroke="#143648" stroke-linecap="round" stroke-width="4"/>
  <path fill="#f7f1df" d="M54 131h72v45H54zM144 145h72v35h-72z"/>
  <path fill="#df5a35" d="m46 133 29-24h37l18 24Zm96 13 22-20h43l19 20Z"/>
  <path fill="#19394b" d="M66 144h11v16H66zm21 0h11v16H87zm87 10h9v13h-9zm20 0h9v13h-9z"/>
  <path fill="#fffef3" stroke="#19394b" stroke-width="3" d="m128 73-15 101h48L146 73z"/>
  <path fill="#203d50" d="M119 67h36v10h-36zm5-28h26v30h-26zm-5-1 18-16 18 16zm13 55h8v14h-8zm0 30h8v14h-8zm-2 29h12v22h-12z"/>
  <path fill="#ffba4c" d="M129 44h6v17h-6zm10 0h6v17h-6z"/>
  <path fill="#155d58" d="m11 183 39-24 33 3 28-6 29 10 21-3 39 10 35 15H11zm350 0 35-33 39 10 20 17 16 6z"/>
  <path fill="#13837e" d="M1 183q94 0 207 2 121-8 269 0-12 49-90 53-122 16-242 0Q30 234 1 183Z"/>
  <path fill="#095564" d="M27 209q169 14 233 0 129-21 205-6-29 39-131 40-227 16-307-34Z"/>
  <path stroke="#8cd4c7" stroke-width="5" stroke-linecap="round" d="M64 198h74m-31 24h78m185-4h51m-195-24h21m-6 38h46"/>
  <path stroke="#19394b" stroke-width="4" stroke-linecap="round" d="M329 120v80"/>
  <path fill="#fffdf5" d="m322 124-49 65h49z"/>
  <path fill="#f47a48" d="m336 141 31 48h-31z"/>
  <path fill="#112f43" d="M263 196h117l-16 16h-83z"/>
</svg>`;

const images = {
  slowTalk: '<path fill="#b0e8db" d="M14 7h47q10 0 10 10v20q0 10-10 10H36L19 61V47h-5Q4 47 4 37V17Q4 7 14 7Z"/><path stroke-width="7" d="M19 26h.1m15 0h.1m15 0h.1"/><circle cx="70" cy="50" r="21" fill="#ffca61"/><path d="M70 36v14l-10 6"/>',
  english: '<path fill="#fff9e9" d="M9 10h44v32H33L22 54V42H9z"/><path fill="#ffbf4a" d="M41 30h46v29H75v12L62 59H41z"/><path d="M19 21h24M19 30h13M52 43h3m7 0h3m7 0h3"/>',
  school: '<path fill="#f5b942" d="M21 35v19q27 18 54 0V35"/><path fill="#277675" d="m4 30 44-20 44 20-44 19Z"/><path d="M87 34v24"/><path stroke="#c5481e" d="M87 52v10"/>',
  citizen: '<path fill="white" d="M13 33h70v32H13z"/><path fill="#ffbf4a" d="M8 63h80v7H8zm0-37h80v8H8z"/><path fill="#b0ded6" d="M28 25a20 20 0 0 1 40 0z"/><path d="M48 6V1M23 36v24m17-24v24m17-24v24m16-24v24"/>',
  drive: '<path fill="#e5623b" d="m14 38 9-23h50l9 23v26H14Z"/><path fill="white" d="m23 35 6-15h38l6 15Z"/><path d="M15 58h66M22 65v5m52-5v5"/><circle cx="28" cy="47" r="5" fill="#ffdc87"/><circle cx="68" cy="47" r="5" fill="#ffdc87"/>',
  health: '<path d="M33 23v-9h30v9"/><rect x="10" y="22" width="76" height="48" rx="9" fill="white"/><path stroke="none" fill="#087464" d="M42 29h12v11h11v12H54v11H42V52H31V40h11z"/>',
  job: '<path d="M34 22v-9h28v9"/><rect x="9" y="22" width="78" height="44" rx="5" fill="#db683e"/><path fill="#ffbf4a" d="M9 22h78v19q-37 12-78 0Z"/><rect x="42" y="39" width="12" height="13" rx="2" fill="#fff"/>',
  welcome: '<path fill="#f7b23b" d="M3 73q0-30 23-30t23 30"/><circle fill="#975136" cx="26" cy="29" r="16"/><path fill="#133949" d="M9 28Q5 3 27 8q18-2 16 16-14 3-21-7z"/><path d="M24 34q4 4 8 0"/><path fill="#0f8377" d="M53 73Q36 48 54 24q5-17 21-12 14 2 15 27l4 34"/><path fill="#efaa71" d="M77 23q10 22-7 25-21-2-11-22Z"/><path d="M63 36q4 4 8 0M40 5l5 6m10-7-3 7"/>',
  name: '<rect x="6" y="12" width="84" height="55" rx="8" fill="#fff"/><path d="M7 27h82" stroke="#0c786f" stroke-width="9"/><rect x="37" y="4" width="22" height="13" rx="3" fill="#f9bd43"/><circle cx="25" cy="42" r="6" fill="#98573c"/><path d="M16 58q9-17 18 0" fill="#19847b"/><path d="M44 42h32m-32 10h22"/>',
  address: '<path fill="#ffcb60" d="M7 23h82v45H7z"/><path fill="#fff" d="m7 23 41 30 41-30Z"/><path d="M7 68l29-23m53 23L60 45"/>',
  phone: '<rect x="26" y="4" width="44" height="68" rx="7" fill="#196864"/><path fill="#fff" d="M31 14h34v46H31z"/><path stroke="#fff" d="M46 66h4"/><path d="M78 18q8 9 0 18M18 18q-8 9 0 18"/>',
  date: '<rect x="12" y="14" width="72" height="55" rx="5" fill="#fff"/><path fill="#f07b49" d="M12 14h72v14H12z"/><path d="M30 7v13M66 7v13M25 40h6m13 0h6m13 0h6M25 54h6m13 0h6m13 0h6"/>',
  signature: '<path d="M6 62h82M7 55Q34-1 27 50q-2 9 10-7-5 16 13 9"/><path fill="#fad051" d="m48 54 3-13L81 9l10 10-30 32Z"/>',
  exit: '<rect fill="#087561" x="6" y="14" width="84" height="50" rx="5"/><path stroke="white" d="M36 25H20v29h16m-4-14h40L61 29m11 11L61 51" stroke-width="5"/>',
  stop: '<path fill="#b82a22" d="M34 4h28l20 20v28L62 72H34L14 52V24Z"/><text stroke="none" x="48" y="45" fill="white" font-family="sans-serif" font-size="20" font-weight="bold" text-anchor="middle">STOP</text>',
  walk: '<circle cx="52" cy="14" r="8" fill="#16394b"/><path stroke-width="7" d="m49 26-6 18-17 21m17-21 13 6 7 17M26 39l14-12 10 1 9 11 13 2"/>',
  help: '<circle cx="48" cy="38" r="32" fill="#ffce62"/><path d="M36 29a12 11 0 1 1 20 8l-8 6v4m0 10v1" stroke-width="7"/>',
  pay: '<path fill="#96d5aa" d="M5 17h86v46H5z"/><circle cx="48" cy="40" r="16" fill="#fff"/><path d="M14 40h6m56 0h6M53 33q-11-2-10 4 0 2 5 3 10 1 3 7h-9m6-18v22"/>',
  rent: '<path fill="#fff" d="M18 33h60v37H18z"/><path fill="#e47041" d="M6 35 48 6l42 29Z"/><path fill="#0b837d" d="M38 45h20v25H38z"/>',
  bus: '<rect x="17" y="5" width="62" height="60" rx="10" fill="#feb733"/><rect x="24" y="19" width="48" height="24" rx="2" fill="#fff"/><path d="M48 19v24M36 12h24M28 54h5m30 0h5M27 65v6m42-6v6M10 27v10m76-10v10" stroke-width="5"/>',
  clinic: '<path fill="white" d="M14 68V23h16V8h36v15h16v45Z"/><path fill="#0d7367" d="M40 68V50h16v18Z"/><path stroke="#08725f" stroke-width="7" d="M48 17v19m-10-9h20"/><path d="M24 34v8m48-8v8M24 52v7m48-7v7"/>',
  doctor: '<path fill="#fff" d="M16 72q0-31 32-31t32 31"/><circle cx="48" cy="26" r="17" fill="#bc744f"/><path fill="#113444" d="M31 24Q28 3 49 6q19 1 17 18-15 0-22-10Z"/><path d="M43 31q5 4 10 0M30 47q-4 25 10 15 5-6 0-18m21 1v15"/><circle cx="61" cy="63" r="5" fill="#02a48b"/>',
  office: '<path fill="#d4ece7" d="M22 7h52v63H22Z"/><path stroke-width="7" d="M35 20h3m17 0h3M35 34h3m17 0h3M35 48h3m17 0h3"/><path fill="#ffbf4a" d="M41 60h14v10H41z"/>',
  morning: '<path fill="#ffc13a" d="M23 57a25 25 0 0 1 50 0Z"/><path d="M6 57h84M48 11v10M16 21l8 8m56-8-8 8M6 38l10 3m74-3-10 3M25 66h42"/>',
  afternoon: '<circle cx="48" cy="38" r="20" fill="#ffc13a"/><path d="M48 4v7m0 54v7M14 38h7m54 0h7M24 14l5 5m38 38 5 5m0-48-5 5M29 57l-5 5"/>',
  thanks: '<path d="M48 67 12 34C-1 8 31 1 48 22 66 2 97 9 84 34Z" fill="#df5d43"/>',
  wait: '<path fill="#ff963c" d="M36 67 20 39q-1-11 8-5l7 9V17q3-10 9-1v16V9q5-8 9 0v22-18q5-7 9 0v22-11q5-6 9 1v28L61 67Z"/>',
  crossing: '<path fill="#ffcb42" d="M48 3 86 38 48 73 10 38Z"/><circle cx="50" cy="22" r="4" fill="#153349"/><path d="M49 30l-6 12-9 8m10-9 11 4 4 8M36 38l9-8 13 7m-24 19h28" stroke-width="4"/>',
  pharmacy: '<rect x="23" y="16" width="50" height="55" rx="10" fill="#fff"/><path fill="#f59f48" d="M20 6h56v13H20Z"/><path d="M48 32v25M36 44h24" stroke="#0a7066" stroke-width="8"/>',
  wash: '<path fill="#b4dfdd" d="M10 14h23q8 0 8 9v6h14V18Q53 5 42 5H10Z"/><path stroke="#126587" d="M38 36v5m12-5v5m11-5v5"/><path fill="#e7a16f" d="m12 52 13-4 21 5 15-5 5 6-20 13-33-4Zm72 0-10-5-19 11-11 10h24l16-5Z"/>',
  clock: '<circle cx="48" cy="38" r="32" fill="white"/><path d="M48 14v24L32 29" stroke-width="5"/><circle cx="48" cy="38" r="3" fill="#ffd868"/>',
  directions: '<path d="M48 5v65"/><path fill="#ffca51" d="M21 10h51l15 11-15 11H21z"/><path fill="#78ccb9" d="M73 40H24L9 51l15 11h49z"/>',
  forms: '<rect x="18" y="8" width="60" height="64" rx="5" fill="white"/><path fill="#ffcb60" d="M32 3h32v13H32z"/><path d="M30 29h36M30 41h25M30 54h17"/>'
};
Object.assign(images, { class: images.school, work: images.job, hospital: images.clinic, reading: images.forms,
  open: '<path d="M18 68V6h58v62"/><path fill="#4aa796" d="M18 6 55 18v54L18 68Z"/><path d="M44 45h2"/>',
  closed: '<rect x="18" y="29" width="60" height="41" rx="6" fill="#ffc448"/><path d="M30 29V20a18 16 0 0 1 36 0v9M48 45v9" stroke-width="6"/>',
  tomorrow: images.date, emergency: images.exit, floor: images.wait });
function art(key, label) {
  return '<svg class="art" focusable="false" ' + (label ? 'role="img" lang="en" aria-label="' + escapeText(label) + '"' : 'aria-hidden="true"') +
    ' viewBox="0 0 96 76" fill="none" stroke="#15364a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">' + images[key] + '</svg>';
}

// Match the cut-out cards used for time and bus-number practice. The text on
// each button remains the accessible name. Never mirror a clock in RTL mode.
function choicePicture(value) {
  const face = (x, y, n, size) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" stroke="none" fill="#123249" font-family="sans-serif" font-weight="bold" font-size="' + size + '">' + n + '</text>';
  let drawing;
  if (/^Bus (2|5|10)$/.test(value)) {
    drawing = '<rect x="10" y="5" width="76" height="79" rx="12" fill="#ffbc38"/>' +
      '<rect x="19" y="12" width="58" height="29" rx="5" fill="white"/>' + face(48, 36, value.slice(4), 27) +
      '<rect x="19" y="47" width="58" height="17" rx="2" fill="#c9eae4"/><path d="M48 47v17M38 72h20M38 77h20"/>' +
      '<g fill="white"><circle cx="23" cy="74" r="5"/><circle cx="73" cy="74" r="5"/></g>' +
      '<path d="M22 85v5h10v-5m32 0v5h10v-5" fill="#123249"/>';
  } else if (/^(3|9|10):00$/.test(value)) {
    const angle = Number(value.split(':')[0]) * Math.PI / 6;
    const ticks = Array.from({ length: 12 }, (_, i) =>
      '<path transform="rotate(' + (i * 30) + ' 48 48)" d="M48 7v4"/>').join('');
    drawing = '<circle cx="48" cy="48" r="45" fill="white"/>' + ticks +
      face(48, 24, '12', 14) + face(77, 53, '3', 14) + face(48, 82, '6', 14) + face(19, 53, '9', 14) +
      '<path d="M48 48V27" stroke-width="4"/><path d="M48 48l' + Math.round(16 * Math.sin(angle)) +
      ' ' + Math.round(-16 * Math.cos(angle)) + '" stroke-width="7" stroke="#00736b"/><circle cx="48" cy="48" r="3" fill="#123249"/>';
  } else {
    const sign = { EXIT: 'exit', OPEN: 'open', STOP: 'stop', CLOSED: 'closed', 'WASH HANDS': 'wash' }[value];
    return sign ? art(sign) : '';
  }
  return '<svg class="art" aria-hidden="true" focusable="false" dir="ltr" viewBox="0 0 96 96" fill="none" stroke="#123249" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + drawing + '</svg>';
}
