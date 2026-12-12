'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {describe}=require('./digit_readback.js');
const places=['Thousands','Hundreds','Tens','Ones'];
const lines=[['4','9','9','12'],['5','0','0','2'],['1','2','6','7'],['3','7','3','5']];
test('Reading a place or a teacher-supplied row never fills an answer',()=>{
 const editable=[true,false,false,true];
 const first=describe(places,lines,'c3','−',editable);
 assert.equal(first.row,undefined);
 assert.match(first.text,/Ones column. Mark 12. First number, 2. Take away 7. Result, 5./);
 assert.doesNotMatch(first.text,/3, 7, 3, 5|3735|correct|score/);
 assert.match(describe(places,lines,'c2','+',editable).text,/First number, 0. Add 6/);
 for(let i=0;i<3;i++)assert.equal(describe(places,lines,'r'+i,'−',editable).row,undefined);
 assert.equal(describe(places,lines,'r3','−',editable).row,'3735');
 assert.equal(describe(places,lines,'r0','−',[true,true,true,true]).row,undefined);
});
test('Only typed digit strings ending at the ones are transferable. Preserve leading zeros and never infer a gap.',()=>{
 let count=0;
 for(let size=2;size<=4;size++){
  const cols=places.slice(-size);
  for(let i=0;i<3**size;i++){
   const editable=[true,true,true,true];
   const cells=cols.map((_,k)=>['','0','8'][Math.floor(i/3**k)%3]);
   const values=[cells,cells,cells,cells];
   const raw=cells.map(x=>x||' ').join('').trimStart();
   for(let row=1;row<=3;row++){
    const value=describe(cols,values,'r'+row,'+',editable);
    if(/^\d+$/.test(raw))assert.equal(value.row,raw);
    else assert.ok(!value.row&&!!value.notice);
    count++;
   }
  }
 }
 assert.equal(count,351);
});
