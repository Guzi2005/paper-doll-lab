import {color} from './palette.js';
// Keep the presentation and the parser separate. All three hat views
// share the same pivot, anchors and pixels.
import {pivotOf} from '../src/pose.js';
const $=id=>document.getElementById(id);

function frame(id,w,h){
  const c=$(id);
  c.width=w;c.height=h;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';
  return g;
}
function centre(g,x,y,scale){
  g.translate(g.canvas.width/2,g.canvas.height/2);
  g.scale(scale,scale);
  g.translate(-x,-y);
}

export function wardrobe(print,id,tilt=0){
  const girl=id==='dolly';
  const piece=girl?'costume':'guitar';
  const [cx,cy,s]=girl?[307,358,1.07]:[793,966,1.12];
  const raw=frame('original',476,704);
  centre(raw,cx,cy,s);
  const {crop,full,dx,dy}=print.samples[piece];
  raw.drawImage(crop,-dx,-dy);

  const a=frame('naive',476,704);
  centre(a,cx,cy,s);a.drawImage(full,-dx,-dy);

  const guided=frame('guided',476,704);
  centre(guided,cx,cy,s);print.draw(guided,piece,false);
  const worn=frame('worn',476,704);
  const dressed=print.wearer(id,{tilt:girl?0:tilt});
  const size=girl ? .86 : .79;
  centre(worn,220,girl?416:437,size);worn.drawImage(dressed,0,0);
}

export function fitting(print,angle){
  for(const id of ['flat','split']){
    const g=frame(id,480,516);
    centre(g,202,242,1.105);
    g.drawImage(print.wearer('beppo',{flat:id==='flat',tilt:angle}),0,0);
  }
  const g=frame('pins',480,516);
  const [cx,cy]=pivotOf(print.cuts.hat);
  g.translate(240,235);g.rotate(angle*Math.PI/180);g.scale(1.24,1.24);g.translate(-cx,-cy);
  print.draw(g,'hat',false);
  g.clip(print.cuts.hat.shape);
  g.strokeStyle=color('ink');g.lineWidth=5;g.stroke(print.seam);
  g.strokeStyle=color('paper');g.lineWidth=2;g.stroke(print.seam);
  g.strokeStyle=color('ink');g.lineWidth=3;g.fillStyle=color('paper');
  for(const [a,b] of print.pins){
    g.beginPath();g.arc(a,b,6,0,Math.PI*2);g.fill();g.stroke();
  }
  pin(g,cx,cy);
}

function pin(g,x,y){
  g.fillStyle=color('indigo');g.strokeStyle=color('paper');g.lineWidth=2.4;
  g.beginPath();g.arc(x,y,9,0,Math.PI*2);g.fill();g.stroke();
  g.fillStyle=color('paper');g.beginPath();g.arc(x,y,2.8,0,Math.PI*2);g.fill();
}

// The three views are real try-ons. The guide line follows the brim, while
// the anchor is mapped from the source sheet into the same fitted position.
export function turns(print){
  const hat=print.cuts.hat;
  const [x,y]=pivotOf(hat).map((v,i)=>v+hat.offset[i]+print.origin.beppo[i]);
  for(const b of document.querySelectorAll('#turns button')){
    const tilt=Number(b.dataset.angle),g=frame(b.querySelector('canvas').id,460,434);
    centre(g,x,y+51,1.04);
    g.drawImage(print.wearer('beppo',{tilt}),0,0);
    g.translate(x,y);
    g.save();g.rotate(tilt*Math.PI/180);g.setLineDash([6,5]);
    g.beginPath();g.moveTo(-164,0);g.lineTo(164,0);
    g.lineWidth=3.5;g.strokeStyle=color('paper');g.stroke();
    g.lineWidth=1.7;g.strokeStyle=color('indigo');g.stroke();g.restore();
    pin(g,0,0);
  }
}
