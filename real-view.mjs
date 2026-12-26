import {coatCoordinates,applyEnamel} from './paint-finish.mjs?v=fluid-studio-1';
import * as THREE from 'https://esm.sh/three@0.181.1';

const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const normalized=(x,y,z)=>{
  const length=Math.hypot(x,y,z)||1;
  return [x/length,y/length,z/length];
};

export const polishedCogFinish={metalness:.90,roughness:.15};

// Keep the same response in the interactive editor, Live 3D and photos.
// Roughness controls the width of a reflected strip, independent of pigment.
export const bikeFinishes={
  metal:{metalness:.91,roughness:.175},
  anodized:{metalness:.74,roughness:.18},
  polishedCog:polishedCogFinish,
  chain:{metalness:.79,roughness:.19},
  paint:{metalness:.25,roughness:.21},
  rim:{metalness:.32,roughness:.32},
  laserCarbon:{metalness:.36,roughness:.37},
  tire:{metalness:0,roughness:.8},
  hoodSkin:{metalness:0,roughness:.60},
  duraLever:{metalness:.52,roughness:.20},grxLever:{metalness:.38,roughness:.27},ultraLever:{metalness:.49,roughness:.16},
  carbonLever:{metalness:.44,roughness:.19},
  shiftPaddle:{metalness:.18,roughness:.46},
  cage:{metalness:.39,roughness:.255},
  cageMark:{metalness:.42,roughness:.25},
  barTape:{metalness:.21,roughness:.46},
  saddlePan:{metalness:.38,roughness:.26},
  saddleWelt:{metalness:.72,roughness:.25},
  sportSkin:{metalness:0,roughness:.49},
  latticeSkin:{metalness:0,roughness:.57},
  hideSkin:{metalness:0,roughness:.42},
  raceSkin:{metalness:.26,roughness:.37},
  tourSkin:{metalness:0,roughness:.59}
};

// Both live views supply the accent pigment as normalized sRGB bytes.
export function pearlShader(shader){
  shader.vertexShader='attribute vec3 accent;\nvarying vec3 pearl;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\npearl=accent;');
  shader.fragmentShader='varying vec3 pearl;\n'+shader.fragmentShader.replace(
    '#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,pow(pearl,vec3(2.2)),pow(clamp(1.0-abs(normalize(vNormal).z),0.0,1.0),0.48));');
}

// Long softboxes reflected in the tubes and short highlights on milled edges.
// Bake the lighting once into the existing HDR map, without another render pass.
export function studioLights(){
  const width=256,height=128;
  function strip(azimuth,elevation,extent,spread,power,color,roll=0){
    const x=Math.cos(azimuth),z=Math.sin(azimuth),h=Math.cos(elevation),y=Math.sin(elevation);
    const u=Math.cos(roll),v=Math.sin(roll);
    return {axis:[x*h,y,z*h],across:[-z*u-x*y*v,h*v,x*u-z*y*v],
      up:[z*v-x*y*u,h*u,-x*v-z*y*u],extent,spread,power,color};
  }
  const pearl=[1,.98,.93],warm=[1,.84,.63],cool=[.74,.86,1];
  const lights=[
    strip(2.02,.84,1.65,.16,10,pearl,-.13),
    strip(.38,.16,.095,1.24,11,cool,.14),
    strip(2.94,.05,.085,1.18,8,warm,-.21),
    strip(-1.4,.62,1.7,.105,12,pearl,.13),
    strip(-2.68,.12,.12,1.32,8,cool),
    strip(1.58,-.54,1.6,.075,3.8,warm,.05),
    strip(.92,.39,.44,.34,2.2,pearl,.52),
    strip(-.31,-.52,.46,.08,4.5,pearl,-.6)
  ];
  const pixels=new Float32Array(width*height*4);
  for(let row=0;row<height;row++){
    const latitude=((row+.5)/height-.5)*Math.PI;
    const y=Math.sin(latitude),radius=Math.cos(latitude);
    for(let column=0;column<width;column++){
      const longitude=((column+.5)/width-.5)*2*Math.PI;
      const x=Math.cos(longitude)*radius,z=Math.sin(longitude)*radius;
      const index=(row*width+column)*4;
      const ambient=.038+.052*Math.max(0,y);
      pixels.set([ambient,ambient,ambient,1],index);
      const dot=axis=>x*axis[0]+y*axis[1]+z*axis[2];
      for(const light of lights){
        const depth=dot(light.axis);
        if(depth<=0)continue;
        const u=dot(light.across)/(depth*light.extent),v=dot(light.up)/(depth*light.spread);
        if(Math.abs(u)>1.65||Math.abs(v)>1.65)continue;
        const value=light.power*Math.exp(-(u*u*u*u+v*v*v*v));
        for(let channel=0;channel<3;channel++)pixels[index+channel]+=value*light.color[channel];
      }
    }
  }
  const texture=new THREE.DataTexture(pixels,width,height,THREE.RGBAFormat,THREE.FloatType);
  texture.mapping=THREE.EquirectangularReflectionMapping;
  texture.colorSpace=THREE.LinearSRGBColorSpace;
  texture.needsUpdate=true;
  return texture;
}

