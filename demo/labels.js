import {color} from './palette.js';
import {pieces} from './italy.js';
import {surface} from './print.js';
import {matchCaptions} from '../src/captions.js';

// Editorial readings are kept separate from the uncorrected engine output.
const readings={
  costume:'Dolly’s Italian Costume',guitar:'Beppo’s Guitar.',hat:'Beppo’s Hat',
  dolly:'Dolly Dingle',beppo:'Beppo – Dolly’s Little Italian Playmate',
  scarf:'Dolly’s Head-Dress'
};

export async function labels(print,root){
  const response=await fetch(new URL('./lines.json',import.meta.url));
  if(!response.ok)throw Error('Could not read the OCR sample');
  const ocr=await response.json();
  const {width,height}=print.scan;
  const report=matchCaptions({pieces,width,height},ocr);
  const outputs=[];
  for(const id of Object.keys(readings)){
    const {box,lines}=report.regions.find(p=>p.id===id);
    const [x,y,w,h]=box;
    const row=document.createElement('div');
    row.className='caption-row';
    const scan=surface(w*2,h*2),g=scan.getContext('2d');
    g.scale(2,2);
    const paint=highlight=>{
      g.drawImage(print.scan,-x,-y);
      if(!highlight)return;
      g.lineWidth=1;g.strokeStyle=color('rust');
      for(const {quad} of lines){
        g.beginPath();
        for(const [a,b] of quad)g.lineTo(a-x,b-y);
        g.closePath();g.stroke();
      }
    };
    outputs.push(paint);
    const raw=document.createElement('span'),edited=document.createElement('span');
    raw.textContent=lines.map(l=>l.text).join('\n')||'—';
    edited.textContent=readings[id];
    const [left,top,cw,ch]=print.cuts[id].box;
    const piece=surface(cw,ch),p=piece.getContext('2d');
    p.translate(-left,-top);print.draw(p,id,false);
    row.append(scan,raw,edited,piece);
    root.append(row);
  }
  const toggle=document.getElementById('boxes');
  const draw=()=>outputs.forEach(render=>render(toggle.checked));
  toggle.onchange=draw;
  draw();
  return report;
}
