import {it as test} from 'vitest';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const PREFIX='../desktop/mcp/';
const qa=require(PREFIX+'remediation_delivery_qa.cjs');
const website=require(PREFIX+'remediation_website_kit.cjs');
const voice=require(PREFIX+'remediation_spoken_codes.cjs');
const form=require(PREFIX+'remediation_fillable_form.cjs');
const fixture=files=>qa.inspectDelivery('virtual',{package:{files:Object.keys(files),read:f=>Buffer.from(files[f])}});
const page=inner=>'<!doctype html><html lang="en"><title>Fiction</title><body><main><h1>Fixture</h1>'+inner+'</main></body></html>';
test('Privacy includes callouts, translations, annotations, captions and speech text without copying matches',()=>{
 for(const [f,body] of [
  ['03_ACCESSIBLE_WEB_VERSION.html',page('<aside role="note">Join code: <code>EXAMPLE</code></aside>')],
  ['accessible_fr.html',page('<table><tr><th>Code de classe</th><td>EXAMPLE</td></tr></table>')],
  ['accessible_pt.html',page('<img alt="Código da turma: EXAMPLE">')],
  ['accessible_es.html',page('<span aria-label="Código de clase: EXAMPLE"></span>')],
  ['accessible_fr.html',page('<p>Co<strong>de</strong> de classe <i>:</i> EXAMPLE</p>')],
  ['audio.vtt','WEBVTT\n\n00:00:01.000 --> 00:00:03.000\nJoin code: <b>EXAMPLE</b>'],
  ['speech.json',JSON.stringify({speech:'Join code: EXAMPLE'})],
  ['note.txt','Join code: EXAMPLE']]){
   const r=fixture({[f]:body});assert.equal(r.byType['classroom-access-code'],1,f);
   assert(!JSON.stringify(r).includes('EXAMPLE'));
   assert.equal(r.publicationApproved,false);
 }
 for(const t of ['Join code club on Tuesdays.','Block 1: Algebra','Block 3: Reading','Block 2: Mathematics','<script>const x="Join code: EXAMPLE"</script>']){
   assert.equal(qa.contentRisk(page(t)).privacy,false);
 }
 assert(qa.contentRisk(page('<p>Block 1: abcd1234</p>')).privacy);
 assert(qa.contentRisk(page('<p>Join our class. Block 3: pretend</p>')).privacy);
 assert(!qa.contentRisk(page('<p>Block 1: algebra. Block 2: reading.</p>')).privacy);
});
test('Spoken schedule times stay separate from text while split invitation codes stay detectable',()=>{
 const transcript=(one,two)=>page([one,two].map((s,i)=>'<button class="allo-karaoke-cue"><span class="allo-karaoke-time">0:4'+i+'</span><span>'+s+'</span></button>').join(''));
 assert.equal(qa.contentRisk(transcript('Advisory / support block','Lunch')).privacy,false);
 assert(qa.contentRisk(transcript('Classroom code:','EXAMPLE')).privacy);
 assert(qa.contentRisk(page('<span class="allo-karaoke-time">Join code: EXAMPLE</span>')).privacy);
 assert(qa.contentRisk(transcript('Join our class','Block 1: ABCDEX')).privacy);
});
test('Staff copies match preferred, named and slugged reading pages',()=>{
 const row=n=>page('<table><caption>Tools</caption><tr><th scope="col">Count</th></tr><tr><td>'+n+'</td></tr></table>');
 for(const [read,review]of [['01_ACCESSIBLE_HTML_PREFERRED','04_HUMAN_REVIEW_COPY_UNSIGNED'],['sample','04_HUMAN_REVIEW_COPY_UNSIGNED'],['sample-accessible','sample-review']]){
  const run=n=>fixture({['copies/sample/'+read+'.html']:row(52),['copies/sample/'+review+'.html']:row(n)});
  const one=run(52);
  assert.equal(one.totals.tableComparisons,1,read);
  assert(!one.byType['staff-table-mismatch']);
  assert.equal(run(25).byType['staff-table-mismatch'],1,read);
 }
});
test('Books resolve real XML IDs, chapter links and label references without quoting source content',()=>{
 const zip=require(PREFIX+'zip_writer.cjs').zipFileMap;
 const wrap=s=>'<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml" lang="en"><head><title>Test</title></head><body>'+s+'</body></html>';
 const setup={
  mimetype:'application/epub+zip',
  'META-INF/container.xml':'<container><rootfiles><rootfile full-path="EPUB/test.opf"/></rootfiles></container>',
  'EPUB/test.opf':'<package xmlns="http://www.idpf.org/2007/opf" version="3.0"><manifest><item id="a" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="b" href="text/one%20word.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="b"/></spine></package>',
  'EPUB/nav.xhtml':wrap('<nav><a href="text/one%20word.xhtml?mode=read#%C3%A9">One</a></nav>'),
  'EPUB/text/one word.xhtml':wrap('<h1 id="&#233;">One &amp; two</h1><p aria-labelledby="é">Text</p><a href="#é">Back</a><a href="https://example.org/a?x=1&amp;y=2#outside">External</a>'),
 };
 const make=updates=>fixture({'example.epub':zip({...setup,...updates},'mimetype')});
 const sample=make({});
 assert.deepEqual(Object.keys(sample.byType).filter(k=>k.includes('epub')),[]);
 for(const [file,body,code]of [
  ['text/one word.xhtml',wrap('<p id="é">PRIVATE_TEST_VALUE & unfinished</p>'),'epub-xml'],
  ['text/one word.xhtml',wrap('<p id="é">x</p><p id="é">y</p>'),'epub-duplicate-id'],
  ['text/one word.xhtml',wrap('<p data-id="é">x</p><!-- <p id="é"/> -->'),'epub-missing-fragment'],
  ['text/one word.xhtml',wrap('<p id="é"><a href="#PRIVATE_TEST_VALUE">local</a></p>'),'epub-missing-fragment'],
  ['text/one word.xhtml',wrap('<p id="é" aria-describedby="é PRIVATE_TEST_VALUE">x</p>'),'epub-missing-label'],
  ['nav.xhtml',wrap('<a href="missing.xhtml#PRIVATE_TEST_VALUE">Chapter</a>'),'epub-missing-member'],
  ['nav.xhtml',wrap('<a href="#bad%ZZ">Broken</a>'),'epub-invalid-reference'],
  ['test.opf',setup['EPUB/test.opf'].replace('idref="b"','idref="PRIVATE_TEST_VALUE"'),'epub-spine'],
  ['test.opf',setup['EPUB/test.opf'].replace('properties="nav"',''),'epub-navigation']
 ]){
  const result=make({['EPUB/'+file]:body});
  assert.equal(result.byType[code],1,code);
  assert(!result.byType['unreadable-epub']);
  assert(!JSON.stringify(result).includes('PRIVATE_TEST_VALUE'));
 }
});

