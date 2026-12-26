// Shape-preserving cubic interpolation through the chosen points. Work in
// wearing orientation, including the Dutch cap printed on its side.
function slit(line,point){
  const slopes=line.slice(1).map(([x,y],i)=>(y-line[i][1])/(x-line[i][0]));
  const tangent=i=>{
    if(!i)return slopes[0];
    if(i===slopes.length)return slopes[i-1];
    const a=slopes[i-1],b=slopes[i];
    return a*b>0?2*a*b/(a+b):0;
  };
  let path='L'+point(...line[0]);
  for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[u,v]=line[i],d=(u-x)/3;
    path+='C'+point(x+d,y+d*tangent(i-1))+' '+point(u-d,v-d*tangent(i))+' '+point(u,v);
  }
  return path;
}

// A narrow live-wire search (Mortensen & Barrett, SIGGRAPH 1995). The
// printed slit may be dashed. A continuous, gently curving seam beats a
// detour around a flower or a nearby fold. User points remain fixed.
function followLine(line,light){
  const points=[];
  for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[u,v]=line[i];
    const count=Math.ceil((u-x)/2);
    const a=i===1?y:line[i-2][1],b=i===line.length-1?v:line[i+1][1];
    const secant=(v-y)/(u-x);
    let m=(v-a)/(u-(line[i-2]?.[0]??x)),n=(b-y)/((line[i+1]?.[0]??u)-x);
    if(i===1)m=2*secant-n;
    if(i===line.length-1)n=2*secant-m;
    for(let j=0;j<count;j++){
      const t=j/count,q=1-t;
      points.push([x+(u-x)*t,y*q*q*(1+2*t)+v*t*t*(3-2*t)+(u-x)*t*q*(q*m-t*n),!j]);
    }
  }
  points.push([...line.at(-1),true]);
  const radius=7,size=2*radius+1;
  let cost=new Float32Array(size);
  const links=[];
  for(const [x,y,fixed] of points){
    const next=new Float32Array(size).fill(Infinity),parent=new Uint8Array(size);
    for(let j=0;j<size;j++){
      const d=j-radius;
      if(fixed&&d)continue;
      const a=light(x,y+d-3),b=light(x,y+d+3),c=light(x,y+d);
      const ink=Math.max(0,(a+b)/2-c)+.16*Math.abs(a-b);
      for(let k=Math.max(0,j-2);k<=Math.min(size-1,j+2);k++){
        const e=cost[k]+(k-j)**2*8+.39*d*d-Math.min(90,ink);
        if(e<next[j]){next[j]=e;parent[j]=k}
      }
    }
    links.push(parent);cost=next;
  }
  for(let i=points.length-1,j=radius;i>=0;i--){
    points[i][1]+=j-radius;j=links[i][j];
  }
  const result=[];
  for(let i=0;i<points.length;i++){
    const [x,y,fixed]=points[i];
    if(fixed)result.push([x,y]);
    else if(i%4===0)result.push([x,(points[i-1][1]+2*y+points[i+1][1])/4]);
  }
  return result;
}
export function brimPath(points,angle=0,light){
  const turn=Math.round(angle/90),c=Math.round(Math.cos(turn*Math.PI/2)),s=Math.round(Math.sin(turn*Math.PI/2));
  const line=points.map(([x,y])=>[x*c-y*s,x*s+y*c]);
  if(line.length<2)throw Error('请沿帽檐标出至少两点。');
  if(line[0][0]>line.at(-1)[0])line.reverse();
  if(line.some(([x],i)=>i&&x<=line[i-1][0]))throw Error('请从帽檐的一侧依次描到另一侧。');
  const xy=(x,y)=>[x*c+y*s,y*c-x*s];
  const point=(x,y)=>xy(x,y).map(n=>Math.round(n*10)/10).join(' ');
  const seam=light?followLine(line,(x,y)=>light(...xy(x,y))):line;
  const path='M'+point(-10100,line[0][1])+slit(seam,point)+'L'+point(10100,line.at(-1)[1])+
    'L'+point(10100,-10100)+'L'+point(-10100,-10100)+'Z';
  if(path.length>=16000)throw Error('分界线过长。');
  return path;
}
