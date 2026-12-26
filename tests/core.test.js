import test from 'node:test';
import assert from 'node:assert/strict';
import {brimPath} from '../src/brim.js';
import {outline,inkMask} from '../src/cutout.js';
import {compare,confine,locked,missingRegions,accept} from '../src/review.js';
import {merge,validate,batch} from '../src/sheet.js';

const piece={id:'hood',path:'M2 2L18 2L18 18L2 18Z',box:[2,2,16,16],holes:[],tabs:[]};
const job={version:1,scan:'r1',baseScan:'r1',width:20,height:20,base:[piece],pieces:[piece]};
const proof={id:piece.id,scan:'r1',before:piece,path:'M2 2L18 2L18 19L2 19Z',status:'review'};
test('exact baseline preserves a concurrent angle or caption change',()=>{
  const current={...piece,caption:'new',angle:27,fit:[4,2,1,1]};
  const [result]=merge({...job,pieces:[current]},proof).pieces;
  assert.deepEqual(result,{...current,path:proof.path});
  assert.notEqual(job.pieces[0].path,proof.path);
});
test('one changed field suffices to lock, including a deliberately removed slit',()=>{
  for(const change of [{locked:true},{box:[1,2,17,16]},{brim:null},{front:piece.path},
    {path:proof.path},{tabs:[[0,0,1,1,2,2,3,3]]},{holes:[piece.path]},{note:[0,0,2,3]}]){
    const edited={...piece,...change};
    assert.ok(locked(edited,piece));
    assert.throws(()=>accept(edited,proof));
  }
  assert.throws(()=>accept({...piece,review:{pins:[[3,3]]}},proof));
  assert.throws(()=>accept(piece,{...proof,status:'blocked'}));
});
test('scan revision and baseline must still match at merge time',()=>{
  assert.throws(()=>merge({...job,scan:'r2'},proof));
  assert.throws(()=>merge({...job,base:[]},proof));
  assert.throws(()=>merge({...job,baseScan:'r2'},proof));
  assert.equal(batch(job,{...job,scan:'r2'})[0].status,'locked');
});
test('bad crops and duplicate IDs are rejected before allocating canvases',()=>{
  assert.throws(()=>validate(job,{width:21,height:20}));
  assert.throws(()=>validate({...job,pieces:[piece,piece]},job));
  assert.throws(()=>validate({...job,pieces:[{...piece,box:[6,6,15,15]}]},job));
});
test('small amputations change edge score and appear in a missing region',()=>{
  const a=new Uint8Array(800);
  for(let j=2;j<18;j++)a.fill(1,j*40+3,j*40+30);
  const b=a.slice();a.fill(1,430,436);
  const score=compare(a,b,40);
  assert.ok(score.iou>.98&&score.boundaryIoU<score.iou);
  assert.deepEqual(missingRegions(a,b,40),[{area:6,box:[30,10,6,1]}]);
  assert.equal(compare(a,a,40).boundaryIoU,1);
});
test('components do not wrap between scan lines',()=>{
  const a=new Uint8Array(24);a[7]=a[8]=1;
  assert.equal(missingRegions(a,new Uint8Array(24),8).length,2);
});
test('a narrow band protects the core without allowing ink at the frame edge',()=>{
  const mask=new Uint8Array(121),guide=mask.slice(),blocked=mask.slice();
  for(let y=3;y<8;y++)guide.fill(1,11*y+3,11*y+8);
  mask[0]=mask[57]=mask[61]=1;blocked[61]=1;
  confine(mask,guide,blocked,11,1);
  assert.deepEqual([mask[0],mask[57],mask[60],mask[61]],[0,1,1,0]);
  assert.throws(()=>confine(mask,guide,blocked,11,-1));
});
test('sealed blank space between arm and skirt differs from white cloth',()=>{
  const w=54,guide=new Uint8Array(w*w),blocked=guide.slice(),core=guide.slice();
  const image={width:w,height:w,data:new Uint8ClampedArray(w*w*4).fill(255)};
  for(let y=6;y<47;y++)for(let x=6;x<47;x++){
    const i=y*w+x;
    if(x<=24||x>=44||y<=8||y>=44)guide[i]=1;
    if([6,24,46].includes(x)||[6,46].includes(y))image.data[i*4]=0;
  }
  const mask=inkMask(image,guide,core,blocked,{gap:0});
  assert.equal(mask[w*21+15],1);
  assert.equal(mask[w*21+35],0);
  assert.equal(inkMask(image,guide,core,blocked,{gap:0,minSupport:0})[w*21+35],1);
});
test('blank paper fails closed',()=>{
  const blank=new Uint8Array(900);
  assert.throws(()=>inkMask({width:30,height:30,data:new Uint8ClampedArray(3600).fill(255)},blank,blank,blank));
  assert.throws(()=>outline(blank,30,0,0));
});
test('rotated hat pins stay fixed and flat ridges follow a darker slit',()=>{
  const path=brimPath([[20,50],[20,10]],90,(x,y)=>Math.abs(x-23)<.6?0:245);
  assert.match(path,/L20 50/);assert.match(path,/20 10L/);
  assert.match(path,/23 /);
  assert.throws(()=>brimPath([[1,1],[1,2]]));
  assert.throws(()=>brimPath([[1,1]]));
});

test('diagonal ink contacts at a paper hinge do not open the main silhouette',()=>{
  const w=56,mask=new Uint8Array(w*w);
  for(let y=10;y<42;y++)mask.fill(1,y*w+9,y*w+39);
  // A smaller loop shares one vertex with the large silhouette.
  for(let y=4;y<10;y++)mask.fill(1,y*w+39,y*w+47);
  const d=outline(mask,w,0,0,0);
  assert.equal(d.split('M').length-1,2);
  assert.match(d,/9 42/);
  assert.match(d,/47 4/);
});