test('Review equation metadata in reading text, captions, braille and office runs without reporting the passage',()=>{
 const zip=require(PREFIX+'zip_writer.cjs').zipFileMap;
 const bad='data-allo-spoken="NEVER_COPY_THIS"';
 const good='<span class="eq-inline" role="math" data-allo-latex="a > b" data-allo-spoken="greater than">a &gt; b</span>';
 const book=content=>zip({mimetype:'application/epub+zip',
   'META-INF/container.xml':'<container><rootfile full-path="book.opf"/></container>',
   'book.opf':'<package xmlns="http://www.idpf.org/2007/opf"><manifest><item href="one.xhtml"/></manifest><spine/></package>',
   'one.xhtml':page(content)},'mimetype');
 const example={
   '03_ACCESSIBLE_WEB_VERSION.html':page('<p>θ" data-allo-<b>spoken</b>=&quot;NEVER_COPY_THIS&quot;</p>'),
   '04_HUMAN_REVIEW_COPY_UNSIGNED.html':page('<code>&lt;span class=&quot;eq-inline&quot; role=&quot;math&quot;&gt;</code>'),
   'accessible_fr.html':page('<img alt="data-allo-latex=&quot;NEVER_COPY_THIS&quot;">'),
   'math.md':'<span class="eq-inline" data-allo-latex="\\backslash" data-allo-spoken="backslash"><math><mi>\\</mi></math></span>frac{1}{2}',
   'one.md':'θ" '+bad, 'one.vtt':'WEBVTT\n\n00:00.000 --> 00:02.000\n'+bad,
   'one.brf':'DATA-ALLO-SPOKEN"70NEVER_COPY_THIS0',
   'one.docx':zip({'word/document.xml':'<w:p><w:t>data-allo-</w:t><w:t>latex=&quot;NEVER_COPY_THIS&quot;</w:t></w:p>'}),
   'one.epub':book('<p>'+bad+'</p><p>'+bad+'</p>')
 };
 const result=fixture(example);
 const warnings=result.issues.filter(t=>t.code==='check-spoken-markup');
 assert.equal(warnings.length,Object.keys(example).length);
 assert(warnings.every(t=>t.severity==='review'));
 assert.deepEqual(warnings.map(t=>t.file).sort(),Object.keys(example).sort());
 assert(!JSON.stringify(result).includes('NEVER_COPY_THIS'));
 const clean=fixture({'03_ACCESSIBLE_WEB_VERSION.html':page(good+'<script>const sample=\''+bad+'\'</script>'),
    'ok.md':good,'ok.epub':book(good),'ok.vtt':'WEBVTT\n\n00:00.000 --> 00:02.000\nA is greater than B.',
    'ok.xml':'<math data-allo-latex="a &gt; b" data-allo-spoken="greater than">a &gt; b</math>',
    'ok.brf':'THE SPOKEN WORD','notes.txt':'A normal reference to data-allo-spoken in a sentence.'});
 assert(!clean.byType['check-spoken-markup']);
});

