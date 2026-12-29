import {applyEnamel,coatCoordinates} from '../paint-finish.mjs?v=fluid-studio-1';

const finishes=new Set(('solid fade tripleFade smoke splatter coach drip pinstripe flake candy cobweb pane satin marble flames lace flip hammer aurora topo prism').split(' '));
const color=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
const range=(value,lo,hi,def)=>Number.isFinite(value)?Math.max(lo,Math.min(hi,value)):def;
const rgb=hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16));

export function ridePaint(saved,transfer){
  // Studio sends the active base in its tab snapshot. Raw metal has a
  // placeholder in that snapshot and should retain the relay colours.
  const valid=saved&&finishes.has(saved.finish)&&color(saved.base);
  if(color(transfer)&&(!valid||transfer.toLowerCase()!==saved.base.toLowerCase())){
    return transfer.toLowerCase()==='#babfc8'?null:{base:transfer,finish:'solid'};
  }
  if(!valid)return null;
  const {base,finish}=saved;
  return {base,finish,middle:color(saved.middle)?saved.middle:base,accent:color(saved.accent)?saved.accent:base,
    fadeCenter:range(saved.fadeCenter,-300,750,190),fadeWidth:range(saved.fadeWidth,80,1400,740),
    fadeAngle:range(saved.fadeAngle,-60,60,19.29),patternPhase:range(saved.patternPhase,-240,240,0),
    patternStrength:range(saved.patternStrength,0,100,100),patternScale:range(saved.patternScale,40,220,100)};
}

export function enamel(material,layout){
  applyEnamel(material,{base:rgb(layout.base),middle:rgb(layout.middle),accent:rgb(layout.accent),layout});
  return material;
}

// Cylinder UVs become millimetres along each tube and turns around it.
// Evaluate the Studio shader in frame coordinates before lean and steering.
export function coatTube(mesh,a,b,radius,T){
  const {geometry:g}=mesh,{position,uv}=g.attributes;
  const point=new T.Vector3(),coords=new Float32Array(position.count*3);
  const direction=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
  const axis=direction.toArray(),rise=b[1]-a[1],horizontalSpan=b[0]-a[0];
  const drip=mesh.material.enamelMode==='drip'?{
    up:[0,1],right:[1,0],radius,startHeight:a[1],rise,horizontalSpan:horizontalSpan||1,
    vertical:Math.abs(horizontalSpan)<Math.max(24,Math.abs(rise)*.43),
    ceiling:Math.max(a[1],b[1])+radius,seed:Math.round(a[0]*.37+a[1]*.19+a[2]*.63+radius)
  }:null;
  const metal={axis,sector:[0,0],coat:{origin:a,offset:[0,0,0],drip}};
  mesh.updateMatrix();
  for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrix);
    metal.sector[0]=uv.getX(i);
    const [x,y,z,s,h]=coatCoordinates(metal,point.toArray(),0);
    coords.set([x,y,z],i*3);uv.setXY(i,s,h);
  }
  g.setAttribute('coatPoint',new T.BufferAttribute(coords,3));
}
