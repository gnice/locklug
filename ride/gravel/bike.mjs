// Tread shares the tyre's indexed geometry, including the top of every lug.
export function tread(tyre,radius){
  const point=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
  for(let i=0;i<108;i++){
    const a=i*Math.PI/54,shoulder=i%3-1;
    const outer=point(a,radius-4*Math.abs(shoulder),shoulder*15);
    tyre.rod(point(a,radius-8,shoulder*12),outer,6,0x242326,6,4.5);
    tyre.rod(outer,point(a,radius+1-4*Math.abs(shoulder),shoulder*15),4.5,0x252629,6,.01);
  }
}
