// Six metre building bays on straight, level streets. The rail at the
// roadside stays outside the playable lane, even on the narrowest bay.
export const canals=[
  {first:-2,last:6,side:1},
  {first:38,last:43,side:-1},
  {first:82,last:88,side:1},
  {first:144,last:149,side:-1}
];
export const bankAt=k=>canals.find(c=>k>=c.first&&k<=c.last);

// Each camera cut has start/end eye and aim in metres along the first quay.
// No driving inputs, race time or player position are changed by the film.
const shots=[
  [7, [1.14,1.32,-3.35,-1.98,.74,4],[-.82,1.17,-3.52,-.12,.90,4],50],
  [6, [.46,1.5,5,1.18,1.79,22],[1.45,1.32,13,2.32,2.17,28],56],
  [5, [-.94,1.49,-2.5,-2.62,1.42,-.28],[-.84,1.29,1.15,-2.57,1.55,1.7],47],
  [6, [4,1.77,1.7,7.1,1.89,12],[5.9,1.3,7.9,9.2,1.86,19],57],
  [5, [4.26,2.74,10.8,5.25,-.1,12],[5.46,2.36,11.7,5.93,-.1,13.12],54],
  [5, [.57,1.17,1.95,2.28,.83,5.8],[1.1,.92,4.7,2.56,.97,7.6],46],
  [6, [1.5,1.64,6.3,.92,1.05,1.3],[.86,1.15,3.05,.48,1.08,.11],44]
];
export const filmDuration=shots.reduce((total,[seconds])=>total+seconds,0);
export function shotAt(time,portrait){
  let t=time%filmDuration;
  for(const [duration,start,end,fov] of shots){
    if(t>=duration){t-=duration;continue}
    const u=t/duration,progress=u*(.65+.35*u*(3-2*u));
    const [x,y,d,tx,ty,td]=start.map((a,i)=>a+(end[i]-a)*progress);
    return {x,y,d,tx:portrait?tx*.7+.3*x:tx,ty,td,fov:fov+(portrait?16:0)};
  }
}
