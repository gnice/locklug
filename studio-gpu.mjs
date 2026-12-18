import * as T from 'https://esm.sh/three@0.181.1';
import {studioLights,addBike} from './real-view.mjs?v=live-studio-3';

// Geometry stays in model space. Anchors, labels and hit tests use the same
// camera in the editor, including its asymmetric viewport and millimetre scale.
const vector=p=>new T.Vector3(...p);
const basis=(x,y,z)=>new T.Matrix4().makeBasis(vector(x),vector(y),vector(z));
const identity=p=>p;
function place(object,transform){
  const origin=vector(transform([0,0,0]));
  const axes=[[1,0,0],[0,1,0],[0,0,1]].map(p=>vector(transform(p)).sub(origin));
  object.matrix.makeBasis(...axes).setPosition(origin);
  object.matrixAutoUpdate=false;
  object.matrixWorldNeedsUpdate=true;
}

export function createStudioGPU(redraw){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  const scene=new T.Scene(),layers=new Map();
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.48;
  scene.environment=studioLights();
  scene.environmentIntensity=1.65;
  for(const [color,power,x,y,z] of [[0xfff5e9,2.1,-3,5,3],[0xd2ddff,2.6,2,4,-4],[0xecf5ff,1.5,1,.5,4]]){
    const light=new T.DirectionalLight(color,power);
    light.position.set(x,y,z);
    scene.add(light);
  }
  scene.add(new T.HemisphereLight(0xfffaff,0xaaa8ae,1.12));
  const canvas=renderer.domElement;
  canvas.addEventListener('webglcontextlost',()=>requestAnimationFrame(redraw));
  canvas.addEventListener('webglcontextrestored',()=>requestAnimationFrame(redraw));
  function release(layer){
    scene.remove(layer.root);
    for(const item of layer.resources)item.dispose();
  }
  function draw({width,height,dpr,centerX,centerY,scale,pivot,right,up,forward,lens,moving,models}){
    if(renderer.getContext().isContextLost())return null;
    for(const [key,layer] of layers){
      if(!models.some(m=>m.key===key&&m.id===layer.id&&m.texture===layer.texture)){
        release(layer);
        layers.delete(key);
      }
    }
    for(const model of models){
      let layer=layers.get(model.key);
      if(!layer){
        const root=new T.Group(),resources=new Set();
        scene.add(root);
        layer={id:model.id,texture:model.texture,root,resources,parts:[]};
        layers.set(model.key,layer);
        if(model.fabric){
          const product=new T.Group();root.add(product);
          addBike(product,{paintMaterials:new Set(),...model,level:identity,floor:0,live:true},resources);
          product.scale.setScalar(1000);
        }else buildParts(layer,model);
      }
      if(model.level)place(layer.root,model.level);
      for(const {group,face} of layer.parts)place(group,model.transform(face));
    }
    const ratio=Math.min(dpr,Math.sqrt((moving?650000:2300000)/(width*height)),4096/Math.max(width,height));
    const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const x=width/(2*scale),y=height/(2*scale);
    const camera=lens?new T.PerspectiveCamera(2*Math.atan(y/lens)*180/Math.PI,width/height,2,30000):
      new T.OrthographicCamera(-x,x,y,-y,1,30000);
    camera.position.copy(vector(pivot)).addScaledVector(vector(forward),lens||10000);
    camera.setRotationFromMatrix(basis(right,up,forward));
    camera.setViewOffset(width,height,width/2-centerX,height/2-centerY,width,height);
    renderer.render(scene,camera);
    return canvas;
  }
  return {draw,dispose(){
    for(const layer of layers.values())release(layer);
    layers.clear();
    scene.environment.dispose();
    renderer.dispose();
  }};
}

