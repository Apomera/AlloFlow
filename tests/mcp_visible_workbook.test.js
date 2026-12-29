import {createRequire} from 'node:module';
import {describe,it,expect} from 'vitest';
const require=createRequire(import.meta.url);
const {makeZip}=require('../desktop/mcp/zip_writer.cjs');
const {workbookIntake,visibleWorkbook}=require('../desktop/mcp/xlsx_ooxml_extractor.cjs');
function fixture(rows, cols=''){
 const parts={
   'xl/workbook.xml':'<workbook><sheets><sheet name="Public" r:id="r1"/><sheet name="Do not export" r:id="r2" state="veryHidden"/></sheets></workbook>',
   'xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/><Relationship Id="r2" Target="worksheets/sheet2.xml"/></Relationships>',
   'xl/styles.xml':'<styleSheet><numFmts><numFmt numFmtId="166" formatCode="0.0%"/></numFmts><cellXfs><xf numFmtId="0"/><xf numFmtId="166"/><xf numFmtId="8"/></cellXfs></styleSheet>',
   'xl/worksheets/sheet1.xml':'<worksheet>'+cols+'<sheetData>'+rows+'</sheetData><hyperlinks><hyperlink ref="B2" r:id="link"/><hyperlink ref="A3" r:id="link"/></hyperlinks></worksheet>',
   'xl/worksheets/_rels/sheet1.xml.rels':'<Relationships><Relationship Id="link" Target="https://private.example/" TargetMode="External" Type="http://example.com/hyperlink"/></Relationships>',
   'xl/worksheets/sheet2.xml':'<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Private sheet</t></is></c></row></sheetData></worksheet>'
 };
 return makeZip(Object.entries(parts).map(([name,data])=>({name,data:Buffer.from(data)}))).toString('base64');
}
const rows='<row r="1"><c t="inlineStr"><is><t>Name</t></is></c><c/><c t="inlineStr"><is><t>Share</t></is></c></row>'+
 '<row r="2"><c r="A2" s="2"><v>1250.5</v></c><c r="B2" t="inlineStr"><is><t>Private column</t></is></c><c r="C2" s="1"><f>1/4</f><v>0.25</v></c></row>'+
 '<row r="3" hidden="1"><c r="A3" t="inlineStr"><is><t>Private row</t></is></c></row>';
const hidden='<cols><col min="2" max="2" hidden="true"/></cols>';
describe('Workbook delivery',()=>{
 it('keeps visible addresses, display formats, and data boundaries in every representation',()=>{
  const b64=fixture(rows,hidden);
  const r=visibleWorkbook(b64,'budget.xlsx');
  expect(r).toMatchObject({sheetCount:1,skippedHiddenSheets:1,skippedHiddenRows:1,skippedHiddenColumns:1,skippedHiddenCells:2,cachedFormulaResults:1});
  expect(r.tableGrids[0].rows[1].cells.map(c=>[c.address,c.text])).toEqual([['A2','$1,250.50'],['B2',''],['C2','25.0%']]);
  const prepared=workbookIntake(b64,'budget.XLSM');
  expect(prepared.b64).toBe('');
  expect(prepared.nativeSheet.tableGrids).toEqual(r.tableGrids);
  expect(JSON.stringify([r,prepared])).not.toMatch(/Private|Do not export|private\.example|1\/4/i);
  expect(workbookIntake('abc','notes.txt')).toEqual({b64:'abc',nativeSheet:null});
 });
 it('flags a formula with no saved value and stops if all source cells are hidden',()=>{
  const m=visibleWorkbook(fixture(rows+'<row r="4"><c r="C4"><f>1+2</f></c></row>',hidden),'x.xlsx');
  expect(m).toMatchObject({truncated:true,missingFormulaResults:1});
  expect(()=>workbookIntake(fixture(rows,'<cols><col min="1" max="4" hidden="1"/></cols>'),'empty.xlsx')).toThrow(/No readable cells/);
  expect(()=>workbookIntake('abcd','broken.xlsx')).toThrow();
 });
});
