import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pivotOf,pose} from '../src/pose.js';
import {matchCaptions} from '../src/captions.js';
import {pieces} from '../demo/italy.js';
import {validate} from '../src/sheet.js';

const hat=pieces.find(p=>p.id==='hat');
const sheet={version:1,scan:'italy',baseScan:'italy',pieces,base:pieces,width:1080,height:1396};

test('a brim point stays still on the wearer across the whole slider range',()=>{
  const [x,y]=pivotOf(hat);
  assert.deepEqual([x,y],[565,1133]);
  for(let angle=-24;angle<=24;angle++){
    const [a,b,c,d,e,f]=pose(hat,angle);
    assert.ok(Math.abs(a*x+c*y+e-263)<1e-8);
    assert.ok(Math.abs(b*x+d*y+f-678)<1e-8);
    assert.ok(Math.abs(a*d-b*c-1)<1e-8);
  }
});

test('classic pieces rotate about their centre and invalid pivots are rejected',()=>{
  assert.deepEqual(pivotOf({box:[10,20,6,5]}),[13,22.5]);
  assert.throws(()=>validate({...sheet,pieces:[{...hat,pivot:[-1,20]}]},sheet),/Pivot/);
});

test('six Italian captions attach to their cutouts without rewriting recognition or guides',()=>{
  const ocr=JSON.parse(readFileSync(new URL('../demo/lines.json',import.meta.url)));
  const before=JSON.stringify([ocr,pieces]);
  const {regions,unassigned}=matchCaptions(sheet,ocr);
  assert.equal(regions.length,6);
  assert.equal(unassigned.length,10);
  assert.deepEqual(regions.find(p=>p.id==='guitar').lines.map(p=>p.text),['BEPPOS','GUTAR.']);
  assert.equal(before,JSON.stringify([ocr,pieces]));
  assert.throws(()=>matchCaptions(sheet,{...ocr,height:123}),/dimensions/);
});

test('leave overlapping captions unassigned and keep instructions distinct',()=>{
  const line={text:'Fold',quad:[[10,10],[30,10],[30,20],[10,20]]};
  const ocr={width:100,height:100,lines:[line]};
  const p={id:'a',note:[0,40,30,30],instructionNote:[15,10,16,15]};
  const apply=ps=>matchCaptions({width:100,height:100,pieces:ps},ocr);
  assert.deepEqual(apply([p]).regions[1].lines,[line]);
  assert.deepEqual(apply([p,{id:'b',note:[0,0,30,20]}]).unassigned,[line]);
  assert.deepEqual(apply([{...p,instructionNote:[24,10,6,15]}]).unassigned,[line]);
});
