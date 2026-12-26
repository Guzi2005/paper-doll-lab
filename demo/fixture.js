// A fictional print. The evaluation path is never passed to the tracer.
export const W=324,H=402;
export const gold='M138 54 Q162 83 186 54 L210 64 C226 64 246 104 239 122 L235 126 L248 166 L258 182 Q260 190 254 189 L252 203 Q248 211 242 205 L235 199 L235 188 L230 192 Q223 191 226 183 L230 174 L211 139 L200 141 L198 160 Q238 199 263 292 Q223 311 203 302 L205 344 C232 362 221 371 178 363 L175 300 Q162 307 149 300 L146 363 C103 371 92 362 119 344 L121 302 Q101 311 61 292 Q86 199 126 160 L124 141 L113 139 L94 174 L98 183 Q101 191 94 192 L89 188 L89 199 L82 205 Q76 211 72 203 L70 189 Q64 190 66 182 L76 166 L89 126 L85 122 C78 104 98 64 114 64 Z';
export const piece={
  id:'marigold',
  box:[54,40,216,338],
  path:'M139 57L165 68L188 58L218 69L240 108L235 128L259 192L245 206L231 190L227 169L209 139L197 145L202 162L240 222L260 290L205 302L203 341L218 361L180 364L174 302L151 302L145 364L105 361L121 341L120 303L63 291L87 226L123 160L126 145L114 139L96 169L94 191L79 205L66 187L87 128L84 104L107 69Z',
  tabs:[[114,64,138,54,124,20,97,31],[186,54,210,64,227,31,200,20]],
  holes:[],note:[103,376,118,24]
};
export const pins=[[78,197],[246,197],[118,358],[206,358],[158,231],[108,42,0],[219,42,0],[162,348,0]];
export const stocks=['Ivory','Foxed','Faded','Flaps'];
export function paper(stock=0){
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d'),pen='#462f32',blue='#226662',red='#bf4a37',cream='#fff5db',golden='#efb749';
  function line(d,fill,edge=pen,width=1.95){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(p)}
  }
  const bg=g.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,stock===1?'#daba87':'#fdf7e8');bg.addColorStop(.52,'#fff9ea');
  bg.addColorStop(1,stock===1?'#ccb68f':'#f1e7d5');g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.lineJoin=g.lineCap='round';
  g.font='italic 14px Georgia';g.fillStyle=pen;g.textAlign='center';g.fillText('The Marigold Dress',162,391);
  g.fillText('Fold',62,46); g.fillText('here',267,46);
  line('M81 44L101 44M95 41L101 44L95 47M244 44L224 44M229 41L224 44L229 47',null,pen,1);
  for(const t of piece.tabs)line('M'+t.join(' ')+'Z',null,pen,1.65);
  g.save();g.clip(new Path2D(gold));g.fillStyle=cream;g.fillRect(0,0,W,H);
  line('M64 207L96 114L127 121L90 208ZM260 207L228 114L197 121L234 208Z','#ffcc9a');
  line('M73 113L124 137L126 160L199 160L200 137L251 113L220 44L98 44Z',blue);
  line('M70 114L113 130L113 140L73 128ZM254 114L211 130L211 140L251 128Z',cream);
  line('M146 63L162 109L178 63Z',golden);
  line('M105 59Q120 104 162 81Q204 104 219 59L207 37L117 37Z',cream);
  line('M117 46Q162 110 207 46Z',red);
  line('M112 83L127 132M212 83L197 132M140 103L144 146M184 103L180 146',null,golden,2);
  line('M114 146L210 146L208 162L116 162Z',red);
  for(let i=0;i<3;i++)dot(g,162,108+i*15,3,golden);
  line('M118 159L206 159L265 290L61 290Z',red);
  line('M126 159Q105 220 101 267Q162 291 223 267Q219 220 198 159Z',cream);
  for(let i=0;i<5;i++){
    const x=116+i*23,y=253+8*Math.sin(i*Math.PI/4);
    line('M'+x+' '+y+'q-7 -12 0 -19q7 7 0 19m0 0q-16 -3 -12 -12q9 1 12 12m0 0q16 -3 12 -12q-9 1 -12 12',blue,blue,.7);
    dot(g,x,y,3,golden);
  }
  line('M42 261Q162 315 282 261L280 285Q162 339 44 285Z',blue);
  line('M50 273Q162 320 274 273',null,golden,3);
  for(const flip of [false,true]){
    g.save();if(flip){g.translate(W,0);g.scale(-1,1)}
    line('M134 169Q119 208 122 222M148 170L144 212M84 253L98 220M113 310L150 310',null,'#9f7358',1.15);
    line('M82 370L118 342Q131 355 153 340L153 371Z',pen);
    line('M112 326L150 326L150 333L112 333Z',red);
    dot(g,123,354,3,golden);dot(g,120,154,3,golden);g.restore();
  }
  g.restore();line(gold,null,pen,2);
  if(stock===2){
    g.fillStyle='#fff9ea';g.fillRect(66,189,6,4);g.fillRect(203,330,5,6);
    g.fillStyle='#fffdf1a8';g.fillRect(0,0,W,H);
  }
  let seed=239;
  const pixels=g.getImageData(0,0,W,H);
  for(let i=0;i<pixels.data.length;i+=4){
    seed=(1664525*seed+1013904223)>>>0;
    const noise=(seed/4294967296-.5)*(stock===1?20:9);
    for(let j=i;j<i+3;j++)pixels.data[j]+=noise;
  }
  g.putImageData(pixels,0,0);return c;
}
function dot(g,x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
}
