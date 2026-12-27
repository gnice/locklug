import '../studio-floor-grid.js?v=1';
import './seams.js?v=frame-zipper';

import {bagModel} from './bag-model.mjs';

const ns='http://www.w3.org/2000/svg';


function fitFramePocket(outline,w,h,targetX,targetY,keepClear){
  const xs=outline.map(([x])=>x),ys=outline.map(([,y])=>y);
  const margin=5;
  const edges=outline.map((p,i)=>[p,outline[(i+1)%outline.length]]);
  const fits=(x,y)=>{
    const l=x-margin,r=x+w+margin,t=y-margin,b=y+h+margin;
    if(keepClear.some(([u,v,width,height])=>l<u+width&&r>u&&t<v+height&&b>v))return false;
    let inside=false;
    for(const [[ax,ay],[bx,by]] of edges){
      if((ay>t)!==(by>t)&&ax+(bx-ax)*(t-ay)/(by-ay)>l)inside=!inside;
      if(Math.max(ay,by)<t||Math.min(ay,by)>b)continue;
      const atY=level=>ax+(bx-ax)*(level-ay)/(by-ay);
      const range=ay===by?[ax,bx]:[atY(Math.max(t,Math.min(ay,by))),atY(Math.min(b,Math.max(ay,by)))];
      if(Math.min(...range)<=r&&Math.max(...range)>=l)return false;
    }
    return inside;
  };
  if(fits(targetX,targetY))return [targetX,targetY];
  let best, distance=Infinity;
  const left=Math.min(...xs)+margin,right=Math.max(...xs)-w-margin;
  const top=Math.min(...ys)+margin,bottom=Math.max(...ys)-h-margin;
  if(right<left||bottom<top)return;
  for(let row=0;row<=28;row++)for(let col=0;col<=36;col++){
    const x=left+(right-left)*col/36,y=top+(bottom-top)*row/28;
    const cost=(x-targetX)**2+(y-targetY)**2;
    if(cost<distance&&fits(x,y)){best=[x,y];distance=cost;}
  }
  return best;
}

// Keep tape, alternating teeth and pull on the same sampled surface.
function zipperHardware(length,surface,emit,{shield=0,shieldColor,slider=.88,compact=false,progress=0,key,openingWidth=20,interiorDepth=26,lined=true}={}){
  if(length<8)return;
  const teeth=Math.max(2,Math.floor(length/(compact?4.5:2.4)));
  const closedStop=slider;
  const openStop=closedStop<.5?.94:.055;
  slider=closedStop+(openStop-closedStop)*progress;
  const direction=Math.sign(closedStop-openStop);
  const gap=t=>{
    const lead=(t-slider)*direction;
    const end=(closedStop-t)*direction;
    if(lead<=0||end<=0)return 0;
    const taper=Math.min(1,lead/.085,end/.09);
    return openingWidth*.5*Math.sin(taper*Math.PI/2)*Math.min(1,progress*2.7);
  };
  const polygon=(vertices,color)=>({points:vertices.map(args=>surface(...args)),shellColor:color,light:1,zipKey:key});
  const cord=(vertices,color,width)=>({...polygon(vertices,color),cordWidth:width});
  if(progress>0&&openingWidth>6){
    const stations=Array.from({length:teeth+1},(_,i)=>i/teeth)
      .filter(t=>gap(t)>0);
    if(stations.length){
      const start=Math.min(slider,closedStop),end=Math.max(slider,closedStop);
      stations.unshift(start);stations.push(end);
      const peel=t=>Math.min(11,gap(t)*.56);
      const near=t=>[t,-gap(t),2+peel(t)],far=t=>[t,gap(t),2+peel(t)];
      const mouth=[...stations.map(near),...stations.slice().reverse().map(far)];
      const floor=side=>stations.map(t=>[t,gap(t)*side*.69,-Math.min(interiorDepth,gap(t)*2.8)]);
      const floorNear=floor(-1),floorFar=floor(1);
      const lining=[
        {...polygon([...floorNear,...floorFar.slice().reverse()],lined?'#64616a':'#514a56'),
          linerShade:['#2a2631','#79727d']},
        {...polygon([...stations.map(near),...floorNear.slice().reverse()],lined?'#918694':'#686170'),
          linerShade:['#a399a7','#4b414f']},
        {...polygon([...stations.map(far),...floorFar.slice().reverse()],lined?'#534e5c':'#36303d'),
          linerShade:['#625967','#302a35']},
        cord(floorNear.map(([t,w,z])=>[t,w*.96,z+.6]),lined?'#aea2ae':'#6c606e',.43)
      ];
      emit([{...polygon(mouth,'#231e2a'),lining}]);
    }
  }
  for(let i=0;i<teeth;i++){
    const a=i/teeth,b=(i+1)/teeth,pitch=b-a;
    const ga=gap(a),gb=gap(b);
    const strip=(lo,hi,lift,color,side=0)=>polygon(
      [[a,lo+ga*side,lift],[b,lo+gb*side,lift],[b,hi+gb*side,lift],[a,hi+ga*side,lift]],color);
    const parts=[];
    const peel=(t,offset)=>Math.min(11,gap(t)*.56)*Math.max(0,1-Math.abs(offset)/12);
    if(!(ga||gb))parts.push(strip(-2.7,2.7,1.9,'#16151a'));
    for(const side of [-1,1]){
      const t=a+pitch*(side<0?.28:.70);
      if(ga||gb){
        const lip=(t,offset,lift)=>[t,side*(gap(t)+offset),lift+peel(t,offset)];
        parts.push(polygon([lip(a,0,1.75),lip(b,0,1.75),lip(b,10,1),lip(a,10,1)],shieldColor??'#504652'));
        parts.push(polygon([lip(a,0,2),lip(b,0,2),lip(b,5.5,2),lip(a,5.5,2)],'#323039'));
        parts.push(cord([lip(a,0,2.5),lip(b,0,2.5)],lined?'#aaa1ae':'#746978',.72));
      }else parts.push(strip(Math.min(0,side*6.2),Math.max(0,side*6.2),1.75,'#2e2b32',side));
      const coil=[[t-pitch*.12,side*1.95,2.5],[t,side*1.22,2.85],
        [t+pitch*.11,side*.32,2.95],[t+pitch*.23,side*.14,2.7]]
        .map(([at,w,z])=>[at,w+side*gap(at),z+peel(at,w)]);
      parts.push(cord(coil,'#28262c',1.22));
      parts.push(cord(coil.slice(1,3),'#88828a',.54));
      parts.push(cord([[a+pitch*.15,side*(5+ga),2+peel(a,5)],[a+pitch*.68,side*(5+gb),2+peel(b,5)]],'#67606a',.42));
    }
    if(shield>0&&!(ga||gb)){
      parts.push(strip(1.25,shield+1.25,3.8,shieldColor,1));
      parts.push(cord([[a,1.25+ga,4.05],[b,1.25+gb,4.05]],'#28242e',.70));
      parts.push(cord([[a+pitch*.13,shield*.78+1.25+ga,4],[a+pitch*.74,shield*.78+1.25+gb,4]],'#95848e',.46));
    }
    emit(parts);
  }
  const half=Math.min(.075,5/length);
  const bevel=[[-1,-1],[-.65,-1.35],[.52,-1.18],[1,-.65],
    [1,.66],[.42,1.18],[-.66,1.25],[-1,.66]];
  const stamped=(sx,sy,z)=>bevel.map(([u,v])=>[slider+u*half*sx,-.25+v*2.7*sy,z]);
  const body=polygon(stamped(1,1,4.2),'#26242b');
  const bevelFace=polygon(stamped(.83,.79,5.0),'#726c78');
  const face=polygon(stamped(.71,.66,5.55),'#514b57');
  const eye=cord([[slider-half*.32,-1.7,6],[slider,-2.25,6.4],[slider+half*.24,-1.7,6]],'#aaa0a9',1.4);
  const drop=Math.min(.12,19/length),reach=compact?14:21;
  const bend=(a,b,c,d)=>Array.from({length:10},(_,i)=>{
    const t=i/9,u=1-t;
    return a.map((v,k)=>v*u**3+3*b[k]*t*u*u+3*c[k]*t*t*u+d[k]*t**3);
  });
  const pullDirection=slider<.16?1:-1;
  const tip=[slider+pullDirection*drop*.74,-reach,5.8];
  const loop=[...bend([slider+half*.07,-2.0,6.4],[slider+drop*.16,-9,6.6],
      [slider+pullDirection*drop*.2,-reach,6],tip),
    ...bend(tip,[slider+pullDirection*drop*1.25,-reach,5.7],[slider+pullDirection*drop*.58,-8,5.75],
      [slider-half*.36,-2.15,6.35]).slice(1)];
  emit([body,bevelFace,face,eye,cord(loop,'#2c2530',3.2),cord(loop,'#9d8773',2),
    cord(loop.map(([t,w,z])=>[t,w-.32,z+.4]),'#bdab95',.54)]);
}

// Rasterize projected depth only where hardware can overlap the shell.
function hardwareVisibility(shell,hardware,scale,zoom){
  const points=hardware.flatMap(part=>part.points);
  const padding=5;
  const x0=Math.floor(Math.min(...points.map(p=>p[0])))-padding;
  const y0=Math.floor(Math.min(...points.map(p=>p[1])))-padding;
  const x1=Math.ceil(Math.max(...points.map(p=>p[0])))+padding;
  const y1=Math.ceil(Math.max(...points.map(p=>p[1])))+padding;
  const step=1/Math.min(2,Math.max(1,zoom));
  const width=Math.ceil((x1-x0)/step),height=Math.ceil((y1-y0)/step);
  if(!(width>0&&height>0))return '';
  const surface=new Float32Array(width*height).fill(-Infinity);
  const trim=new Float32Array(surface.length).fill(-Infinity);
  function triangle(target,a,b,c){
    const [ax,ay,az]=a,[bx,by,bz]=b,[cx,cy,cz]=c;
    const cross=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    if(Math.abs(cross)<1e-6)return;
    const left=Math.max(0,Math.floor((Math.min(ax,bx,cx)-x0)/step));
    const right=Math.min(width-1,Math.floor((Math.max(ax,bx,cx)-x0)/step));
    const top=Math.max(0,Math.floor((Math.min(ay,by,cy)-y0)/step));
    const bottom=Math.min(height-1,Math.floor((Math.max(ay,by,cy)-y0)/step));
    for(let row=top;row<=bottom;row++)for(let col=left;col<=right;col++){
      const x=x0+(col+.5)*step-ax,y=y0+(row+.5)*step-ay;
      const u=(x*(cy-ay)-y*(cx-ax))/cross,v=((bx-ax)*y-(by-ay)*x)/cross;
      if(u<-.001||v<-.001||u+v>1.001)continue;
      const cell=row*width+col,z=az+u*(bz-az)+v*(cz-az);
      if(z>target[cell])target[cell]=z;
    }
  }
  function polygon(target,vertices){
    for(let i=1;i<vertices.length-1;i++)triangle(target,vertices[0],vertices[i],vertices[i+1]);
  }
  for(const vertices of shell)polygon(surface,vertices);
  for(const {points,cordWidth} of hardware){
    if(!cordWidth){polygon(trim,points);continue;}
    const half=Math.max(.45,cordWidth*scale)/2+step*.75;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
      if(length<1e-5)continue;
      const at=([x,y,z],side,end)=>[x+half*(side*dy+end*dx)/length,
        y+half*(-side*dx+end*dy)/length,z];
      polygon(trim,[at(a,-1,-1),at(b,-1,1),at(b,1,1),at(a,1,-1)]);
    }
  }
  let path='';
  for(let row=0;row<height;row++){
    let start=-1;
    for(let col=0;col<=width;col++){
      const cell=row*width+col;
      const visible=col<width&&trim[cell]>-Infinity&&trim[cell]>=surface[cell]-.85;
      if(visible&&start<0)start=col;
      if(!visible&&start>=0){
        path+=`M${x0+start*step} ${y0+row*step}h${(col-start)*step}v${step}h-${(col-start)*step}z`;
        start=-1;
      }
    }
  }
  return path;
}

