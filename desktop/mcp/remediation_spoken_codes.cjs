'use strict';

// Speech aliases are separate from source text, captions and searchable labels.
// Spell a marked code, a sequence of letter names, a known initialism or a
// stand-alone label. Capitals alone do not identify an initialism (e.g. FERPA).
const VERSION='letters-4';
const languages=Object.freeze({
  en:'English',es:'Spanish',fr:'French',pt:'Portuguese',ar:'Arabic',fa:'Persian',
  so:'Somali',km:'Khmer',vi:'Vietnamese',ln:'Lingala',rw:'Kinyarwanda',ach:'Acholi',
  ht:'Haitian Creole',ps:'Pashto',sw:'Swahili',he:'Hebrew',ur:'Urdu',zh:'Chinese',
  de:'German',it:'Italian',tr:'Turkish',hi:'Hindi',ja:'Japanese',ko:'Korean'
});
const names=Object.freeze({
  fr:'a bé cé dé euh effe gé ache i ji ka elle emme enne o pé ku erre esse té u vé double-vé ixe i-grec zède',
  es:'a be ce de e efe ge hache i jota ka ele eme ene o pe cu erre ese te u uve uve-doble equis ye zeta',
  pt:'á bê cê dê ê efe gê agá i jota cá ele eme ene ó pê quê erre esse tê u vê dáblio xis ípsilon zê',
  'pt-pt':'á bê cê dê é efe gê agá i jota capa ele eme ene ó pê quê erre esse tê u vê dáblio xis ípsilon zê',
  vi:'a bê xê dê e ép giê hát i gi ca e-lờ em-mờ en-nờ o pê quy e-rờ ét tê u vê vê-kép ích i-dài dét'
});
const separators=Object.freeze({
  fr:['tiret','barre oblique','point'], es:['guion','barra','punto'],
  pt:['hífen','barra','ponto'], vi:['gạch ngang','gạch chéo','chấm']
});
const leadingZero=Object.freeze({fr:'zéro',es:'cero',pt:'zero',vi:'không'});
const shortNames=new Set('ABC PPS NEPN NSBA JRA IEP LRE MTSS PBIS PDF HTML URL USM SMCC MECDHH GBSD FPAE FPPS ESL ELL ML MLL PTA PTO K12 ADA WCAG ID ISBN DOB USA EPS ESEA UDL DHS PHS CBHS KMS LMS MMS EECS OAE ACR LNG LYS PRS RCH TAL BDT PAE MLC BVR FTE ELD LTEL FY SY MRS CFR'.split(' '));
// Keep the identifiers from the published policy index separate from ordinary
// words. A suffix such as E3 is part of the code, even in a translated title.
const policies=new Set('IJNDB-R IHBAC ACAA IHBEA IHBEA-E IHBAA EBCD EEBB-R EFB EFEA IHBAF IHBGC-E3 IHBGC IKF JICC-R JKF-R JLCD-E2 JLID-A JRA-E KLGB KLMA-1 JKAA JKAA-R JICK JEA JJIF JICH JHB IIJ JICC JLCB IJJ-R2 JL-A JLCD ACAB JKGB KEB KFD'.split(' '));
const policyCue=/(?:^|[^\p{L}])(?:NEPN\s*\/\s*NSBA|politique|política|politica|norma|formulaire|formulário|formulario|procédure|procedimento|procedimiento|avis|aviso|chính sách)\s*[:#–-]?\s*$/iu;
const acronyms=new Set('FERPA UNESCO UNICEF NASA STEM COVID AIDS ELISA WIDA ESSA IDEA FAPE ACT SAT PATHS CASAS'.split(' '));
const codeIntro=/(?:^|[^\p{L}])(?:code|código|códigos|codes|référence|seção|secção|sección|secciones|section|sections|article|annexe|option|options|opção|opciones|opción|alternativa|bloc|bloco|bloque|block|période|período|grade|groupe|grupo|classe|turma|sala|horario|formulaire|formulario|formulário|lớp|mục|nhóm|apêndice|annex|anexo|inciso|anexos|apartado|annexes|letra|lettre|lettres|mã|kode|رمز|کد|លេខកូដ|koodhka|namba)(?:\s+(?:n[°ºo]|no)\.?)?\s*[:#–-]?\s*$/iu;
// A heading can introduce an ordinary word in capitals or a section
// number. Keep such text intact unless the caller explicitly marks a code.
const sectionLabel=/(?:^|[^\p{L}])(?:seção|secção|sección|secciones|section|sections|article|parte|partie|mục|chapitre|capítulo|titre|título)\s*[:#–-]?\s*$/iu;
const wordLabel=/(?:^|[^\p{L}])(?:option|options|opção|opciones|opción|alternativa|bloc|bloco|bloque|block|période|período|grade|groupe|grupo|classe|turma|sala|horario|formulaire|formulario|formulário|lớp|mục|nhóm|seção|secção|sección|secciones|section|sections|article)\s*[:#–-]?\s*$/iu;
const protectedParts=/\b(?:[a-z][a-z0-9+.-]*:\/\/|www\.|mailto:|tel:)\S+|[^\s<>()]+@[^\s<>()]+|\b[\w.-]+\.(?:com|edu|gov|org|net|us|pdf|xlsx?|docx?|html?)\b(?:[/?#]\S*)?/giu;
const tokens=/(?<![\p{L}\p{M}\p{N}_@])(?:(?:[A-Z]\.){2,10}[A-Z]\.?[‑–−-][A-Z]\d{0,4}|[A-Z](?:(?:\s*[.,·]\s*|\s+)[A-Z]){1,11}|(?=[A-Z0-9./‑–−-]{1,22}(?![A-Z0-9./‑–−-]))(?:[A-Z]{1,7}|\d{1,5})(?:[./‑–−-](?:[A-Z]{1,7}\d{0,4}|\d{1,5})){1,4}|[A-Z]+\d+[A-Z]?|\d+[A-Z]{1,3}|[A-Z]{1,8})(?![\p{L}\p{M}\p{N}_@])/gu;

function languageInfo(language){
  const tag=String(language||'').trim().replace(/_/g,'-').toLowerCase();
  if(!/^[a-z]{2,3}(?:-[a-z0-9]{1,8})*$/.test(tag))return {tag:'',base:'',name:''};
  const base=tag.split('-')[0],label=languages[base]||tag;
  return {tag,base,name:base===tag?label:label+' ('+tag+')'};
}
// Extend a marked label through a list (Section A et B, A, B ou C).
// Require a label, punctuation or a whole isolated list to avoid ordinary prose.
const list=/(?<![\p{L}\p{M}\p{N}_@])(?:[A-Z](?:\s*[,;]\s*(?:(?:et|ou|et\/ou|y|o|u|e|và|hoặc|and|or)\s+)?|\s+(?:et|ou|et\/ou|y|o|u|e|và|hoặc|and|or)\s+|\s*[&/–—-]\s*)){1,11}[A-Z](?![\p{L}\p{M}\p{N}_@])/gu;
function joinedLabels(source){
  const indexes=new Set();
  for(const m of source.matchAll(list)){
    const before=source.slice(0,m.index).trim(),after=source.slice(m.index+m[0].length).trim();
    if(!codeIntro.test(before.slice(-60))&&!/[,;]/.test(m[0])&&(before||!/^[.!?:]?$/.test(after))&&
        !/^[A-Z]\s+(?:et|ou|o|y|e|hoặc|và)\s+[A-Z]$/u.test(m[0]))continue;
    for(const ch of m[0].matchAll(/[A-Z]/g))indexes.add(m.index+ch.index);
  }
  // A group of answer labels such as "(A) Oui, (B) Non" is a list.
  // Do not treat a lone parenthesis in prose as an alphabet exercise.
  const brackets=[...source.matchAll(/(?:^|[\s,;:])(?:\([A-Z]\)|\[[A-Z]\])(?=$|[\s,;:])/gu)];
  if(new Set(brackets.map(m=>m[0].at(-2))).size>1){
    for(const m of brackets)indexes.add(m.index+m[0].length-2);
  }
  return indexes;
}
function isCode(raw,source,index,force,joined){
  if(!/[A-Z]/.test(raw)||acronyms.has(raw)&&!force)return false;
  const before=source.slice(0,index).trim(),after=source.slice(index+raw.length).trim();
  const label=/^[(\[{«“"'•]*$/.test(before)&&/^[\].:)»”"',!?;]*$/.test(after);
  if(force||shortNames.has(raw)||policies.has(raw))return true;
  if(policyCue.test(before.slice(-60))&&/^[A-Z]{2,5}(?:[-/][A-Z0-9]{1,4})?$/.test(raw)&&
    (!after||/^[:.),–-]/.test(after)||/NEPN\s*\/\s*NSBA/i.test(before.slice(-22))))return true;
  const open=before.slice(-64).replace(/[(\["«“‘]\s*$/u,'').trimEnd();
  const context=codeIntro.test(open);
  if(/[,\s·]/.test(raw)||/^(?:[A-Z]\.)+[A-Z]\.?(?:[‑–−-][A-Z]\d{0,4})?$/.test(raw)){
    // Two adjacent one-letter words can be ordinary prose (e.g. French "il y a").
    return label||context||/[.,·]/.test(raw)||raw.replace(/[^A-Z]/g,'').length>=3;
  }
  if(raw.length===1){
    const wrapped=(before==='('&&/^\)\s/u.test(after))||(before==='['&&/^\]\s/u.test(after));
    return label||context||joined.has(index)||wrapped||(!before&&/^[.):]\s/u.test(after));
  }
  if(/^\d/.test(raw)&&!context)return false;
  if(/^[A-Z]{1,4}\d/.test(raw))return context||label;
  if(context&&wordLabel.test(before.slice(-60))&&/^[A-Z]{2,}$/.test(raw))
    return raw==='RTI'||raw==='EK'||raw==='PK';
  if(context)return raw.length<=12;
  if(/^([A-Z]{1,6}[/‑–−-]){1,3}[A-Z]{1,6}$/.test(raw)){
    const parts=raw.split(/[/‑–−-]/u);
    return parts.some(x=>shortNames.has(x)||x.length===1||!/[AEIOUY]/.test(x))&&!parts.some(x=>acronyms.has(x));
  }
  return false;
}
function spokenCodes(value,lang,options={}){
  const source=String(value??'');
  const {tag,base,name}=languageInfo(lang);
  const out={text:source,replacements:0,review:0,direction:'',version:VERSION};
  if(!base||base==='en'||options.disabled||!/[A-Z]/.test(source))return out;
  const map=(names[tag]||names[base])?.split(' '),symbols=separators[base];
  const protectedRanges=Array.from(source.matchAll(protectedParts),m=>[m.index,m.index+m[0].length]);
  const joined=joinedLabels(source);
  let part=0,found=0;
  out.text=source.replace(tokens,(raw,at)=>{
    while(part<protectedRanges.length&&at>=protectedRanges[part][1])part++;
    if(part<protectedRanges.length&&at+raw.length>protectedRanges[part][0])return raw;
    if(!options.force&&!joined.has(at)&&/^[IVXLCDM]+(?:\.[A-Z])?$/.test(raw)&&sectionLabel.test(source.slice(Math.max(0,at-60),at))){
      out.review++;
      return raw;
    }
    if(!isCode(raw,source,at,options.force===true,joined))return raw;
    found++;
    if(!map){out.review++;return raw;}
    // A period in a code can separate fields. A dotted initialism already
    // has one pause between letters, so retain only genuine code separators.
    const initials=/^(?:[A-Z]\.)+[A-Z]\.?(?:[‑–−-][A-Z]\d{0,4})?$/.test(raw.replace(/\s+/g,''));
    const sequence=(raw.match(/[A-Z]|\d+|[./‑–−-]/g)||[]).filter(ch=>!initials||ch!=='.');
    if(!sequence.length)return raw;
    const result=sequence.map(ch=>{
      if(/^[A-Z]$/.test(ch))return map[ch.charCodeAt(0)-65];
      if(ch==='/')return symbols[1];
      if(ch==='.')return symbols[2];
      if(/^0\d/.test(ch))return Array.from(ch,d=>d==='0'?leadingZero[base]:d).join(', ');
      if(/^[‑–−-]$/.test(ch))return symbols[0];
      return ch;
    }).join(', ');
    out.replacements++;
    return result;
  });
  if(found)out.direction='Use '+name+' letter names and punctuation for spelled codes, even in short labels. Keep the same language throughout.';
  return out;
}
module.exports={spokenCodes,languageInfo,VERSION};
