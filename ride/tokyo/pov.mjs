import {point,grade} from './relay.mjs?v=routes1';
import {riderView} from '../camera.mjs?v=year1';

export function riderEye(p,aspect,reduced){
  const shot=riderView(p,aspect,reduced);
  const eye=point(p.d+.32,p.lane+shot.lateral);
  const ahead=point(p.d+4+Math.min(p.v/22,1)*2,p.lane);
  const yaw=Math.atan2(ahead.x-eye.x,eye.z-ahead.z)+Math.atan2(p.side,p.v+6)*.44+p.slide*.16;
  eye.y+=shot.height;
  return {...shot,eye,yaw,pitch:shot.pitch+Math.atan(grade(p.d+2)),
    bikePitch:Math.atan(grade(p.d)),steer:.03*p.side+.12*p.slide};
}
