// Canvas artwork and controls share the Wiki palette defined in lab.css.
const style=getComputedStyle(document.documentElement);
export function color(name){
  const value=style.getPropertyValue('--'+name).trim();
  if(!value)throw Error('Missing palette colour: '+name);
  return value;
}
