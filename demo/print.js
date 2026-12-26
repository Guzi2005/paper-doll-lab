import {pieces} from './italy.js';
import {brimPath} from '../src/brim.js';
import {batch} from '../src/sheet.js';

export function surface(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;return c;
}

// Only the scan, guides, seam pins and wearing offsets are stored.
// Every visible cutout is generated locally on startup.
export async function preparePrint(){
  const image=new Image();
  image.src=new URL('./italy.webp',import.meta.url).href;
  await image.decode();
  const scan=surface(image.width,image.height),g=scan.getContext('2d',{willReadFrequently:true});
  g.drawImage(image,0,0);
  // Check the two shoes, sleeve, hand and the nearby paper flaps.
  const checkpoints={
    costume:[[279,607],[356,614],[158,257],[456,134],[187,151,0],[385,140,0]],
    guitar:[[773,1002],[943,986],[680,846,0],[883,861,0]],
    hat:[[533,1033],[642,1188],[687,1040,0]]
  };
  const sheet={version:1,scan:'italy-1',baseScan:'italy-1',width:scan.width,height:scan.height,
    pieces:pieces.map(p=>({...p,review:{pins:checkpoints[p.id]||[]}})),base:pieces};
  const proofs=batch(scan,sheet,{band:2,smooth:3});
  const cuts={};
  for(const [i,proof] of proofs.entries()){
    if(proof.status!=='review')throw Error(proof.id+' '+(proof.reason||proof.status+' '+JSON.stringify(proof.failed)));
    const p=pieces[i];
    cuts[p.id]={...p,shape:new Path2D(proof.path)};
  }
  const pins=[[441,1218],[452,1184],[480,1156],[520,1139],[565,1133],[621,1142],[661,1159],[680,1178],[686,1196]];
  const pixels=g.getImageData(0,0,scan.width,scan.height).data;
  const seam=new Path2D(brimPath(pins,0,(x,y)=>{
    const i=(Math.round(x)+Math.round(y)*scan.width)*4;
    return .299*pixels[i]+.587*pixels[i+1]+.114*pixels[i+2];
  }));
  const scarf=new Path2D('M709 1328Q822 1171 952 1150Q978 1148 1005 1218L1012 1070L703 1070Z');

  function draw(ctx,id,offset=true,front=false,tilt=0){
    const piece=cuts[id],[x,y,w,h]=piece.box;
    ctx.save();
    if(offset&&piece.offset)ctx.translate(...piece.offset);
    ctx.translate(x+w/2,y+h/2);ctx.rotate(tilt*Math.PI/180);ctx.translate(-x-w/2,-y-h/2);
    ctx.clip(piece.shape,'evenodd');
    if(front)ctx.clip(id==='hat'?seam:scarf);
    ctx.drawImage(scan,0,0);
    ctx.restore();
  }

  function wearer(id,{tilt=0,flat=false,dressed=true}={}){
    const girl=id==='dolly';
    const hat=girl?'scarf':'hat';
    const result=surface(450,880),ctx=result.getContext('2d');
    ctx.translate(girl?-515:-73,girl?3:-505);
    if(dressed&&!flat)draw(ctx,hat,true,false,tilt);
    draw(ctx,id);
    if(dressed){
      draw(ctx,girl?'costume':'guitar');
      draw(ctx,hat,true,!flat,tilt);
    }
    return result;
  }
  return {scan,proofs,cuts,draw,wearer,seam,pins};
}
