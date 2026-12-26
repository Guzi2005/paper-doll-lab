import {surface} from './print.js';

// These are direct outputs of rembg.remove(..., only_mask=True). Apply the
// grayscale channel as alpha without a threshold, re-tracing or resizing.
async function masked(model,id,crop){
  const img=new Image();
  img.src=new URL('./'+model+'-'+id+'.png',import.meta.url).href;
  await img.decode();
  const {width:w,height:h}=crop;
  if(img.width!==w||img.height!==h)throw Error('Baseline crop size changed: '+id);
  const c=surface(w,h),g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(img,0,0);
  const mask=g.getImageData(0,0,w,h).data;
  g.drawImage(crop,0,0);
  const pixels=g.getImageData(0,0,w,h);
  for(let i=0;i<mask.length;i+=4)pixels.data[i+3]=mask[i];
  g.putImageData(pixels,0,0);
  return c;
}

export async function comparisons(print,root){
  const rows=[],samples={};
  for(const id of ['costume','guitar','hat']){
    const [x,y,w,h]=print.cuts[id].box;
    const crop=surface(w+36,h+36),guided=surface(w+36,h+36);
    const dx=18-x,dy=18-y;
    crop.getContext('2d').drawImage(print.scan,dx,dy);
    const g=guided.getContext('2d');
    g.translate(dx,dy);print.draw(g,id,false);
    const full=await masked('u2net',id,crop);
    const small=await masked('u2netp',id,crop);
    samples[id]={crop,full,dx,dy};
    const sources=[crop,full,small,guided];
    for(const c of sources){
      c.className='sample-'+id;
      root.append(c);
    }
    // Use the demo's existing scan-pixel retention and exclusion checks.
    // Only this score thresholds alpha. Displayed samples keep soft edges.
    for(const [px,py,keep=1] of print.checkpoints[id]){
      const alpha=sources.slice(1).map(c=>c.getContext('2d').getImageData(px+dx,py+dy,1,1).data[3]);
      rows.push({id,x:px,y:py,keep,alpha});
    }
  }
  return {samples,rows};
}
