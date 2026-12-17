export function fitPanelRectangle(outline,w,h,targetX,targetY,keepClear){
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

// Positions are center fractions for pockets and edge + arc-length fraction for straps.
export function placePocket(outline,pocket,target,keepClear){
  const {width,height}=pocket;
  const fit=fitPanelRectangle(outline,width,height,target[0]-width/2,target[1]-height/2,keepClear);
  if(!fit)return null;
  return {...pocket,x:fit[0],y:fit[1]};
}
export function seamAnchor(sections,edge,station){
  const path=sections[edge];
  if(!path)return null;
  const lengths=path.slice(1).map((b,i)=>Math.hypot(b[0]-path[i][0],b[1]-path[i][1]));
  const total=lengths.reduce((a,b)=>a+b,0);
  if(!total)return null;
  let distance=total*station;
  for(let i=0;i<lengths.length;i++){
    const size=lengths[i];
    if(size&&distance<=size+1e-7){
      const a=path[i],b=path[i+1];
      const tangent=[(b[0]-a[0])/size,(b[1]-a[1])/size];
      return {edge,station,point:a.map((value,axis)=>value+tangent[axis]*distance),tangent};
    }
    distance-=size;
  }
  return null;
}
export function nearestSeam(sections,x,y,webbing){
  let best,cost=Infinity;
  for(const [edge,path] of sections.entries()){
    const lengths=path.slice(1).map((b,i)=>Math.hypot(b[0]-path[i][0],b[1]-path[i][1]));
    const total=lengths.reduce((a,b)=>a+b,0);
    const margin=(webbing/2+5)/total;
    if(margin>=.5)continue;
    let run=0;
    for(const [i,size] of lengths.entries()){
      if(!size)continue;
      const a=path[i],b=path[i+1];
      const progress=((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/(size*size);
      const station=Math.max(margin,Math.min(1-margin,(run+size*Math.max(0,Math.min(1,progress)))/total));
      const anchor=seamAnchor(sections,edge,station);
      const distance=(anchor.point[0]-x)**2+(anchor.point[1]-y)**2;
      if(distance<cost){best=anchor;cost=distance;}
      run+=size;
    }
  }
  return best;
}