test('Distinguish repeated leaflet text and placeholder names from a normal comparison',()=>{
 const scan=body=>fixture({'03_ACCESSIBLE_WEB_VERSION.html':'<!doctype html><html lang="en"><title>School library</title><body><main>'+body+'</main></body></html>'});
 const text='PRIVATE_TITLE_TEST is a paragraph copied from a folded brochure for this demonstration.';
 const matrix=v=>'<table><caption>Costs</caption><tr><th>Column 1</th><th>Value</th></tr><tr><td>'+text+'</td><td>'+v+'</td></tr></table>';
 for(const title of ['Download PDF','School — test2']){
  const result=scan('<h1>'+title+'</h1>'+matrix(text));
  for(const code of ['check-document-title','check-table-structure']){
   assert.equal(result.byType[code],1);
   assert.equal(result.issues.find(r=>r.code===code).severity,'review');
  }
  assert(!JSON.stringify(result).includes('PRIVATE_TITLE_TEST'));
 }
 const clean=scan('<h1>How to download PDF forms</h1>'+matrix('1.00'));
 assert(!clean.byType['check-document-title']&&!clean.byType['check-table-structure']);
});

test('Tables with valid column labels can repeat a paragraph, even when conversion dropped the spaces',()=>{
 const parts=['The fall program has an entry session','Two workshops meet on Wednesdays','The final review follows the winter break','DEMO_FINISH copy offers a summer alternative'];
 const prose='<p>'+parts.slice(0,2).join(' ')+'</p><p>'+parts.slice(2).join(' ')+'</p>';
 const row=(p,q)=>'<tr><td>'+p.replaceAll(' ','')+'</td><td>'+q+'</td></tr>';
 const table='<table><caption>Sessions</caption><tr><th scope="col">First choice</th><th scope="col">Other option</th></tr>'+row(parts[0],parts[1])+row(parts[2],parts[3])+'</table>';
 for(const filename of ['03_ACCESSIBLE_WEB_VERSION.html','accessible_fr.html']){
  const q=fixture({[filename]:page('<section>'+prose+table+table+'</section>')});
  assert.equal(q.byType['check-table-repeat'],1);
  assert.equal(q.issues.find(t=>t.code==='check-table-repeat').severity,'review');
  assert(!JSON.stringify(q).includes('DEMO_FINISH'));
 }
});
test('A different section, hidden content and small totals do not imply duplicated table text',()=>{
 const a='DEMO_TEXT_ONLY The academic year begins in September with two workshops for new students';
 const b='The second workshop includes an overview of school activities and class registration';
 const table='<table><caption>Summary</caption><tr><th>First</th><th>Second</th></tr><tr><td>'+a+'</td><td>'+b+'</td></tr></table>';
 const prose='<p>First Second '+a+' '+b+'</p>';
 for(const body of ['<section>'+prose+'</section><section>'+table+'</section>','<div hidden>'+prose+'</div>'+table,table+table,
   '<p>Total 123.45</p><table><tr><th>Total</th><td>123.45</td></tr></table>']){
  assert(!fixture({'03_ACCESSIBLE_WEB_VERSION.html':page(body)}).byType['check-table-repeat']);
 }
});

test('Flag separated letter groups and repeated damaged words without changing or quoting content',()=>{
 const scan=t=>fixture({'03_ACCESSIBLE_WEB_VERSION.html':page(t)});
 const flagged=scan('<p>The o<strong>ﬃ</strong> ce manages the ﬁ scal year.</p><p>EducaƟon and transportaƟon.</p>');
 for (const k of ['check-split-word','check-unexpected-letter']){
  assert.equal(flagged.byType[k],1);assert(flagged.issues.some(v=>v.code===k&&v.severity==='review'));
 }
 assert(!JSON.stringify(flagged.issues).includes('transportaƟon'));
 assert.equal(scan('<p>Aff ordability and fi nancial aid</p>').byType['check-split-word'],1);
 assert.equal(scan('<p>Two plaƞorms and diƯerent prices</p>').byType['check-unexpected-letter'],1);
 const normal=scan('<p>Ưu tiên. Ōpōtiki. A staﬀ meeting. ƞ.</p><p>Oﬃce staﬀ are here. A ﬁle in the ﬁrst room.</p><p>One Ɵ in a language example.</p><p hidden>oﬃ ce</p><pre>ﬁ scal</pre><aside data-allo-karaoke="1">diﬃ cult</aside>');
 assert(!normal.byType['check-split-word']&&!normal.byType['check-unexpected-letter']);
});
test('Flag an incomplete explanation and a source note inside the last row of an otherwise matching pair',()=>{
 const note='Source: Example organization, fictional reference document and public index 123-456';
 const inspect=body=>fixture({'03_ACCESSIBLE_WEB_VERSION.html':page(body),'04_HUMAN_REVIEW_COPY_UNSIGNED.html':page(body)});
 const box=t=>'<div class="card"><h3>Teaching resources</h3><p>'+t+'</p></div>';
 const table=t=>'<div class="table-wrap"><table><caption>Topics</caption><tr><th scope="col">Description</th></tr><tr><td>A long fictional explanation belonging to the final topic. '+t+'</td></tr></table></div><p class="source-note">'+note+'</p>';
 const checks=inspect(box('An important principle of and')+table('<span>'+note.replace('123-456','123 - 456')+'</span>'));
 for(const name of ['check-joined-source','check-incomplete-description']){
  assert.equal(checks.byType[name],1);
  assert(checks.issues.some(v=>v.code===name&&v.severity==='review'));
 }
 assert(!checks.byType['staff-table-mismatch']);
 assert(!JSON.stringify(checks.issues).includes('fictional reference'));
 const after=inspect(box('The group you belong to.')+table('')+'<aside hidden>'+box('Resources provided by the')+'</aside>');
 assert(!after.byType['check-incomplete-description']&&!after.byType['check-joined-source']);
});