// Batch by finish and moving part, never by paint colour. Each wheel, pedal
// and crank can then move without re-tessellating the frame.
function buildParts({root,resources,parts},{surfaces,edges=[],paintMaterials,metalColor,part}){
  const components=new Map(),materials=new Map();
  function component(face){
    const key=part?.(face);
    if(!components.has(key)){
      const group=new T.Group();
      root.add(group);
      if(key)parts.push({group,face});
      components.set(key,{group,batches:new Map(),lines:[]});
    }
    return components.get(key);
  }
  const finishes={paint:[.22,.24],metal:[.87,.26],anodized:[.77,.26],rim:[.22,.46],tire:[0,.82],polymer:[0,.62]};
  const color=new T.Color(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
  for(const face of surfaces){
    const {points:p,brushed,anodized,wheelSurface}=face;
    if(p.length<3)continue;
    const tint=brushed?.base??anodized?.base??face.albedo??(face.brazeNormal?metalColor:null);
    if(tint)color.setRGB(tint[0]/255,tint[1]/255,tint[2]/255,T.SRGBColorSpace);
    else if(face.fill?.startsWith('#'))color.setStyle(face.fill);
    else{
      const rgb=face.fill?.match(/\d+(?:\.\d+)?/g);
      if(rgb?.length>=3)color.setRGB(rgb[0]/255,rgb[1]/255,rgb[2]/255,T.SRGBColorSpace);
      else color.setHex(0x323438);
    }
    const kind=brushed?.flip?'shift':wheelSurface??(anodized?'anodized':brushed&&(paintMaterials?.has(brushed.metal)||brushed.flip)?'paint':
      brushed||face.brazeNormal?'metal':'polymer');
    if(kind==='metal')color.multiplyScalar(1.24);
    if(kind==='tire'||kind==='rim')color.multiplyScalar(.45);
    const {batches}=component(face);
    if(!batches.has(kind))batches.set(kind,{vertices:[],normals:[],colors:[],accents:[]});
    const {vertices,normals,colors,accents}=batches.get(kind);
    const normal=brushed?.normal??anodized?.normal??face.surfaceNormal??face.brazeNormal;
    if(normal)n.fromArray(normal).normalize();
    for(let i=2;i<p.length;i++){
      a.fromArray(p[i-1]);b.fromArray(p[i]);
      a.x-=p[0][0];a.y-=p[0][1];a.z-=p[0][2];
      b.x-=p[0][0];b.y-=p[0][1];b.z-=p[0][2];
      a.cross(b);
      if(!normal)n.copy(a).normalize();
      const reverse=a.dot(n)<0;
      for(const index of [0,reverse?i:i-1,reverse?i-1:i]){
        const point=p[index];
        vertices.push(point[0],point[1],point[2]);
        const normalAtCorner=brushed?.corners?.[index];
        if(normalAtCorner)normals.push(...normalAtCorner);
        else normals.push(n.x,n.y,n.z);
        if(brushed?.flip)accents.push(...brushed.flip.accent);
        colors.push(color.r,color.g,color.b);
      }
    }
  }
  for(const edge of edges)component(edge).lines.push(...edge.a,...edge.b);
  for(const {group,batches,lines} of components.values()){
    if(lines.length){
      const geometry=new T.BufferGeometry(),material=new T.LineBasicMaterial({color:0x45494d});
      geometry.setAttribute('position',new T.Float32BufferAttribute(lines,3));
      group.add(new T.LineSegments(geometry,material));
      resources.add(geometry);resources.add(material);
    }
    for(const [kind,{vertices,normals,colors,accents}] of batches){
      const geometry=new T.BufferGeometry();
      for(const [name,data] of [['position',vertices],['normal',normals],['color',colors]])
        geometry.setAttribute(name,new T.Float32BufferAttribute(data,3));
      resources.add(geometry);
      if(accents.length)geometry.setAttribute('accent',new T.Uint8BufferAttribute(accents,3,true));
      if(!materials.has(kind)){
        const [metalness,roughness]=finishes[kind==='shift'?'paint':kind]??finishes.polymer;
        const opts={vertexColors:true,metalness,roughness,side:T.DoubleSide};
        const material=kind==='paint'||kind==='shift'?new T.MeshPhysicalMaterial({...opts,clearcoat:.68,clearcoatRoughness:.16}):new T.MeshStandardMaterial(opts);
        if(kind==='shift')material.onBeforeCompile=shader=>{
          shader.vertexShader='attribute vec3 accent;\nvarying vec3 pearl;\n'+shader.vertexShader.replace(
            '#include <begin_vertex>','#include <begin_vertex>\npearl=accent;');
          shader.fragmentShader='varying vec3 pearl;\n'+shader.fragmentShader.replace(
            '#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,pow(pearl,vec3(2.2)),pow(clamp(1.0-abs(normalize(vNormal).z),0.0,1.0),0.48));');
        };
        resources.add(material);materials.set(kind,material);
      }
      group.add(new T.Mesh(geometry,materials.get(kind)));
    }
  }
}