export function weaveTexture(kind,resources){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(64,64);
  const ripstop=kind==='ripstop'||kind==='ecopak'||kind==='laminate';
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const u=x/8,v=y/8;
    const warp=(Math.floor(u)+Math.floor(v))%2===0;
    const thread=warp?u:v;
    const fiber=warp?y:x;
    const round=Math.sin(Math.PI*(thread%1));
    const rib=ripstop&&(x<3||y<3)?13:0;
    const noise=((x*73^y*151^x*y*7)&15)-7;
    const value=165+65*round+Math.sin(fiber*2.4)*5+rib+noise;
    image.data.set([value,value,value,255],(y*64+x)*4);
  }
  ctx.putImageData(image,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;
  resources.add(map);
  return map;
}

// One continuous skin per part, shared by left and right. Bake the pigment
// underneath the foil so changing the grip color doesn't tint the gold.
function paintCockpit(canvas,kind,tint){
  const ctx=canvas.getContext('2d'),{width:w,height:h}=canvas;
  const tape=kind==='barTape',hood=kind==='hoodSkin',lever=kind.endsWith('Lever');
  const base=tape?tint.map(c=>Math.round(c*.76)) : hood?[35,36,40]:lever?[31,33,39]:[55,56,60];
  const image=ctx.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,offset=(y*w+x)*4;
    const grain=((x*73^y*151^x*y*7)&31)/31-.5;
    let light=grain*(lever?3:10);
    if(hood){
      const s=24*u-1.55*Math.cos(v*2*Math.PI);
      const groove=Math.abs(s-Math.round(s));
      light+=(groove<.088?-18:groove<.17?11:0)*Math.min(1,(1-u)*6);
    }else if(lever){
      light+=((x>>2)+(y>>2))%4<2?4:-2;
    }else if(!tape){
      light+=Math.hypot(x%10-5,y%10-5)<3?14:-7;
    }
    for(let i=0;i<3;i++)image.data[offset+i]=base[i]+light;
    image.data[offset+3]=255;
  }
  ctx.putImageData(image,0,0);
  if(tape){
    // Stagger the six-point embossing. Alternate hollow and solid foil
    // facets and break them up progressively along the lower drop.
    for(let j=-1;j<=6;j++)for(let i=0;i<=16;i++){
      const x=64*i+(j&1)*32,y=64*j;
      ctx.save();
      ctx.translate(x,y);
      for(let k=0;k<6;k++){
        ctx.rotate(Math.PI/3);
        ctx.beginPath();
        ctx.moveTo(3,0);ctx.lineTo(19,-7);ctx.lineTo(34,0);ctx.lineTo(19,7);ctx.closePath();
        ctx.strokeStyle='rgba(0,0,0,.54)';ctx.lineWidth=3;ctx.stroke();
        ctx.lineWidth=1.3;ctx.strokeStyle='rgba(255,255,255,.29)';ctx.stroke();
        const phase=(i*13+((j+6)%6)*7+k*5)%17/17;
        if(x/w<.105+.36*phase){
          const foil=ctx.createLinearGradient(0,-7,0,7);
          foil.addColorStop(0,'#bb7c2e');foil.addColorStop(.46,'#fff1af');foil.addColorStop(1,'#ce913a');
          ctx.strokeStyle=foil;ctx.lineWidth=2.6;ctx.stroke();
          if((k+i+j)%2===0){
            ctx.fillStyle=foil;ctx.fill();
          }
        }
      }
      ctx.restore();
    }
    ctx.transform(1,0,64/h,1,0,0);
    for(let x=-64;x<=w;x+=64){
      const edge=ctx.createLinearGradient(x-12,0,x+6,0);
      edge.addColorStop(0,'#0000');edge.addColorStop(.58,'#000b');
      edge.addColorStop(.67,'#fff3');edge.addColorStop(1,'#fff0');
      ctx.fillStyle=edge;ctx.fillRect(x-12,0,18,h);
    }
  }else if(lever){
    ctx.fillStyle='#dfdfde';
    ctx.beginPath();ctx.moveTo(87,46);ctx.lineTo(140,46);ctx.lineTo(442,55);
    ctx.lineTo(143,51);ctx.closePath();ctx.fill();
    ctx.fillStyle='#999fa7';ctx.fillRect(99,53,115,1.6);
    ctx.font='italic 900 30px Arial, sans-serif';
    ctx.fillStyle='#f3f4f6';const label={duraLever:'DURA-ACE',grxLever:'GRX',ultraLever:'SUPER RECORD'};
    ctx.fillText(label[kind]??'RED',91,82,label[kind]?169:74);
  }
}

