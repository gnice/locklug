// Orthographic, hidden-line rendering of the Studio frame mesh. No WebGL required.
export function drawBlueprintOutline(canvas, surfaces, level) {
  const elevation=24*Math.PI/180, azimuth=-35*Math.PI/180;
  const cy=Math.cos(azimuth),sy=Math.sin(azimuth),ct=Math.cos(elevation),st=Math.sin(elevation);
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  const cache=new WeakMap();
  function project(point){
    if(cache.has(point))return cache.get(point);
    const [x,y,z]=level(point),across=x*cy-z*sy,toward=x*sy+z*cy;
    const down=-y*ct+toward*st;
    left=Math.min(left,across);right=Math.max(right,across);
    top=Math.min(top,down);bottom=Math.max(bottom,down);
    const result=[across,down,y*st+toward*ct];
    cache.set(point,result);return result;
  }
  const projected=surfaces.map(({points,normal,part})=>({points:points.map(project),normal,part}));
  if(!Number.isFinite(left)||!(right>left&&bottom>top))return false;
  const width=1400,pad=60;
  const scale=Math.min((width-2*pad)/(right-left),860/(bottom-top));
  const height=Math.ceil((bottom-top)*scale+pad*2);
  canvas.width=width;canvas.height=height;
  const depth=new Float32Array(width*height).fill(-Infinity);
  const faceAt=new Int32Array(width*height);
  for(let index=0;index<projected.length;index++){
    const {points}=projected[index];
    const xs=points.map(p=>width/2+(p[0]-(left+right)/2)*scale);
    const ys=points.map(p=>pad+(p[1]-top)*scale);
    // Scan-convert the actual polygon so dropout slots and other concave profiles
    // aren't filled in by a triangle fan.
    for(let y=Math.max(0,Math.ceil(Math.min(...ys)-.5));y<Math.min(height,Math.ceil(Math.max(...ys)-.5));y++){
      const scan=y+.5,hits=[];
      for(let i=0,j=points.length-1;i<points.length;j=i++){
        if((ys[i]>scan)===(ys[j]>scan))continue;
        const at=(scan-ys[j])/(ys[i]-ys[j]);
        hits.push([xs[j]+at*(xs[i]-xs[j]),points[j][2]+at*(points[i][2]-points[j][2])]);
      }
      hits.sort((a,b)=>a[0]-b[0]);
      for(let i=1;i<hits.length;i+=2){
        const [from,z0]=hits[i-1],[to,z1]=hits[i];
        if(to<=from)continue;
        const slope=(z1-z0)/(to-from);
        for(let x=Math.max(0,Math.ceil(from-.5));x<Math.min(width,Math.ceil(to-.5));x++){
          const p=y*width+x,z=z0+(x+.5-from)*slope;
          if(z>depth[p]){depth[p]=z;faceAt[p]=index+1;}
        }
      }
    }
  }
  const ctx=canvas.getContext('2d');
  const image=ctx.createImageData(width,height),pixels=image.data;
  const edges=new Uint8Array(width*height);
  const neighbors=[-1,1,-width,width];
  const facing=projected.map(({normal})=>normal&&Math.abs(normal[0]*sy*ct+normal[1]*st+normal[2]*cy*ct));
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const p=y*width+x,id=faceAt[p];
    let edge=0;
    if(id){
      const face=projected[id-1],a=face.normal;
      for(const offset of neighbors){
        const n=p+offset;
        const neighbor=faceAt[n];
        if(!neighbor){edge=2;break;}
        if(neighbor===id)continue;
        const other=projected[neighbor-1],b=other.normal;
        if((face.part!==other.part&&depth[p]>=depth[n]-.15)||
          (a&&b&&a[0]*b[0]+a[1]*b[1]+a[2]*b[2]<.64)||
          (Math.abs(depth[p]-depth[n])*scale>5&&Math.min(facing[id-1]??0,facing[neighbor-1]??0)>.19)){
          edge=2;break;
        }
      }
    }else if(faceAt[p-1]||faceAt[p+1]||faceAt[p-width]||faceAt[p+width]){
      edge=1;
    }else continue;
    edges[p]=edge;
  }
  // Keep the blue ink readable when Safari scales the plate down to phone width.
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const p=y*width+x;
    let ink=edges[p]===2?1:edges[p]===1?.48:0;
    if(ink<.56&&(edges[p-1]===2||edges[p+1]===2||edges[p-width]===2||edges[p+width]===2))ink=.56;
    if(!faceAt[p]&&!ink)continue;
    const i=p*4,fill=faceAt[p]!==0;
    pixels[i]=fill?Math.round(246-201*ink):45;
    pixels[i+1]=fill?Math.round(249-172*ink):77;
    pixels[i+2]=fill?Math.round(252-139*ink):113;
    pixels[i+3]=fill?255:Math.round(ink*255);
  }
  ctx.putImageData(image,0,0);
  return true;
}
