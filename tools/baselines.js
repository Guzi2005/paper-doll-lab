// Optional, offline after model download. The demo only reads the resulting masks.
import {spawnSync} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {serve} from './serve.js';
import {pieces} from '../demo/italy.js';

const ids=['costume','guitar','hat'];
const inputs='local/baselines';
await mkdir(inputs,{recursive:true});
const server=await serve();
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  const page=await browser.newPage();
  await page.goto(server.url+'/demo/italy.webp');
  for(const id of ids){
    const {box}=pieces.find(p=>p.id===id);
    const data=await page.evaluate(async([x,y,w,h])=>{
      const img=document.images[0];
      await img.decode();
      const c=document.createElement('canvas');
      c.width=w+36;c.height=h+36;
      c.getContext('2d').drawImage(img,18-x,18-y);
      return c.toDataURL().split(',')[1];
    },box);
    await writeFile(inputs+'/'+id+'.png',Buffer.from(data,'base64'));
  }
}finally{
  await browser?.close();
  server.close();
}
// rembg gets plain RGB crops. No click prompts, trimap, cleanup or matting.
const job=`
import sys
from pathlib import Path
from rembg import new_session, remove
import rembg
print("rembg", rembg.__version__)
for model in sys.argv[1:]:
    net=new_session(model,providers=["CPUExecutionProvider"])
    for name in ${JSON.stringify(ids)}:
        image=Path("${inputs}",name+".png").read_bytes()
        mask=remove(image,session=net,only_mask=True)
        Path("demo",model+"-"+name+".png").write_bytes(mask)
        print(model,name,len(mask))
`;
const proc=spawnSync(process.env.PYTHON||'python',['-c',job,'u2netp','u2net'],{stdio:'inherit'});
if(proc.error)throw proc.error;
if(proc.status!==0)throw Error('Could not create rembg masks');
