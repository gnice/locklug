// Five points per corner, from the incoming edge to the outgoing edge.
globalThis.locklugBagSeamCorners = function(points){
  return points.map((p,i)=>{
    const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];
    const round=Math.min(11,Math.hypot(p[0]-a[0],p[1]-a[1])*.18,Math.hypot(p[0]-b[0],p[1]-b[1])*.18);
    const start=p.map((v,j)=>v+(a[j]-v)*round/Math.hypot(p[0]-a[0],p[1]-a[1]));
    const end=p.map((v,j)=>v+(b[j]-v)*round/Math.hypot(p[0]-b[0],p[1]-b[1]));
    return Array.from({length:5},(_,k)=>{
      const t=k/4;return p.map((v,j)=>(1-t)**2*start[j]+2*t*(1-t)*v+t*t*end[j]);
    });
  });
};
