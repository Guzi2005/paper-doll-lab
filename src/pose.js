// Both layers live in the original scan. The pivot stays in those coordinates
// until the very last translation onto the wearer.
export function pivotOf({box:[x,y,w,h],pivot}){
  return pivot??[x+w/2,y+h/2];
}

export function pose(piece,angle=0,fitted=true){
  const [x,y]=pivotOf(piece);
  const [dx,dy]=fitted&&piece.offset||[0,0];
  const rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
  return [c,s,-s,c,x+dx-c*x+s*y,y+dy-s*x-c*y];
}
