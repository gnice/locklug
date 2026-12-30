// Bake a seamless 3.2 m tile of crushed stone off the render thread.
// RG = slope, B = ambient shading and mineral value, A = exposed stone.
export function aggregate(n=1024){
  let seed=1317;
  const sample=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const h=new Float32Array(n*n),albedo=new Float32Array(n*n),mask=new Uint8Array(n*n);
  const wrap=n-1;
  for(let i=0;i<h.length;i++){
    h[i]=sample()*.39;
    albedo[i]=.38+sample()*.24;
  }
  for(const [count,extent] of [[28500,2.5],[8300,5.8],[1250,13],[86,22]]){
    for(let k=0;k<count;k++){
      const x=sample()*n|0,y=sample()*n|0,r=(.38+.62*sample())*extent;
      const angle=sample()*6.283,aspect=.42+.55*sample(),lift=r*(.19+.43*sample());
      const c=Math.cos(angle)/r,s=Math.sin(angle)/r;
      const cut=.6+.34*sample(),tint=.28+.46*sample(),tilt=sample()-.5;
      for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(r);i<=r;i++){
        const u=i*c+j*s,v=(j*c-i*s)/aspect;
        const edge=Math.max(Math.abs(u)*.92,Math.abs(v)*.95,
          Math.abs(.78*u+.68*v),Math.abs(.64*u-.83*v));
        if(edge>1)continue;
        const p=((y+j)&wrap)*n+((x+i)&wrap);
        const top=lift*Math.min(1+tilt*u*.65-.12*v,(1-edge)/(1-cut))+.14*sample();
        if(top<=h[p])continue;
        h[p]=top;albedo[p]=tint+.09*sample();mask[p]=Math.min(255,r*35);
      }
    }
  }
  const pixels=new Uint8ClampedArray(4*n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,l=h[y*n+((x-1)&wrap)],r=h[y*n+((x+1)&wrap)];
    const b=h[((y-1)&wrap)*n+x],t=h[((y+1)&wrap)*n+x];
    const occlusion=Math.max(0,(l+r+b+t)*.25-h[i]);
    pixels[i*4]=128+(l-r)*68;
    pixels[i*4+1]=128+(b-t)*68;
    pixels[i*4+2]=255*albedo[i]-Math.min(72,occlusion*84);
    pixels[i*4+3]=mask[i];
  }
  return new Uint8Array(pixels.buffer);
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
  const data=aggregate();postMessage(data,[data.buffer]);
}