// Extend the WebGL camera into the extra space around the SVG viewBox.
// Its scale and origin must still match the SVG used for picking and dimensions.
function bagViewport(width,height){
  const fit=Math.min(width/700,height/392);
  const w=fit>0?width/fit:700,h=fit>0?height/fit:392;
  return {width:w,height:h,left:(w-700)/2,top:(h-392)/2};
}

export function createBagOrbit(view,{thumbnail=false,brandedThumbnail=false,id="main",onAutoOrbit,onZipper,onPartMove,onPartCommit}={}){
  let gpu,product,photo;
  if(!thumbnail)import('../studio-gpu.mjs?v=alpha-paint-1').then(({createStudioGPU})=>{
    gpu=createStudioGPU(requestCameraRender);
    requestCameraRender();
  }).catch(()=>{});
  const gradientId="bag-fabric-light-"+id;
  let yaw=-.38,pitch=.28,design,zoom=1,offset=[0,0],exploded=false,showDimensions=true,topOpen=false,explodeAmount=1;
  const cameras={orbit:[-.38,.28],profile:[0,0],edge:[-Math.PI/2,0],top:[0,Math.PI/2]};
  const fabricStops={
    cordura:[.68,1.12,.79],ripstop:[.72,1.21,.83],
    laminate:[.63,1.33,.76],canvas:[.76,1.07,.83],ecopak:[.67,1.22,.88],ballistic:[.59,1.35,.87],
  };
  const drawSVG=(tag,attributes,parent=view)=>{
    const node=document.createElementNS(ns,tag);
    for(const [name,value] of Object.entries(attributes))node.setAttribute(name,value);
    parent.append(node);
    return node;
  };
  const zippers=new Map();
  let zipperTargets=[];
  const partTargets=new Map();
  let zipperFrame=null;
  const hasMainZipper=()=>design?.options.closure==='zip'&&
    !(design.options.style==='backpack'&&['rolltop','messenger'].includes(design.options.packStyle));
  function animateZipper(key,force){
    stopOpening();
    setAutoOrbit(false);
    const state=zippers.get(key)??{value:0,target:0};
    const target=force===undefined?1-state.target:Number(force);
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:850;
    const start=performance.now();
    zippers.set(key,{value:duration?state.value:target,from:state.value,target,start,duration});
    if(key==='main')onZipper?.(Boolean(target));
    if(zipperFrame!==null)cancelAnimationFrame(zipperFrame);
    const tick=now=>{
      let pending=false;
      for(const state of zippers.values()){
        const t=state.duration?Math.min(1,(now-state.start)/state.duration):1;
        const progress=t*t*(3-2*t);
        state.value=state.from+(state.target-state.from)*progress;
        pending||=t<1;
      }
      render();
      zipperFrame=pending?requestAnimationFrame(tick):null;
    };
    if(key==='main'&&target&&design?.model.zipperPath?.length>2){
      yaw=-.41;pitch=-.57;
    }else if(key==='main'&&target&&design?.options.access!=='side'&&
      !['frame','burrito'].includes(design?.options.style)){
      pitch=Math.min(pitch,-.48);
    }
    tick(start);
  }
  // Accumulate pointer deltas, then build the SVG once per screen refresh.
  let cameraFrame=null;
  function requestCameraRender(){
    cameraFrame??=requestAnimationFrame(()=>{cameraFrame=null;render();});
  }
  // The WebGL model is in bag coordinates. Orbit, pan and zoom only need a
  // camera update. Refresh the SVG hit regions at rest or before a new grab.
  let hitTimer;
  function render(studio,refreshHits=false){
    clearTimeout(hitTimer);
    hitTimer=undefined;
    if(cameraFrame!==null){cancelAnimationFrame(cameraFrame);cameraFrame=null;}
    if(!design)return;
    const {model,options,color}=design;
    const {style,depth}=options;
    const sidePieces=model.pieces?.filter(piece=>/(?:Left side|Right side|Left end cap|Right end cap|Pack outer panel|Pack back panel)$/.test(piece.label))??[];
    const barrel=style==='burrito';
    const outline=barrel
      ? Array.from({length:48},(_,i)=>{
        const angle=i*Math.PI/24;
        return [Math.cos(angle)*depth/2,Math.sin(angle)*options.height/2];
      })
      : model.side.length<16?globalThis.locklugBagSeamCorners(model.side).flat():model.side;
    const xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1]);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
    const width=maxX-minX,height=maxY-minY,span=barrel?options.width:depth;
    const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
    const backpack=style==='backpack';
    const wrapZip=backpack&&model.zipperPath?.length>2;
    const zipProgress=thumbnail||exploded?0:zippers.get('main')?.value??0;
    const flapProgress=Math.max(0,(zipProgress-.72)/.28);
    const panelOpen=wrapZip&&(flapProgress>0||topOpen)&&!thumbnail&&!exploded;
    const spread=exploded?Math.max(76,span*.82,width*.37)*explodeAmount:0;
    const scale=Math.min(530/Math.hypot(width,span+spread*2),238/Math.hypot(height,span+spread*2+(panelOpen?height*.55:0)));
    const point=(x,y,z)=>{
      x-=cx;y-=cy;
      const a=x*Math.cos(yaw)+z*Math.sin(yaw);
      const b=z*Math.cos(yaw)-x*Math.sin(yaw);
      return [350+a*scale-(panelOpen?height*.24*Math.sin(yaw)*scale:0),177+(y*Math.cos(pitch)-b*Math.sin(pitch))*scale,
        y*Math.sin(pitch)+b*Math.cos(pitch)];
    };
    const live=gpu&&!gpu.lost&&!studio&&!exploded&&!showDimensions&&
      (!options.artworkURL||photo?.src===options.artworkURL&&photo.naturalWidth)&&
      ![...zippers.values()].some(z=>z.value!==z.target);
    const pose=[topOpen,...[...zippers].map(([name,z])=>name+z.value)].join('/');
    if(product?.design!==design||product?.pose!==pose)product=null;
    function drawLive(){
      const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
      // Keep the drawing buffer intact across slider input and release.
      const dpr=Math.min(3,Math.max(1,view.clientWidth/700*devicePixelRatio*1.2));
      const viewport=bagViewport(view.clientWidth,view.clientHeight);
      const image=gpu.draw({width:viewport.width,height:viewport.height,dpr,
        centerX:viewport.left+offset[0]+zoom*(350-(panelOpen?height*.24*s*scale:0)),
        centerY:viewport.top+offset[1]+zoom*177,
        scale:scale*zoom,pivot:[0,0,0],right:[c,0,s],up:[-s*sp,cp,c*sp],forward:[-s*cp,-sp,c*cp],
        models:[{key:'bag',id:product,fabric:true,stream:!options.artworkURL,texture:options.artworkURL,...product.model}]});
      if(image){
        // WebKit can paint accelerated content outside an SVG foreignObject.
        // Keep the canvas in the HTML viewport with the SVG as its hit map.
        if(image.parentNode!==view.parentNode){
          image.setAttribute('aria-hidden','true');
          view.after(image);
        }
        return true;
      }
      return false;
    }
    if(live&&product&&!refreshHits&&view.dataset.renderer==='live'){
      try{
        if(drawLive()){
          hitTimer=setTimeout(()=>render(null,true),100);
          return;
        }
      }catch(error){
        console.warn('Live bag preview unavailable',error);
        gpu.dispose();
        gpu=null;
        return render();
      }
    }
    zipperTargets=[];
    partTargets.clear();
    const surfaces=studio?.surfaces??(live&&!product?[]:null);
    const swatches=new Map();
    function swatch(shade){
      if(swatches.has(shade))return swatches.get(shade);
      const rgb=shade?.match(/^#([a-f\d]{6})$/i)?.[1];
      const channels=rgb?[0,2,4].map(i=>parseInt(rgb.slice(i,i+2),16)):[57,54,61];
      swatches.set(shade,channels);
      return channels;
    }
    const cosYaw=Math.cos(yaw),sinYaw=Math.sin(yaw),cosPitch=Math.cos(pitch),sinPitch=Math.sin(pitch);
    const world=([sx,sy,depth])=>{
      const a=(sx-350+(panelOpen?height*.24*sinYaw*scale:0))/scale;
      const vertical=(sy-177)/scale;
      const y=vertical*cosPitch+depth*sinPitch;
      const b=depth*cosPitch-vertical*sinPitch;
      return [a*cosYaw-b*sinYaw,-y,a*sinYaw+b*cosYaw];
    };
    const surface=(points,shade=color,material=options.material,uv)=>{
      if(!surfaces||points.length<3)return;
      const albedo=swatch(shade);
      surfaces.push({points:points.map(world),albedo,bagMaterial:material,bagUV:uv});
    };
    const cord=(points,width,shade)=>{
      if(!surfaces||points.length<2)return;
      const path=points.map(world),radius=width/2;
      const albedo=swatch(shade);
      for(let i=1;i<path.length;i++){
        const u=path[i-1],v=path[i],direction=v.map((value,j)=>value-u[j]);
        const length=Math.hypot(...direction);
        if(length<.01)continue;
        const [x,y,z]=direction.map(value=>value/length);
        const cross=Math.abs(z)<.9?[y,-x,0]:[0,z,-y];
        const norm=Math.hypot(...cross),a=cross.map(value=>value/norm);
        const b=[y*a[2]-z*a[1],z*a[0]-x*a[2],x*a[1]-y*a[0]];
        const start=[],end=[];
        for(let k=0;k<6;k++){
          const c=radius*Math.cos(k*Math.PI/3),s=radius*Math.sin(k*Math.PI/3);
          const dx=a[0]*c+b[0]*s,dy=a[1]*c+b[1]*s,dz=a[2]*c+b[2]*s;
          start.push([u[0]+dx,u[1]+dy,u[2]+dz]);
          end.push([v[0]+dx,v[1]+dy,v[2]+dz]);
        }
        for(let k=0;k<6;k++){
          const next=(k+1)%6;
          surfaces.push({points:[start[k],end[k],end[next],start[next]],albedo,bagMaterial:'trim'});
        }
      }
    };
    const rings=[-1,1].map(side=>outline.map(([x,y])=>point(x,y,side*span/2)));
    const zipperPoints=wrapZip?new Set(model.zipperPath):null;
    const panelProjection=(x,y,z)=>{
      if(!panelOpen)return point(x,y,z);
      const hinge=minY+height*.72;
      if(y>=hinge)return point(x,y,z);
      const pivot=packDepth(x,hinge,1)+loft*crown([x,hinge]);
      const dy=y-hinge,dz=z-pivot;
      const angle=1.48*(topOpen?1:flapProgress);
      return point(x,hinge+dy*Math.cos(angle)+dz*Math.sin(angle),
        pivot-dy*Math.sin(angle)+dz*Math.cos(angle));
    };
    const seamRoll=Math.min(backpack?10:4.5,width*(backpack?.055:.025),height*.04,span*.14);
    const fill=Math.max(0,Math.min(1,(options.fillLevel??65)/100));
    const loft=exploded||barrel?0:Math.min(span*(backpack?.62:.54),height*.20)*(.15+fill*.85);
    const crown=([x,y])=>Math.sqrt(Math.max(0,1-Math.max(
      Math.abs(x-cx)/(width/2),Math.abs(y-cy)/(height/2)
    )**2));
    const packDepth=(x,y,side)=>{
      if(!backpack)return span/2;
      const up=Math.max(0,1-(y-minY)/height);
      const edge=Math.min(1,Math.abs(x-cx)/(width/2));
      return span/2*(side<0?.87-.13*up:1.04-.52*up**2-.22*edge**2-.12*(1-up)**5);
    };
    const sidePoint=(edge,side,lift=0)=>(side>0?panelProjection:point)(...edge,side*(packDepth(...edge,side)+spread+loft*crown(edge)+lift));
    const insetEdge=([x,y],inset)=>[cx+(x-cx)*(1-2*inset/width),cy+(y-cy)*(1-2*inset/height)];
    const capOutline=outline.map(edge=>insetEdge(edge,seamRoll));
    const badgeWidth=brandedThumbnail?Math.min(105,width*.48):Math.min(37,width*.21);
    const badgeHeight=brandedThumbnail?Math.min(badgeWidth*.32,height*.29):Math.min(13,height*.18);
    const badgeX=cx-badgeWidth/2;
    const badgeY=backpack?minY+height*.32:cy+height*.13;
    const [panelBadgeX,panelBadgeY]=(style==='frame'
      ?fitFramePocket(capOutline,badgeWidth,badgeHeight,badgeX,minY+height*.76,[])
      :null)??[badgeX,badgeY];
    const seamRing=(side,angle)=>outline.map(edge=>{
      if(angle===Math.PI/2)return sidePoint(insetEdge(edge,seamRoll),side);
      const inset=seamRoll*(1-Math.cos(angle));
      const xy=insetEdge(edge,inset);
      const depth=packDepth(...xy,side)+(backpack?loft*crown(xy)*Math.sin(angle):0);
      return point(...xy,side*(depth-seamRoll+seamRoll*Math.sin(angle)+spread));
    });
    const rollAngles=[0,Math.PI/8,Math.PI/4,3*Math.PI/8,Math.PI/2];
    const shell=[-1,1].map(side=>rollAngles.map(angle=>seamRing(side,angle)));
    const panels=shell.map(rings=>rings.at(-1));
    const faces=panels.map((points,index)=>({points,light:index===0?.87:1,cap:true,index}));
    const addHardware=parts=>faces.push({points:parts[0].points,parts});
    const topBand=outline.findIndex(([x,y],i)=>{
      const [u,v]=outline[(i+1)%outline.length];
      return Math.abs(v-y)<height*.045&&Math.abs(u-x)>width*.15&&Math.max(y,v)<minY+height*.14;
    });
    const topAccess=!barrel&&topBand>=0&&!model.frameZipper&&(options.access!=='side'||style==='backpack'&&options.packStyle!=='traditional');
    const opening=topAccess&&topOpen&&!thumbnail&&!exploded&&!wrapZip;
    const sideZip=!barrel&&!topAccess&&!wrapZip?(model.frameZipper??globalThis.locklugFrameBagZipper(capOutline)):null;
    if(backpack&&!exploded&&topBand>=0){
      const y=minY+height*.022;
      const loop=Array.from({length:13},(_,i)=>{
        const angle=i*Math.PI/12;
        const x=cx+Math.cos(angle)*Math.min(34,width*.13);
        return sidePoint([x,y-Math.sin(angle)*19],-1,-2+Math.sin(angle)*5);
      });
      faces.push({points:loop,light:1,shellColor:'#17171b',cordWidth:8});
      faces.push({points:loop.map(([x,y,depth])=>[x,y+.7,depth+.2]),light:1,shellColor:'#514d55',cordWidth:1.1});
    }
    if(topAccess&&topBand>=0&&!exploded&&!wrapZip){
      const a=outline[topBand],b=outline[(topBand+1)%outline.length];
      const stations=(opening?[.012,.988]:[.05,.95]).map(t=>a.map((value,i)=>value+(b[i]-value)*t));
      const strip=(near,far,lift=0)=>[point(stations[0][0],stations[0][1]-lift,near),
        point(stations[1][0],stations[1][1]-lift,near),point(stations[1][0],stations[1][1]-lift,far),
        point(stations[0][0],stations[0][1]-lift,far)];
      const roll=backpack&&options.packStyle==='rolltop';
      const gap=opening?span*(backpack?.44:.41):2.5;
      if(roll){
        const collar=Math.min(height*.25,model.collar??90)*(opening?1:.34);
        for(const side of [-1,1]){
          const z=side*Math.min(span*.30,32);
          const base=strip(z-1,z+1,2),lip=strip(z-1,z+1,collar);
          faces.push({points:[base[0],base[1],lip[1],lip[0]],light:side>0?.93:.72,shellColor:color});
          faces.push({points:[lip[0],lip[1]],light:1,shellColor:'#26242a',cordWidth:opening?3:9});
        }
      }
      if(opening){
        const bottom=strip(-gap*.72,gap*.72,-Math.min(height*.22,58));
        const rim=strip(-gap,gap,4);
        faces.push({points:bottom,light:1,shellColor:'#25232a'});
        for(let i=0;i<4;i++){
          const next=(i+1)%4;
          faces.push({points:[bottom[i],bottom[next],rim[next],rim[i]],light:i%2?.85:.68,shellColor:'#3b3741'});
        }
      }else faces.push({points:strip(-gap,gap,1.2),light:1,shellColor:'#111014'});
      for(const side of [-1,1]){
        faces.push({points:strip(side*gap,side*(gap+3.5),2),light:.88,shellColor:'#39353b'});
        if(opening){
          const rim=strip(side*gap,side*gap,4);
          const turned=strip(side*(gap+5),side*(gap+5),Math.min(19,height*.1));
          faces.push({points:[rim[0],rim[1],turned[1],turned[0]],light:.93,shellColor:color});
          faces.push({points:[turned[0],turned[1]],light:1,shellColor:'#18171b',cordWidth:3.3});
        }
      }
      if(!roll&&!opening&&options.closure!=='snap'&&!(backpack&&options.packStyle==='messenger')){
        const edgeAt=t=>stations[0].map((value,i)=>value+(stations[1][i]-value)*t);
        const trackLength=Math.hypot(stations[1][0]-stations[0][0],stations[1][1]-stations[0][1]);
        zipperHardware(trackLength,(t,across,lift)=>{
          const [x,y]=edgeAt(t);
          return point(x,y-lift,across);
        },addHardware,{shield:options.zipShield==='flap'?8:0,shieldColor:color,compact:thumbnail,key:thumbnail?null:'main',progress:zipProgress,openingWidth:Math.min(span*.70,46),interiorDepth:Math.min(height*.58,66)});

      }
    }
    for(let i=0;i<outline.length;i++){
      const next=(i+1)%outline.length;
      const [x,y]=outline[i],[tx,ty]=outline[next];
      const light=Math.cos(Math.atan2(ty-y,tx-x)+yaw-.6);
      const [back,front]=shell;
      // The gusset stays in place as the two sewn panel assemblies move out.
      const gussetPoint=(edge,side)=>point(...edge,side*(packDepth(...edge,side)-seamRoll));
      if(!opening||i!==topBand){
        const points=exploded
          ? [gussetPoint(outline[i],-1),gussetPoint(outline[next],-1),
            gussetPoint(outline[next],1),gussetPoint(outline[i],1)]
          : [back[0][i],back[0][next],front[0][next],front[0][i]];
        const divisions=barrel?16:i===topBand&&!exploded?12:1;
        const lerp=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
        for(let j=0;j<divisions;j++){
          const low=j/divisions,high=(j+1)/divisions;
          const patch=barrel
            ?[lerp(points[0],points[3],low),lerp(points[1],points[2],low),
              lerp(points[1],points[2],high),lerp(points[0],points[3],high)]
            :[lerp(points[0],points[1],low),lerp(points[0],points[1],high),
              lerp(points[3],points[2],high),lerp(points[3],points[2],low)];
          faces.push({points:patch,light:.58+.18*light});
        }
      }
      if(panelOpen){
        const inner=(edge,side)=>{
          const p=insetEdge(edge,3);
          return point(...p,side*(packDepth(...p,side)-seamRoll-2));
        };
        faces.push({points:[inner(outline[i],-1),inner(outline[next],-1),inner(outline[next],1),inner(outline[i],1)],
          shellColor:model.lined?'#777984':'#39363e',light:.78+.17*light});
      }
      for(const rolls of shell)for(let band=1;band<rolls.length;band++){
        if(panelOpen&&rolls===front&&zipperPoints.has(outline[i])&&zipperPoints.has(outline[next]))continue;
        const a=rolls[band-1],b=rolls[band];
        const t=band/(rolls.length-1);
        faces.push({points:[a[i],a[next],b[next],b[i]],light:.60+.24*t+(.18-.075*t)*light});
      }
    }
    if(!thumbnail&&!exploded)for(const {point:anchor,tangent:[tx,ty]} of model.stabilizerStations??[]){
      const nx=ty,ny=-tx,half=Math.min(options.webbing??20,24)/2;
      const samples=Array.from({length:17},(_,i)=>{
        const angle=i*Math.PI/8;
        const extension=5+13*Math.sin(angle/2);
        const z=Math.cos(angle)*Math.min(span*.44,21);
        return [-1,1].map(sign=>point(anchor[0]+nx*extension+sign*tx*half,
          anchor[1]+ny*extension+sign*ty*half,z));
      });
      for(let i=1;i<samples.length;i++){
        const [a,b]=samples[i-1],[c,d]=samples[i];
        faces.push({points:[a,b,d,c],light:.74+.22*Math.sin(i/16*Math.PI),webbing:true});
      }
    }
    if(backpack&&!exploded&&Number(options.packSidePockets)>0){
      const pocketCount=Number(options.packSidePockets);
      const sideX=(y,side)=>{
        const hits=outline.flatMap(([x0,y0],i)=>{
          const [x1,y1]=outline[(i+1)%outline.length];
          return (y0>y)===(y1>y)?[]:[x0+(x1-x0)*(y-y0)/(y1-y0)];
        });
        return side<0?Math.min(...hits):Math.max(...hits);
      };
      for(const side of pocketCount>1?[-1,1]:[-1]){
        const levels=Array.from({length:7},(_,i)=>{
          const t=i/6,y=minY+height*(.63+.26*t);
          const foot=Math.sin(Math.PI*(.14+.86*t));
          const x=sideX(y,side);
          return Array.from({length:11},(_,k)=>{
            const u=k/10,z=(u-.5)*span*.82;
            const bulge=Math.sin(Math.PI*u)*Math.min(23,span*.18)*foot;
            return point(x+side*bulge,y+(1-Math.sin(Math.PI*u))*height*.018,z);
          });
        });
        for(let i=1;i<levels.length;i++)for(let k=1;k<levels[i].length;k++){
          const points=[levels[i-1][k-1],levels[i-1][k],levels[i][k],levels[i][k-1]];
          faces.push({points,light:.74+.24*Math.sin(k*Math.PI/11),shellColor:'#343438',meshPocket:true});
        }
        faces.push({points:levels[0],light:1,shellColor:'#19191d',cordWidth:6});
      }
    }
    if(style==='bar'&&!exploded&&(!model.strapPlacement||thumbnail)){
      // Webbing leaves the rear seam, wraps around the handlebar and
      // returns to the rear panel. The front panel carries the zipper.
      const radius=Math.min(14,height*.17);
      const stationY=minY-radius*.68;
      const stationZ=-span/2-radius*.78;
      for(const station of model.mountStations??[.23,.77]){
        const x=minX+width*station;
        const half=Math.min(options.webbing??16,width*.10)/2;
        const route=[[minY+height*.27,-span/2-2],[minY+height*.08,-span/2-3]];
        for(let step=0;step<=14;step++){
          const angle=step*Math.PI*1.65/14;
          route.push([stationY-Math.sin(angle)*radius,stationZ+Math.cos(angle)*radius]);
        }
        route.push([minY+height*.08,-span/2-3]);
        for(let i=1;i<route.length;i++){
          const [y,z]=route[i-1],[ny,nz]=route[i];
          const light=.78+.19*Math.cos(i*.42);
          faces.push({points:[point(x-half,y,z),point(x+half,y,z),point(x+half,ny,nz),point(x-half,ny,nz)],
            light,webbing:true});
        }
      }
    }
    if(barrel&&!exploded&&options.closure!=='snap'){
      const radiusX=width/2,radiusY=height/2;
      const angle=-Math.PI*.095;
      const trackLength=span*.86;
      zipperHardware(trackLength,(t,across,lift)=>{
        const arc=angle+across/Math.max(10,(radiusX+radiusY)/2);
        return point(cx+Math.cos(arc)*(radiusX+lift),cy+Math.sin(arc)*(radiusY+lift),(t-.5)*trackLength);
      },addHardware,{compact:thumbnail,key:thumbnail?null:'main',progress:zipProgress,openingWidth:Math.min(depth*.43,48),interiorDepth:Math.min(depth*.47,57)});
    }
    if(!exploded&&['burrito','fork','pannier'].includes(style)&&(!model.strapPlacement||thumbnail)){
      const cylindrical=barrel;
      const bandWidth=Math.min(23,options.webbing??20);
      for(const station of [.24,.76]){
        const along=(station-.5)*span;
        const y=minY+height*station;
        const cells=Array.from({length:17},(_,i)=>{
          const angle=i*Math.PI/16;
          const arc=Math.sin(angle)*Math.min(22,span*.24);
          const barrelY=-Math.cos(angle)*height*.16;
          const barrelX=cx-width/2*Math.sqrt(1-(barrelY/(height/2))**2)-.8-arc;
          return offset=>cylindrical
            ?point(barrelX,cy+barrelY,along+offset)
            :point(cx+offset,y-Math.cos(angle)*Math.min(16,height*.1),-span/2-1-arc);
        });
        for(let i=1;i<cells.length;i++){
          const start=cells[i-1],end=cells[i];
          addHardware([{points:[start(-bandWidth/2),start(bandWidth/2),end(bandWidth/2),end(-bandWidth/2)],
            light:.78+.20*Math.sin(i/16*Math.PI),webbing:true},
          ...[-.34,.34].map(f=>({points:[start(bandWidth*f),end(bandWidth*f)],
            shellColor:'#837983',cordWidth:.55,light:1}))]);
        }
      }
    }
    if(!thumbnail&&!exploded&&model.strapPlacement){
      for(const {index,point:[x,y],tangent:[tx,ty],webbing} of model.strapAnchors){
        const key='straps:'+index;
        if(onPartMove)partTargets.set(key,{center:[x,y],project:edge=>sidePoint(edge,1)});
        const radius=Math.min(15,Math.max(7,span*.23));
        const root=Math.min(height*.19,20);
        const face=(along,inward,side,lift)=>sidePoint([x+tx*along-ty*inward,y+ty*along+tx*inward],side,lift);
        const rows=[along=>face(along,root,-1,2),along=>face(along,0,-1,2)];
        for(let i=0;i<=16;i++){
          const angle=i*Math.PI/16,extension=2+radius*Math.sin(angle);
          rows.push(along=>point(x+tx*along+ty*extension,y+ty*along-tx*extension,-Math.cos(angle)*(span/2+2)));
        }
        rows.push(along=>face(along,0,1,2),along=>face(along,root,1,2));
        for(let i=1;i<rows.length;i++){
          const a=rows[i-1],b=rows[i],half=webbing/2;
          addHardware([{points:[a(-half),a(half),b(half),b(-half)],light:.8+.16*Math.sin(i*Math.PI/rows.length),webbing:true,partKey:onPartMove?key:null},
            ...[-.34,.34].map(fraction=>({points:[a(webbing*fraction),b(webbing*fraction)],shellColor:'#817681',cordWidth:.65,light:1}))]);
        }
      }
    }
    const sewnAnchors=[];
    if(!exploded&&['frame','top','saddle'].includes(style)&&(!model.strapPlacement||thumbnail)){
      const topMount=style!=='top';
      const edge=topMount?minY:maxY;
      const direction=topMount?1:-1;
      const fitted=options.fittedOutline;
      const edgeAt=x=>{
        const intersections=outline.flatMap(([a,b],i)=>{
          const [c,d]=outline[(i+1)%outline.length];
          return (a>x)===(c>x)?[]:[b+(d-b)*(x-a)/(c-a)];
        });
        return intersections.length?(topMount?Math.min(...intersections):Math.max(...intersections)):edge;
      };
      for(const station of model.mountStations??[.26,.73]){
        const left=style==='frame'&&fitted?fitted[0][0]:minX;
        const right=style==='frame'&&fitted?fitted[1][0]:maxX;
        const x=left+(right-left)*station;
        const y=edgeAt(x);
        const strapWidth=Math.min(options.webbing??16,width*.10);
        const radius=Math.min(15,Math.max(7,span*.23));
        const root=Math.min(height*.19,20);
        sewnAnchors.push({x,y,direction,root,half:strapWidth/2});
        const anchor=(side,offset)=>sidePoint([x+offset,y+direction*root],side,2);
        const shoulder=(side,offset)=>sidePoint([x+offset,y+direction*root*.42],side,3.5);
        const stations=[offset=>anchor(-1,offset),offset=>shoulder(-1,offset)];
        for(let i=0;i<=16;i++){
          const angle=i*Math.PI/16;
          const outward=6+Math.sin(angle)*radius;
          const z=-Math.cos(angle)*(span/2+3.2);
          stations.push(offset=>point(x+offset,y-direction*outward,z));
        }
        stations.push(offset=>shoulder(1,offset),offset=>anchor(1,offset));
        for(let i=1;i<stations.length;i++){
          const before=stations[i-1],after=stations[i],half=strapWidth/2;
          const strip={points:[before(-half),before(half),after(half),after(-half)],light:.77+.19*Math.sin(i/17*Math.PI),webbing:true};
          const stitches=[-.34,.34].map(fraction=>({
            points:[before(strapWidth*fraction),after(strapWidth*fraction)],shellColor:'#817681',cordWidth:.60,light:1
          }));
          const hardware=i===3||i===stations.length-3?{
            points:[after(-half*.78),after(half*.78)],shellColor:options.mountType==='buckle'?'#96939a':'#716773',
            cordWidth:options.mountType==='buckle'?2.7:1.1,light:1
          }:null;
          addHardware(hardware?[strip,...stitches,hardware]:[strip,...stitches]);
        }
      }
    }
    for(const face of faces)face.distance=face.points.reduce((sum,p)=>sum+p[2],0)/face.points.length;
    // Slider input renders to WebGL. Commit interactive SVG paths on release.
    const geometryOnly=live&&design.sliding&&view.dataset.renderer==='live';
    const draw=geometryOnly?()=>null:drawSVG;
    if(!geometryOnly)view.replaceChildren();
    const defs=draw('defs',{});
    const gradient=draw('radialGradient',{id:gradientId,cx:yaw<0?'35%':'53%',cy:'24%',r:'85%'},defs);
    const shellGradientId=gradientId+'-shell';
    const shellGradient=draw('linearGradient',{id:shellGradientId,gradientUnits:'userSpaceOnUse',
      x1:185,y1:35,x2:525,y2:350},defs);
    const weaveId=gradientId+'-weave';
    const ballistic=options.material==='ballistic';
    const cordura=options.material==='cordura'||ballistic;
    const weave=draw('pattern',{
      id:weaveId,width:cordura?6:3,height:cordura?6:3,patternUnits:'userSpaceOnUse',
      patternTransform:ballistic?'rotate(36) scale(.95)':cordura?'rotate(7) scale(.72)':'rotate(18)'
    },defs);
    if(cordura){
      // Alternate raised warp and weft bundles with a darker interstice.
      draw('rect',{width:6,height:6,fill:'#08090a','fill-opacity':.12},weave);
      for(const [x,y,horizontal] of [[0,0,true],[3,0,false],[0,3,false],[3,3,true]]){
        const bundle=draw('g',{transform:`translate(${x} ${y}) ${horizontal?'':'rotate(90 1.5 1.5)'}`},weave);
        draw('rect',{x:.06,y:.47,width:2.84,height:2.05,rx:.65,fill:'#07080a','fill-opacity':.26},bundle);
        draw('rect',{x:.12,y:.31,width:2.68,height:1.8,rx:.66,fill:'#e9f4e9','fill-opacity':.14},bundle);
        draw('path',{d:'M.35 .76h2.1M.5 1.14h1.97',stroke:'#fff','stroke-opacity':.22,'stroke-width':.18},bundle);
        draw('path',{d:'M.39 1.68h2.05',stroke:'#050608','stroke-opacity':.42,'stroke-width':.31},bundle);
      }
    }else if(options.material==='ecopak'){
      draw('path',{d:'M-2 -2L5 5M-2 5L5 -2',stroke:'#fff','stroke-opacity':.17,'stroke-width':.28},weave);
    }else{
      draw('path',{d:options.material==='ripstop'?'M0 0H3M0 0V3':'M0 1h1.6M1.5 2.5H3',
        stroke:'#fff','stroke-opacity':backpack?.07:.16,'stroke-width':backpack?.24:.35},weave);
    }
    const channels=color.match(/[0-9a-f]{2}/ig).map(channel=>parseInt(channel,16));
    const [shadow,highlight,mid]=fabricStops[options.material]??fabricStops.cordura;
    [highlight,1.02,mid,shadow].forEach((light,index)=>{
      const shade=channels.map(value=>Math.min(255,Math.round(value*light))).join(',');
      draw('stop',{offset:[.03,.36,.72,1][index],'stop-color':'rgb('+shade+')'},gradient);
    });
    const fabricShade=(factor)=>'rgb('+channels.map(value=>Math.min(255,Math.round(value*factor))).join(',')+')';
    for(const [offset,value] of [[0,1.18],[.34,1.02],[.72,.82],[1,.60]]){
      draw('stop',{offset,'stop-color':fabricShade(value)},shellGradient);
    }
    const stage=draw('g',{transform:`translate(${offset[0]} ${offset[1]}) scale(${zoom})`});
    if(!thumbnail&&!studio){
      const grid=draw('g',{'pointer-events':'none',fill:'none','stroke-width':.65},stage);
      const step=Math.max(25,Math.round(Math.max(width,height,span)/400)*25);
      const halfLines=20;
      const extent=step*halfLines;
      const floor=maxY+Math.max(16,height*.06);
      let path='';
      for(let i=-halfLines;i<=halfLines;i++){
        const at=i*step;
        const lines=[
          [point(cx+at,floor,-extent),point(cx+at,floor,extent)],
          [point(cx-extent,floor,at),point(cx+extent,floor,at)],
        ];
        for(const [a,b] of lines)path+=`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
      }
      const fade=globalThis.locklugFloorGrid.fade(350,177,700,354);
      const id=gradientId+'-grid-fade';
      const gradient=draw('radialGradient',{id,gradientUnits:'userSpaceOnUse',
        cx:(fade.x-offset[0])/zoom,cy:(fade.y-offset[1])/zoom,r:fade.radius/zoom},defs);
      for(const [position,opacity] of fade.stops){
        draw('stop',{offset:position,'stop-color':'rgb('+globalThis.locklugFloorGrid.studioTint+')',
          'stop-opacity':opacity},gradient);
      }
      draw('path',{d:path,stroke:'url(#'+id+')', 'vector-effect':'non-scaling-stroke'},grid);
    }
    if(!thumbnail&&!exploded){
      const shadowId=gradientId+'-floor';
      const shadow=draw('radialGradient',{id:shadowId},defs);
      draw('stop',{offset:0,'stop-color':'#080a0b','stop-opacity':.55},shadow);
      draw('stop',{offset:.48,'stop-color':'#080a0b','stop-opacity':.26},shadow);
      draw('stop',{offset:1,'stop-color':'#080a0b','stop-opacity':0},shadow);
      const projected=rings.flat(),bottom=Math.max(...projected.map(([,y])=>y));
      const extent=Math.max(...projected.map(([x])=>x))-Math.min(...projected.map(([x])=>x));
      draw('ellipse',{cx:350,cy:bottom+12,rx:extent*.57,ry:Math.max(12,extent*.085),
        fill:'url(#'+shadowId+')','pointer-events':'none'},stage);
    }
    // Retain the exact projected interaction paths for strap and pocket drags.
    const scene=draw('g',{},stage);
    function badge(bx,by,badgeWidth,badgeHeight,project){
      if(surfaces){
        const corners=[[bx,by],[bx+badgeWidth,by],[bx+badgeWidth,by+badgeHeight],[bx,by+badgeHeight]].map(project);
        if(corners.every(point=>point.length===3)){
          const reverse=corners[1][0]<corners[0][0];
          surface(corners,'#242327','badge',[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>[reverse?1-x:x,y]));
        }
      }
      const [x,y]=project([bx,by]);
      const [u,v]=project([bx+badgeWidth,by]);
      const [a,b]=project([bx,by+badgeHeight]);
      const reverse=u<x;
      const group=draw('g',{transform:`matrix(${(u-x)/badgeWidth} ${(v-y)/badgeWidth} ${(a-x)/badgeHeight} ${(b-y)/badgeHeight} ${x} ${y})`},scene);
      draw('rect',{x:0,y:1,width:badgeWidth,height:badgeHeight,rx:2,fill:'#100f11','fill-opacity':.6},group);
      draw('rect',{width:badgeWidth,height:badgeHeight,rx:2,fill:'#242327',stroke:'#454348','stroke-width':.65},group);
      const label=draw('text',{x:badgeWidth/2,y:badgeHeight*.72,fill:brandedThumbnail?'var(--bag-thumbnail-accent, #cdb6ff)':'#efe9df','font-weight':850,
        'font-size':badgeHeight*(brandedThumbnail ? .82 : .67),'font-family':'system-ui','font-style':'italic','text-anchor':'middle',
        ...(reverse?{transform:`translate(${badgeWidth} 0) scale(-1 1)`}:{})},group);
      if(label)label.textContent='TANO';
    }
    let cavityNumber=0;
    function drawHardware(parts,target=scene){
      for(const {points,shellColor,cordWidth,webbing,light,zipKey,lining,linerShade,partKey} of parts){
        const interaction=zipKey?{'data-zipper':zipKey,cursor:'pointer'}:partKey?{'data-bag-part':partKey,cursor:'grab'}:{};
        if(zipKey&&(['#2e2b32','#514b57','#aca6b2','#9d8773'].includes(shellColor))){
          const [a,b]=points;
          zipperTargets.push({key:zipKey,a,b});
        }
        if(cordWidth)cord(points,cordWidth,shellColor);
        else if(!lining)surface(points,webbing?'#37343a':linerShade?.[0]??shellColor,
          webbing?'webbing':linerShade?'ripstop':'trim');
        const coordinates=points.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(' ');
        if(lining){
          const id=gradientId+'-zipper-cavity-'+cavityNumber++;
          for(let i=1;i<points.length/2;i++)zipperTargets.push({key:zipKey,a:points[i-1],b:points[i]});
          draw('polygon',{points:coordinates},draw('clipPath',{id},defs));
          draw('polygon',{...interaction,points:coordinates,fill:shellColor},target);
          const inside=draw('g',{'clip-path':`url(#${id})`},target);
          drawHardware(lining,inside);
          draw('polygon',{points:coordinates,fill:'none',stroke:'#241e2a','stroke-width':Math.max(.7,scale*1.5),
            'stroke-linejoin':'round','pointer-events':'none'},target);
          continue;
        }
        if(linerShade){
          const id=gradientId+'-lining-shade-'+cavityNumber++;
          const mid=Math.floor(points.length/4);
          const [x1,y1]=points[mid],[x2,y2]=points[points.length-1-mid];
          const g=draw('linearGradient',{id,gradientUnits:'userSpaceOnUse',x1,y1,x2,y2},defs);
          draw('stop',{offset:0,'stop-color':linerShade[0]},g);
          draw('stop',{offset:1,'stop-color':linerShade[1]},g);
          draw('polygon',{...interaction,points:coordinates,fill:`url(#${id})`},target);
          draw('polygon',{...interaction,points:coordinates,fill:`url(#${weaveId})`,opacity:.28},target);
        }else if(cordWidth)draw('polyline',{...interaction,points:coordinates,fill:'none',stroke:shellColor,
          'stroke-width':Math.max(.45,cordWidth*scale),'stroke-linecap':'round','stroke-linejoin':'round'},target);
        else draw('polygon',{...interaction,points:coordinates,fill:webbing?fabricHardwareShade(light):shellColor},target);
      }
    }
    const fabricHardwareShade=light=>'rgb('+[58,54,62].map(c=>Math.round(c*light)).join(',')+')';
    for(const {points,light,cap,index,webbing,shellColor,cordWidth,meshPocket,parts} of faces.sort((a,b)=>a.distance-b.distance)){
      if(parts){if(thumbnail)drawHardware(parts);continue;}
      if(cordWidth)cord(points,cordWidth,shellColor);
      else if(!cap||barrel){
        surface(points,shellColor??(webbing?'#37343a':color),webbing?'webbing':shellColor?'trim':options.material);
      }
      if(live&&!cap)continue;
      const coordinates=points.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(' ');
      if(cordWidth){
        draw('polyline',{points:coordinates,fill:'none',stroke:shellColor,'stroke-width':Math.max(.65,cordWidth*scale),'stroke-linecap':'round','stroke-linejoin':'round'},scene);
        continue;
      }
      const panel=draw('polygon',{points:coordinates,fill:shellColor??(webbing?'#38363a':cap?'url(#'+gradientId+')':'url(#'+shellGradientId+')'),stroke:webbing?'#171619':cap?'#151316':'none',
        'stroke-opacity':cap?.7:1,'stroke-width':cap?2.2:1},scene);
      if(!cap)panel.style.filter='brightness('+(webbing||shellColor?light:.82+light*.22)+')';
      if(meshPocket)draw('polygon',{points:coordinates,fill:'url(#'+weaveId+')',opacity:.85},scene);
      if((!thumbnail&&!cap||brandedThumbnail)&&!webbing&&!meshPocket&&!shellColor){
        draw('polygon',{points:coordinates,fill:'url(#'+weaveId+')',opacity:cordura?.64:.46,'pointer-events':'none'},scene);
      }
      if(cap){
        if(!thumbnail&&!barrel&&!exploded){
          // Shade the entire curved panel in one coordinate system so the mesh rings never show as bands.
          const side=index===0?-1:1;
          let outer=points;
          const capLightId=gradientId+'-panel-light-'+index;
          const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
          const left=Math.min(...xs),top=Math.min(...ys);
          const width=Math.max(1,Math.max(...xs)-left),height=Math.max(1,Math.max(...ys)-top);
          const panelLight=draw('radialGradient',{id:capLightId,gradientUnits:'userSpaceOnUse',
            cx:left+width*.43,cy:top+height*.39,r:Math.max(width,height)*.76},defs);
          const lining=panelOpen;
          for(const [offset,light] of [[0,1.22],[.24,1.12],[.52,.97],[.78,.81],[1,.65]]){
            draw('stop',{offset,'stop-color':lining?(model.lined?(offset<.5?'#a6a8ae':'#61636e'):(offset<.5?'#615b64':'#38343b')):fabricShade(light*(index===0?.89:1))},panelLight);
          }
          const panelFill='url(#'+capLightId+')';
          const stride=backpack?3:2;
          for(const t of [.19,.39,.64,.84,1]){
            const inner=capOutline.map(([x,y])=>sidePoint([x+(cx-x)*t,y+(cy-y)*t],side));
            for(let i=0;i<outer.length;i+=stride){
              const next=i+stride<outer.length?i+stride:0;
              const strip=t===1?[outer[i],outer[next],inner[i]]:[outer[i],outer[next],inner[next],inner[i]];
              const uv=options.artworkURL&&!lining?strip.map(p=>{
                const [x,y]=world(p);
                return [.5+x/width,.5-y/height];
              }):undefined;
              surface(strip,lining?'#72707b':color,lining?'ripstop':options.material,uv);
              draw('polygon',{points:strip.map(point=>point.slice(0,2).join(',')).join(' '),
                fill:panelFill,stroke:panelFill,'stroke-width':.35},scene);
            }
            outer=inner;
          }
        }
        if(!thumbnail&&options.artworkURL&&!panelOpen){
          const z=(index===0?-1:1)*(span/2+spread);
          const [x,y]=point(minX,minY,z);
          const [right,ry]=point(maxX,minY,z),[bottom,by]=point(minX,maxY,z);
          const id=gradientId+'-artwork-'+index;
          draw('polygon',{points:coordinates},draw('clipPath',{id},defs));
          const layer=draw('g',{'clip-path':`url(#${id})`,'pointer-events':'none'},scene);
          draw('image',{href:options.artworkURL,width,height,preserveAspectRatio:'xMidYMid slice',
            transform:`matrix(${(right-x)/width} ${(ry-y)/width} ${(bottom-x)/height} ${(by-y)/height} ${x} ${y})`},layer);
        }
        const center=points.reduce(([x,y],p)=>[x+p[0]/points.length,y+p[1]/points.length],[0,0]);
        const seam=points.map(([x,y])=>[x*.965+center[0]*.035,y*.965+center[1]*.035].join(',')).join(' ');

        const side=index===0?-1:1;
        if(surfaces){
          const edge=capOutline.map(p=>sidePoint(p,side,1));
          cord([...edge,edge[0]],1.45,'#242026');
          for(const [i,p] of edge.entries()){
            const q=edge[(i+1)%edge.length];
            const a=world(p),b=world(q),length=Math.hypot(...b.map((n,j)=>n-a[j]));
            const raised=([x,y])=>sidePoint(insetEdge([x,y],1.3),side,1.4);
            const start=raised(capOutline[i]),end=raised(capOutline[(i+1)%edge.length]);
            for(let d=0;d+1.6<length;d+=4.5){
              const at=n=>start.map((v,j)=>v+(end[j]-v)*n/length);
              cord([at(d),at(d+1.6)],.48,'#bdb1a1');
            }
          }
        }
        if(!thumbnail){
          draw('polygon',{points:coordinates,fill:'url(#'+weaveId+')','pointer-events':'none'},scene);
        }
        if(!thumbnail){
          draw('polygon',{points:coordinates,fill:'none',stroke:'#131216','stroke-opacity':.88,
            'stroke-width':Math.max(1.1,scale*2.8),'stroke-linejoin':'round'},scene);
          draw('polygon',{points:coordinates,fill:'none',stroke:fabricShade(.79),'stroke-opacity':.8,
            'stroke-width':Math.max(.5,scale*.9),'stroke-linejoin':'round'},scene);
        }
        draw('polygon',{points:seam,fill:'none',stroke:'#161416','stroke-opacity':.65,
          'stroke-width':Math.max(1,scale*2.2)},scene);
        draw('polygon',{points:seam,fill:'none',stroke:'#ded4c6','stroke-opacity':.68,
          'stroke-width':Math.max(.55,scale*.8),'stroke-dasharray':`${Math.max(1,scale*2.1)} ${Math.max(1,scale*2.7)}`},scene);
        const detail=(coordinates,stroke,weight,dash)=>{
          const points=coordinates.map(edge=>sidePoint(edge,side,1).slice(0,2).join(',')).join(' ');
          draw('polyline',{points,fill:'none',stroke,'stroke-width':Math.max(.65,weight*scale),
            'stroke-linecap':'round',...(dash?{'stroke-dasharray':dash}:{})},scene);
        };
        for(const {x,y,direction,root,half} of sewnAnchors){
          const first=y+direction*root*.40,last=y+direction*(root+4);
          const corners=[[x-half,first],[x+half,first],[x+half,last],[x-half,last]];
          const outline=globalThis.locklugBagSeamCorners(corners).flat();
          const project=(edge)=>sidePoint(edge,side,3.6).slice(0,2).join(',');
          draw('polygon',{points:outline.map(project).join(' '),fill:'#3b3640',stroke:'#27232c','stroke-width':.65},scene);
          const stitchPath=[[x-half*.74,first+direction*2],[x+half*.74,first+direction*2],
            [x+half*.74,last-direction*2],[x-half*.74,last-direction*2],[x-half*.74,first+direction*2]];
          draw('polyline',{points:stitchPath.map(project).join(' '),fill:'none',stroke:'#827986',
            'stroke-width':Math.max(.45,scale*.62),'stroke-dasharray':'1.5 1.6'},scene);
        }
        if(wrapZip&&index===1&&!exploded){
          const route=model.zipperPath.map(edge=>insetEdge(edge,seamRoll+2));
          {
            const lengths=[0];
            for(let i=1;i<route.length;i++){
              lengths.push(lengths.at(-1)+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]));
            }
            const length=lengths.at(-1);
            zipperHardware(length,(t,across,lift)=>{
              const distance=t*length;
              const cursor=lengths.findIndex(at=>at>=distance);
              const end=cursor<0?route.length-1:Math.max(1,cursor);
              const [x,y]=route[end-1],[u,v]=route[end];
              const span=lengths[end]-lengths[end-1]||1;
              const step=(distance-lengths[end-1])/span;
              return sidePoint([x+(u-x)*step-(v-y)*across/span,
                y+(v-y)*step+(u-x)*across/span],side,lift);
            },drawHardware,{slider:.17,compact:true,key:thumbnail?null:'main',progress:zipProgress,openingWidth:panelOpen?4:12,lined:model.lined});
          }
          if(panelOpen){
            const rim=model.zipperPath.map(edge=>point(...edge,packDepth(...edge,1)-seamRoll).slice(0,2).join(',')).join(' ');
            draw('polyline',{points:rim,fill:'none',stroke:'#25232b','stroke-width':Math.max(2,scale*9)},scene);
            draw('polyline',{points:rim,fill:'none',stroke:'#bcb7b1','stroke-width':Math.max(.65,scale*2),
              'stroke-dasharray':'1 2'},scene);
          }
        }
        if(backpack&&index===1&&!exploded){
          const seamPath=outline.map(([x,y])=>[cx+(x-cx)*.89,cy+(y-cy)*.87]);
          const baseY=maxY-height*.14;
          const bottom=seamPath.filter(([,y])=>y>=baseY);
          if(bottom.length>2){
            const coords=bottom.map(edge=>sidePoint(edge,side,.5).slice(0,2).join(',')).join(' ');
            draw('polygon',{points:coords,fill:'#25252a','fill-opacity':.75,stroke:'#17171a',
              'stroke-opacity':.5,'stroke-width':1.1},scene);
          }

        }
        if(!barrel&&(style!=='bar'||index===1)){
          const route=sideZip;
          const left=route?.left??minX+width*.19,right=route?.right??maxX-width*.19;
          const zipY=route?.y??minY+height*.25;
           if(options.closure!=='snap'&&!topAccess&&!wrapZip&&index===1){
            zipperHardware(right-left,(t,across,lift)=>sidePoint(
              [left+(right-left)*t,zipY-across-(route?0:Math.sin(t*Math.PI)*height*.015)],side,lift
            ),drawHardware,{shield:options.zipShield==='none'?0:model.frameZipper?Math.min(8,model.frameZipper.shield*.7):options.zipShield==='flap'?7:0,
              shieldColor:fabricShade(.77),compact:thumbnail,key:thumbnail?null:'main',progress:zipProgress,
              openingWidth:Math.min(height*.24,40),interiorDepth:Math.min(span*.68,46)});
          }else if(options.closure==='snap'&&!topAccess){
            for(const x of [left,right])detail([[x,zipY],[x,zipY+.1]],'#c6b798',5);
          }
          if((!thumbnail||brandedThumbnail)&&!panelOpen&&!model.messengerCover&&(!backpack||index===1)){
            badge(panelBadgeX,panelBadgeY,badgeWidth,badgeHeight,edge=>sidePoint(edge,side,2));
          }
          if(!thumbnail&&!panelOpen&&index===1&&model.pockets?.length){
            const keepClear=[[panelBadgeX,panelBadgeY,badgeWidth,badgeHeight]];
            if(model.frameZipper){
              const {left,right,y}=model.frameZipper;
              keepClear.push([left,y-8,right-left,17]);
            }
            const columns=Math.min(3,model.pockets.length);
            for(const [i,pocket] of model.pockets.entries()){
              const pw=pocket.x!=null?pocket.width:Math.min(pocket.width,width*.77/columns);
              const ph=pocket.y!=null?pocket.height:Math.min(pocket.height,height*.28);
              let x=pocket.x??(style==='frame'&&columns===1?cx-pw/2:cx-width*.36+(i%columns)*width*.72/columns);
              let y=pocket.y??(minY+height*(.47+Math.floor(i/columns)*.24));
              if(style==='frame'&&pocket.x==null){
                const placement=fitFramePocket(capOutline,pw,ph,x,y,keepClear);
                if(!placement)continue;
                [x,y]=placement;
                keepClear.push([x,y,pw,ph]);
              }
              const depth=exploded?0:pocket.depth??0;
              const shape=globalThis.locklugBagSeamCorners([[x,y],[x+pw,y],[x+pw,y+ph],[x,y+ph]]).flat();
              const pocketLift=([px,py])=>1+depth*(.24+.76*Math.sin(Math.PI*Math.max(0,Math.min(1,(px-x)/pw))))*
                (.45+.55*Math.sin(Math.PI*Math.max(0,Math.min(1,(py-y)/ph))));
              const key='pockets:'+(pocket.index??i);
              const canMove=onPartMove&&!exploded&&pocket.x!=null;
              const layer=canMove?draw('g',{'data-bag-part':key,cursor:'grab'},scene):scene;
              if(canMove)partTargets.set(key,{center:[x+pw/2,y+ph/2],project:edge=>sidePoint(edge,side,pocketLift(edge))});
              const shellPoints=(lift)=>shape.map(edge=>sidePoint(edge,side,lift));
              const base3D=shellPoints(0),base=base3D.map(p=>p.slice(0,2));
              const inset=shape.map(([px,py])=>[px*.95+(x+pw/2)*.05,py*.96+(y+ph/2)*.04]);
              const outer3D=inset.map(edge=>sidePoint(edge,side,pocketLift(edge)));
              const outer=outer3D.map(p=>p.slice(0,2));
              surface(outer3D);
              cord([...outer3D,outer3D[0]],1.2,'#302d35');
              if(depth>0){
                const shadow=shape.map(edge=>sidePoint(edge,side,0))
                  .map(([x,y])=>[x,y+Math.min(3,depth*scale*.22)].join(','));
                draw('polygon',{points:shadow.join(' '),fill:'#141218','fill-opacity':.27,
                  stroke:'#141218','stroke-opacity':.16,'stroke-width':2.1},layer);
              }
              draw('polygon',{points:base.join(' '),fill:'#1b181d','fill-opacity':.38,stroke:'#17151a','stroke-width':1.7},layer);
              for(let k=0;k<shape.length;k++){
                const next=(k+1)%shape.length;
                surface([base3D[k],base3D[next],outer3D[next],outer3D[k]]);
                draw('polygon',{points:[base[k],base[next],outer[next],outer[k]].join(' '),fill:color,
                  opacity:.92},layer);
              }
              draw('polygon',{points:outer.join(' '),fill:'url(#'+gradientId+')',stroke:'#302d35',
                'stroke-width':.75},layer);
              draw('polygon',{points:outer.join(' '),fill:'url(#'+weaveId+')'},layer);
              if(options.pocketClosure==='zip'){
                zipperHardware(Math.max(0,pw-12),(t,across,lift)=>{
                  const edge=[x+6+(pw-12)*t,y+Math.max(5,ph*.19)-across*.48];
                  return sidePoint(edge,side,pocketLift(edge)+lift);
                },parts=>drawHardware(parts,layer),{compact:true,key:'pocket-'+i,progress:zippers.get('pocket-'+i)?.value??0,
                  openingWidth:Math.min(ph*.28,19),interiorDepth:Math.max(4,depth*.76)});
              }else{
                const binding=Array.from({length:25},(_,j)=>{
                  const edge=[x+3+(pw-6)*j/24,y+4];
                  return sidePoint(edge,side,pocketLift(edge)+1);
                });
                cord(binding,4,'#222024');
                const lip=[[x+3,y+4],[x+pw-3,y+4]].map(edge=>sidePoint(edge,side,pocketLift(edge)+1).slice(0,2));
                draw('polyline',{points:lip.join(' '),fill:'none',stroke:'#222024','stroke-width':Math.max(2,scale*4)},layer);
                if(options.pocketClosure==='snap'){
                  const edge=[x+pw/2,y+Math.min(ph*.32,12)];
                  const [snapX,snapY]=sidePoint(edge,side,pocketLift(edge)+1.5);
                  draw('circle',{cx:snapX,cy:snapY,r:Math.max(1.3,scale*2),fill:'#91828a',
                    stroke:'#29252d','stroke-width':.7},layer);
                }
              }
            }
          }
          if(!thumbnail&&!exploded&&!panelOpen&&backpack&&index===0){
            const spacing=width*(options.shoulderPadSpacing??38)/200;
            const pad=Math.min(options.shoulderPadWidth??56,width*.25);
            const padDepth=6+(Number(options.padding)||0);
            const meshColor='#29292d';
            for(const sign of [-1,1]){
              const x=cx+sign*width*.24,y=minY+height*.2;
              const padOutline=[[x-width*.12,y],[x+width*.12,y],[x+width*.16,y+height*.48],
                [x+width*.11,y+height*.59],[x-width*.11,y+height*.59],[x-width*.16,y+height*.48]];
              const padPoints=globalThis.locklugBagSeamCorners(padOutline).flat()
                .map(edge=>sidePoint(edge,side,padDepth*.6).slice(0,2));
              draw('polygon',{points:padPoints.join(' '),fill:meshColor,stroke:'#19191b','stroke-width':1.4},scene);
              draw('polygon',{points:padPoints.join(' '),fill:'url(#'+weaveId+')'},scene);
            }
            const messenger=options.packStyle==='messenger';
            const routes=messenger?[[-1,1]]:[[-1,-1],[1,1]];
            const routePoints=[];
            for(const [from,to] of routes){
              const stations=Array.from({length:29},(_,i)=>{
                const t=i/28,bow=Math.sin(Math.PI*t);
                const webbingWidth=Math.min(25,options.webbing??20);
                const upper=Math.min(1,t/.62),taper=Math.max(0,Math.min(1,(t-.49)/.19));
                const x=cx+(from*.78+(to*1.05-from*.78)*t)*spacing+to*width*.10*Math.sin(upper*Math.PI);
                const y=minY+height*(.10+t*.70);
                const z=-1+(bow**1.45)*(backpack?53+padDepth:32);
                const cushion=pad*(.69+.31*Math.sin(upper*Math.PI));
                const strapWidth=cushion+(webbingWidth-cushion)*taper;
                return {x,y,z,strapWidth,thickness:1.6+(7+padDepth*.28)*(1-taper)};
              
              });
              routePoints.push(stations);
              const section=(station,index)=>{
                const previous=stations[Math.max(0,index-1)],next=stations[Math.min(stations.length-1,index+1)];
                const dx=next.x-previous.x,dy=next.y-previous.y,length=Math.hypot(dx,dy);
                return Array.from({length:10},(_,k)=>{
                  const angle=2*Math.PI*k/10;
                  const across=Math.cos(angle)*station.strapWidth/2;
                  const lift=Math.sin(angle)*station.thickness/2;
                  return sidePoint([station.x+dy/length*across,station.y-dx/length*across],side,station.z+lift);
                });
              };
              const rings=stations.map(section);
              for(const station of [stations[0],stations.at(-1)]){
                const {x,y,strapWidth}=station;
                const anchorWidth=strapWidth/2+6;
                const anchor=globalThis.locklugBagSeamCorners([
                  [x-anchorWidth,y-10],[x+anchorWidth,y-10],[x+anchorWidth,y+13],[x-anchorWidth,y+13]
                ]).flat();
                const patch=anchor.map(edge=>sidePoint(edge,side,1.4).slice(0,2).join(',')).join(' ');
                draw('polygon',{points:patch,fill:'#2b2930',stroke:'#858087','stroke-opacity':.65,
                  'stroke-width':.85,'stroke-dasharray':'2 2'},scene);
              }
              const strapFaces=[];
              for(let i=1;i<rings.length;i++)for(let k=0;k<10;k++){
                const next=(k+1)%10;
                const points=[rings[i-1][k],rings[i-1][next],rings[i][next],rings[i][k]];
                strapFaces.push({points,depth:points.reduce((sum,p)=>sum+p[2],0)/4,
                  light:.69+.29*Math.max(0,Math.sin((k+.5)*Math.PI/5))});
              }
              strapFaces.sort((a,b)=>a.depth-b.depth);
              for(const {points} of strapFaces)surface(points,'#39363e','webbing');
              for(const {points,light} of strapFaces)draw('polygon',{
                points:points.map(p=>p.slice(0,2).join(',')).join(' '),
                fill:`rgb(${[62,60,65].map(value=>Math.round(value*light)).join(',')})`},scene);
              for(const edge of [1,4]){
                const stitched=rings.slice(2,19).map(ring=>ring[edge].slice(0,2).join(','));
                draw('polyline',{points:stitched.join(' '),fill:'none',stroke:'#87828a','stroke-opacity':.68,
                  'stroke-width':Math.max(.65,scale),'stroke-dasharray':'2 2.7'},scene);
              }
              const {x,y,z,strapWidth}=stations[20];
              const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([dx,dy])=>
                sidePoint([x+dx*(strapWidth/2+3),y+dy*7],side,z+2).slice(0,2));
              draw('polygon',{points:corners.join(' '),fill:'#18171a',stroke:'#6b676e','stroke-width':1.4},scene);
              for(const dy of [-3,3]){
                const bar=[-1,1].map(sign=>sidePoint([x+sign*(strapWidth*.44),y+dy],side,z+4).slice(0,2));
                draw('polyline',{points:bar.join(' '),fill:'none',stroke:'#827d82','stroke-width':1.3},scene);
              }
            }
            if(options.packSternum==='sternum'&&routePoints.length===2){
              const endpoints=routePoints.map(route=>route[11]);
              const line=endpoints.map(({x,y,z})=>sidePoint([x,y],side,z+3).slice(0,2));
              draw('polyline',{points:line.join(' '),fill:'none',stroke:'#242329','stroke-width':Math.max(3,scale*13)},scene);
              const [x,y]=line[0].map((value,i)=>(value+line[1][i])/2);
              draw('rect',{x:x-5,y:y-3,width:10,height:6,rx:1,fill:'#4d4a50',stroke:'#151518','stroke-width':1},scene);
            }
          }
          if(['fork','pannier'].includes(style)&&!model.pockets?.length){
            const y=minY+height*.55;
            detail([[left,y],[right,y],[right,y+height*.22],[left,y+height*.22],[left,y]],'#c9b5a3',.95,'3 2');
          }
        }else if(barrel&&!exploded){
          if(!thumbnail||brandedThumbnail){
            const badgeWidth=Math.min(brandedThumbnail?70:33,width*.48),badgeHeight=Math.min(brandedThumbnail?24:11,height*.26);
            badge(cx-badgeWidth/2,cy-badgeHeight/2,badgeWidth,badgeHeight,edge=>sidePoint(edge,side,1.5));
          }

        }
        if(index===1&&model.messengerCover&&!exploded&&!opening){
          const cover=model.messengerCover,half=Math.min(cover.width/2,width*.47);
          const topY=minY+height*.015,bottomY=minY+cover.drop;
          const flap=[[cx-half,topY],[cx+half,topY],[cx+half,bottomY-12],
            [cx+half-13,bottomY],[cx-half+13,bottomY],[cx-half,bottomY-12]];
          const lift=options.pockets?Math.max(5,Number(options.pocketDepth)||0)*.72:5;
          const project=edge=>sidePoint(edge,side,lift).slice(0,2);
          const coverShape=globalThis.locklugBagSeamCorners(flap).flat();
          const coverLift=surfaces?lift+Math.max(5,Number(options.pocketDepth)||0):lift;
          const coverPoint=(edge,extra=0)=>sidePoint(edge,side,coverLift+extra);
          if(surfaces){
            let previous=coverShape.map(edge=>coverPoint(edge));
            const centerY=(topY+bottomY)/2;
            for(const t of [.25,.5,.75,1]){
              const ring=coverShape.map(([x,y])=>coverPoint([x+(cx-x)*t,y+(centerY-y)*t]));
              for(const [i,p] of previous.entries()){
                const next=(i+1)%previous.length;
                surface(t===1?[p,previous[next],ring[i]]:[p,previous[next],ring[next],ring[i]]);
              }
              previous=ring;
            }
            const hem=coverShape.map(edge=>coverPoint(edge,.6));
            cord([...hem,hem[0]],1.4,'#27242a');
          }
          const coverPoints=coverShape.map(project);
          draw('polygon',{points:coverPoints.join(' '),fill:'url(#'+gradientId+')',stroke:'#201e22','stroke-width':2},scene);
          draw('polygon',{points:coverPoints.join(' '),fill:'url(#'+weaveId+')'},scene);
          if(!thumbnail){
            const badgeWidth=Math.min(40,half*.68),badgeHeight=Math.min(12,(bottomY-topY)*.2);
            badge(cx-badgeWidth/2,bottomY-badgeHeight-12,badgeWidth,badgeHeight,edge=>coverPoint(edge,.8));
          }
          const bridge=[[cx-half,topY],[cx+half,topY]];
          surface([...bridge.map(edge=>sidePoint(edge,-1,1)),...bridge.slice().reverse().map(edge=>coverPoint(edge))]);
          const topPoints=[...bridge.map(edge=>sidePoint(edge,-1,1).slice(0,2)),...bridge.slice().reverse().map(project)];
          draw('polygon',{points:topPoints.join(' '),fill:color,stroke:'#25242a','stroke-width':1.3},scene);
          const line=(a,b,stroke,weight)=>{
            cord([coverPoint(a,1),coverPoint(b,1)],weight,stroke);
            draw('polyline',{points:[project(a),project(b)].join(' '),
              fill:'none',stroke,'stroke-width':Math.max(1,weight*scale),'stroke-linecap':'round'},scene);
          };
          for(const t of cover.buckles){
            const x=cx+(t-.5)*cover.width,y=bottomY-3;
            line([x,bottomY-34],[x,minY+cover.anchorY],'#28262b',18);
            line([x,y-10],[x,y+9],'#111114',24);
            line([x-7,y],[x+7,y],'#777379',1.6);
            line([x-9,y-5],[x-9,y+5],'#454348',2);
            line([x+9,y-5],[x+9,y+5],'#454348',2);
          }
        }
        const piece=sidePieces[index];
        if(exploded&&piece&&!barrel){
          const mirror=piece.label.endsWith('Right side');
          const mirrorAxis=options.width;
          for(const mark of piece.marks){
            const marks=mark.map(([x,y])=>sidePoint(insetEdge([mirror?mirrorAxis-x:x,y],seamRoll),side,1).slice(0,2).join(','));
            draw('polyline',{points:marks.join(' '),fill:'none',stroke:'#ffe0a6','stroke-width':1.3},scene);
          }
        }
        if(exploded){
          const label=piece?[piece.id,piece.label].filter(Boolean).join(' · '):(index===0?'Near panel':'Far panel');
          draw('text',{x:center[0],y:center[1],'text-anchor':'middle',fill:'#fff',
            stroke:'#231b30','stroke-width':3,'paint-order':'stroke','font-size':15,'font-weight':700},scene).textContent=label;
        }
      }
    }
    if(surfaces){
      for(const {parts} of faces){
        for(const part of parts??[]){
          if(part.cordWidth)cord(part.points,part.cordWidth,part.shellColor);
          else if(!part.lining)surface(part.points,part.webbing?'#37343a':part.linerShade?.[0]??part.shellColor,
            part.webbing?'webbing':'trim');
          for(const liner of part.lining??[])surface(liner.points,liner.linerShade?.[0]??liner.shellColor,'ripstop');
        }
      }
      if(studio)studio.camera={yaw:-yaw,pitch,zoom:1};
    }
    if(!thumbnail&&!(live&&design.sliding)){
      const trim=faces.filter(face=>face.parts).flatMap(face=>face.parts);
      if(trim.length){
        const shellDepth=faces.filter(face=>!face.parts&&!face.cordWidth&&!face.cap).map(face=>face.points);
        for(const [index,panel] of panels.entries()){
          const side=index===0?-1:1;
          let outer=panel;
          for(const t of [.19,.39,.64,.84,1]){
            const inner=capOutline.map(([x,y])=>sidePoint([x+(cx-x)*t,y+(cy-y)*t],side));
            for(let i=0;i<outer.length;i++){
              const next=(i+1)%outer.length;
              shellDepth.push(t===1?[outer[i],outer[next],inner[i]]:[outer[i],outer[next],inner[next],inner[i]]);
            }
            outer=inner;
          }
        }
        const visible=hardwareVisibility(shellDepth,trim,scale,zoom);
        if(visible){
          const id=gradientId+'-hardware-visibility';
          draw('path',{d:visible},draw('clipPath',{id},defs));
          drawHardware(trim,draw('g',{'clip-path':`url(#${id})`},scene));
        }
      }
    }
    if(!thumbnail&&!live)view.dataset.renderer='svg';
    if(live){
      try{
        product??={design,pose,model:bagModel(surfaces,options.artworkURL?photo:null)};
        if(drawLive()){
          scene?.setAttribute('opacity',0);
          view.dataset.renderer='live';
        }else{
          view.dataset.renderer='svg';
          if(gpu.lost)render();
        }
      }catch(error){
        console.warn('Live bag preview unavailable',error);
        gpu.dispose();
        gpu=null;
        render();
      }
    }
    const dimensions=[
      [barrel?'End cap':'Profile width',width],
      ['Height',height],
      [barrel?'Barrel length':'Depth',span],
    ];
    if(!barrel){
      const edges=outline.map(([x,y],i)=>{
        const [tx,ty]=outline[(i+1)%outline.length];
        return {dx:tx-x,dy:ty-y,length:Math.hypot(tx-x,ty-y)};
      }).filter(({dx,dy})=>Math.abs(dx)>1&&Math.abs(dy)>1);
      const edge=edges.sort((a,b)=>b.length-a.length)[0];
      if(edge)dimensions.push(['Diagonal seam',Math.atan2(Math.abs(edge.dy),Math.abs(edge.dx))*180/Math.PI,'°']);
    }
    if(studio||thumbnail||!showDimensions)return;
    if(!exploded&&zoom===1){
      const z=span/2;
      const guides=[
        [point(minX,maxY,z),point(maxX,maxY,z),[0,16],width],
        [point(maxX,minY,z),point(maxX,maxY,z),[18,0],height],
        [point(minX,minY,-z),point(minX,minY,z),[0,-15],span],
      ];
      for(const [[ax,ay],[bx,by],[dx,dy],value] of guides){
        if(Math.hypot(bx-ax,by-ay)<30)continue;
        const stroke='#d0baff';
        draw('path',{d:`M ${ax} ${ay} l ${dx} ${dy} L ${bx+dx} ${by+dy} L ${bx} ${by}`,
          fill:'none',stroke,'stroke-width':1},stage);
        draw('text',{x:(ax+bx)/2+dx,y:(ay+by)/2+dy-5,'text-anchor':'middle',
          fill:stroke,stroke:'#171b17','stroke-width':3,'paint-order':'stroke','font-size':13},stage).textContent=
          Number(value.toFixed(1))+' mm';
      }
    }
    dimensions.forEach(([label,value,unit=' mm'],i)=>{
      const x=(i+.5)*700/dimensions.length;
      draw('text',{x,y:348,'text-anchor':'middle',fill:'#c0c9bb','font-size':14}).textContent=label;
      draw('text',{x,y:374,'text-anchor':'middle',fill:'#f2f3ed','font-size':20,'font-weight':700}).textContent=
        Number(value.toFixed(1))+unit;
    });
  }
  const rotate=(x,y)=>{yaw+=x;pitch=Math.max(-1.35,Math.min(1.35,pitch+y));requestCameraRender();};
  let openingFrame=null,autoFrame=null;
  function setAutoOrbit(active){
    if(autoFrame!==null)cancelAnimationFrame(autoFrame);
    autoFrame=null;
    if(active&&!thumbnail){
      stopOpening();
      if(Math.abs(pitch)>1.1)pitch=cameras.orbit[1];
      let previous=performance.now();
      const turn=now=>{
        const elapsed=now-previous;
        if(gpu||elapsed>=32){
          yaw=(yaw+Math.min(elapsed,50)*.00038)%(2*Math.PI);
          previous=now;
          render();
        }
        autoFrame=requestAnimationFrame(turn);
      };
      autoFrame=requestAnimationFrame(turn);
    }
    onAutoOrbit?.(autoFrame!==null);
  }
  function stopOpening(){
    if(openingFrame===null)return;
    cancelAnimationFrame(openingFrame);
    openingFrame=null;
  }
  function orbitView(){
    if(design?.options.style==='backpack')return [-.59,.20];
    const options=design?.options;
    return options&&options.access!=='side'&&!['frame','burrito'].includes(options.style)
      ?[-.38,-.27]:cameras.orbit;
  }
  function openWithOrbit(){
    if(thumbnail||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const [targetYaw,targetPitch]=orbitView();
    const start=performance.now();
    const step=now=>{
      const progress=Math.min(1,(now-start)/1350);
      const remaining=(1-progress)**3;
      yaw=targetYaw-1.12*remaining;
      pitch=targetPitch+.15*remaining;
      render();
      openingFrame=progress<1?requestAnimationFrame(step):null;
    };
    step(start);
  }
  const pointers=new Map();
  const center=[350,177];
  const zoomBy=(factor,anchor=center,panX=0,panY=0)=>{
    stopOpening();
    const next=Math.max(.55,Math.min(5,zoom*factor));
    if(next===zoom&&!panX&&!panY)return;
    const ratio=next/zoom;
    // Zoom about the old cursor or pinch midpoint, then follow its movement.
    // Bound travel relative to the zoomed center so a pan never snaps back
    // to the unzoomed limits when inspecting a detail.
    const box=view.viewBox.baseVal;
    offset=anchor.map((value,i)=>{
      const change=i?panY:panX;
      const position=value+(offset[i]-value)*ratio;
      if(!change)return position;
      const origin=(1-next)*center[i];
      const limit=(i?box.height:box.width)*.8*Math.max(1,next);
      return Math.max(origin-limit,Math.min(origin+limit,position+change));
    });
    zoom=next;
    requestCameraRender();
  };
  function panByPixels(dx,dy){
    // Convert a displacement, ignoring the SVG's position and letterboxing.
    const matrix=view.getScreenCTM()?.inverse();
    if(matrix)zoomBy(1,center,matrix.a*dx+matrix.c*dy,matrix.b*dx+matrix.d*dy);
  }
  const location=(x,y)=>{
    const matrix=view.getScreenCTM();
    if(!matrix)return [350,177];
    const p=new DOMPoint(x,y).matrixTransform(matrix.inverse());
    return [p.x,p.y];
  };
  function zipperAt(event){
    const direct=event.target.closest('[data-zipper]')?.getAttribute('data-zipper');
    if(direct)return direct;
    const p=location(event.clientX,event.clientY).map((value,i)=>(value-offset[i])/zoom);
    let nearest,limit=9/Math.sqrt(zoom);
    for(const {key,a,b} of zipperTargets){
      const dx=b[0]-a[0],dy=b[1]-a[1];
      const x=p[0]-a[0],y=p[1]-a[1];
      const t=Math.max(0,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy||1)));
      const distance=Math.hypot(x-dx*t,y-dy*t);
      if(distance<limit){nearest=key;limit=distance;}
    }
    return nearest;
  }
  if(!thumbnail){
    new ResizeObserver(requestCameraRender).observe(view);
    view.addEventListener('wheel',event=>{
      event.preventDefault();
      if(!event.ctrlKey&&Math.abs(event.deltaX)>Math.abs(event.deltaY)){
        const unit=event.deltaMode===1?16:event.deltaMode===2?view.clientWidth:1;
        panByPixels(-event.deltaX*unit,0);
        return;
      }
      const unit=event.deltaMode===1?16:event.deltaMode===2?view.clientHeight:1;
      zoomBy(Math.exp(-Math.max(-160,Math.min(160,event.deltaY*unit))*.003),location(event.clientX,event.clientY));
    },{passive:false});
    let pressedZipper,suppressZipperClick=false,partDrag,partMoveFrame;
    function finishPartDrag(){
      if(!partDrag)return;
      if(partMoveFrame!=null){cancelAnimationFrame(partMoveFrame);partMoveFrame=null;}
      if(partDrag.target){
        onPartMove(partDrag.key,...partDrag.target);
        onPartCommit?.();
      }
      partDrag=undefined;
    }
    function pickPart(event){
      const key=event.target.closest('[data-bag-part]')?.getAttribute('data-bag-part');
      const part=partTargets.get(key);
      if(!part)return;
      const [x,y]=part.center;
      const [u,v]=part.project([x,y]);
      const [ax,ay]=part.project([x+1,y]);
      const [bx,by]=part.project([x,y+1]);
      const a=(ax-u)*zoom,b=(bx-u)*zoom,c=(ay-v)*zoom,d=(by-v)*zoom;
      const det=a*d-b*c;
      // Use the tangent plane at the grabbed part. Damp the inverse at edge-on angles.
      const magnitude=Math.max(a*a+c*c,b*b+d*d);
      const damping=magnitude*.024;
      const aa=a*a+c*c+damping,bb=b*b+d*d+damping,ab=a*b+c*d;
      const denominator=aa*bb-ab*ab;
      const start=location(event.clientX,event.clientY);
      return {id:event.pointerId,key,toPanel:(u,v)=>{
        const dx=u-start[0],dy=v-start[1];
        if(Math.abs(det)>magnitude*.2)return [x+(d*dx-b*dy)/det,y+(a*dy-c*dx)/det];
        if(!denominator)return [x,y];
        const p=a*dx+c*dy,q=b*dx+d*dy;
        return [x+(bb*p-ab*q)/denominator,y+(aa*q-ab*p)/denominator];
      }};
    }
    view.addEventListener('pointerdown',event=>{
      const pan=event.ctrlKey||event.shiftKey;
      if((event.button!==0&&!(event.ctrlKey&&event.button===2))||pointers.size>=2)return;
      if(pointers.size&&(event.pointerType!=='touch'||[...pointers.values()][0].type!=='touch'))return;
      stopOpening();
      setAutoOrbit(false);
      suppressZipperClick=pan||pointers.size>0;
      let hit=event;
      if(hitTimer!==undefined&&!suppressZipperClick){
        render(null,true);
        const {clientX,clientY}=event;
        hit={clientX,clientY,pointerId:event.pointerId,target:document.elementFromPoint(clientX,clientY)??view};
      }
      pressedZipper=suppressZipperClick?undefined:zipperAt(hit);
      if(pointers.size)finishPartDrag();
      else if(!pan)partDrag=pickPart(hit);
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY,type:event.pointerType,pan});
      view.setPointerCapture(event.pointerId);
    });
    view.addEventListener('contextmenu',event=>{if(event.ctrlKey)event.preventDefault();});
    view.addEventListener('click',event=>{
      if(suppressZipperClick||event.ctrlKey||event.shiftKey)return;
      const key=pressedZipper??zipperAt(event);
      pressedZipper=undefined;
      if(key)animateZipper(key);
    });
    view.addEventListener('pointermove',event=>{
      const pointer=pointers.get(event.pointerId);
      if(!pointer)return;
      const {clientX:x,clientY:y}=event;
      const dx=x-pointer.x,dy=y-pointer.y;
      if(!dx&&!dy)return;
      if(!suppressZipperClick&&Math.hypot(dx,dy)<4)return;
      suppressZipperClick=true;
      if(pointers.size===2){
        const other=[...pointers.values()].find(position=>position!==pointer);
        const before=Math.hypot(pointer.x-other.x,pointer.y-other.y);
        const after=Math.hypot(x-other.x,y-other.y);
        const anchor=location((pointer.x+other.x)/2,(pointer.y+other.y)/2);
        const moved=location((x+other.x)/2,(y+other.y)/2);
        zoomBy(before>1&&after>1?after/before:1,anchor,moved[0]-anchor[0],moved[1]-anchor[1]);
      }else if(pointer.pan||event.ctrlKey||event.shiftKey){
        panByPixels(dx,dy);
      }else if(partDrag?.id===event.pointerId){
        partDrag.target=partDrag.toPanel(...location(x,y));
        if(partMoveFrame==null)partMoveFrame=requestAnimationFrame(()=>{
          partMoveFrame=null;
          if(partDrag?.target)onPartMove(partDrag.key,...partDrag.target);
        });
      }else{
        rotate(dx*.012,dy*.012);
      }
      pointer.x=x;
      pointer.y=y;
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture']){
      view.addEventListener(name,event=>{
        if(partDrag?.id===event.pointerId)finishPartDrag();
        pointers.delete(event.pointerId);
      });
    }
    view.addEventListener('keydown',event=>{
      const step={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[event.key];
      if(step){
        event.preventDefault();
        stopOpening();
        setAutoOrbit(false);
        if(event.ctrlKey||event.shiftKey)zoomBy(1,center,step[0]*100,step[1]*100);
        else rotate(...step);
      }
      else if(['+','=','-','−'].includes(event.key)){
        event.preventDefault();
        zoomBy(['+','='].includes(event.key)?1.2:1/1.2);
      }
    });
  }
  return {
    update(model,options,color,sliding=false){
      const first=!design;
      stopOpening();
      const newStyle=design?.options.style!==options.style;
      if(design&&(design.options.style!==options.style||design.options.packStyle!==options.packStyle||
        design.options.closure!==options.closure)){
        if(zipperFrame!==null)cancelAnimationFrame(zipperFrame);
        zipperFrame=null;
        zippers.clear();
        topOpen=false;
        onZipper?.(false);
      }
      if(options.artworkURL&&photo?.src!==options.artworkURL){
        photo=new Image();
        photo.onload=requestCameraRender;
        photo.src=options.artworkURL;
      }else if(!options.artworkURL)photo=null;
      design={model,options,color,sliding};
      if(newStyle)[yaw,pitch]=orbitView();
      render();
      if(first)openWithOrbit();
    },
    zoomIn(){zoomBy(1.2);},
    zoomOut(){zoomBy(1/1.2);},
    studioSnapshot(){
      const studio={surfaces:[],artworkURL:design?.options.artworkURL};
      const previous=exploded;
      try{
        exploded=false;
        render(studio);
        studio.svg=view.cloneNode(true);
      }finally{
        exploded=previous;
        render();
      }
      return studio;
    },
    resetZoom(){stopOpening();zoom=1;offset=[0,0];render();},
    autoOrbit:setAutoOrbit,
    camera(name){setAutoOrbit(false);stopOpening();[yaw,pitch]=name==='orbit'?orbitView():cameras[name]??orbitView();render();},
    exploded(value,amount=1){
      stopOpening();
      explodeAmount=Math.max(0,Math.min(1,amount));
      const separating=value&&explodeAmount>0;
      if(separating&&!exploded&&Math.abs(Math.sin(yaw))<.89){
        // Show the gaps while keeping enough of each panel face visible.
        yaw=Math.sign(yaw||-1)*1.25;
        pitch=.21;
      }
      exploded=separating;
      render();
    },
    openTop(value){
      if(hasMainZipper()){animateZipper('main',value);return;}
      stopOpening();
      topOpen=value;
      if(value&&design?.model.zipperPath?.length>2){
        yaw=-.41;
        pitch=-.57;
        zoom=1;
        offset=[0,0];
      }
      render();
    },
    dimensions(value){stopOpening();showDimensions=value;render();},

  };
}
