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

// A single tile holds jersey-knit loops, cotton twill, perforated sport
// fabric and yarn variation. Mipmaps average away individual threads as
// the rider gets smaller. There is no per-frame canvas work or new pass.
function textileTile(){
  const size=128,pixels=new Uint8Array(size*size*4);
  let seed=8123;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5);
  const rows=Array.from({length:size},random),cols=Array.from({length:size},random);
  const byte=v=>Math.round(255*Math.max(0,Math.min(1,v)));
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4;
    const u=x*Math.PI/4,v=y*Math.PI/4;
    const grain=random(),fibre=rows[y]*.34+cols[x]*.19+grain*.47;
    // Longer slubs interrupt the yarn at irregular intervals. Periodic
    // sampling keeps adjacent tiles continuous under grazing light.
    const slub=cols[x]*Math.cos(v/8+u/4)+rows[y]*Math.sin(u/16+v/4);
    const loop=Math.cos(u+.15*rows[y]);
    const twill=Math.cos((u+v)*.5);
    const mesh=Math.max(0,Math.cos(u)*Math.cos(v));
    pixels[i]=byte(.5+.24*loop+.2*Math.cos(v+2.3*Math.abs(Math.sin(u*.5)))+.26*fibre);
    pixels[i+1]=byte(.5+.21*twill+.14*(twill>0?Math.sin(u):Math.sin(v))+.32*fibre);
    pixels[i+2]=byte(.61-.55*mesh+.09*Math.cos(u*2)+.15*fibre);
    pixels[i+3]=byte(.5+.62*fibre+.52*slub);
  }
  const tile=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  tile.wrapS=tile.wrapT=T.RepeatWrapping;
  tile.generateMipmaps=true;
  tile.minFilter=T.LinearMipmapLinearFilter;
  tile.magFilter=T.LinearFilter;
  tile.needsUpdate=true;
  return tile;
}

