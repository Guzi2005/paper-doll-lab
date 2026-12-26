// Keep the presentation and the parser separate. All three hat views
// share the same pivot, anchors and pixels.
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
  raw.drawImage(print.scan,0,0);

  // Same min-RGB rule as the controlled fixture, including nearby print.
  const a=frame('naive',476,704);
  a.drawImage(raw.canvas,0,0);
  const pixels=a.getImageData(0,0,476,704);
  const d=pixels.data;
  for(let i=0;i<d.length;i+=4)if(Math.min(d[i],d[i+1],d[i+2])>=185)d[i+3]=0;
  a.putImageData(pixels,0,0);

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
  const [x,y,w,h]=print.cuts.hat.box;
  const cx=x+w/2,cy=y+h/2;
  g.translate(240,235);g.rotate(angle*Math.PI/180);g.scale(1.24,1.24);g.translate(-cx,-cy);
  print.draw(g,'hat',false);
  g.clip(print.cuts.hat.shape);
  g.strokeStyle='#064843';g.lineWidth=5;g.stroke(print.seam);
  g.strokeStyle='#ffe7a6';g.lineWidth=2;g.stroke(print.seam);
  g.strokeStyle='#0e4845';g.lineWidth=3;g.fillStyle='#fff4d0';
  for(const [a,b] of print.pins){
    g.beginPath();g.arc(a,b,6,0,Math.PI*2);g.fill();g.stroke();
  }
}
