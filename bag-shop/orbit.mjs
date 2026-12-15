import './seams.js';

const ns='http://www.w3.org/2000/svg';

export function createBagOrbit(view,{thumbnail=false,id="main"}={}){
  const gradientId="bag-fabric-light-"+id;
  let yaw=-.38,pitch=.28,design,drag,exploded=false,showDimensions=true;
  const cameras={orbit:[-.38,.28],profile:[0,0],edge:[-Math.PI/2,0],top:[0,Math.PI/2]};
  const fabricStops={
    cordura:[.68,1.12,.79],ripstop:[.72,1.21,.83],
    laminate:[.63,1.33,.76],canvas:[.76,1.07,.83],
  };
  const draw=(tag,attributes,parent=view)=>{
    const node=document.createElementNS(ns,tag);
    for(const [name,value] of Object.entries(attributes))node.setAttribute(name,value);
    parent.append(node);
    return node;
  };
  function render(){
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
      : thumbnail&&model.side.length<16?globalThis.locklugBagSeamCorners(model.side).flat():model.side;
    const xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1]);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
    const width=maxX-minX,height=maxY-minY,span=barrel?options.width:depth;
    const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
    const spread=exploded?Math.max(38,span*.48):0;
    const scale=Math.min(530/Math.hypot(width,span+spread*2),238/Math.hypot(height,span+spread*2));
    const point=(x,y,z)=>{
      x-=cx;y-=cy;
      const a=x*Math.cos(yaw)+z*Math.sin(yaw);
      const b=z*Math.cos(yaw)-x*Math.sin(yaw);
      return [350+a*scale,177+(y*Math.cos(pitch)-b*Math.sin(pitch))*scale,
        y*Math.sin(pitch)+b*Math.cos(pitch)];
    };
    const rings=[-1,1].map(side=>outline.map(([x,y])=>point(x,y,side*span/2)));
    const bevel=thumbnail?Math.min(9,width*.06,height*.06,span*.22):0;
    const inset=([x,y])=>[cx+(x-cx)*(1-2*bevel/width),cy+(y-cy)*(1-2*bevel/height)];
    const panels=[-1,1].map(side=>outline.map(edge=>point(...inset(edge),side*(span/2+spread))));
    const shoulders=bevel?[-1,1].map(side=>outline.map(([x,y])=>point(x,y,side*(span/2-bevel)))):rings;
    const faces=panels.map((points,index)=>({points,light:index===0?.87:1,cap:true,index}));
    for(let i=0;i<outline.length;i++){
      const next=(i+1)%outline.length;
      const [x,y]=outline[i],[tx,ty]=outline[next];
      const direction=Math.atan2(ty-y,tx-x);
      faces.push({points:[shoulders[0][i],shoulders[0][next],shoulders[1][next],shoulders[1][i]],
        light:.62+.23*Math.cos(direction+yaw-.6)});
      if(bevel)for(let side=0;side<2;side++){
        faces.push({points:[shoulders[side][i],shoulders[side][next],panels[side][next],panels[side][i]],
          light:.80+.20*Math.cos(direction+yaw-.6)});
      }
    }
    for(const face of faces)face.distance=face.points.reduce((sum,p)=>sum+p[2],0)/face.points.length;
    view.replaceChildren();
    const defs=draw('defs',{});
    const gradient=draw('linearGradient',{id:gradientId,x1:'5%',y1:'0%',x2:'80%',y2:'100%'},defs);
    const channels=color.match(/[0-9a-f]{2}/ig).map(channel=>parseInt(channel,16));
    (fabricStops[options.material]??fabricStops.cordura).forEach((light,index)=>{
      const shade=channels.map(value=>Math.min(255,Math.round(value*light))).join(',');
      draw('stop',{offset:[0,.34,1][index],'stop-color':'rgb('+shade+')'},gradient);
    });
    if(exploded){
      for(const [index,panel] of panels.entries()){
        for(const i of [0,Math.floor(panel.length/2)]){
          const [x1,y1]=rings[index][i],[x2,y2]=panel[i];
          draw('line',{x1,y1,x2,y2,stroke:'#b29ed1','stroke-dasharray':'4 5'});
        }
      }
    }
    for(const {points,light,cap,index} of faces.sort((a,b)=>a.distance-b.distance)){
      const coordinates=points.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(' ');
      const panel=draw('polygon',{points:coordinates,fill:cap?'url(#'+gradientId+')':color,stroke:cap?'#e1d0ff':color,
        'stroke-opacity':cap?.58:1,'stroke-width':cap?1.4:1});
      panel.style.filter='brightness('+light+')';
      if(cap){
        const center=points.reduce(([x,y],p)=>[x+p[0]/points.length,y+p[1]/points.length],[0,0]);
        const seam=points.map(([x,y])=>[x*.965+center[0]*.035,y*.965+center[1]*.035].join(',')).join(' ');
        draw('polygon',{points:seam,fill:'none',stroke:'#f2dfff','stroke-opacity':.72,
          'stroke-width':1.1,'stroke-dasharray':'2 4'});
        if(thumbnail&&!barrel){
          const z=(index===0?-1:1)*(span/2);
          const detail=(coordinates,stroke,weight,dash)=>{
            const points=coordinates.map(([x,y])=>point(x,y,z).slice(0,2).join(',')).join(' ');
            draw('polyline',{points,fill:'none',stroke,'stroke-width':weight,'stroke-linecap':'round',
              ...(dash?{'stroke-dasharray':dash}:{})});
          };
          const left=minX+width*.25,right=maxX-width*.25,zipY=minY+height*.30;
          detail([[left,zipY],[right,zipY]],'#17191c',6);
          detail([[left,zipY],[right,zipY]],'#c4bcb2',1.6,'2 2');
          detail([[right,zipY],[right-5,zipY+height*.075]],'#d4c1a1',4);
          if(['backpack','fork','pannier'].includes(style)){
            const pocketY=minY+height*.55;
            detail([[left,pocketY],[right,pocketY],[right,pocketY+height*.22],
              [left,pocketY+height*.22],[left,pocketY]],'#d4c1ae',2,'3 3');
          }
          if(['frame','bar','top','saddle'].includes(style)){
            for(const x of [minX+width*.34,minX+width*.64]){
              detail([[x,minY+height*.22],[x,minY+height*.11]],'#272629',8);
            }
          }
        }
        const piece=sidePieces[index];
        if(piece&&!barrel){
          const z=(index===0?-1:1)*(span/2+spread);
          const mirror=piece.label.endsWith('Right side');
          const mirrorAxis=options.width;
          for(const mark of piece.marks){
            const marks=mark.map(([x,y])=>point(mirror?mirrorAxis-x:x,y,z).slice(0,2).join(','));
            draw('polyline',{points:marks.join(' '),fill:'none',stroke:'#ffe0a6','stroke-width':1.3});
          }
        }
        if(exploded){
          const label=piece?[piece.id,piece.label].filter(Boolean).join(' · '):(index===0?'Near panel':'Far panel');
          draw('text',{x:center[0],y:center[1],'text-anchor':'middle',fill:'#fff',
            stroke:'#231b30','stroke-width':3,'paint-order':'stroke','font-size':15,'font-weight':700}).textContent=label;
        }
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
    if(thumbnail||!showDimensions)return;
    if(!exploded){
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
          fill:'none',stroke,'stroke-width':1});
        draw('text',{x:(ax+bx)/2+dx,y:(ay+by)/2+dy-5,'text-anchor':'middle',
          fill:stroke,stroke:'#171b17','stroke-width':3,'paint-order':'stroke','font-size':13}).textContent=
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
  const rotate=(x,y)=>{yaw+=x;pitch=Math.max(-1.35,Math.min(1.35,pitch+y));render();};
  if(!thumbnail)view.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};
    view.setPointerCapture(event.pointerId);
  });
  view.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return;
    rotate((event.clientX-drag.x)*.012,(event.clientY-drag.y)*.012);
    drag.x=event.clientX;drag.y=event.clientY;
  });
  view.addEventListener('lostpointercapture',()=>{drag=undefined;});
  view.addEventListener('keydown',event=>{
    const step={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[event.key];
    if(!step)return;
    event.preventDefault();
    rotate(...step);
  });
  return {
    update(model,options,color){design={model,options,color};render();},
    camera(name){[yaw,pitch]=cameras[name]??cameras.orbit;render();},
    exploded(value){exploded=value;render();},
    dimensions(value){showDimensions=value;render();},

  };
}
