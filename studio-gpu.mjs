import {createBikeLights} from './bike-lights.mjs?v=lights-3';
import {coatCoordinates,applyEnamel} from './paint-finish.mjs?v=fluid-studio-1';
import * as T from 'https://esm.sh/three@0.181.1';
import {bikeFinishes,surfaceTexture,refreshTape,surfaceTiles,pearlShader,studioLights,addBike,weaveTexture} from './real-view.mjs?v=groupsets-1';

// Geometry stays in model space. Anchors, labels and hit tests use the same
// camera in the editor, including its asymmetric viewport and millimetre scale.
const vector=p=>new T.Vector3(...p);
const basis=(x,y,z)=>new T.Matrix4().makeBasis(vector(x),vector(y),vector(z));
const identity=p=>p;
// Most material tints are 8-bit sRGB. Convert each channel once across edits.
const linear=Array.from({length:256},(_,i)=>new T.Color().setRGB(i/255,0,0,T.SRGBColorSpace).r);
function tintColor(color,[r,g,b]){
  if(linear[r]!==undefined&&linear[g]!==undefined&&linear[b]!==undefined){
    color.r=linear[r];color.g=linear[g];color.b=linear[b];
  }else color.setRGB(r/255,g/255,b/255,T.SRGBColorSpace);
}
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
  const lamps=createBikeLights(scene,redraw);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.48;
  scene.environment=studioLights();
  scene.environmentIntensity=1.65;
  const product=[[0xfff5e9,2.1,-3,5,3],[0xd2ddff,3.2,2,4,-4],[0xecf5ff,1.25,1,.5,4]];
  // A soft warm key, a sunset edge from behind, and violet sky bounce.
  // Positions are camera-relative in portrait mode so orbit stays readable.
  const sunset=[[0xffdfcc,3.7,.92,.74,.74],[0xffac61,12,.68,.36,-1.21],[0xb497ff,3.7,-.76,.35,-.92]];
  const rig=product.map(([color,power,x,y,z])=>{
    const light=new T.DirectionalLight(color,power);
    light.position.set(x,y,z);
    scene.add(light);
    return light;
  });
  const sky=new T.HemisphereLight(0xfffaff,0xaaa8ae,1.12);
  scene.add(sky);
  const key=rig[0];
  scene.add(key.target);
  Object.assign(key.shadow.camera,{left:-1010,right:1010,bottom:-1030,top:1030,near:1200,far:5000});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(1536,1536);
  key.shadow.bias=-.00023;
  key.shadow.normalBias=2.4;
  key.shadow.radius=3.5;
  renderer.shadowMap.type=T.PCFShadowMap;
  function freeShadow(){
    if(!key.shadow.map)return;
    key.shadow.dispose();
    key.shadow.map=null;
  }
  function lightStage(portrait,dusk,camera){
    if(!portrait)freeShadow();
    const cinema=portrait&&dusk;
    renderer.shadowMap.enabled=key.castShadow=cinema;
    key.target.position.set(0,cinema?920:0,0);
    const setup=cinema?sunset:product;
    rig.forEach((lamp,i)=>{
      const [color,power,x,y,z]=setup[i];
      lamp.color.setHex(color);
      lamp.intensity=power;
      lamp.position.set(x,y,z);
      if(cinema)lamp.position.normalize().applyQuaternion(camera.quaternion).multiplyScalar(3200).add(key.target.position);
    });
    sky.color.setHex(cinema?0xa5b6ff:0xfffaff);
    sky.groundColor.setHex(cinema?0xd17481:0xaaa8ae);
    sky.intensity=cinema?.68:1.12;
    renderer.toneMappingExposure=cinema?1.13:portrait?1.22:1.48;
    scene.environmentIntensity=cinema?.32:portrait?.93:1.65;
  }
  const canvas=renderer.domElement;
  canvas.addEventListener('webglcontextlost',()=>requestAnimationFrame(redraw));
  canvas.addEventListener('webglcontextrestored',()=>requestAnimationFrame(redraw));
  function release(layer){
    scene.remove(layer.root);
    for(const item of layer.resources)item.dispose();
  }
  function draw({width,height,dpr,centerX,centerY,scale,pivot,right,up,forward,lens,moving,models,lights,viewWidth,portrait=false,dusk=false,lightSweep=0}){
    if(renderer.getContext().isContextLost())return null;
    const ratio=Math.min(dpr,Math.sqrt((moving?650000:4800000)/(width*height)),4096/Math.max(width,height));
    for(const [key,layer] of layers){
      if(!models.some(m=>m.key===key&&(m.id===layer.id||m.stream)&&m.texture===layer.texture)){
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
        if(model.fabric&&!model.stream){
          const product=new T.Group();root.add(product);
          addBike(product,{paintMaterials:new Set(),...model,level:identity,floor:0,live:true},resources);
          product.scale.setScalar(1000);
        }else buildParts(layer,model);
      }
      if(model.stream&&model.id!==layer.id){
        buildParts(layer,model);
        layer.id=model.id;
      }
      if(model.paintLayout){
        const enamel=layer.enamel;
        if(enamel?.count)applyEnamel(enamel.mesh.material,{...enamel.coat,layout:model.paintLayout});
      }
      if(model.fabric){
        const sweep=layer.sweep??=new T.Vector3();
        if(model.sheen){
          const [center,edge,strength]=model.sheen;
          sweep.set((center-.21*height)*ratio,edge*ratio,strength);
        }else sweep.set(0,1,0);
        // Shade only visible fragments of the selected bag. The frame, straps
        // and other bags still participate in the same depth test.
        layer.root.traverse(({material})=>{
          if(!material||material.userData.bagSweep)return;
          material.userData.bagSweep=true;
          material.onBeforeCompile=shader=>{
            shader.uniforms.bagSweep={value:sweep};
            shader.fragmentShader='uniform vec3 bagSweep;\n'+shader.fragmentShader.replace(
              '#include <colorspace_fragment>',`#include <colorspace_fragment>
              float dist=abs(gl_FragCoord.x-.21*gl_FragCoord.y-bagSweep.x)/bagSweep.y;
              float glow=.33*(1.-smoothstep(0.,1.,dist))+.67*(1.-smoothstep(0.,.24,dist));
              gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.97,.94),glow*bagSweep.z);`);
          };
        });
      }
      if(model.key==='rider'||model.key==='rider-hologram'){
        for(const {mesh} of layer.shared.batches.values()){
          mesh.castShadow=mesh.receiveShadow=portrait&&dusk;
          mesh.material.opacity=model.opacity;
          mesh.material.transparent=model.opacity<1;
        }
      }
      if(model.level)place(layer.root,model.level);
      for(const {group,face} of layer.parts)place(group,model.transform(face));
    }
    const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const x=width/(2*scale),y=height/(2*scale);
    const camera=lens?new T.PerspectiveCamera(2*Math.atan(y/lens)*180/Math.PI,width/height,Math.max(2,lens-10000),lens+30000):
      new T.OrthographicCamera(-x,x,y,-y,1,30000);
    camera.position.copy(vector(pivot)).addScaledVector(vector(forward),lens||10000);
    camera.setRotationFromMatrix(basis(right,up,forward));
    camera.setViewOffset(width,height,width/2-centerX,height/2-centerY,width,height);
    scene.environmentRotation.y=lightSweep;
    lightStage(portrait,dusk,camera);
    if(lights&&viewWidth<width)lights.panel=viewWidth*ratio;
    lamps.update(lights,camera);
    renderer.render(scene,camera);
    return canvas;
  }
  function suspend(){
    freeShadow();
    lamps.dispose();
    for(const layer of layers.values())release(layer);
    layers.clear();
    renderer.renderLists.dispose();
    renderer.setSize(1,1,false);
  }
  return {draw,suspend,get lost(){return renderer.getContext().isContextLost();},dispose(){
    suspend();
    scene.environment.dispose();
    renderer.dispose();
  }};
}

