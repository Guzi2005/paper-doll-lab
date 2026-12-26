import {brimPath} from '../src/brim.js';

export function fitting(degrees){
  const hat=document.createElement('canvas');hat.width=hat.height=260;
  const g=hat.getContext('2d'),ink='#442b2c',cream='#ffefc9',red='#d35c43',gold='#ffc04d';
  function path(c,d,fill,edge=ink,width=2){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p)}
  }
  function oval(c,x,y,w,h,color,edge=ink){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke()}
  }
  path(g,'M18 114 Q21 74 61 63 Q63 7 130 7 Q197 7 199 63 Q239 74 242 114 Z',red);
  path(g,'M60 56Q130 27 200 56L204 70Q130 50 56 70Z',cream);
  oval(g,130,112,112,53,'#ffda89');
  path(g,'M18 112 C18 40 242 40 242 112 Q130 56 18 112Z',red);
  g.setLineDash([5,3]);path(g,'M18 112 Q130 56 242 112',null,ink,2.5);g.setLineDash([]);
  for(let i=0;i<7;i++)oval(g,184+14*Math.cos(i*.9),48+14*Math.sin(i*.9),7,8,cream);
  oval(g,184,48,9,9,gold);
  const anchors=[[18,112],[65,94],[130,84],[195,94],[242,112]];
  const pixels=g.getImageData(0,0,260,260).data;
  const slit=new Path2D(brimPath(anchors,0,(x,y)=>pixels[(Math.round(x)+260*Math.round(y))*4]));
  function head(c){
    path(c,'M53 260Q59 197 130 196Q201 197 207 260Z',red);
    path(c,'M81 210Q104 195 130 205Q156 195 179 210Q171 257 130 223Q89 257 81 210Z',cream);
    oval(c,130,138,77,77,'#774234');
    for(const x of [70,190])oval(c,x,172,23,24,'#854938');
    oval(c,130,149,60,61,'#ffcd9e');
    path(c,'M69 151Q61 71 133 74Q204 74 191 157Q157 150 139 110Q115 143 69 151Z','#854938');
    for(const x of [108,152]){
      oval(c,x,159,4,6,ink,null);oval(c,x+1,157,1.5,2,cream,null);
      oval(c,x+(x>130?10:-10),175,9,5,'#eb9378',null);
    }
    path(c,'M120 181Q130 191 140 181',null,ink);
  }
  for(const id of ['flat','pins','split']){
    const c=document.getElementById(id);c.width=c.height=260;
    const ctx=c.getContext('2d');
    const layer=front=>{
      ctx.save();ctx.translate(130,109);ctx.rotate(degrees*Math.PI/180);ctx.translate(-130,-109);
      if(front)ctx.clip(slit);
      ctx.drawImage(hat,0,0);
      if(id==='pins'){
        ctx.strokeStyle='#066b72';ctx.lineWidth=2.5;ctx.stroke(slit);
        for(const [x,y] of anchors)oval(ctx,x,y,5,5,cream,'#075159');
      }
      ctx.restore();
    };
    if(id==='flat')head(ctx);
    layer(false);
    if(id==='split'){head(ctx);layer(true)}
  }
}
