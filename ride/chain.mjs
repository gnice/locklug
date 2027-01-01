const tau=Math.PI*2;

// The upper strand, return strand and wrapped portions share common
// tangents. A negative pulley radius reverses the wrap at the jockey wheel.
export function chainPath(wheels){
  const edges=wheels.map(([x,y,r],i)=>{
    const [u,v,s]=wheels[(i+1)%wheels.length];
    const span=Math.hypot(u-x,v-y),rise=Math.max(-1,Math.min(1,(r-s)/span));
    return [Math.atan2(v-y,u-x)-Math.acos(rise),span*Math.sqrt(1-rise*rise)];
  });
  const path=[];
  for(let i=0;i<wheels.length;i++){
    const [x,y,r]=wheels[i],a=edges[(i+wheels.length-1)%wheels.length][0];
    const [b,size]=edges[i],dir=Math.sign(r);
    const arc=dir*((tau+(b-a)*dir)%tau);
    const point=t=>[x+r*Math.cos(t),y+r*Math.sin(t)];
    const n=Math.max(1,Math.ceil(Math.abs(arc*r)/12.7));
    for(let j=0;j<n;j++)path.push(point(a+arc*j/n));
    const [u,v]=point(b),m=Math.ceil(size/12.7);
    for(let j=0;j<m;j++)path.push([u-size*Math.sin(b)*j/m,v+size*Math.cos(b)*j/m]);
  }
  return path;
}
