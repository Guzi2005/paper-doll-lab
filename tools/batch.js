import {chromium} from 'playwright';
import {readFile,writeFile} from 'node:fs/promises';
import {serve} from './serve.js';

const [imageFile,manifestFile,output]=process.argv.slice(2);
if(!output)throw Error('Usage: npm run batch -- sheet.png sheet.json proposals.json');
const sheet=JSON.parse(await readFile(manifestFile,'utf8'));
const server=await serve();
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  const page=await browser.newPage();
  await page.goto(server.url);
  await page.locator('#file').setInputFiles(imageFile);
  const proofs=await page.evaluate(async sheet=>{
    const {batch,validate}=await import('/src/sheet.js');
    const bitmap=await createImageBitmap(document.querySelector('#file').files[0]);
    if(bitmap.width*bitmap.height>24000000)throw Error('Please tile large scans.');
    validate(sheet,bitmap);
    const canvas=document.createElement('canvas');
    canvas.width=bitmap.width;canvas.height=bitmap.height;
    canvas.getContext('2d',{willReadFrequently:true}).drawImage(bitmap,0,0);
    bitmap.close();
    return batch(canvas,sheet);
  },sheet);
  await writeFile(output,JSON.stringify(proofs,null,2)+'\n',{flag:'wx'});
  console.table(proofs.map(({id,status,failed,missing,reason})=>({id,status,
    failed:failed?.length,largestLoss:missing?.[0]?.area,reason})));
  if(proofs.some(p=>p.status==='error'||p.status==='blocked'))process.exitCode=2;
}finally{
  await browser?.close();
  server.close();
}
