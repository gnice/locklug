// Spend spare fill rate on native detail and modest supersampling.
// Size changes are deliberately rare and independent of simulation time.
export function raster(w,h,ratio,mobile,limit=Infinity){
  const cap=Math.min(mobile?3200000:8294400,limit);
  const scale=Math.min(Math.max(ratio,1.25),mobile?2.75:2.5,Math.sqrt(cap/(w*h)),8192/Math.max(w,h));
  return [Math.max(1,Math.floor(w*scale)),Math.max(1,Math.floor(h*scale))];
}
export function governor(){
  let warm=40,count=0,total=0,late=0,budget=17,headroom=0,fast=0;
  return function sample(ms){
    if(ms<3||ms>100)return 1;
    // A single short callback can also occur on a 60 Hz screen.
    if(ms<10&&++fast>=12)budget=8.5;
    if(warm>0){warm--;return 1}
    total+=ms;count++;
    if(ms>budget*1.43)late++;
    if(count<90)return 1;
    const mean=total/count,over=mean>budget*1.22&&late>15;
    headroom=mean<budget*1.06&&late<4?headroom+1:0;
    count=total=late=fast=0;
    if(over){warm=45;headroom=0;return .79}
    if(headroom>=6){headroom=0;return 1.09}
    return 1;
  };
}
