import {surface} from './print.js';
import {wardrobe} from './wardrobe.js';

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
  g.save();g.translate(x,y);g.lineCap='round';g.lineWidth=5;g.setLineDash([]);
  g.rotate(-.08);
  g.strokeStyle=gold;g.fillStyle=gold;
  for(const sign of [1,-1]){
    g.save();g.scale(1,sign);
    g.beginPath();g.ellipse(-43,17,17,12,-.42,0,Math.PI*2);g.stroke();
    g.fill(new Path2D('M-28 15L-31 10Q-15 5 -4 -4L68 -22Q65 -16 44 -10L3 4Q-7 4 -28 15Z'));
    g.restore();
  }
  g.fillStyle='#183735';g.beginPath();g.arc(0,0,2.8,0,Math.PI*2);g.fill();g.restore();
}

// Alternating sprigs and tiny lozenges in a two-colour textile repeat.
function damask(){
  const tile=surface(162,188),g=tile.getContext('2d');
  const stem=new Path2D('M0 45C0 17 34 12 34 -10C34 -23 24 -29 18 -21C12 -14 23 -7 26 -15M0 21C0 -3 12 -10 12 -32Q12 -40 0 -54');
  const leaf=new Path2D('M1 22Q3 6 23 -1C23 5 17 11 11 12Q4 14 1 22 M1 40C8 15 31 19 43 2Q43 18 24 22Q9 24 1 40M0 -5Q13 -28 0 -45Z M0 55Q7 39 28 34Q25 43 14 43Q5 44 0 55Z');
  for(let i=0;i<=2;i++)for(let j=0;j<=2;j++){
    if((i+j)%2)continue;
    g.save();g.translate(81*i,94*j);
    for(const side of [1,-1]){
      g.save();g.scale(side,1);
      g.strokeStyle='#042c30';g.lineWidth=2;
      g.stroke(new Path2D('M0 -94 C7 -32 76 -48 81 0 C76 48 7 32 0 94'));
      g.fillStyle='#023037';g.fill(leaf);
      g.strokeStyle='#56837a';g.stroke(stem);
      g.fillStyle='#578278';
      g.fill(new Path2D('M44 0L51 -9L58 0L51 9Z M0 62L4 69L0 76Z'));
      g.restore();
    }
    g.restore();
  }
  return tile;
}

function cloth(g,w,h){
  const shade=g.createRadialGradient(w/2,h/2,40,w/2,h/2,w*.6);
  shade.addColorStop(0,'#246260');shade.addColorStop(.62,'#164d4e');shade.addColorStop(1,'#0b353c');
  g.fillStyle=shade;g.fillRect(0,0,w,h);
  g.save();g.globalAlpha=.235;
  g.fillStyle=g.createPattern(damask(),'repeat');g.fillRect(0,0,w,h);
  g.restore();
  g.strokeStyle='#e8ba78';g.lineWidth=2;
  g.stroke(new Path2D('M67 30H1853Q1853 67 1890 67V1069Q1853 1069 1853 1106H67Q67 1069 30 1069V67Q67 67 67 30Z'));
  for(const x of [39,w-39])for(const y of [39,h-39])flower(g,x,y,17,rose);
}

function masthead(g){
  const type=' "Baskerville Old Face",Georgia,serif';
  const words=[['Papier','151px'+type,cream,-4],['à','italic 122px Georgia,serif',rose,0],['Porter','151px'+type,cream,-4]];
  const widths=words.map(([word,font,,tracking])=>{
    g.font=font;g.letterSpacing=tracking+'px';return g.measureText(word).width;
  });
  const left=960-(widths.reduce((a,b)=>a+b)+70)/2;
  let x=left;
  g.save();
  words.forEach(([word,font,color,tracking],i)=>{
    g.font=font;g.letterSpacing=tracking+'px';g.fillStyle=color;
    g.fillText(word,x,157);x+=widths[i]+35;
  });
  g.restore();
  for(const side of [1,-1]){
    g.save();
    if(side===-1){g.translate(1920,0);g.scale(-1,1)}
    g.strokeStyle=gold;g.lineWidth=2.5;g.setLineDash([12,10]);
    g.beginPath();g.moveTo(88,110);g.bezierCurveTo(160,124,206,82,285,107);
    g.moveTo(444,108);g.quadraticCurveTo(467,98,left-42,106);g.stroke();
    scissors(g,365,110);g.restore();
  }
}

