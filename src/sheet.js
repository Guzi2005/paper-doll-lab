import {propose,accept,locked} from './review.js';

const tuple=(t,n)=>Array.isArray(t)&&t.length===n&&t.every(Number.isFinite);
function checkPiece(p,w,h){
  const path=d=>typeof d==='string'&&d.length>0&&d.length<40000&&/^M[0-9MLCQZ ,.-]+Z$/i.test(d);
  if(!p||typeof p.id!=='string'||!p.id||!tuple(p.box,4)||!path(p.path)||
    !Array.isArray(p.tabs)||!p.tabs.every(t=>tuple(t,8))||
    !Array.isArray(p.holes)||!p.holes.every(path))throw Error('Invalid piece geometry');
  const [x,y,width,height]=p.box;
  if(x<0||y<0||width<2||height<2||x+width>w||y+height>h||width*height>6000000)
    throw Error('Invalid or very large crop. Check the scan dimensions.');
  if(p.pivot!==undefined&&(!tuple(p.pivot,2)||p.pivot[0]<x||p.pivot[0]>x+width||
    p.pivot[1]<y||p.pivot[1]>y+height))throw Error('Pivot must lie within the crop');
  if(p.review){
    const {pins=[],keep=[],exclude=[]}=p.review;
    if(![keep,exclude].every(list=>Array.isArray(list)&&list.every(path))||
      !Array.isArray(pins)||!pins.every(pin=>tuple(pin,2)||tuple(pin,3)&&[0,1].includes(pin[2])))
      throw Error('Invalid review constraints');
  }
  for(const a of [p.note,p.instructionNote])if(a&&!tuple(a,4))throw Error('Bad caption box');
}

export function validate(sheet,canvas){
  if(sheet?.version!==1||typeof sheet.scan!=='string'||!sheet.scan||
    sheet.width!==canvas.width||sheet.height!==canvas.height)throw Error('Scan revision or dimensions missing / mismatched');
  for(const list of [sheet.pieces,sheet.base]){
    if(!Array.isArray(list)||!list.length||list.length>500)throw Error('Expected a list of 1–500 pieces');
    const ids=new Set();
    for(const p of list){
      checkPiece(p,sheet.width,sheet.height);
      if(ids.has(p.id))throw Error('Duplicate piece ID');
      ids.add(p.id);
    }
  }
  return sheet;
}

// A manifest ties guide geometry to a caller-supplied immutable scan revision.
export function proofFor(canvas,sheet,id,options={}){
  validate(sheet,canvas);
  return tracePiece(canvas,sheet,id,options);
}

function tracePiece(canvas,sheet,id,options={}){
  const piece=sheet.pieces.find(p=>p.id===id);
  if(!piece)throw Error('Unknown piece');
  const base=sheet.base.find(p=>p.id===id);
  if(!base||sheet.baseScan!==sheet.scan)return {status:'locked',id};
  const {gap=2,smooth=2,threshold=29,inset=0,minSupport=.45,band}=options;
  if(!Number.isInteger(gap)||gap<0||gap>8||!Number.isInteger(smooth)||smooth<0||smooth>6||
    !Number.isFinite(minSupport)||minSupport<0||minSupport>1||!Number.isFinite(inset)||inset<0||inset>2||!Number.isFinite(threshold)||threshold<1||threshold>255)throw Error('Bad tracing parameters');
  const {pins=[],keep=[],exclude=[]}=piece.review||{};
  const proof=propose(canvas,piece,sheet.pieces,{base,threshold,gap,smooth,band,inset,minSupport,pins,keep,exclude});
  return {...proof,id,scan:sheet.scan};
}

export function batch(canvas,sheet,options){
  validate(sheet,canvas);
  return sheet.pieces.map(({id})=>{
    try{return tracePiece(canvas,sheet,id,options)}
    catch(error){return {id,status:'error',reason:error.message}}
  });
}

export function merge(sheet,proof){
  if(sheet.scan!==proof.scan||sheet.baseScan!==sheet.scan||!sheet.pieces.some(p=>p.id===proof.id))
    throw Error('Unknown target or changed scan');
  if(locked(sheet.pieces.find(p=>p.id===proof.id),sheet.base.find(p=>p.id===proof.id)))
    throw Error('Baseline no longer matches');
  const pieces=sheet.pieces.map(p=>p.id===proof.id?accept(p,proof):p);
  return validate({...sheet,pieces},sheet);
}