export function refreshTape(map,tint){
  const key=tint.join(',');
  if(map.userData.pigment===key)return;
  paintCockpit(map.image,'barTape',tint);
  map.userData.pigment=key;
  map.needsUpdate=true;
}

const cockpitTiles={cageMark:[1,1],barTape:[1,1],hoodSkin:[1,1],carbonLever:[1,1],duraLever:[1,1],grxLever:[1,1],ultraLever:[1,1],shiftPaddle:[1,1]};
export const surfaceTiles={...cockpitTiles,
  sportSkin:[8,8],latticeSkin:[8,8*Math.sqrt(3)],hideSkin:[11,11],raceSkin:[6,6],tourSkin:[10,10]};
export function surfaceTexture(kind,resources,tint){
  const canvas=document.createElement('canvas');
  if(kind==='cageMark'){
    canvas.width=768;canvas.height=80;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#272a2e';ctx.fillRect(0,0,768,80);
    ctx.fillStyle='#f1f3fa';ctx.font='italic 800 83px Arial, sans-serif';
    ctx.scale(740/ctx.measureText('CERAMICSPEED').width,1);
    ctx.fillText('CERAMICSPEED',6,70);
  }else if(cockpitTiles[kind]){
    canvas.width=kind==='barTape'?1024:kind==='shiftPaddle'?200:512;
    canvas.height=kind==='barTape'?384:kind==='shiftPaddle'?200:256;
    if(kind!=='barTape')paintCockpit(canvas,kind,tint);
  }else paintSaddle(canvas,kind);
  const map=new THREE.CanvasTexture(canvas);
  if(kind==='barTape')refreshTape(map,tint);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  resources.add(map);
  return map;
}

// Saddle tiles use millimetres, cockpit panels use normalized UV coordinates.
function paintSaddle(canvas,kind){
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(128,128);
  const lattice=kind==='latticeSkin',hide=kind==='hideSkin';
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const u=x/64,v=y/64;
    const dx=u-Math.round(u),dy=v-Math.round(v);
    const noise=((x*73^y*151^x*y*7)&31)-15;
    let value;
    if(lattice){
      // Distance to the nearest of two offset rows of hexagonal cells.
      const hex=(a,b)=>Math.max(Math.abs(a),.5*Math.abs(a)+1.5*Math.abs(b));
      const h=Math.min(hex(dx,dy),hex(.5-Math.abs(dx),.5-Math.abs(dy)));
      value=40+204*Math.exp(-(((h-.46)/.105)**2))+noise*.5;
    }else if(hide){
      value=223+noise*1.6+9*Math.sin(13*u+4*Math.sin(18*v));
    }else if(kind==='raceSkin'){
      const a=u*4,b=v*4;
      value=185+54*Math.sin(Math.PI*((Math.floor(a)+Math.floor(b))%2?a%1:b%1));
    }else{
      const radius=Math.hypot(dx,dy);
      value=radius<.105?58:radius<.155?172:236+noise*.6;
    }
    image.data.set([value,value,value,255],(y*128+x)*4);
  }
  ctx.putImageData(image,0,0);
}

