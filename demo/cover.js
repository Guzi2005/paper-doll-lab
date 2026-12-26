import {surface} from './print.js';

const cream='#fff1cf',gold='#edbe75',rose='#ff8c75';
function flower(g,x,y,r,color){
  g.save();g.translate(x,y);g.fillStyle=color;
  for(let k=0;k<6;k++){
    g.rotate(Math.PI/3);
    g.beginPath();g.ellipse(0,-r*.54,r*.26,r*.45,0,0,Math.PI*2);g.fill();
  }
  g.fillStyle=cream;g.beginPath();g.arc(0,0,r*.24,0,Math.PI*2);g.fill();g.restore();
}
function star(g,x,y,r){
  g.save();g.translate(x,y);g.scale(r,r);g.fillStyle=gold;
  g.fill(new Path2D('M0 -1.25Q.08 -.07 .84 0Q.08 .07 0 1.25Q-.08 .07 -.84 0Q-.08 -.07 0 -1.25Z'));g.restore();
}
function scissors(g,x,y){
  g.save();g.translate(x,y);g.lineCap='round';g.lineWidth=5;
  g.rotate(-.22);
  g.strokeStyle=gold;g.fillStyle=gold;
  for(const sign of [1,-1]){
    g.save();g.scale(1,sign);
    g.beginPath();g.ellipse(-43,17,17,12,-.42,0,Math.PI*2);g.stroke();
    g.fill(new Path2D('M-28 15L-31 10Q-15 5 -4 -4L68 -22Q65 -16 44 -10L3 4Q-7 4 -28 15Z'));
    g.restore();
  }
  g.fillStyle='#183735';g.beginPath();g.arc(0,0,2.8,0,Math.PI*2);g.fill();g.restore();
}
function printCut(g,img,x,y,s,a){
  // Expand the alpha silhouette on a separate paper backing. Keep all
  // printed pixels intact and soften only the shadow on the board.
  const c=surface(img.width+32,img.height+32),p=c.getContext('2d');
  for(let i=0;i<28;i++)p.drawImage(img,16+9*Math.cos(i*.226),16+9*Math.sin(i*.226));
  p.globalCompositeOperation='source-in';p.fillStyle='#fff6e1';p.fillRect(0,0,c.width,c.height);
  p.globalCompositeOperation='source-over';p.drawImage(img,16,16);
  g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
  g.shadowColor='rgba(6,16,22,.36)';g.shadowOffsetY=14;g.shadowOffsetX=6;g.shadowBlur=13;
  g.drawImage(c,-c.width/2,-c.height/2);g.restore();
}
export function cover(print){
  const c=surface(1680,800),g=c.getContext('2d');
  const grad=g.createLinearGradient(0,0,c.width,c.height);
  grad.addColorStop(0,'#123d40');grad.addColorStop(.5,'#134e50');grad.addColorStop(1,'#13393e');
  g.fillStyle=grad;g.fillRect(0,0,1680,800);
  g.strokeStyle='#deb277';g.lineWidth=2;
  g.stroke(new Path2D('M63 31H1617Q1617 63 1649 63V737Q1617 737 1617 769H63Q63 737 31 737V63Q63 63 63 31Z'));
  for(const x of [38,1642])for(const y of [38,762])flower(g,x,y,15,rose);
  g.textAlign='center';
  function title(str,x,y,font,color,spacing=0){
    g.font=font;g.fillStyle=color;g.letterSpacing=spacing+'px';g.fillText(str,x,y);
  }
  const center=448;
  g.lineWidth=2;g.strokeStyle=gold;
  g.setLineDash([11,11]);
  g.stroke(new Path2D('M145 126Q274 139 371 120M530 106C650 78 677 153 757 108'));
  g.setLineDash([]);scissors(g,center,117);
  title('Paper',center-13,331,'222px "Baskerville Old Face",Georgia,serif',cream,-7);
  title('Doll',center-162,554,'212px "Baskerville Old Face",Georgia,serif',cream,-7);
  title('Lab',center+216,554,'italic 183px Georgia,serif',rose,-8);
  title('CUT   ·   LAYER   ·   DRESS',center,674,'bold 27px Georgia,serif',gold,5);
  flower(g,139,664,13,rose);flower(g,757,664,13,rose);
  for(const [x,y,r] of [[142,218,11],[725,274,14],[828,189,16],[878,640,12],[1218,178,15],[1586,303,14],[1270,695,10],[1578,597,9],[1168,89,7],[885,170,6],[1540,631,16],[1196,649,12],[866,248,6]])star(g,x,y,r);
  printCut(g,print.wearer('dolly'),1030,436,.85,-.078);
  printCut(g,print.wearer('beppo'),1402,399,.805,.083);
  const rgba=g.getImageData(0,0,c.width,c.height);
  let seed=1917;
  for(let i=0;i<rgba.data.length;i+=4){
    seed=(1664525*seed+1013904223)>>>0;
    const shift=(seed/4294967296-.5)*15;
    for(let k=i;k<i+3;k++)rgba.data[k]+=shift;
  }
  g.putImageData(rgba,0,0);
  return c;
}