// Draw each cutout over a narrow ivory paper edge, in output pixels.
function paste(g,img,rect,x,y,w,h,rim=4){
  const s=Math.min(w/rect[2],h/rect[3]);
  const tw=Math.round(s*rect[2]),th=Math.round(s*rect[3]);
  const cut=surface(tw,th),p=cut.getContext('2d');
  p.imageSmoothingQuality='high';
  p.drawImage(img,...rect,0,0,tw,th);
  const mounted=surface(tw+20,th+20),m=mounted.getContext('2d');
  for(let i=0;i<24;i++){
    const t=i*Math.PI/12;
    m.drawImage(cut,10+Math.cos(t)*rim,10+Math.sin(t)*rim);
  }
  m.globalCompositeOperation='source-in';m.fillStyle='#fff5d9';m.fillRect(0,0,tw+20,th+20);
  m.globalCompositeOperation='source-over';m.drawImage(cut,10,10);
  g.save();g.shadowColor='rgba(3,16,22,.45)';g.shadowOffsetY=9;g.shadowOffsetX=4;g.shadowBlur=10;
  g.drawImage(mounted,Math.round(x-mounted.width/2),Math.round(y-mounted.height/2));g.restore();
}

function grain(g,w,h){
  const rgba=g.getImageData(0,0,w,h);
  let seed=1917;
  for(let i=0;i<rgba.data.length;i+=4){
    seed=(1664525*seed+1013904223)>>>0;
    const shift=(seed/4294967296-.5)*13;
    for(let k=i;k<i+3;k++)rgba.data[k]+=shift;
  }
  g.putImageData(rgba,0,0);
}

// Print the demo's actual Dolly between two sets of three aligned columns.
export async function cover(print){
  const atlas=new Image();
  atlas.src=new URL('./wardrobe.webp',import.meta.url).href;
  await atlas.decode();
  const c=surface(1920,1136),g=c.getContext('2d');
  cloth(g,c.width,c.height);masthead(g);
  const cols=[170,423,678,1242,1497,1750];
  function row(keys,y,w,h,xs=cols){
    keys.forEach((id,i)=>paste(g,atlas,wardrobe[id],xs[i],y,w,h));
  }
  row(['japan/hat','scotland/hat','china/hat','spain/hat','india/bonnet','tyrol/bonnet'],292,195,151);
  row(['japan/coat','scotland/costume','china/book','spain/dress','india/grey','egypt/pink'],546,214,269);
  row(['spain/dolly','scotland/pair','egypt/veil','italy/costume','india/dalim','egypt/dolly'],806,170,120);
  const [dx,dy,dw,dh]=print.cuts.dolly.box;
  const doll=surface(dw,dh),p=doll.getContext('2d');
  p.translate(-dx,-dy);print.draw(p,'dolly');
  paste(g,doll,[0,0,doll.width,doll.height],960,536,289,687,6);
  for(const [x,y,r] of [[818,246,13],[1116,378,11],[831,736,11],[1091,800,16],[800,790,6],[1117,759,6],[1124,263,7],[807,362,7]])star(g,x,y,r);
  g.lineWidth=2;g.strokeStyle='#deb678';g.setLineDash([10,10]);
  g.stroke(new Path2D('M76 906H1844'));g.setLineDash([]);
  row(['japan/fan','italy/toy','china/dog','spain/bouquet','egypt/box','india/elephant','egypt/camel'],1006,165,142,[170,423,678,960,1242,1497,1750]);
  grain(g,c.width,c.height);
  return c;
}
