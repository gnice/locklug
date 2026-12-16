// Sample a quadratic Bézier from the incoming edge to the outgoing edge.
globalThis.locklugBagSeamCorners = function(points,curveSizes){
  return points.map((p,i)=>{
    const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];
    const curve=curveSizes?.[i];
    const adjacent=Math.min(Math.hypot(p[0]-a[0],p[1]-a[1]),Math.hypot(p[0]-b[0],p[1]-b[1]));
    const round=Number.isFinite(curve)&&curve>=5&&curve<=45?adjacent*curve/100:Math.min(11,adjacent*.18);
    const steps=curve?12:4;
    const start=p.map((v,j)=>v+(a[j]-v)*round/Math.hypot(p[0]-a[0],p[1]-a[1]));
    const end=p.map((v,j)=>v+(b[j]-v)*round/Math.hypot(p[0]-b[0],p[1]-b[1]));
    return Array.from({length:steps+1},(_,k)=>{
      const t=k/steps;return p.map((v,j)=>(1-t)**2*start[j]+2*t*(1-t)*v+t*t*end[j]);
    });
  });
};

/** Longest horizontal opening inside the panel, with room for tape and shield. */
globalThis.locklugFrameBagZipper = function(outline){
  const ys=outline.map(([,y])=>y);
  const top=Math.min(...ys),height=Math.max(...ys)-top;
  if(height<12)return null;
  const y=top+height*.29, clearance=Math.min(13,height*.12);
  const low=y-clearance,high=y+clearance;
  const levels=[low,high,...ys.filter(v=>v>low&&v<high).flatMap(v=>[v-1e-5,v+1e-5])];
  let spans=[[-Infinity,Infinity]];
  for(const level of levels){
    const hits=outline.flatMap(([a,b],i)=>{
      const [c,d]=outline[(i+1)%outline.length];
      return (b>level)===(d>level)?[]:[a+(c-a)*(level-b)/(d-b)];
    }).sort((a,b)=>a-b);
    spans=spans.flatMap(([start,end])=>hits.flatMap((left,i)=>{
      if(i%2||i+1===hits.length)return [];
      const l=Math.max(start,left),r=Math.min(end,hits[i+1]);
      return l<r?[[l,r]]:[];
    }));
  }
  const longest=spans.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];
  if(!longest||longest[1]-longest[0]<22)return null;
  return {left:longest[0]+6,right:longest[1]-6,y,shield:clearance};
};