export function addBike(scene,{surfaces,level,floor,metalColor,paintMaterials,artwork,spokes=[],live=false,studioPhoto=false},resources){
  const groups=new Map(), positions=new WeakMap(), photoTextures=new Map();
  const box=new THREE.Box3(),weaves=new Map();
  const projected=point=>{
    let result=positions.get(point);
    if(!result){
      const [x,y,z]=level(point);
      result=new THREE.Vector3(x/1000,(y-floor)/1000,z/1000);
      positions.set(point,result);
    }
    return result;
  };
  function photoTexture(style,aspect,image=artwork.get(style)?.canvas){
    if(!image)return null;
    const key=style+':'+aspect;
    if(photoTextures.has(key))return photoTextures.get(key);
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(1024*Math.min(1,aspect)));
    canvas.height=Math.max(1,Math.round(1024*Math.min(1,1/aspect)));
    const w=Math.min(image.width,image.height*aspect),h=w/aspect;
    canvas.getContext('2d').drawImage(image,(image.width-w)/2,(image.height-h)/2,w,h,0,0,canvas.width,canvas.height);
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    resources.add(texture);
    photoTextures.set(key,texture);
    return texture;
  }
  for(const surface of surfaces){
    if(surface.points.length<3)continue;
    const metal=surface.brushed,anodized=surface.anodized;
    const color=metal?.base??anodized?.base??surface.albedo??
      (surface.brazeNormal?metalColor:surface.fill?.match(/\d+(?:\.\d+)?/g)?.slice(0,3).map(Number)??[46,49,52]);
    const isPaint=Boolean(metal&&(paintMaterials.has(metal.metal)||metal.flip));
    const colorPeak=Math.max(...color);
    const fabric=surface.bagMaterial;
    const isMetal=!surface.rider&&!fabric&&Boolean(metal||anodized||surface.brazeNormal||colorPeak>135&&(colorPeak-Math.min(...color)<45||color[0]>color[2]*1.3));
    const wheel=surface.wheelSurface;
    const kind=metal?.cage?'cage':surface.cockpitFinish||surface.saddleFinish||(surface.chainLink?'chain':metal?.polishedCog?'polishedCog':wheel??(isPaint?'paint':anodized?'anodized':isMetal?'metal':colorPeak<60?'rubber':'polymer'));
    const label=surface.cargoLabel;
    const decal=label??surface.artwork;
    const artMap=label?photoTexture(label.kind,2,label.canvas):decal?photoTexture(decal.style,decal.aspect):surface.bagUV?photoTexture(fabric==='badge'?'badge':'bag',fabric==='badge'?3:1):null;
    if(fabric&&fabric!=='trim'&&!artMap&&!weaves.has(fabric))weaves.set(fabric,weaveTexture(fabric,resources));
    const tile=surfaceTiles[kind];
    if(tile&&!weaves.has(kind))weaves.set(kind,surfaceTexture(kind,resources,color));
    const map=artMap??weaves.get(tile?kind:fabric)??null;
    const coat=(live||studioPhoto)&&metal?.coat;
    const pearl=live&&!coat&&metal?.flip;
    const key=coat?'enamel':pearl?'pearl':surface.hologram?'rider-hologram':artMap?'art:'+artMap.id:(fabric??kind)+':'+color.map(value=>Math.round(value/6)).join(',');
    let group=groups.get(key);
    if(!group){
      const Finish=coat||live&&isPaint?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial;
      const material=surface.hologram?new THREE.MeshBasicMaterial({color:'#98dee4',wireframe:true,transparent:true,opacity:.20,depthWrite:false,toneMapped:false}):new Finish({
        ...(live&&isPaint?{clearcoat:.86,clearcoatRoughness:.12}:{}),
        ...(live&&map&&!artMap?{bumpMap:map,bumpScale:kind==='latticeSkin'?.00072:.00012}:{}),
        color:artMap||surface.cockpitFinish?0xffffff:new THREE.Color().setRGB(...color.map((value,channel)=>{
          const steel=!metal?.cage&&!surface.saddleFinish&&isMetal&&!isPaint&&!anodized&&colorPeak-Math.min(...color)<45;
          if(wheel==='tire')return (19+(colorPeak-48)*.24+channel*.15)/255;
          if(wheel==='rim')return (16+(colorPeak-39)*.26+channel*.55)/255;
          return Math.min(255,Math.max(0,steel?value*.86+49:value))/255;
        }),THREE.SRGBColorSpace),
        map,side:THREE.DoubleSide,metalness:0,
        roughness:fabric==='laminate'||fabric==='ecopak'?.49:fabric ? .83 : map?.78:kind==='rubber'?.83:.58,
        ...(tile||!map&&!fabric?bikeFinishes[kind]:null)
      });
      if(kind==='chain')material.color.multiplyScalar(1.45);
      if(kind==='anodized')material.color.multiplyScalar(1.27);
      if(surface.hologram)material.userData.hologram=true;
      resources.add(material);
      group={material,vertices:[],normals:[],uv:[],smooth:new Map()};
      if(coat){
        applyEnamel(material,coat);
        material.vertexColors=true;
        group.coatPoints=[];
      }
      if(pearl){
        material.color.setHex(0xffffff);
        material.vertexColors=true;
        material.onBeforeCompile=pearlShader;
        group.pigments=[];
        group.accents=[];
      }
      groups.set(key,group);
    }
    const pigment=pearl&&new THREE.Color().setRGB(color[0]/255,color[1]/255,color[2]/255,THREE.SRGBColorSpace);
    const vertices=surface.points.map(projected);
    const normal=vertices[1].clone().sub(vertices[0]).cross(vertices[2].clone().sub(vertices[0]));
    if(normal.lengthSq()<1e-18)continue;
    normal.normalize();
    const supplied=metal?.normal??anodized?.normal??surface.surfaceNormal??surface.brazeNormal;
    if(supplied){
      const end=level(supplied),start=level([0,0,0]);
      const expected=new THREE.Vector3(end[0]-start[0],end[1]-start[1],end[2]-start[2]).normalize();
      if(expected.lengthSq())normal.copy(expected);
    }
    for(let i=1;i<vertices.length-1;i++){
      const order=[0,i,i+1];
      const cross=vertices[i].clone().sub(vertices[0]).cross(vertices[i+1].clone().sub(vertices[0]));
      if(cross.lengthSq()<1e-18)continue;
      if(cross.dot(normal)<0)[order[1],order[2]]=[order[2],order[1]];
      for(const index of order){
        const p=vertices[index];
        box.expandByPoint(p);
        const vertex=group.vertices.length/3;
        group.vertices.push(p.x,p.y,p.z);
        if(pearl){
          group.pigments.push(pigment.r,pigment.g,pigment.b);
          group.accents.push(...pearl.accent);
        }
        group.normals.push(normal.x,normal.y,normal.z);
        const projectedUV=Math.abs(normal.z)>=Math.abs(normal.x)&&Math.abs(normal.z)>=Math.abs(normal.y)
          ?[p.x,p.y]:Math.abs(normal.x)>Math.abs(normal.y)?[p.z,p.y]:[p.x,p.z];
        const period=fabric==='webbing'?.005:fabric==='cordura'||fabric==='ballistic'?.004:.003;
        const uv=tile?(surface.cockpitUV??surface.saddleUV)[index].map((v,i)=>v/tile[i]):artMap?(decal?.uv??surface.bagUV)[index]:fabric?projectedUV.map(v=>v/period):null;
        if(coat){
          const [x,y,z,s,t]=coatCoordinates(metal,surface.points[index],index);
          group.coatPoints.push(x,y,z);
          group.uv.push(s,t);
        }else group.uv.push(uv?.[0]??0,artMap||tile?1-uv[1]:uv?.[1]??0);
        const cut=metal?.polishedCog||anodized&&surface.drivePivot&&surface.points.length===3;
        if(!cut&&(surface.cockpitFinish||surface.saddleFinish||surface.rider||fabric||metal||anodized||wheel||kind==='rubber')){
          const pointKey=p.toArray().map(v=>Math.round(v*100000)).join(',');
          let list=group.smooth.get(pointKey);
          if(!list)group.smooth.set(pointKey,list=[]);
          list.push(vertex);
        }
      }
    }
  }

  for(const {vertices,normals,material,uv,smooth,pigments,accents,coatPoints} of groups.values()){
    if(!vertices.length)continue;
    const averaged=Float32Array.from(normals);
    const normal=new THREE.Vector3(),neighbor=new THREE.Vector3(),sum=new THREE.Vector3();
    for(const shared of smooth.values()){
      if(shared.length<2)continue;
      for(const vertex of shared){
        normal.fromArray(normals,vertex*3);
        sum.set(0,0,0);
        for(const other of shared){
          neighbor.fromArray(normals,other*3);
          if(normal.dot(neighbor)>.78)sum.add(neighbor);
        }
        sum.normalize().toArray(averaged,vertex*3);
      }
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('normal',new THREE.BufferAttribute(averaged,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(coatPoints)geometry.setAttribute('coatPoint',new THREE.Float32BufferAttribute(coatPoints,3));
    if(accents){
      geometry.setAttribute('color',new THREE.Float32BufferAttribute(pigments,3));
      geometry.setAttribute('accent',new THREE.Uint8BufferAttribute(accents,3,true));
    }
    if(!live){
      const tangents=new Float32Array(averaged.length/3*4);
      for(let i=0;i<averaged.length;i+=3){
        const [x,y,z]=averaged.subarray(i,i+3);
        const t=Math.abs(y)<.9?normalized(z,0,-x):normalized(0,-z,y);
        tangents.set([...t,1],i/3*4);
      }
      geometry.setAttribute('tangent',new THREE.BufferAttribute(tangents,4));
    }
    resources.add(geometry);
    scene.add(new THREE.Mesh(geometry,material));
  }
  const wires=[];
  for(const {a,b} of spokes){
    const start=projected(a),end=projected(b);
    if(start.distanceToSquared(end)<1e-10)continue;
    const wire=new THREE.CylinderGeometry(.001,.001,start.distanceTo(end),5,1,true);
    const axis=end.clone().sub(start).normalize();
    wire.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis));
    const midpoint=start.clone().lerp(end,.5);
    wire.translate(midpoint.x,midpoint.y,midpoint.z);
    wires.push(wire);
  }
  if(wires.length){
    const material=new THREE.MeshStandardMaterial({color:'#62676c',metalness:.77,roughness:.25});
    resources.add(material);
    for(const wire of wires){
      resources.add(wire);
      scene.add(new THREE.Mesh(wire,material));
    }
  }
  if(box.isEmpty())throw Error('No bike geometry is available for Real View.');
  return box;
}

