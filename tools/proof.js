import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {serve} from './serve.js';

const server=await serve();
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  const page=await browser.newPage({viewport:{width:1260,height:980}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(server.url);
  const report=await page.evaluate(async()=>{
    const {print,comparison,captions}=await import('/demo/lab.js');
    const {cover}=await import('/demo/cover.js');
    const counts=print.proofs.map(p=>[p.id,p.status,p.metrics?.iou]);
    // Compare both passes with the approved geometry, including the wearing offset.
    const {pieces}=await import('/demo/italy.js');
    const scarf=pieces.find(p=>p.id==='scarf');
    for(const front of [false,true]){
      const mask=reference=>{
        const c=document.createElement('canvas');
        c.width=450;c.height=360;
        const ctx=c.getContext('2d');
        ctx.translate(-515,3);
        if(reference){
          ctx.translate(...scarf.offset);
          if(front)ctx.clip(new Path2D(scarf.front));
          ctx.clip(new Path2D(scarf.path),'evenodd');
          ctx.drawImage(print.scan,0,0);
        }else print.draw(ctx,'scarf',true,front);
        return ctx.getImageData(0,0,c.width,c.height).data;
      };
      const gold=mask(true),actual=mask(false);
      if(!gold.some(v=>v)||gold.some((v,i)=>v!==actual[i]))throw Error('Approved scarf changed');
    }
    const banner=await cover(print);
    return {counts,rows:comparison.rows,linked:captions.regions.filter(r=>r.lines.length).length,
      jpeg:banner.toDataURL('image/jpeg',.92).split(',')[1]};
  });
  assert.equal(report.counts.length,6);
  assert.equal(report.linked,6);
  const models=['rembg-u2net','rembg-u2netp','guided'];
  const passed=models.map((_,i)=>report.rows.filter(r=>Number(r.alpha[i]>=128)===r.keep).length);
  assert.equal(report.rows.length,13);
  assert.deepEqual(passed,[11,10,13]);
  await writeFile('docs/points.json',JSON.stringify({models,threshold:128,passed,rows:report.rows},null,2)+'\n');
  assert.deepEqual(report.counts.filter(([,state])=>state==='locked').map(([id])=>id),['scarf']);
  for(const [id,state,iou] of report.counts){
    if(id==='scarf')continue;
    assert.equal(state,'review');
    assert.ok(iou>.94,id+' lost its outline');
  }
  await writeFile('docs/cover.jpg',Buffer.from(report.jpeg,'base64'));
  for(const angle of [-20,20,0]){
    await page.locator('#turns [data-angle="'+angle+'"]').click();
    assert.equal(await page.locator('#tilt').inputValue(),String(angle));
    assert.equal(await page.locator('#look').inputValue(),'beppo');
  }
  await page.locator('#tilt').fill('-5');
  await page.locator('#boxes').check();
  await page.locator('#more').click();
  assert.equal(await page.locator('.caption-row:visible').count(),7);
  await page.locator('#more').click();
  await page.locator('#boxes').uncheck();
  await page.locator('#general').evaluate(el=>el.open=true);
  await page.locator('#look').selectOption('beppo');
  await page.locator('#look').selectOption('dolly');
  await page.locator('#benchmark').evaluate(el=>el.open=true);
  const proof=await page.evaluate(async()=>{
    const {runProof}=await import('/demo/lab.js');
    return [0,1,2,3].map(stock=>({...runProof(stock),firstPass:runProof(stock,true,true)?.result,
      noFold:runProof(stock,false)?.result}));
  });
  console.table(proof.map(row=>({stock:row.stock,pins:row.failed?.length,status:row.status,
    key:row.baseline?.iou,rough:row.reference?.iou,unmasked:row.noFold?.iou,
    guided:row.result?.iou,edge:row.result?.boundaryIoU})));
  assert.deepEqual(errors,[]);
  for(const row of proof){
    assert.equal(row.status,'review');
    assert.equal(row.failed.length,0);
    assert.ok(row.result.iou>row.reference.iou&&row.result.boundaryIoU>row.reference.boundaryIoU);
  }
  assert.ok(proof[3].result.iou>proof[3].noFold.iou);
  await page.locator('#reset').click();
  await page.mouse.move(1,1);
  for(const [id,name] of [['wardrobe','comparison'],['fitting','brim'],['turns','angles'],['models','models'],['labels','captions']])
    await page.locator('#'+id).screenshot({path:'docs/'+name+'.png'});
  const sample=await page.evaluate(async()=>{
    const {piece,paper,pins}=await import('/demo/fixture.js');
    const {batch,proofFor,merge}=await import('/src/sheet.js');
    const canvas=paper(1);
    const item={...piece,review:{pins}};
    const manifest={version:1,scan:'local',baseScan:'local',width:canvas.width,height:canvas.height,pieces:[item],base:[item]};
    const [first]=batch(canvas,manifest);
    const [again]=batch(canvas,merge(manifest,first));
    const window={...piece,holes:['M159 221L170 221L170 239L159 239Z'],review:{pins:[[162,232,0]]}};
    const open={...manifest,pieces:[window],base:[window]};
    const hood=proofFor(canvas,open,item.id);
    const fail=proofFor(canvas,{...manifest,pieces:[{...piece,review:{pins:[[162,230,0]]}}]},item.id);
    return {manifest,image:canvas.toDataURL().split(',')[1],checks:[first.status,again.status,hood.status,fail.status]};
  });
  assert.deepEqual(sample.checks,['review','locked','review','blocked']);
  await page.locator('#file').setInputFiles({name:'sheet.png',mimeType:'image/png',buffer:Buffer.from(sample.image,'base64')});
  await page.locator('#manifest').setInputFiles({name:'sheet.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample.manifest))});
  await page.locator('#load').click();
  await page.locator('#choose').waitFor({timeout:5000});
  assert.equal(await page.locator('#png').isEnabled(),true);
  assert.deepEqual(errors,[]);
  await writeFile('docs/results.json',JSON.stringify({chromium:browser.version(),proof},null,2)+'\n');
}finally{
  await browser?.close();
  server.close();
}
