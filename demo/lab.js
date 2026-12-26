import {compare,raster} from '../src/review.js';
import {proofFor,validate} from '../src/sheet.js';
import {piece,gold,W,H,pins,paper,stocks} from './fixture.js';
import {fitting,wardrobe,turns} from './gallery.js';
import {labels} from './labels.js';
import {comparisons} from './compare.js';
import {preparePrint} from './print.js';

export const print=await preparePrint();

const $=id=>document.getElementById(id);
export const comparison=await comparisons(print,$('models'));
print.samples=comparison.samples;
export const captions=await labels(print,$('labels'));
$('more').onclick=()=>{
  const open=$('labels').classList.toggle('all');
  $('more').setAttribute('aria-expanded',String(open));
  $('more').textContent=open?'Show three':'All six captions';
};
const pct=x=>(100*x).toFixed(1)+'%';
const report=m=>'IoU '+pct(m.iou)+'  /  Edge '+pct(m.boundaryIoU);
let custom,proposal,maskCanvas;
function fixture(stock,flaps){
  const scan=stocks[stock]+'-1';
  // A recogniser may accidentally trace the outsides of both shoulder tabs.
  const path=stock===3?piece.path.replace('M139 57','M114 64L97 31L124 20L138 54')
    .replace('L188 58L218 69','L186 54L200 20L227 31L210 64L218 69'):piece.path;
  const p={...piece,path,tabs:flaps?piece.tabs:[],review:{pins}};
  return {image:paper(stock),sheet:{version:1,width:W,height:H,scan,baseScan:scan,pieces:[p],base:[p]}};
}
function show(id,img,x,y,w,h,mask){
  const c=$(id);
  c.width=w;c.height=h;
  const g=c.getContext('2d');
  g.drawImage(img,-x,-y);
  if(mask){
    const pixels=g.getImageData(0,0,w,h);
    for(let i=0;i<mask.length;i++)if(!mask[i])pixels.data[4*i+3]=0;
    g.putImageData(pixels,0,0);
  }
  return c;
}
function message(text,error=false){
  $('status').textContent=text;
  $('status').classList.toggle('bad',error);
}
function draw(legacy=false){
  $('inkOut').value=$('ink').value;$('gapOut').value=$('gap').value;
  $('json').disabled=$('png').disabled=true;
  maskCanvas=proposal=null;
  $('cut').width=1;$('result').textContent='—';
  const {image,sheet}=custom||fixture($('stock').selectedIndex,$('flaps').checked);
  const p=custom?sheet.pieces[$('choose').selectedIndex]:sheet.pieces[0];
  const [a,b,u,v]=p.box;
  const x=custom?Math.max(0,Math.floor(a)-18):0,y=custom?Math.max(0,Math.floor(b)-18):0;
  const w=custom?Math.min(sheet.width-x,Math.ceil(u)+37):W;
  const h=custom?Math.min(sheet.height-y,Math.ceil(v)+37):H;
  const scan=show('scan',image,x,y,w,h);
  const source=scan.getContext('2d').getImageData(0,0,w,h).data;
  const key=Uint8Array.from({length:w*h},(_,i)=>+(Math.min(source[i*4],source[i*4+1],source[i*4+2])<185));
  const cut=path=>{
    const mask=raster(path,w,h,x,y);
    for(const hole of p.holes){
      const opening=raster(hole,w,h,x,y);
      for(let i=0;i<mask.length;i++)if(opening[i])mask[i]=0;
    }
    return mask;
  };
  const guide=cut(p.path),truth=custom?guide:cut(gold);
  show('key',image,x,y,w,h,key);show('guide',image,x,y,w,h,guide);
  const baseline=compare(truth,key,w),reference=compare(truth,guide,w);
  $('source').textContent=custom?p.id+' · current scan':sheet.scan.split('-')[0]+' · synthetic print';
  $('baseline').textContent=report(baseline);
  $('reference').textContent=custom?'Reference · current guide':report(reference);
  const settings={inset:custom||legacy?0:1,minSupport:legacy?0:.45,threshold:+$('ink').value,gap:+$('gap').value};
  try{
    const proof=proofFor(image,sheet,p.id,settings);
    if(proof.status==='locked')return message('Locked · edited piece, missing baseline or changed scan.',true);
    const mask=cut(proof.path),result=compare(truth,mask,w);
    // Keep coverage antialiasing for display and export. Only scoring needs
    // a binary mask, in exactly the same pixel frame.
    const out=$('cut');
    out.width=w;out.height=h;
    const g=out.getContext('2d');
    g.translate(-x,-y);g.clip(new Path2D(proof.path),'evenodd');g.drawImage(image,0,0);
    g.globalCompositeOperation='destination-out';
    for(const hole of p.holes)g.fill(new Path2D(hole),'evenodd');
    maskCanvas=out;
    proposal={...proof,settings,origin:[x,y]};
    $('result').textContent=report(result);
    $('json').disabled=false;$('png').disabled=proof.status!=='review';
    const n=p.review?.pins?.length||0;
    const checks=n?(n-proof.failed.length)+'/'+n+' pins passed':'No pins supplied';
    message(checks+'   ·   '+(proof.status==='review'?'Ready for review':'PNG blocked at '+proof.failed.map(pin=>pin.slice(0,2).join(',')).join(' / '))+
      '   /   '+(custom?'Compared with guide only':'Compared with the known silhouette')+
      '   /   Edge = inner 2 px boundary IoU',proof.status!=='review');
    return {stock:sheet.scan,baseline,reference,result,status:proof.status,failed:proof.failed};
  }catch(e){message(e.message,true)}
}
function tilt(){
  const angle=+$('tilt').value;
  $('tiltOut').value=angle+'°';fitting(print,angle);
  for(const b of document.querySelectorAll('#turns button'))
    b.setAttribute('aria-pressed',String(+b.dataset.angle===angle));
  if($('look').value==='beppo')wardrobe(print,'beppo',+$('tilt').value);
}
function save(name,blob){
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function json(name,obj){save(name,new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}))}
$('json').onclick=()=>json('proposal.json',proposal);
$('png').onclick=()=>maskCanvas.toBlob(blob=>save('cut.png',blob));
$('example').onclick=()=>{
  const {image,sheet}=fixture($('stock').selectedIndex,true);
  image.toBlob(blob=>save('sheet.png',blob));json('sheet.json',sheet);
};
turns(print);
for(const b of document.querySelectorAll('#turns button')){
  b.onclick=()=>{
    $('look').value='beppo';
    $('tilt').value=b.dataset.angle;tilt();
  };
}
$('tilt').oninput=tilt;
$('level').onclick=()=>{$('tilt').value=0;tilt()};
$('look').onchange=()=>wardrobe(print,$('look').value,+$('tilt').value);
$('wear').onclick=()=>{
  const id=$('look').value;
  print.wearer(id,{tilt:id==='beppo'?+$('tilt').value:0}).toBlob(blob=>save(id+'.png',blob));
};
wardrobe(print,'dolly');
tilt();
for(const id of ['stock','flaps','ink','gap','choose'])$(id).oninput=()=>draw();
function reset(){
  custom=null;
  $('choose').hidden=true;$('stock').disabled=$('flaps').disabled=false;
  $('stock').selectedIndex=0;$('flaps').checked=true;$('ink').value=29;$('gap').value=2;
  draw();$('message').textContent='';
}
$('reset').onclick=reset;
$('load').onclick=async()=>{
  try{
    const file=$('file').files[0],manifest=$('manifest').files[0];
    if(!file||!manifest)throw Error('Choose both a scan and a manifest.');
    if(manifest.size>8e6||file.size>4e7)throw Error('File too large.');
    const sheet=JSON.parse(await manifest.text());
    if(sheet.width*sheet.height>24000000)throw Error('Please tile large scans.');
    const image=document.createElement('canvas'),bitmap=await createImageBitmap(file);
    image.width=bitmap.width;image.height=bitmap.height;
    validate(sheet,image);image.getContext('2d').drawImage(bitmap,0,0);bitmap.close();
    custom={image,sheet};
    $('choose').replaceChildren(...sheet.pieces.map(p=>new Option(p.id,p.id)));
    $('choose').hidden=false;$('stock').disabled=$('flaps').disabled=true;
    $('message').textContent=sheet.pieces.length+' pieces loaded.';
    $('benchmark').open=true;draw();$('comparison').scrollIntoView();
  }catch(e){$('message').textContent=e.message}
};
reset();
export function runProof(stock,flaps=true,legacy=false){
  if(custom)reset();
  $('stock').selectedIndex=stock;$('flaps').checked=flaps;
  return draw(legacy);
}