export function addFrameDecal(scene,{wordmark,level,floor},resources){
  if(!wordmark)return;
  const {tube,label,start,end,ink,draw}=wordmark;
  const position=point=>{
    const [x,y,z]=level(point);
    return new THREE.Vector3(x/1000,(y-floor)/1000,z/1000);
  };
  const a=position(tube.a),b=position(tube.b);
  const along=b.clone().sub(a).normalize();
  const side=new THREE.Vector3(0,0,1).addScaledVector(along,-along.z).normalize();
  if(side.lengthSq()===0)return;
  const up=new THREE.Vector3().crossVectors(side,along).normalize();
  const decal=document.createElement('canvas');
  const arc=draw?2.32:1.92;
  const length=a.distanceTo(b)*1000*(end-start);
  decal.width=draw?2048:1024;
  decal.height=draw?512:192;
  const context=decal.getContext('2d');
  if(draw){
    // Use the editor's lettering, spacing and keyline on both sides of the tube.
    const scale=decal.width/length;
    context.scale(1,decal.height/(tube.r*arc*scale));
    const y=tube.r*arc*scale/2;
    draw({a:[0,y,0],b:[decal.width,y,0],r:tube.r*1.18},0,1,label,p=>p,[0,0,1],scale,context);
  }else{
    context.font=label==='Le Marc'?'italic 700 132px Baskerville, serif':'italic 900 140px "Arial Black", system-ui, sans-serif';
    context.textAlign='center';context.textBaseline='middle';
    context.fillStyle=ink;
    context.fillText(label,512,99,990);
  }
  const texture=new THREE.CanvasTexture(decal);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  resources.add(texture);
  const options={map:texture,alphaTest:.45,side:THREE.DoubleSide};
  const material=draw?new THREE.MeshBasicMaterial({...options,toneMapped:false}):
    new THREE.MeshStandardMaterial({...options,roughness:.47});
  resources.add(material);
  const radius=tube.r/1000+.00065;
  for(const direction of [-1,1]){
    const points=[],uv=[],indices=[];
    const reverse=(b.x-a.x)*direction<0;
    for(let row=0;row<=16;row++){
      const fraction=row/16;
      const angle=(fraction-.5)*arc;
      for(const x of [0,1]){
        const t=reverse?1-x:x;
        const p=a.clone().lerp(b,start+(end-start)*t);
        p.addScaledVector(side,direction*radius*Math.cos(angle));
        p.addScaledVector(up,radius*Math.sin(angle));
        points.push(p.x,p.y,p.z);
        uv.push(x,along.x<0?1-fraction:fraction);
      }
      if(row>0){
        const k=row*2;
        indices.push(k-2,k-1,k,k-1,k+1,k);
      }
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    resources.add(geometry);
    scene.add(new THREE.Mesh(geometry,material));
  }
}

// Average similar neighbours while protecting thin spokes, decals and tube edges.
async function reduceRenderGrain(context,width,height,signal){
  const frame=context.getImageData(0,0,width,height);
  let source=frame.data;
  let target=new Uint8ClampedArray(source.length);
  const weights=Float32Array.from({length:256},(_,difference)=>Math.exp(-difference*difference/180));
  for(const stride of [1,2]){
    for(let y=0;y<height;y++){
      if(y%64===0){
        signal.throwIfAborted();
        await nextFrame();
      }
      for(let x=0;x<width;x++){
        const index=4*(y*width+x);
        const r=source[index],g=source[index+1],b=source[index+2];
        let red=4*r,green=4*g,blue=4*b,total=4;
        for(let dy=-1;dy<=1;dy++){
          const row=y+dy*stride;
          if(row<0||row>=height)continue;
          for(let dx=-1;dx<=1;dx++){
            const column=x+dx*stride;
            if((dx===0&&dy===0)||column<0||column>=width)continue;
            const neighbor=4*(row*width+column);
            const dr=Math.abs(source[neighbor]-r),dg=Math.abs(source[neighbor+1]-g),db=Math.abs(source[neighbor+2]-b);
            const weight=weights[Math.max(dr,dg,db)]*(dx===0||dy===0?2:1);
            red+=source[neighbor]*weight;
            green+=source[neighbor+1]*weight;
            blue+=source[neighbor+2]*weight;
            total+=weight;
          }
        }
        target[index]=red/total;
        target[index+1]=green/total;
        target[index+2]=blue/total;
        target[index+3]=source[index+3];
      }
    }
    [source,target]=[target,source];
  }
  signal.throwIfAborted();
  context.putImageData(frame,0,0);
}

export async function renderRealView({model,camera:view,signal,preview,status,brand=()=>{},quality='raytrace'}){
  signal.throwIfAborted();
  const resources=new Set();
  const fastPhoto=quality==='studio';
  let renderer,tracer,shadowLight;
  try{
    renderer=new THREE.WebGLRenderer({antialias:fastPhoto,preserveDrawingBuffer:true});
    renderer.debug.onShaderError=()=>{throw Error('The device could not compile the Real View shaders.');};
    if(!fastPhoto&&!renderer.extensions.has('EXT_color_buffer_float'))throw Error('This browser lacks the graphics support required for Real View.');
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.18;
    const width=model.product==='bag'?3072:2048,height=width*.75,aspect=width/height;
    renderer.setSize(width,height,false);

    const scene=new THREE.Scene();
    scene.background=new THREE.Color(fastPhoto?'#233831':'#142722');
    scene.environment=studioLights();
    resources.add(scene.environment);
    const bounds=addBike(scene,{...model,studioPhoto:fastPhoto},resources);
    addFrameDecal(scene,model,resources);
    const floorMaterial=new THREE.MeshStandardMaterial({color:fastPhoto?'#384741':'#233530',roughness:.88,side:THREE.DoubleSide,vertexColors:true});
    const floorGeometry=new THREE.BufferGeometry();
    const floorY=Math.min(0,bounds.min.y)-.001;
    const profile=[[14,0],[-1.15,0]];
    for(let i=1;i<=32;i++){
      const angle=i/32*Math.PI/2;
      profile.push([-1.15-1.65*Math.sin(angle),1.65*(1-Math.cos(angle))]);
    }
    profile.push([-2.8,12]);
    const floorPositions=profile.flatMap(([z,y])=>[-14,y+floorY,z,14,y+floorY,z]);
    const floorIndices=profile.slice(1).flatMap((_,i)=>[2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2]);
    floorGeometry.setAttribute('position',new THREE.Float32BufferAttribute(floorPositions,3));
    const floorLighting=profile.flatMap(([z,y])=>{
      const value=Math.max(.38,.96-Math.max(y-.22,0)*.35-Math.max(z-1.2,0)*.09);
      return [value,value,value,value,value,value];
    });
    floorGeometry.setAttribute('color',new THREE.Float32BufferAttribute(floorLighting,3));
    floorGeometry.setIndex(floorIndices);
    floorGeometry.computeVertexNormals();
    resources.add(floorMaterial);resources.add(floorGeometry);
    const ground=new THREE.Mesh(floorGeometry,floorMaterial);
    ground.rotation.y=view.yaw;
    ground.position.x=(bounds.min.x+bounds.max.x)/2;
    ground.position.z=(bounds.min.z+bounds.max.z)/2;
    scene.add(ground);

    const center=bounds.getCenter(new THREE.Vector3());
    // A longer product-photo lens keeps the near wheel from looking oversized.
    const camera=new THREE.PerspectiveCamera(model.product==='bag'?28:22.5,aspect,.03,210);
    const direction=new THREE.Vector3(Math.sin(view.yaw)*Math.cos(view.pitch),Math.sin(view.pitch),Math.cos(view.yaw)*Math.cos(view.pitch));
    const right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),direction).normalize();
    const up=new THREE.Vector3().crossVectors(direction,right);
    let horizontal=0,vertical=0,depth=0;
    for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
      const corner=new THREE.Vector3(x,y,z).sub(center);
      horizontal=Math.max(horizontal,Math.abs(corner.dot(right)));
      vertical=Math.max(vertical,Math.abs(corner.dot(up)));
      depth=Math.max(depth,corner.dot(direction));
    }
    const span=Math.max(horizontal/aspect,vertical)*1.092/view.zoom;
    const distance=span/Math.tan(THREE.MathUtils.degToRad(camera.fov/2))+depth*.38;
    center.addScaledVector(right,-2*span*aspect*(view.panX??0)/1024);
    center.addScaledVector(up,2*span*(view.panY??0)/768);
    camera.position.copy(center).addScaledVector(direction,distance);
    camera.lookAt(center);

    if(fastPhoto){
      // A real 3D studio shot first; path tracing is an optional slower finish.
      status('Lighting the studio…');
      await nextFrame();
      signal.throwIfAborted();
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=THREE.PCFShadowMap;
      scene.traverse(object=>{if(object.isMesh&&object!==ground)object.castShadow=true;});
      ground.receiveShadow=true;
      const aim=bounds.getCenter(new THREE.Vector3());
      const span=Math.max(1.3,bounds.getSize(new THREE.Vector3()).length()*.64);
      const light=shadowLight=new THREE.DirectionalLight('#fff4e8',1.45);
      const fill=new THREE.DirectionalLight('#e9f1ff',.65);
      fill.position.copy(aim).add(new THREE.Vector3(3.2,2.4,4.5));
      fill.target.position.copy(aim);
      const rim=new THREE.DirectionalLight('#fbfdff',1.1);
      rim.position.copy(aim).add(new THREE.Vector3(.8,4.2,-3.3));
      rim.target.position.copy(aim);
      scene.add(new THREE.AmbientLight('#efefed',.28),fill,fill.target,rim,rim.target);
      light.target.position.copy(aim);
      light.position.copy(aim).add(new THREE.Vector3(-3.4,5.8,3.6));
      light.castShadow=true;
      light.shadow.mapSize.set(2048,2048);
      Object.assign(light.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:16});
      light.shadow.camera.updateProjectionMatrix();
      light.shadow.normalBias=.006;
      light.shadow.bias=-.00025;
      light.shadow.radius=4;
      scene.add(light,light.target);
      renderer.render(scene,camera);
      signal.throwIfAborted();
      const output=document.createElement('canvas');
      output.width=width;output.height=height;
      output.getContext('2d').drawImage(renderer.domElement,0,0);
      brand(output);
      preview(output,true);
      const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
      output.width=output.height=1;
      signal.throwIfAborted();
      if(!blob)throw Error('The browser could not create the Studio Photo PNG.');
      return {blob,width,height};
    }
    status('Building the studio scene…');
    await nextFrame();
    signal.throwIfAborted();
    const {WebGLPathTracer}=await import('https://esm.sh/three-gpu-pathtracer@0.0.24?deps=three@0.181.1,three-mesh-bvh@0.9.5');
    signal.throwIfAborted();
    tracer=new WebGLPathTracer(renderer);
    tracer.tiles.set(model.product==='bag'?3:2,model.product==='bag'?3:2);
    tracer.bounces=4;
    tracer.minSamples=1;
    tracer.renderDelay=0;
    tracer.fadeDuration=0;
    tracer.rasterizeScene=false;
    tracer.setScene(scene,camera);

    const samples=model.product==='bag'?40:80;
    let drawn=0;
    const start=performance.now();
    while(tracer.samples<samples){
      signal.throwIfAborted();
      if(performance.now()-start>85000){
        if(drawn>=16)break;
        throw Error('This device took too long to finish the render.');
      }
      tracer.renderSample();
      const finished=Math.floor(tracer.samples);
      if(finished>drawn){
        drawn=finished;
        preview(renderer.domElement);
        const percent=Math.min(99,Math.round(finished/samples*100));
        status('Rendering · '+percent+'%',percent);
      }
      await nextFrame();
    }
    signal.throwIfAborted();
    status('Reducing render grain · 99%',99);
    const output=document.createElement('canvas');
    output.width=width;output.height=height;
    const context=output.getContext('2d');
    context.drawImage(renderer.domElement,0,0);
    await reduceRenderGrain(context,width,height,signal);
    status('Finishing PNG · 99%',99);
    context.save();
    context.scale(width,height);
    const falloff=context.createRadialGradient(.50,.57,.16,.50,.57,.70);
    falloff.addColorStop(0,'#0a0a0b00');
    falloff.addColorStop(.55,'#0a0a0b09');
    falloff.addColorStop(1,'#0a0a0b70');
    context.fillStyle=falloff;
    context.fillRect(0,0,1,1);
    context.restore();
    brand(output);
    preview(output,true);
    const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
    output.width=output.height=1;
    if(!blob)throw Error('The browser could not create the Real View PNG.');
    return {blob,width,height};
  }finally{
    tracer?.dispose();
    shadowLight?.shadow.dispose();
    for(const resource of resources)resource.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
  }
}