test('Paragraph continuations and lists are distinct from missing text',()=>{
 const qa=t=>fixture({'03_ACCESSIBLE_WEB_VERSION.html':page(t)}).byType;
 const lead='<section><h3>About this activity</h3><p>Come to the office to</p>';
 const lines=lead+'<p>learn how to apply.</p></section>';
 const list=lead+'<ul><li>Sign up</li></ul></section>';
 const nav='<h2>Page 12</h2><p>Review is open from</p><h2>Page 13</h2>';
 const ok=qa(lines+list+nav);
 assert(!ok['check-paragraph-breaks']&&!ok['check-incomplete-description']);
 const many=qa(lines.repeat(3));
 assert.equal(many['check-paragraph-breaks'],1);
 assert(!many['check-incomplete-description']);
 assert.equal(qa(lead+'<p hidden>draft</p><h3>Next topic</h3></section>')['check-incomplete-description'],1);
});
test('Compare likely flattened source rows, printed choices and references without reproducing text',()=>{
 const inspect=(body,name='03_ACCESSIBLE_WEB_VERSION.html')=>fixture({[name]:page(body)});
 const dollars='<p>Fictional record 1 $55.20 $77.10 $12.20 2 $20.00 $11.00 $15.00 3 $42.00 $19.00 $12.00</p>';
 const cut='<p><a href="https://example.org/handout-st">example.org/handout…</a> udy1-2015.pdf</p>';
 const list='<p>❏ One ❏ Two ❏ Three ❏ Four</p>';
 for(const f of ['03_ACCESSIBLE_WEB_VERSION.html','accessible_fr.html']){
  const r=inspect(dollars+cut+list,f);
  for(const key of ['check-flattened-list','check-flattened-table','check-split-reference']){
   assert.equal(r.byType[key],1);
   assert(r.issues.some(i=>i.code===key&&i.severity==='review'));
  }
  assert(!JSON.stringify(r.issues).includes('$55.20'));
 }
 assert(inspect('<p>Maple 10% 17 1 Birch 25% 13 2 Oak 32% 20 3</p>').byType['check-flattened-table']);
 assert(inspect('<p><a href="https://example.org/ﬁle">File</a></p>').byType['check-split-reference']);
 const good=inspect('<table><caption>Notes</caption><tr><th>Fees</th></tr><tr><td>'+dollars+'</td></tr></table>'+
  '<ul><li>❏ One</li><li>❏ Two</li><li>❏ Three</li><li>❏ Four</li></ul><p>Fees are $15 and $20.</p>'+
  '<div data-allo-karaoke="1">'+dollars+'</div><div hidden>'+list+'</div><p><a href="https://example.org/files">Other material</a> available.</p>');
 assert(!Object.keys(good.byType).some(k=>/^check-(?:flattened|split-reference)/.test(k)));
});

test('Text review flags missing characters and font symbols without guessing or copying content',()=>{
 const tested=body=>fixture({'03_ACCESSIBLE_WEB_VERSION.html':page(body)});
 const code='check-missing-character',font='check-font-symbol';
 for(const mark of ['\uFFFD','&#65533;','&#xFFFD;']){
  const r=tested('<ul><li>PRIVATE_EXAMPLE'+mark+'</li><li>'+mark+'</li></ul><table><tr><td>\uF0B7</td></tr></table>');
  assert.equal(r.byType[code],1);assert.equal(r.byType[font],1);
  assert(!JSON.stringify(r.issues).includes('PRIVATE_EXAMPLE'));
 }
 const lang=fixture({'accessible_fr.html':page('<img alt="Aide &#xFFFD;"><p>Conseils &#xF0003;</p>')});
 assert.equal(lang.byType[code],1);assert.equal(lang.byType[font],1);
 const clean=tested('<nav>\uF0B7</nav><p aria-hidden="true">\uFFFD</p><code>&#xFFFD;</code><i hidden>\uE803</i><span data-allo-karaoke="1">\uFFFD</span><p>한국어 • 320 €</p>');
 assert(!clean.byType[code]&&!clean.byType[font]);
});