// Batch by finish and moving part, never by paint colour. Each wheel, pedal
// and crank can then move without re-tessellating the frame.
// Keep attributes and shader programs alive between successive slider values.
// Only upload the used region. A larger topology grows the buffers on demand.
function reserve(batch,needed,resources){
  if(batch.capacity>=needed)return;
  const capacity=Math.max(needed,Math.ceil(batch.capacity*1.5),96);
  const geometry=new T.BufferGeometry();
  for(const name of batch.names){
    const packed=name==='accent',size=name==='uv'?2:3;
    const data=packed?new Uint8Array(capacity*size):new Float32Array(capacity*size);
    if(batch[name])data.set(batch[name].subarray(0,batch.count*size));
    batch[name]=data;
    geometry.setAttribute(name,new T.BufferAttribute(data,size,packed).setUsage(T.DynamicDrawUsage));
  }
  if(batch.geometry){
    resources.delete(batch.geometry);
    batch.geometry.dispose();
    if(batch.mesh)batch.mesh.geometry=geometry;
  }
  batch.geometry=geometry;
  batch.capacity=capacity;
  resources.add(geometry);
}
let panelNormals;
// Preserve seam creases while softening the connected triangles of woven panels.
function softenPanel({position,normal,count}){
  const groups=new Map();
  for(let k=0;k<count*3;k+=3){
    const key=(Math.round(position[k]*100)*262144+Math.round(position[k+1]*100))*262144+Math.round(position[k+2]*100);
    let g=groups.get(key);
    if(!g)groups.set(key,g=[]);
    g.push(k);
  }
  // Reuse the read-only normal snapshot instead of allocating a fresh copy per change.
  const size=count*3;
  if(!panelNormals||panelNormals.length<size)panelNormals=new Float32Array(size);
  const src=panelNormals;
  src.set(normal.subarray(0,size));
  for(const offsets of groups.values()){
    if(offsets.length<2)continue;
    for(const k of offsets){
      let x=0,y=0,z=0;
      for(const j of offsets){
        if(src[k]*src[j]+src[k+1]*src[j+1]+src[k+2]*src[j+2]<.78)continue;
        x+=src[j];y+=src[j+1];z+=src[j+2];
      }
      const len=Math.sqrt(x*x+y*y+z*z)||1;
      normal[k]=x/len;normal[k+1]=y/len;normal[k+2]=z/len;
    }
  }
}
// Straight bag hardware has flat normals and a single untextured tint.
// Write its fans directly into the same polymer buffer as the general path.
function appendBagHardware(batch,face,color,n,resources){
  const p=face.points,a=p[0];
  reserve(batch,batch.count+3*(p.length-2),resources);
  const {position,normal:normalData,color:colors}=batch;
  n.fromArray(face.surfaceNormal).normalize();
  let k=batch.count*3;
  for(let i=2;i<p.length;i++){
    const b=p[i-1],c=p[i];
    const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2];
    const cx=c[0]-a[0],cy=c[1]-a[1],cz=c[2]-a[2];
    const reverse=(by*cz-bz*cy)*n.x+(bz*cx-bx*cz)*n.y+(bx*cy-by*cx)*n.z<0;
    for(let j=0;j<3;j++){
      const point=j===0?a:(j===1)!==reverse?b:c;
      position[k]=point[0];position[k+1]=point[1];position[k+2]=point[2];
      normalData[k]=n.x;normalData[k+1]=n.y;normalData[k+2]=n.z;
      colors[k]=color.r;colors[k+1]=color.g;colors[k+2]=color.b;
      k+=3;
    }
  }
  batch.count=k/3;
}
// The same flat wall normals and two cap fans as bagRod, in local
// coordinates. Per-instance columns are the two radii and the full span.
function unitBagRod(sides){
  const positions=[],normals=[];
  const count=sides*2;
  const tri=(a,b,c,n)=>{
    positions.push(...a,...b,...c);
    normals.push(...n,...n,...n);
  };
  for(let i=0;i<count;i++){
    const start=i*2*Math.PI/count,end=(i+1)*2*Math.PI/count,mid=(start+end)/2;
    const a=[Math.cos(start),Math.sin(start),0],b=[Math.cos(end),Math.sin(end),0];
    const c=[b[0],b[1],1],d=[a[0],a[1],1],n=[Math.cos(mid),Math.sin(mid),0];
    tri(a,b,c,n);tri(a,c,d,n);
    tri([0,0,0],b,a,[0,0,-1]);
    tri([0,0,1],d,c,[0,0,1]);
  }
  return {positions,normals};
}

