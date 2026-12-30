// A table's header repeated on every printed page, where the page is read column by column so each header
// cell sits atop its own column between data rows (FPPS 2022 grants list, 2026-12-16): the HTML prints one
// <thead>. The later pages' header lines are credited; a real loss, or a header the output lacks, stays missing.
// Also: a numbered item's marker is credited when the source types "--" for the item's "—" (FPPS guidelines).
// ALLO_NARRATION_PLAN=<copy.cjs> runs these against another copy (mutation checks).
import {it,expect,describe} from 'vitest';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url);
const P=require(process.env.ALLO_NARRATION_PLAN||resolve('desktop/mcp/remediation_narration_plan.cjs'));
const assess=(0,eval)('('+P.assessSourceCoverage.toString()+')');
const words=r=>Object.fromEntries(r.missingWords.map(w=>[w.word,w.count]));
const pages=[
  {pageNum:1,text:'Teacher Grant Recipients\nNumber of\nStudents to\nSchool Proposal Title Applicant Name Benefit Award Amount\nDeering High School Art For All Emily Serway 160 $1,000.00\nKing Middle School Exploring Freedom Paul Clifford 85 $705.00'},
  {pageNum:2,text:'Teacher Grant Recipients\nSchool Proposal Title\nLyseth School Habitats in Maine\nRowe School Bowling at Rowe\nApplicant Name\nKristen Tedsco\nRene Custeau\nNumber of Students to Benefit\n84\n450\nAward Amount\n$1,000.00\n$977.59'},
  {pageNum:3,text:'Teacher Grant Recipients\nSchool\nTalbot School\nProposal Title Sit up on it!\nApplicant Name Celeste Biron-Libby\nNumber of Students to Benefit Award Amount\n15 $300.00'},
];
const head='<thead><tr><th>School</th><th>Proposal Title</th><th>Applicant Name</th><th>Number of Students to Benefit</th><th>Award Amount</th></tr></thead>';
const rows=[['Deering High School','Art For All','Emily Serway','160','$1,000.00'],['King Middle School','Exploring Freedom','Paul Clifford','85','$705.00'],
  ['Lyseth School','Habitats in Maine','Kristen Tedsco','84','$1,000.00'],['Rowe School','Bowling at Rowe','Rene Custeau','450','$977.59'],['Talbot School','Sit up on it!','Celeste Biron-Libby','15','$300.00']];
const body=rs=>'<tbody>'+rs.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody>';
const html=(h,rs,twice)=>{const t='<table>'+h+body(rs)+'</table>';return '<h1>Teacher Grant Recipients</h1>'+t+(twice?t:'');};
const cov=out=>assess({sourceText:pages.map(p=>p.text).join('\n\n'),outputHtml:out,pages,method:'pdfjs'});

describe('a repeated table header read column by column',()=>{
  it('credits the header lines on pages 2 and 3 when the output prints one <thead>',()=>{
    const r=cov(html(head,rows));
    expect(r.missingTokens,JSON.stringify(r.missingWords)).toBe(0);
  });
  it('still reports a data row the output drops',()=>{
    const r=cov(html(head,rows.filter(r=>r[2]!=='Rene Custeau')));
    expect(words(r).custeau).toBe(1);
  });
  it('keeps the header words missing when the output has no header row',()=>{
    const r=cov(html('',rows));
    expect(words(r).applicant).toBe(3);
  });
});

describe('a numbered item whose source types "--" where the item prints "—"',()=>{
  const src='Rules\n1. Apply by May 1.\n2. Spend funds in the 2026-27 school year--this is firm.\n3. Report by June.';
  const ol=item=>'<h1>Rules</h1><ol><li>Apply by May 1.</li><li>'+item+'</li><li>Report by June.</li></ol>';
  it('credits the source marker "2." to the folded item',()=>{
    const r=assess({sourceText:src,outputHtml:ol('Spend funds in the 2026–27 school year—this is firm.'),method:'pdfjs'});
    expect(r.missingTokens,JSON.stringify(r.missingWords)).toBe(0);
  });
  it('credits a marker whose source sets a space before a comma',()=>{
    const s='Rules\n1. Apply by May 1.\n2. Confer with the Superintendent , and agree.\n3. Report by June.';
    const r=assess({sourceText:s,outputHtml:ol('Confer with the Superintendent, and agree.'),method:'pdfjs'});
    expect(r.missingTokens,JSON.stringify(r.missingWords)).toBe(0);
  });
  it('keeps "2" missing when the item says something else',()=>{
    const r=assess({sourceText:src,outputHtml:ol('Spend funds this year.'),method:'pdfjs'});
    expect(words(r)['2']).toBe(1);
  });
});