test('The exporter and omission check expand Latin print ligatures without hiding other unsupported scripts',async()=>{
 const {exportAltFormatNode,inspectBrailleExportNode}=require(PREFIX+'remediation_node_exporters.cjs');
 const options={format:'brf'};
 const convert=async source=>{
  const o={...options,html:page('<p>'+source+'</p>')};
  const result=await exportAltFormatNode(o);
  assert(result.supported,result.reason||'Missing export runtime');
  const check=inspectBrailleExportNode(o);
  assert(check.supported);
  assert.equal(check.omissionSummary.droppedCount,result.droppedCharacters);
  return result;
 };
 const compound=await convert('full-time 2018-2019');
 for(const sample of ['full‐time 2018‑2019','full&#8208;time 2018&#x2011;2019','full&hyphen;time 2018&dash;2019']){
  const got=await convert(sample);
  assert.equal(got.droppedCharacters,0);
  assert.equal(got.brf,compound.brf);
 }
 const spaced=await convert('old fee');
 for(const sample of ['old\u2008fee','old&#x2008;fee','old&puncsp;fee','old\u2006fee','old\u205Ffee']){
  const got=await convert(sample);
  assert.equal(got.droppedCharacters,0);assert.equal(got.brf,spaced.brf);
 }
 const plain=await convert('staff file flour office offline street story');
 assert(plain.brf.includes('FLOUR'));
 for(const value of ['staﬀ ﬁle ﬂour oﬃce oﬄine ﬅreet ﬆory',
   'sta&#64256; &#xFB01;le &fllig;our o&ffilig;ce o&#xfb04;ine &#64261;reet &#64262;ory']){
  const braille=await convert(value);
  assert.equal(braille.droppedCharacters,0);
  assert.equal(braille.brf,plain.brf);
 }
 assert((await convert('ﬂour 漢')).droppedCharacters>0);
});
test('Book navigation keeps real chapters, fragments, web links, labels and content',()=>{
 const {offlineShowcaseLinks}=require(PREFIX+'remediation_delivery_files.cjs');
 const chapter='OEBPS/content.xhtml';
 const saved='<a href="#top">Here</a><a href="./index.html">In this book</a><a href="https://example.org/index.html">Web</a><a href="../notes.txt">External note</a><a href="mailto:reader@example.org">Mail</a><!-- <a href="../index.html">Ignore</a> -->';
 const site='<a id="paper" lang="fr" href="../index.html" target="_blank"><b>Sommaire</b></a><a href="02_TAGGED.pdf#page=4" rel="alternate" download="draft">Paper</a>';
 const files={[chapter]:saved+site,'OEBPS/index.html':'<p>Contents</p>'};
 assert.equal(offlineShowcaseLinks(files),2);
 assert.equal(files[chapter],saved+'<span id="paper" lang="fr"><b>Sommaire</b></span><span>Paper</span>');
 assert.equal(offlineShowcaseLinks(files),0);
});
test('Standalone books retain the form label and ignore missing web icons without hiding other errors',()=>{
 const {offlineShowcaseLinks}=require(PREFIX+'remediation_delivery_files.cjs');
 const key='OEBPS/content.xhtml';
 const icon='<link href="../../favicon.ico" rel="icon" sizes="any" />';
 const style='<link rel="stylesheet" href="../../favicon.ico" />';
 const keep=style+'<link rel="icon" href="favicon.svg" />'+
  '<a href="../../staff/report_form.html">Separate</a><a href="https://example.org/03b_FILLABLE_WEB_FORM.html">Site</a>'+
  '<a href="../forms/class_form.html">In book</a><a href="02b_LARGE_PRINT_18PT_PDF_UA2.pdf">In book</a>'+
  '<!-- '+icon+' --><script>const sample='+JSON.stringify(icon)+'</script>';
 const files={[key]:keep+icon+'<a class="form-btn" href="03b_FILLABLE_WEB_FORM.html">Fill in</a>'+
   '<a id="alt" href="../../forms/form_11_town_form.html" class="pill accent">Town</a>'+
   '<a href="02b_LARGE_PRINT_20PT_PDF_UA2.pdf">Large print</a>',
  'forms/class_form.html':'form','OEBPS/favicon.svg':'image','OEBPS/02b_LARGE_PRINT_18PT_PDF_UA2.pdf':'paper'};
 assert.equal(offlineShowcaseLinks(files),4);
 assert.equal(files[key],keep+'<span>Fill in</span><span id="alt">Town</span><span>Large print</span>');
 assert.equal(offlineShowcaseLinks(files),0);
 const bare={[key]:icon+'<link rel="icon" type="image/svg+xml" href="../../favicon.svg" />'};
 assert.equal(offlineShowcaseLinks(bare),2);
 assert.equal(bare[key],'');
});
test('Matching staff tables need the same order, visible cells, spans and header associations',()=>{
 const table='<table><caption>Books</caption><thead><tr><th id="name" scope="col">Name</th><th scope="col" id="fee">Fee</th></tr></thead><tbody><tr><th scope="row">Copies</th><td headers="fee">1.50</td></tr></tbody></table>';
 const check=s=>fixture({'03_ACCESSIBLE_WEB_VERSION.html':page(table),'04_HUMAN_REVIEW_COPY_UNSIGNED.html':page(s)}).byType['staff-table-mismatch'];
 assert(!check(table));assert(!check(table.replaceAll('fee','renamed')));
 for(const altered of [table.replace('1.50','15.00'),table.replace('headers="fee"','headers="name"'),table.replace('<td','<td rowspan="2"'),table.replace('<td','<td hidden'),table.replace('<table>','<table style="display: none">'),table+table])assert(check(altered));
 const wrong=table.replace('headers="fee"','headers="other"');
 assert(fixture({'03_ACCESSIBLE_WEB_VERSION.html':page(wrong)}).byType['table-missing-headers']);
});
test('Check cards, equal counts with wrong IDs, nested exports and broken category splitting',()=>{
 const docs=[{id:'red'},{id:'blue'}],manifest=JSON.stringify({docs});
 const card=id=>'<article class="doc-card" data-id="'+id+'">'+id+'</article>';
 const nesting=s=>fixture({'site/index.html':page(s),'site/showcase_manifest.json':manifest}).byType;
 assert(!nesting(card('red')+card('blue'))['catalog-ids']);
 assert(nesting(card('red')+card('green'))['catalog-ids']);
 assert(nesting('')['catalog-size']);
 assert(nesting(card('red')+card('blue')+'<script>row.getAttribute("data-cats").split(/s+/)</script>')['catalog-structure']);
});
test('Local form actions start disabled and require a blocking policy',()=>{
 const body=form.generateAccessibleFillableFormHtml({title:'Example',sections:[{legend:'Colors',fields:[{name:'color',type:'text',label:'Color'}]}]});
 assert.match(body,/<button type="submit" disabled/);
 assert.match(body,/form-action 'none'/);
 assert.match(body,/data-local-status/);
 assert(!qa.contentRisk(body).form);
 assert(qa.contentRisk('<form><input name="color"><button>Validate</button></form>').form);
 assert(qa.contentRisk('<form id="f"></form><input form="f" name="color">').form);
 assert(!qa.contentRisk('<form role="search"><input type="search" name="term"></form>').form);
});
test('Only exactly approved dependencies and sources can pass the public selector',()=>{
 const A='a'.repeat(64),B='b'.repeat(64),C='c'.repeat(64);
 const sources=[{key:'alpha',sha256:A,decision:'approved'}];
 const artifacts=['read.html','voice.mp3','alias.html','list.json','all.zip'].map((path,i)=>({path,audience:'public',sha256:B,sources:['alpha'],...(i>1?{includes:['read.html','voice.mp3']}:{}),...(i===2?{kind:'alias'}:{})}));
 const decisions=artifacts.map(a=>({path:a.path,decision:'approved',sha256:B,sources:{alpha:A},includes:a.includes&&{'read.html':B,'voice.mp3':B}}));
 const check=(options={})=>qa.publicReleasePlan({sources,artifacts,decisions,...options}).files.map(f=>f.path);
 assert.equal(check().length,5);
 assert.deepEqual(check({decisions:[]}),[]);
 assert.deepEqual(check({sources:[{...sources[0],privacyHold:true}]}),[]);
 assert.deepEqual(check({decisions:decisions.map(v=>v.path==='read.html'?{...v,held:true}:v)}),['voice.mp3']);
 const cycle=artifacts.slice(0,2).map((v,i)=>({...v,includes:[artifacts[1-i].path]}));
 assert.deepEqual(check({artifacts:cycle,decisions:cycle.map((v,i)=>({...decisions[i],includes:{[v.includes[0]]:B}}))}),[]);
 assert.deepEqual(check({artifacts:artifacts.map(v=>v.includes?{...v,includes:['read.html']}:v)}),['read.html','voice.mp3']);
 assert.deepEqual(check({sources:[{...sources[0],sha256:C}]}),[]);
 assert.deepEqual(check({sources:[{...sources[0],held:true}]}),[]);
 assert.deepEqual(check({artifacts:artifacts.map(a=>a.path==='voice.mp3'?{...a,sha256:C}:a)}),['read.html']);
 assert.deepEqual(check({decisions:decisions.filter(d=>d.path!=='voice.mp3')}),['read.html']);
 assert.throws(()=>check({artifacts:[{...artifacts[0],path:'../read.html'}]}));
 assert.throws(()=>check({decisions:[...decisions,decisions[0]]}));
});
test('The editor withholds all derivatives if a caption needs privacy review',()=>{
 const x=website.privateEditorCatalog([{key:'k',title:'Example',lang:'en',files:[{primary:true,freshness:'current'},{privacyHold:true,freshness:'current'}],withheld:0}]);
 assert.equal(x.assets,0);assert.equal(x.catalog[0].hold,true);assert(!JSON.stringify(x).includes('Example'));
});
test('Speech labels keep local letter names across brackets, punctuation and code separators',()=>{
 const say=(text,lang='fr')=>voice.spokenCodes(text,lang).text;
 assert.equal(say('A, B, ou C'),'a, bé, ou cé');
 assert.equal(say('(A) Oui, (B) Non'),'(a) Oui, (bé) Non');
 assert.equal(say('Section (B)'),'Section (bé)');
 assert.equal(say('Groupe « B »'),'Groupe « bé »');
 assert.equal(say('Q : Pourquoi ?'),'ku : Pourquoi ?');
 assert.equal(say('Section C et D'),'Section cé et dé');
 assert.equal(say('Code A.03'),'Code a, point, zéro, 3');
 assert.equal(say('Código 07B','es'),'Código cero, 7, be');
 assert.equal(say('Código B.01','pt'),'Código bê, ponto, zero, 1');
 assert.equal(say('Mã A.02','vi'),'Mã a, chấm, không, 2');
 assert.equal(say('J.R.A.-E'),say('JRA-E'));
 assert.equal(say('P. P. S.'),'pé, pé, esse.');
 for(const s of ['À bientôt', 'A bientôt', 'Article III.C','Exemple (C) 2026', '09.03.25','info@sample.edu','https://sample.org/ABC.04'])assert.equal(say(s),s);
 const family=voice.spokenCodes('A, B, ou C','rw');assert(family.direction&&family.review);
});
test('Speech-only aliases preserve prose, acronyms, contacts and unknown letter pronunciations',()=>{
 const say=(s,lang='fr')=>voice.spokenCodes(s,lang);
 for(const [source,lang,expected]of [['Section A et B','fr','Section a et bé'],['A, B ou C','fr-CA','a, bé ou cé'],['Bloc B','fr','Bloc bé'],['Sección B','es','Sección be'],['Opción A o B','es','Opción a o be'],['Bloco B','pt','Bloco bê'],['A B C','vi','a, bê, xê']])assert.equal(say(source,lang).text,expected);
 for(const s of ['A bientôt','FERPA','École','test@example.org','https://example.org/JRA-E','Le mot a plusieurs sens.'])assert.equal(say(s).text,s);
 assert.match(say('JRA-E').text,/tiret/);
 assert.equal(say('LỚP TRONG','vi').text,'LỚP TRONG');
 assert.equal(say('Bloc RAM').text,'Bloc RAM');
 assert.equal(say('Choisir A ou B ensuite.').text,'Choisir a ou bé ensuite.');
 for(const [s,l] of [['Sección IV','es'],['Mục III.C','vi'],['Article VI','fr']]){
   const n=say(s,l);assert.equal(n.text,s);assert(n.review);
 }
 for(const language of ['fa','ar','so','km','ln','rw','ach','sw','ps','ht']){
   const hint=say('A B C',language);assert(hint.review);assert(hint.direction);assert.equal(hint.text,'A B C');
 }
});