function updateBagRods(layer){
  const {root,resources,rods}=layer;
  const u=new T.Vector3(),v=new T.Vector3(),span=new T.Vector3();
  const matrix=new T.Matrix4(),tint=new T.Color();
  for(const [sides,batch] of rods){
    const count=batch.items.length;
    if(!count){batch.mesh.count=0;continue;}
    if(!batch.geometry){
      const {positions,normals}=unitBagRod(sides);
      batch.geometry=new T.BufferGeometry();
      batch.geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      batch.geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      resources.add(batch.geometry);
      if(!layer.rodMaterial){
        layer.rodMaterial=new T.MeshStandardMaterial({metalness:0,roughness:.62,side:T.DoubleSide,...bikeFinishes.polymer});
        resources.add(layer.rodMaterial);
      }
    }
    if(!batch.mesh||count>batch.capacity){
      if(batch.mesh){
        root.remove(batch.mesh);
        resources.delete(batch.mesh);
        batch.mesh.dispose();
      }
      batch.capacity=Math.max(16,Math.ceil(count*1.5));
      batch.mesh=new T.InstancedMesh(batch.geometry,layer.rodMaterial,batch.capacity);
      batch.mesh.frustumCulled=false;
      root.add(batch.mesh);
      resources.add(batch.mesh);
    }
    const mesh=batch.mesh;
    mesh.count=count;
    for(let i=0;i<count;i++){
      const {a,b,radius,color}=batch.items[i];
      span.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      if(Math.abs(span.z)<.93*span.length())u.set(span.y,-span.x,0);
      else u.set(-span.z,0,span.x);
      u.setLength(radius);
      v.crossVectors(span,u).setLength(radius);
      matrix.makeBasis(u,v,span).setPosition(a[0],a[1],a[2]);
      mesh.setMatrixAt(i,matrix);
      tintColor(tint,color);
      mesh.setColorAt(i,tint);
    }
    batch.items.length=0;
    for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
      attr.clearUpdateRanges();
      attr.addUpdateRange(0,count*attr.itemSize);
      attr.needsUpdate=true;
    }
  }
}
function buildParts(layer,{surfaces,edges=[],paintMaterials,metalColor,part,stream,artwork,key}){
  const {root,resources,parts}=layer;
  const components=new Map(),materials=new Map();
  const shared=stream?(layer.shared??={group:root,batches:new Map(),lines:[]}):null;
  if(shared){
    components.set(null,shared);
    for(const batch of shared.batches.values())batch.count=0;
    shared.lines.length=0;
  }
  function component(face){
    if(shared)return shared;
    const key=part?.(face);
    if(!components.has(key)){
      const group=new T.Group();
      root.add(group);
      if(key)parts.push({group,face});
      components.set(key,{group,batches:new Map(),lines:[]});
    }
    return components.get(key);
  }
  const hologram=key==='rider-hologram';
  const rider=key==='rider'||hologram;
  const finishes={skin:[0,.77],sock:[0,.93],glove:[.08,.52],kit:[0,.69],helmet:[.14,.41],visor:[.69,.14],rubber:[0,.76],polymer:[0,.62]};
  const color=new T.Color(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
  let hardware,previousTint;
  const hardwareColor=new T.Color();
  for(const face of surfaces){
    if(face.rod){
      const rods=layer.rods??=new Map();
      const sides=face.rod.sides;
      if(!rods.has(sides))rods.set(sides,{items:[]});
      rods.get(sides).items.push(face.rod);
      continue;
    }
    if(shared&&face.bagHardware){
      if(!hardware){
        hardware=shared.batches.get('polymer')??{count:0,capacity:0,names:['position','normal','color']};
        shared.batches.set('polymer',hardware);
      }
      if(previousTint!==face.albedo){
        previousTint=face.albedo;
        tintColor(hardwareColor,previousTint);
      }
      appendBagHardware(hardware,face,hardwareColor,n,resources);
      continue;
    }
    const {points:p,brushed,anodized,wheelSurface}=face;
    if(p.length<3)continue;
    const tint=rider?face.color:brushed?.base??anodized?.base??face.albedo??(face.brazeNormal?metalColor:null);
    if(tint)tintColor(color,tint);
    else if(face.fill?.startsWith('#'))color.setStyle(face.fill);
    else{
      const rgb=face.fill?.match(/\d+(?:\.\d+)?/g);
      if(rgb?.length>=3)color.setRGB(rgb[0]/255,rgb[1]/255,rgb[2]/255,T.SRGBColorSpace);
      else color.setHex(0x323438);
    }
    const fabric=face.bagMaterial;
    const label=face.cargoLabel;
    const tile=surfaceTiles[face.cockpitFinish??face.saddleFinish];
    const jersey=rider&&!hologram&&face.kitMap;
    const textured=jersey||tile||label||fabric&&fabric!=='trim';
    if(jersey||face.cockpitFinish||label||fabric==='badge')color.setHex(0xffffff);
    const kind=jersey?'jersey':brushed?.coat?'enamel':brushed?.cage?'cage':face.cockpitFinish||face.saddleFinish||(face.chainLink?'chain':brushed?.polishedCog?'polishedCog':label?label.kind:rider?(hologram?'kit':face.finish??'kit'):fabric??(face.grip?'rubber':brushed?.flip?'shift':wheelSurface??(anodized?'anodized':brushed&&(paintMaterials?.has(brushed.metal)||brushed.flip)?'paint':
      brushed||face.brazeNormal?'metal':'polymer')));
    if(kind==='metal')color.multiplyScalar(1.42);
    if(kind==='anodized')color.multiplyScalar(1.3);
    if(kind==='chain')color.multiplyScalar(1.62);
    if(kind==='polishedCog')color.multiplyScalar(1.55);
    if(kind==='tire'||kind==='rim')color.multiplyScalar(.45);
    const {batches}=shared??component(face);
    let batch=batches.get(kind);
    if(!batch){
      const names=['position','normal','color'];
      if(kind==='shift')names.push('accent');
      if(textured||kind==='enamel')names.push('uv');
      if(kind==='enamel')names.push('coatPoint');
      batches.set(kind,batch={count:0,capacity:0,names,label:label?.canvas});
    }
    if(jersey)batch.kitMap=jersey;
    if(kind==='barTape')batch.tint=tint;
    if(kind==='enamel')batch.coat=brushed.coat;
    reserve(batch,batch.count+3*(p.length-2),resources);
    const {position:vertices,normal:normals,color:colors,accent:accents}=batch;
    const normal=rider?face.normal:brushed?.normal??anodized?.normal??face.surfaceNormal??face.brazeNormal;
    if(normal)n.fromArray(normal).normalize();
    const smoothCorners=face.corners??brushed?.corners;
    let zFace=textured&&normal&&Math.abs(n.z)>=Math.max(Math.abs(n.x),Math.abs(n.y));
    let xFace=textured&&normal&&!zFace&&Math.abs(n.x)>Math.abs(n.y);
    const period=fabric==='webbing'?5:fabric==='cordura'||fabric==='ballistic'?4:3;
    const textureUV=textured&&(face.kitUV??face.cockpitUV??face.saddleUV??label?.uv??face.bagUV);
    for(let i=2;i<p.length;i++){
      a.fromArray(p[i-1]);b.fromArray(p[i]);
      a.x-=p[0][0];a.y-=p[0][1];a.z-=p[0][2];
      b.x-=p[0][0];b.y-=p[0][1];b.z-=p[0][2];
      a.cross(b);
      if(!normal){
        n.copy(a).normalize();
        zFace=textured&&Math.abs(n.z)>=Math.max(Math.abs(n.x),Math.abs(n.y));
        xFace=textured&&!zFace&&Math.abs(n.x)>Math.abs(n.y);
      }
      const reverse=a.dot(n)<0;
      for(let corner=0;corner<3;corner++){
        const index=corner===0?0:corner===1?(reverse?i:i-1):(reverse?i-1:i);
        const point=p[index],k=batch.count++*3;
        vertices[k]=point[0];vertices[k+1]=point[1];vertices[k+2]=point[2];
        const smooth=smoothCorners?.[index]??face.smooth?.[index]?.normal;
        normals[k]=smooth?smooth[0]:n.x;
        normals[k+1]=smooth?smooth[1]:n.y;
        normals[k+2]=smooth?smooth[2]:n.z;
        if(batch.coat){
          const [x,y,z,s,t]=coatCoordinates(brushed,point,index),offset=(batch.count-1)*2;
          batch.coatPoint[k]=x;batch.coatPoint[k+1]=y;batch.coatPoint[k+2]=z;
          batch.uv[offset]=s;batch.uv[offset+1]=t;
        }else if(textured){
          const uv=textureUV?.[index],offset=(batch.count-1)*2;
          batch.uv[offset]=tile?uv[0]/tile[0]:uv?uv[0]:point[xFace?2:0]/period;
          batch.uv[offset+1]=tile?1-uv[1]/tile[1]:uv?1-uv[1]:point[zFace||xFace?1:2]/period;
        }
        if(accents)accents.set(brushed.flip.accent,k);
        if(rider&&!jersey&&face.tints){
          const rgb=face.tints[index];
          color.setRGB(rgb[0]/255,rgb[1]/255,rgb[2]/255,T.SRGBColorSpace);
        }
        const shade=jersey&&face.shade?face.shade[index]:1;
        colors[k]=color.r*shade;colors[k+1]=color.g*shade;colors[k+2]=color.b*shade;
      }
    }
  }
  if(layer.rods)updateBagRods(layer);
  for(const edge of edges)component(edge).lines.push(...edge.a,...edge.b);
  for(const component of components.values()){
    const {group,batches,lines}=component;
    if(lines.length){
      const wire=component.wire??={count:0,capacity:0,names:['position']};
      reserve(wire,lines.length/3,resources);
      wire.position.set(lines);
      wire.geometry.attributes.position.needsUpdate=true;
      wire.geometry.setDrawRange(0,lines.length/3);
      if(!wire.mesh){
        const material=new T.LineBasicMaterial({color:0x64686b});
        resources.add(material);
        wire.mesh=new T.LineSegments(wire.geometry,material);
        wire.mesh.frustumCulled=false;
        group.add(wire.mesh);
      }
    }else component.wire?.geometry.setDrawRange(0,0);
    for(const [kind,batch] of batches){
      if(kind==='enamel')layer.enamel=batch;
      const {geometry,count}=batch;
      geometry.setDrawRange(0,count);
      if(!count)continue;
      if(kind==='saddlePan'||kind==='saddleWelt'||batch.uv&&!batch.kitMap&&!batch.coat&&!batch.label&&kind!=='badge'&&kind!=='webbing')softenPanel(batch);
      for(const attr of Object.values(geometry.attributes)){
        attr.clearUpdateRanges();
        attr.addUpdateRange(0,count*attr.itemSize);
        attr.needsUpdate=true;
      }
      if(batch.mesh){
        if(batch.coat)applyEnamel(batch.mesh.material,batch.coat);
        if(kind==='barTape')refreshTape(batch.mesh.material.map,batch.tint);
        continue;
      }
      if(!materials.has(kind)){
        const finish=kind==='shift'?'paint':kind;
        const [metalness,roughness]=finishes[finish]??finishes.polymer;
        const opts={vertexColors:true,metalness,roughness,side:T.DoubleSide,...bikeFinishes[finish]};
        if(batch.kitMap){
          opts.map=new T.CanvasTexture(batch.kitMap);
          opts.map.colorSpace=T.SRGBColorSpace;
          opts.map.anisotropy=4;
          opts.roughness=.83;
          // Knit ribbing fades out at a distance to avoid moiré during motion.
          opts.onBeforeCompile=shader=>{
            shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
              vec2 weave=vMapUv*vec2(690.,870.);
              float contrast=1.-smoothstep(.14,.65,max(fwidth(weave.x),fwidth(weave.y)));
              float rib=cos(6.283*(weave.x+.24*sin(weave.y*6.283)));
              // Broad yarn mottling survives at garment-view distances.
              vec2 thread=weave*vec2(.37,.73);
              vec2 cell=floor(thread);
              float grain=fract(52.982*fract(dot(cell,vec2(.06711,.00583))))-.5;
              float fade=1.-smoothstep(.44,1.35,max(fwidth(thread.x),fwidth(thread.y)));
              diffuseColor.rgb*=1.+.14*contrast*rib+.092*fade*grain;`);
          };
          opts.metalness=0;
          resources.add(opts.map);
        }else if(surfaceTiles[kind]){
          opts.map=surfaceTexture(kind,resources,batch.tint);
          opts.bumpMap=opts.map;
          opts.bumpScale=kind==='latticeSkin'?.72:.12;
        }else if(batch.uv&&!batch.coat){
          if(batch.label||kind==='badge'){
            opts.map=new T.CanvasTexture(batch.label??artwork.get('badge').canvas);
            opts.map.colorSpace=T.SRGBColorSpace;
            resources.add(opts.map);
          }else{
            opts.map=weaveTexture(kind,resources);
            opts.bumpMap=opts.map;
            opts.bumpScale=.12;
          }
          opts.roughness=kind==='laminate'||kind==='ecopak'?.49:.83;
        }
        const material=hologram?new T.MeshBasicMaterial({vertexColors:true,wireframe:true,depthWrite:false,toneMapped:false}):
          kind==='paint'||kind==='shift'||batch.coat?new T.MeshPhysicalMaterial({...opts,clearcoat:.86,clearcoatRoughness:.12}):new T.MeshStandardMaterial(opts);
        if(batch.coat)applyEnamel(material,batch.coat);
        if(kind==='shift')material.onBeforeCompile=pearlShader;
        resources.add(material);materials.set(kind,material);
      }
      batch.mesh=new T.Mesh(geometry,materials.get(kind));
      batch.mesh.frustumCulled=!stream;
      group.add(batch.mesh);
    }
  }
}