// Wind travels back over the garment. The pinned zones have zero
// displacement. Use the same vertex function in the shadow and color passes.
const clothMotion=`
  uniform vec4 breeze;
  attribute vec3 drape;
  vec3 windOffset(){
    if(drape.x<=0.||breeze.y==0.)return vec3(0.);
    float t=breeze.x,p=drape.y;
    float gust=.74+.21*sin(t*1.63)+.14*sin(t*2.47+.7);
    float billow=sin(p-5.2*t+.56*sin(t*2.))+ .32*sin(1.84*p-9.7*t);
    float flap=sin(.74*p-4.3*t+1.1);
    return drape.x*breeze.y*gust*vec3(-.40-.31*flap,
      .21+.43*billow,.54*flap+.33*drape.z*billow+.74*breeze.w);
  }
`;
function animateCloth(shader,wind){
  shader.uniforms.breeze=wind;
  shader.vertexShader=clothMotion+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n transformed+=windOffset();');
  // Bend highlights with the moving folds without changing the seam normals
  // shared by rigid parts of the body. The depth pass only needs the offset.
  if(shader.vertexShader.includes('#include <defaultnormal_vertex>')){
    shader.vertexShader=shader.vertexShader.replace('#include <defaultnormal_vertex>',`
      if(drape.x>0.){
        float roll=drape.x*breeze.y*.009*cos(drape.y-breeze.x*5.2+.56*sin(breeze.x*2.));
        objectNormal=normalize(objectNormal+roll*vec3(-.68,.84,.43*drape.z));
      }
      #include <defaultnormal_vertex>`);
  }
}
// Render the translucent fit mesh in the bike depth buffer. Barycentric
// edges give a soft grid without stroking or sorting polygons in JS.
function ghostMaterial(){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,vertexColors:true,
    uniforms:{ghost:{value:new T.Vector2()}},
    vertexShader:`
      varying vec3 grid,viewNormal;
      varying float elevation;
      void main(){
        elevation=position.y;
        grid=color;
        viewNormal=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec2 ghost;
      varying vec3 grid,viewNormal;
      varying float elevation;
      void main(){
        float fade=smoothstep(-180.,180.,ghost.y-elevation);
        vec3 edge=grid/max(fwidth(grid),vec3(.0001));
        float line=1.-smoothstep(.05,.62,min(edge.x,min(edge.y,edge.z)));
        vec3 N=normalize(viewNormal+vec3(0.,0.,.00001));
        float rim=pow(1.-abs(N.z),2.);
        float key=max(0.,dot(N,vec3(.55,.69,.47)));
        vec3 tint=mix(vec3(.38,.32,.53),vec3(.93,.81,1.),.31*key+.56*rim+.36*line);
        gl_FragColor=vec4(tint,ghost.x*fade*(.53+.45*line+.5*rim));
        #include <colorspace_fragment>
      }`
  });
}
export function createStudioGPU(redraw){
  let cloth;
  const getCloth=()=>cloth??=textileTile();
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  const scene=new T.Scene(),layers=new Map();
  const lamps=createBikeLights(scene,redraw);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.48;
  scene.environment=studioLights();
  scene.environmentIntensity=1.65;
  const product=[[0xfff5e9,2.1,-3,5,3],[0xd2ddff,3.2,2,4,-4],[0xecf5ff,1.25,1,.5,4]];
  // Raking key, narrow amber rim and cool kicker against the green sweep.
  // Positions are camera-relative in portrait mode so orbit stays readable.
  const sunset=[[0xffe3ca,5.25,1.36,1.14,.77],[0xffae64,20,.54,.64,-1.56],[0x82bdff,8.6,-1.08,.34,-1.33]];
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
    sky.color.setHex(cinema?0xb6ccff:0xfffaff);
    sky.groundColor.setHex(cinema?0x8f605f:0xaaa8ae);
    sky.intensity=cinema?.47:1.12;
    renderer.toneMappingExposure=cinema?1.08:portrait?1.22:1.48;
    scene.environmentIntensity=cinema?.215:portrait?.93:1.65;
  }
  const canvas=renderer.domElement;
  const wind={value:new T.Vector4()};
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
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
      // Retain the most recent standing buffers only for the matching
      // rider's mesh preview. Never draw the hidden portrait on the bike.
      if(key==='portrait'&&!portrait&&models.some(m=>m.keepPortrait&&m.texture===layer.texture)){
        layer.root.visible=false;
        continue;
      }
      layer.root.visible=true;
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
        layer={id:model.id,texture:model.texture,root,resources,parts:[],getCloth,wind};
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
      if(model.key==='portrait'||model.key==='rider'||model.key==='rider-hologram'||model.key==='rider-mesh'){
        wind.value.set(performance.now()*.001,motion.matches?0:model.windStrength??(portrait?.82:1.13),
          portrait?(dusk?1:0):model.cinema?.78:0,model.crosswind??0);
        for(const {mesh} of layer.shared.batches.values()){
          mesh.castShadow=mesh.receiveShadow=portrait&&dusk;
          if(model.key==='rider-mesh'){
            mesh.material.uniforms.ghost.value.set(model.opacity,model.sweep);
            continue;
          }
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
    cloth?.dispose();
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
// A wire rider uses just one material. Its barycentric grid is static,
// so stream the posed coordinates and normals without rebuilding colors.
function streamRiderGrid(batch,surfaces,resources){
  let count=0;
  for(const {points} of surfaces)count+=Math.max(0,points.length-2)*3;
  const previous=batch.geometry;
  reserve(batch,count,resources);
  const {color}=batch;
  if(previous!==batch.geometry){
    for(let i=0;i+8<color.length;i+=9)color[i]=color[i+4]=color[i+8]=1;
  }
  for(const face of surfaces)writePose(batch,face);
}
// Update positions and smooth normals in place. If a triangle has turned
// inside out in a fold, re-emit that face with its UVs in the new order.
function writePose(batch,face,winding){
  const {position,normal}=batch;
  const {points:p,normal:n,corners,smooth}=face;
  const a=p[0];
  let k=batch.count*3;
  for(let i=2;i<p.length;i++){
    const b=p[i-1],c=p[i];
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
    const reverse=(y*w-z*v)*n[0]+(z*u-x*w)*n[1]+(x*v-y*u)*n[2]<0;
    if(winding&&winding[k/9]!==reverse)return false;
    for(let j=0;j<3;j++){
      const ix=j===0?0:j===1?(reverse?i:i-1):(reverse?i-1:i);
      const vertex=p[ix],dir=corners?.[ix]??smooth?.[ix]?.normal??n;
      position[k]=vertex[0];position[k+1]=vertex[1];position[k+2]=vertex[2];
      normal[k]=dir[0];normal[k+1]=dir[1];normal[k+2]=dir[2];
      k+=3;
    }
  }
  batch.count=k/3;
  return true;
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
  const ghost=key==='rider-mesh';
  const rider=key==='portrait'||key==='rider'||hologram||ghost;
  const finishes={hair:[0,.91],skin:[0,.64],sock:[0,.93],glove:[.08,.52],kit:[0,.69],helmet:[.17,.32],visor:[.69,.14],rubber:[0,.76],polymer:[0,.62]};
  const color=new T.Color(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
  let hardware,previousTint;
  const hardwareColor=new T.Color();
  // Only the leading tailored body reuses face objects. Shoes, head
  // accessories and any changed topology use the full material path.
  const dressed=shared&&key==='rider';
  let sameBody=dressed&&layer.id!==surfaces,faceIndex=0;
  if(ghost&&shared){
    const grid=shared.batches.get('kit')??{count:0,capacity:0,names:['position','normal','color']};
    shared.batches.set('kit',grid);
    streamRiderGrid(grid,surfaces,resources);
  }else for(const face of surfaces){
    if(sameBody){
      sameBody=face.ids&&layer.id[faceIndex++]===face;
      if(sameBody&&!face.jawShadow){
        const batch=shared.batches.get(face.kitMap?'jersey':face.finish??'kit');
        if(batch?.winding&&writePose(batch,face,batch.winding))continue;
      }
    }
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
    const jersey=rider&&!hologram&&!ghost&&face.kitMap;
    const textured=jersey||tile||label||fabric&&fabric!=='trim';
    if(jersey||face.cockpitFinish||label||fabric==='badge')color.setHex(0xffffff);
    const kind=jersey?'jersey':brushed?.coat?'enamel':brushed?.cage?'cage':face.cockpitFinish||face.saddleFinish||(face.chainLink?'chain':brushed?.polishedCog?'polishedCog':label?label.kind:rider?(hologram||ghost?'kit':face.finish??'kit'):fabric??(face.grip?'rubber':brushed?.flip?'shift':wheelSurface??(anodized?'anodized':brushed&&(paintMaterials?.has(brushed.metal)||brushed.flip)?'paint':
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
      if(kind==='skin'||kind==='hair')names.push('restPoint');
      if(rider&&!hologram&&!ghost&&(kind==='jersey'||kind==='kit'))names.push('drape');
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
      if(dressed&&face.ids)(batch.winding??=[])[batch.count/3]=reverse;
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
        if(batch.restPoint){
          const rest=face.rest?.[index]??point;
          batch.restPoint[k]=rest[0];batch.restPoint[k+1]=rest[1];batch.restPoint[k+2]=rest[2];
        }
        if(batch.drape){
          const flow=face.flow?.[index];
          batch.drape[k]=flow?flow[0]:0;
          batch.drape[k+1]=flow?flow[1]:0;
          batch.drape[k+2]=flow?flow[2]:0;
        }
        if(ghost){
          colors[k]=+(corner===0);colors[k+1]=+(corner===1);colors[k+2]=+(corner===2);
          continue;
        }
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
        if(ghost&&shared&&attr===geometry.attributes.color)continue;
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
        if(kind==='hair'){
          opts.onBeforeCompile=shader=>{
            shader.vertexShader='attribute vec3 restPoint; varying vec3 hairPoint;\n'+
              shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhairPoint=restPoint;');
            shader.fragmentShader='varying vec3 hairPoint;\n'+shader.fragmentShader.replace(
              '#include <color_fragment>',`#include <color_fragment>
              vec3 p=hairPoint*vec3(.41,.8,.88);
              float detail=1.-smoothstep(.65,4.,length(fwidth(p)));
              vec3 seed=fract(floor(p)*vec3(.1031,.1030,.0973));
              seed+=dot(seed,seed.yxz+33.33);
              float grain=fract((seed.x+seed.y)*seed.z)-.5;
              diffuseColor.rgb*=1.+detail*grain*1.26;`);
          };
        }else if(kind==='skin'){
          // Rest-space pigment and fine grain move with the skin. Fade
          // subpixel detail before it can shimmer on the moving rider.
          opts.onBeforeCompile=shader=>{
            shader.vertexShader='attribute vec3 restPoint; varying vec3 vRestPoint;\n'+
              shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRestPoint=restPoint;');
            shader.fragmentShader=`varying vec3 vRestPoint;
              float skinGrain(vec3 p){
                vec3 q=fract(p*vec3(.1031,.1030,.0973));
                q+=dot(q,q.yxz+33.33);
                return fract((q.x+q.y)*q.z)-.5;
              }
              float mottling(vec3 p){
                vec3 i=floor(p),f=fract(p);
                f=f*f*(3.-2.*f);
                vec3 a=vec3(1.,0.,0.),b=a.zxy,c=a.yzx;
                return mix(mix(mix(skinGrain(i),skinGrain(i+a),f.x),
                  mix(skinGrain(i+b),skinGrain(i+a+b),f.x),f.y),
                  mix(mix(skinGrain(i+c),skinGrain(i+a+c),f.x),
                  mix(skinGrain(i+b+c),skinGrain(i+a+b+c),f.x),f.y),f.z);
              }
            `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
              float footprint=length(fwidth(vRestPoint));
              float flush=mottling(vRestPoint*.092)*(1.-smoothstep(5.,18.,footprint));
              float grain=skinGrain(floor(vRestPoint*1.65))*(1.-smoothstep(.35,1.55,footprint));
              diffuseColor.rgb*=vec3(.97,.95,.94)+vec3(.052,.103,.116)*flush+.108*grain;
            `).replace('#include <opaque_fragment>',`
              float falloff=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
              outgoingLight+=diffuseColor.rgb*vec3(.21,.09,.06)*falloff;
              #include <opaque_fragment>`);
          };
        }else if(batch.kitMap){
          opts.map=new T.CanvasTexture(batch.kitMap);
          opts.map.colorSpace=T.SRGBColorSpace;
          opts.map.anisotropy=4;
          const {top,bottom,long}=batch.kitMap.garment??{};
          const sport=top==='jersey',knit=top==='crew'||top==='tee',pants=bottom==='pants'||bottom==='chino';
          // RGB channel weights select the yarn. W sets surface roughness.
          const upper=new T.Vector4(+knit,+(!knit&&!sport),+sport,sport?.64:knit?.89:.8);
          const lower=bottom==='bib'?new T.Vector4(0,0,1,.69):new T.Vector4(0,1,0,.84);
          const scale=new T.Vector4(top==='crew'?13:knit?17:22,top==='crew'||long?20:10,18,pants?35:17);
          opts.roughness=1;
          opts.onBeforeCompile=shader=>{
            shader.uniforms.yarnTile={value:layer.getCloth()};
            shader.uniforms.shirtYarn={value:upper};
            shader.uniforms.legYarn={value:lower};
            shader.uniforms.threadCount={value:scale};
            shader.fragmentShader=`uniform sampler2D yarnTile;
              uniform vec4 shirtYarn, legYarn, threadCount;
            `+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
              // Atlas bottom row is sleeves on the left, legs on the right.
              float onLeg=step(.5,vMapUv.x)*(1.-step(.5,vMapUv.y));
              vec4 yarn=mix(shirtYarn,legYarn,onLeg);
              vec2 repeatCount=mix(vec2(threadCount.x,threadCount.x*1.18),
                vec2(threadCount.x*.78,threadCount.y),1.-step(.5,vMapUv.y));
              vec2 tileUV=vMapUv*2.*mix(repeatCount,threadCount.zw,onLeg);
              vec4 threads=texture2D(yarnTile,tileUV)-.5;
              float heightYarn=dot(threads.rgb,yarn.xyz)+.38*threads.a;
              // Broader yarn variation remains visible at full-body scale.
              vec4 streak=texture2D(yarnTile,tileUV*.205)-.5;
              float napGrain=streak.a+.55*dot(streak.rgb,yarn.xyz);
              heightYarn+=napGrain*.34;
              diffuseColor.rgb*=.985+heightYarn*.49+.105*napGrain;`)
            .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
              roughnessFactor=clamp(yarn.w-.17*heightYarn,.5,1.);`)
            .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
              // Screen-space slope of the prefiltered height, projected
              // onto the garment tangent plane. No extra texture taps.
              vec3 slope=vec3(dFdx(heightYarn),dFdy(heightYarn),0.);
              normal=normalize(normal-.42*(slope-normal*dot(normal,slope)));`)
            .replace('#include <opaque_fragment>',`
              float nap=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
              outgoingLight+=(.024+.16*diffuseColor.rgb)*nap*nap*nap*(1.+.48*yarn.x);
              #include <opaque_fragment>`);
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
        const material=ghost?ghostMaterial():hologram?new T.MeshBasicMaterial({vertexColors:true,wireframe:true,depthWrite:false,toneMapped:false}):
          kind==='paint'||kind==='shift'||batch.coat?new T.MeshPhysicalMaterial({...opts,clearcoat:.86,clearcoatRoughness:.12}):new T.MeshStandardMaterial(opts);
        if(rider&&!ghost&&!hologram){
          const prepare=material.onBeforeCompile,cloth=!!batch.drape;
          material.customProgramCacheKey=()=>'cyclist-air-'+(cloth||kind==='skin'||kind==='hair'?kind:'solid');
          material.onBeforeCompile=shader=>{
            prepare.call(material,shader);
            shader.uniforms.breeze=layer.wind;
            if(cloth)animateCloth(shader,layer.wind);
            // A warm kicker and cool sky reflection on the rider alone.
            // Leave the calibrated paint, chrome and neutral proof untouched.
            shader.fragmentShader='uniform vec4 breeze;\n'+shader.fragmentShader.replace(
              '#include <opaque_fragment>',`
              float edgeLight=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.3);
              vec3 splitTone=mix(vec3(.25,.30,.81),vec3(1.,.41,.14),smoothstep(-.55,.55,normal.x));
              float shoulderLight=smoothstep(-.55,.44,normal.y);
              outgoingLight*=mix(vec3(1.),vec3(.74,.73,.84)+.26*shoulderLight,breeze.z);
              outgoingLight+=breeze.z*edgeLight*(.13+.38*shoulderLight)*splitTone;
              #include <opaque_fragment>`);
          };
        }
        if(batch.coat)applyEnamel(material,batch.coat);
        if(kind==='shift')material.onBeforeCompile=pearlShader;
        resources.add(material);materials.set(kind,material);
      }
      batch.mesh=new T.Mesh(geometry,materials.get(kind));
      if(batch.drape&&!ghost){
        const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
        depth.onBeforeCompile=shader=>animateCloth(shader,layer.wind);
        batch.mesh.customDepthMaterial=depth;
        resources.add(depth);
      }
      batch.mesh.frustumCulled=!stream;
      group.add(batch.mesh);
    }
  }
}