test('The bilingual editor and synced reader can be added in either order',()=>{
 const {injectBilingualReviewEditor}=require(PREFIX+'multilingual_translation_kit.cjs');
 const {injectSyncedReadAlongPlayer}=require(PREFIX+'remediation_udl_reader_bar.cjs');
 const body='<html lang="fr"><head><title>Guide</title></head><body><main><section data-allo-audio-bar="1"><audio src="piper.mp3" controls></audio></section><h1>Guide</h1><p>Votre guide.</p></main></body></html>';
 const read=h=>injectSyncedReadAlongPlayer(h,{audioSrc:'primary.mp3',srclang:'fr',cues:[{start:0,end:5,text:'Votre guide.'}]});
 const review=h=>injectBilingualReviewEditor(h,{currentLang:'fr',docSlug:'test'});
 for(const html of [read(review(body)),review(read(body))]){
  assert.equal((html.match(/<section[^>]+data-allo-karaoke="1"/g)||[]).length,1);
  assert.equal((html.match(/<section[^>]+data-allo-bilingual-review="1"/g)||[]).length,1);
  assert.equal((html.match(/<details[^>]+data-allo-voice-choice/g)||[]).length,1);
  assert(html.includes('current[i].__alloInitialReader'));
  assert(html.includes("clone.querySelectorAll('button.allo-seek-passage')"));
  assert(html.includes("startAt.setAttribute('aria-label',name.textContent)"));
 }
});

