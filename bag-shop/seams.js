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
