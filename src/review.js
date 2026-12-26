// Compare in the original pixel frame. A trim rectangle is not a registration mark.
import {prepareCutout,outline,morph} from './cutout.js';

export function boundary(mask,w,radius=2){
  if(!Number.isInteger(w)||w<1||mask.length%w||!Number.isInteger(radius)||radius<1)throw Error('Invalid mask dimensions');
  let core=mask;
  for(let k=0;k<radius;k++){
    const next=new Uint8Array(mask.length);
    for(let i=w+1;i<mask.length-w-1;i++){
      if(!core[i]||! (i%w)||i%w===w-1)continue;
      next[i]=core[i-1]&core[i+1]&core[i-w]&core[i+w]&
        core[i-w-1]&core[i-w+1]&core[i+w-1]&core[i+w+1];
    }
    core=next;
  }
  return mask.map((v,i)=>v&&!core[i]?1:0);
}

export function compare(a,b,w,radius=2){
  if(a.length!==b.length)throw Error('Masks must share a frame');
  let kept=0,added=0,lost=0,band=0,both=0;
  const u=boundary(a,w,radius),v=boundary(b,w,radius);
  for(let i=0;i<a.length;i++){
    if(a[i]&&b[i])kept++;
    else if(a[i])lost++;
    else if(b[i])added++;
    band+=u[i]|v[i];both+=u[i]&v[i];
  }
  const union=kept+added+lost;
  return {iou:union?kept/union:1,boundaryIoU:band?both/band:1,lost,added,kept};
}

// Identify the largest contiguous missing region. Inspecting it catches
// amputated fingertips that barely move whole-object IoU.
export function missingRegions(a,b,w){
  const todo=a.map((v,i)=>v&&!b[i]?1:0);
  const queue=new Int32Array(a.length),regions=[];
  for(let i=0;i<todo.length;i++)if(todo[i]){
    let n=1,x0=w,y0=a.length,x1=0,y1=0;
    todo[i]=0;queue[0]=i;
    function visit(j){
      if(todo[j]){queue[n++]=j;todo[j]=0}
    }
    for(let k=0;k<n;k++){
      const j=queue[k],x=j%w,y=Math.floor(j/w);
      x0=Math.min(x0,x);x1=Math.max(x1,x);
      y0=Math.min(y0,y);y1=Math.max(y1,y);
      if(x>0)visit(j-1);
      if(x<w-1)visit(j+1);
      visit(j-w);visit(j+w);
    }
    regions.push({area:n,box:[x0,y0,x1-x0+1,y1-y0+1]});
  }
  return regions.sort((a,b)=>b.area-a.area);
}

export function raster(path,w,h,left=0,top=0){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.translate(-left,-top);
  ctx.fill(new Path2D(path),'evenodd');
  const pixels=ctx.getImageData(0,0,w,h).data;
  return Uint8Array.from({length:w*h},(_,i)=>+(pixels[i*4+3]>=128));
}

// A trusted contour can still gain a whisker when printing touches a label.
// Limit changes to an inner and outer band, keeping hard fold exclusions.
// The band constrains the mask before subpixel contour smoothing.
export function confine(mask,guide,blocked,w,radius){
  if(!Number.isInteger(radius)||radius<0||radius>32)throw Error('Invalid refinement radius');
  const outer=guide.slice();
  morph(outer,w,radius,1);
  const inner=radius&&boundary(guide,w,radius);
  for(let i=0;i<mask.length;i++){
    if(blocked[i])mask[i]=0;
    else if(!radius||!(guide[i]?inner[i]:outer[i]))mask[i]=guide[i];
  }
}

// A changed cut line is a human decision. Other fields are never written.
export function locked(piece,base){
  return piece.locked===true||!base||base.locked===true||['id','path','box','tabs','holes','brim','front','note','instructionNote'].some(
    k=>JSON.stringify(base[k])!==JSON.stringify(piece[k]));
}
export function accept(piece,proof){
  if(proof.status!=='review'||!proof.path||locked(piece,proof.before)||
     JSON.stringify(piece.review)!==JSON.stringify(proof.before.review))throw Error('Locked, unsafe or stale proposal');
  return {...piece,path:proof.path};
}

export function propose(scan,piece,neighbors=[],options={}){
  const {base=piece,smooth=2,band,inset=0,keep=[],exclude=[],pins=[],...settings}=options;
  if(locked(piece,base))return {status:'locked'};
  const {pixels:{width:w,height:h},left,top,trace,guide,blocked}=prepareCutout(scan,piece,neighbors);
  const mask=trace(settings);
  if(band!==undefined)confine(mask,guide,blocked,w,band);
  for(const [paths,on] of [[keep,1],[exclude,0]])for(const d of paths){
    const m=raster(d,w,h,left,top);
    for(let i=0;i<m.length;i++)if(m[i])mask[i]=on;
  }
  const path=outline(mask,w,left,top,smooth,inset);
  const candidate=raster(path,w,h,left,top);
  // Geometry keeps cut-out windows separate. Compare and test the visible
  // mask, so a pin can require a transparent face inside a solid hood.
  for(const hole of piece.holes){
    const m=raster(hole,w,h,left,top);
    for(let i=0;i<m.length;i++)if(m[i])guide[i]=candidate[i]=0;
  }
  const metrics=compare(guide,candidate,w);
  const missing=missingRegions(guide,candidate,w).slice(0,5);
  for(const region of missing){region.box[0]+=left;region.box[1]+=top}
  const failed=pins.filter(([x,y,expected=1])=>{
    const u=Math.floor(x-left),v=Math.floor(y-top);
    return u<0||v<0||u>=w||v>=h||candidate[u+w*v]!==expected;
  });
  const status=failed.length||!metrics.kept?'blocked':'review';
  return {status,before:structuredClone(piece),path,metrics,missing,failed};
}
