// Connect full-page OCR to existing caption regions. Regions are marked by an
// editor. Never infer ownership from proximity alone, or change a transcription.
export function matchCaptions(sheet,ocr){
  if(sheet.width!==ocr.width||sheet.height!==ocr.height)
    throw Error('Caption coordinates and scan dimensions must agree');
  const regions=[];
  for(const p of sheet.pieces){
    for(const kind of ['note','instructionNote']){
      if(p[kind])regions.push({id:p.id,kind,box:p[kind],lines:[]});
    }
  }
  const unassigned=[];
  for(const line of ocr.lines){
    if(!Array.isArray(line.quad)||line.quad.length!==4||typeof line.text!=='string'||
       !line.quad.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)))
      throw Error('Invalid OCR line');
    const xs=line.quad.map(v=>v[0]),ys=line.quad.map(v=>v[1]);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
    const area=(r-l)*(b-t);
    const matches=regions.filter(({box:[x,y,w,h]})=>{
      const dx=Math.min(x+w,r)-Math.max(x,l),dy=Math.min(y+h,b)-Math.max(y,t);
      return dx>0&&dy>0&&dx*dy>=area*.6;
    });
    if(matches.length===1)matches[0].lines.push(line);
    else unassigned.push(line);
  }
  // Keep reading order from the OCR engine, including separate words on a line.
  return {regions,unassigned};
}
