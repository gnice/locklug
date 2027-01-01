import assert from 'node:assert/strict';
import {chainPath} from '../ride/chain.mjs';

for(const [x,y,geared] of [[-407,68,false],[-358,-26,false],[-407,68,true],[-442,81,true]]){
  const wheels=[[0,0,96],[x,y,geared?40:33]];
  if(geared)wheels.push([x-10,y-90,-21],[x+21,y-156,25]);
  const links=chainPath(wheels);
  // The closed loop has no jump at either tangent or the joining plate.
  links.forEach(([a,b],i)=>{
    const [u,v]=links[(i+1)%links.length],size=Math.hypot(u-a,v-b);
    assert.ok(size>.1&&size<=12.701);
  });
  for(const [cx,cy,r] of wheels){
    const radial=links.map(([a,b])=>Math.hypot(a-cx,b-cy)-Math.abs(r));
    assert.ok(Math.min(...radial)>-1e-6);
    assert.ok(radial.filter(v=>Math.abs(v)<1e-6).length>=3);
  }
}
console.log('Fixed, mini and two geared chain paths meet each sprocket and close at the return strand.');