// A Wingdings check box ("q") the output draws as a radio button (FPPS sponsorship form): credited per control,
// only before a capitalized word and only when "q" is never a word in the output.
describe('a Wingdings "q" box shown as a radio button',()=>{
  const src='Payment\nq Credit Card q Check\nTotal due';
  const form=extra=>'<h1>Payment</h1><fieldset><legend>Method</legend><label><input type="radio" name="m"> Credit Card</label> <label><input type="radio" name="m"> Check</label></fieldset><p>Total due'+extra+'</p>';
  it('credits one "q" per radio button',()=>{
    const r=assess({sourceText:src,outputHtml:form(''),method:'pdfjs'});
    expect(r.missingTokens,JSON.stringify(r.missingWords)).toBe(0);
  });
  it('keeps "q" missing when the output has no controls',()=>{
    const r=assess({sourceText:src,outputHtml:'<h1>Payment</h1><p>Credit Card Check</p><p>Total due</p>',method:'pdfjs'});
    expect(words(r).q).toBe(2);
  });
  it('keeps "q" missing when "q" is a word in the output',()=>{
    const r=assess({sourceText:src,outputHtml:form(' (see item q)'),method:'pdfjs'});
    expect(words(r).q).toBe(1); // the output's own "q" matches one; the other is not credited
  });
});

// A display heading the text layer cuts apart and reads around other text (FPPS annual reports, 2026-12-16).
describe('a heading the text layer cuts into pieces',()=>{
  const names='Cindy Czajkowski\nBob Bruce\nSusan Dana';
  it('joins "Many t" / "hanks to o" / "ur Generous Donors" when the output prints the heading',()=>{
    const src='Many t\nIndividual Donors\nGlenn Cummings\nhanks to o\n'+names+'\nur Generous Donors\nBusinesses';
    const out='<h2>Many Thanks to Our Generous Donors</h2><h3>Individual Donors</h3><ul><li>Glenn Cummings</li><li>Cindy Czajkowski</li><li>Bob Bruce</li><li>Susan Dana</li></ul><h3>Businesses</h3><ul><li>Acme</li></ul>';
    const r=assess({sourceText:src,outputHtml:out,method:'pdfjs'});
    expect(r.missingTokens,JSON.stringify(r.missingWords)).toBe(0);
  });
  it('joins a title cut at a spread gutter with the seam letter on both sides ("Public Sc" / "chools")',()=>{
    const r=assess({sourceText:'Strengthen Public Sc\nGrants Program\nchools through Community Investment',outputHtml:'<h2>Strengthen Public Schools through Community Investment</h2><h3>Grants Program</h3>',method:'pdfjs'});
    expect(r.missingTokens,JSON.stringify(r.missingWords)).toBe(0);
  });
  it('keeps a lost word missing when the output has no unclaimed joined word',()=>{
    const r=assess({sourceText:'Our Generous Donors\nt\nhanks',outputHtml:'<h2>Our Generous Donors</h2>',method:'pdfjs'});
    expect(words(r).hanks).toBe(1);
  });
  it('does not join single letters into short words',()=>{
    const r=assess({sourceText:'Chart\nt o\nf',outputHtml:'<p>Chart to of</p>',method:'pdfjs'});
    expect(r.missingTokens).toBeGreaterThan(0);
  });
});

// Text drawn in stacked layers reads each line several times over (FPPS 2024-25 report caption, 2026-12-16).
describe('a caption drawn in layers',()=>{
  const src='5th grade students plan, 5th grade students plan, 5th grade students plan,\ntheir own robotic animals.their own robotic animals.their own robotic animals.';
  it('counts one copy of each line',()=>{
    const r=assess({sourceText:src,outputHtml:'<figure><figcaption>5th grade students plan, their own robotic animals.</figcaption></figure>',method:'pdfjs'});
    expect(r.missingTokens,JSON.stringify(r.missingWords)).toBe(0);
  });
  it('keeps every copy when the output prints the phrase twice in a row',()=>{
    // a refrain printed three times, which the output prints only twice: one copy is lost
    const r=assess({sourceText:'Chorus\nrow your boat row your boat row your boat',outputHtml:'<p>Chorus</p><p>row your boat row your boat</p>',method:'pdfjs'});
    expect(r.missingTokens).toBe(3);
  });
});