test('Export checks inspect book pages, office text runs, labels, notes and links without recording the words',()=>{
 const zip=require(PREFIX+'zip_writer.cjs').zipFileMap;
 const hidden='<w:p><w:r><w:t>Join co</w:t></w:r><w:r><w:t>de&#58; EXAMPLE</w:t></w:r></w:p>';
 const cover={'META-INF/container.xml':'<container><rootfile full-path="book.opf"/></container>',mimetype:'application/epub+zip',
  'book.opf':'<package xmlns="http://www.idpf.org/2007/opf"><manifest><item href="one.xhtml"/></manifest><spine/></package>',
  'one.xhtml':page('<img alt="Code de classe: EXAMPLE">')};
 for(const [ext,data] of [
   ['epub',zip(cover,'mimetype')],['docx',zip({'word/document.xml':hidden})],
   ['pptx',zip({'ppt/slides/slide1.xml':'<p:sld/>','ppt/notesSlides/notesSlide1.xml':hidden})],
   ['odt',zip({'content.xml':'<text:p><text:span>Join co</text:span><text:span>de: EXAMPLE</text:span></text:p>'})],
   ['docx',zip({'word/document.xml':'<p/>','word/footer1.xml':'<pic descr="Join code: EXAMPLE"/>'})],
   ['docx',zip({'word/document.xml':'<p/>','word/_rels/document.xml.rels':'<Relationship Target="https://classroom.google.com/EXAMPLE"/>'})]]){
    const r=fixture({['export.'+ext]:data});
    assert.equal(r.byType['classroom-access-code'],1,ext);
    assert.equal(r.byType['unreadable-'+ext],undefined);
    assert(!JSON.stringify(r).includes('EXAMPLE'));
 }
 const safe=fixture({'export.docx':zip({'word/document.xml':'<w:p><w:t>Block 1: Algebra</w:t></w:p>'})});
 assert(!safe.byType['classroom-access-code']);
});
test('Labels split across subtitle cues, styled runs and structured speech trigger a private review',()=>{
 const example='EXAMPLE9';
 const split='WEBVTT\n\n1\n00:01.000 --> 00:02.000\nClassroom <b>co</b>de\n\n2\n00:02.000 --> 00:03.000\n'+example;
 const terms=JSON.stringify({items:[{text:'Classroom code:'},{text:example}]});
 const values=[
  ['speech.vtt',split],
  ['speech.srt',split.replace('WEBVTT\n\n','').replaceAll('.',',').replaceAll('00:','00:00:')],
  ['speech.md','Join **code**: '+example],
  ['speech.json',terms],
  ['speech2.json',JSON.stringify({classroomCode:example})],
  ['speech3.json',JSON.stringify({cues:[{text:'Co'+'de de classe'},{text:example}]})],
  ['image.svg','<svg><text>Join co<tspan>de</tspan>: '+example+'</text></svg>'],
  ['speech.html',page('<script type="application/json">'+terms+'</script>')]
 ];
 for(const [file,source] of values){
  const result=fixture({[file]:source});
  assert.equal(result.byType['classroom-access-code'],1,file);
  assert(!JSON.stringify(result).includes(example));
 }
 assert.equal(qa.contentRisk(split.replace('Classroom <b>co</b>de','Block 1:').replace(example,'Algebra'),'vtt').privacy,false);
 assert.equal(qa.contentRisk(JSON.stringify({classroom:'Art',text:'Use the public class guide.'}),'json').privacy,false);
});
test('Discovery applies a matching private caption or timing warning to its whole family',()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'allo-cue-fixture-'));
 const folder=path.join(base,'sample');
 fs.mkdirSync(folder);
 const files=['notice-accessible.html','notice-accessible-natural-audio.vtt','audio_fr.tts_manifest.json'];
 const write=(i,v)=>fs.writeFileSync(path.join(folder,files[i]),v);
 const inspect=()=>website.discoverVersions(base,base,[{id:'notice',relBase:'sample',lang:'en',title:'Example',picked:{webHtml:files[0]}}])[0];
 try{
  write(0,page('<p>Example lesson.</p>'));
  write(1,'WEBVTT\n\n1\n00:01.000 --> 00:03.000\nClassroom code:\n\n2\n00:03.000 --> 00:04.000\nEXAMPLE9');
  let row=inspect();
  assert(row.files.some(f=>f.format==='captions'&&f.privacyHold));
  assert(row.privacyHold&&row.hold);
  assert.equal(website.privateEditorCatalog([row]).assets,0);
  write(1,'WEBVTT\n\n00:01.000 --> 00:03.000\nBlock 1: Algebra');
  assert(!inspect().privacyHold);
  write(2,JSON.stringify({cues:[{text:'Code de classe:'},{text:'EXAMPLE9'}]}));
  row=inspect();
  assert(row.privacyHold&&row.hold);
  assert(!row.files.some(f=>f.path.endsWith('.json')));
  assert(!JSON.stringify(website.privateEditorCatalog([row])).includes('EXAMPLE9'));
 }finally{
  for(const file of files){const p=path.join(folder,file);if(fs.existsSync(p))fs.unlinkSync(p)}
  fs.rmdirSync(folder);fs.rmdirSync(base);
 }
});
