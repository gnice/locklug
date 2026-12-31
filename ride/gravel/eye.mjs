import {riderView} from '../camera.mjs?v=rides1';
import {point,hills,clamp} from './trail.mjs?v=ridge1';

// Look through the next bend. Track the broad hillside with the eyes,
// letting the bars take the sharper lip, flight pitch and landing load.
export function gravelEye(p,aspect,reduced){
  const shot=riderView(p,aspect,reduced);
  const eye=point(p.d+.32,p.lane+shot.lateral);
  const ahead=point(p.d+4+p.v*.11,p.lane);
  const yaw=Math.atan2(ahead.x-eye.x,eye.z-ahead.z)+Math.atan2(p.side,p.v+6)*.44+p.drift*.16;
  const slope=Math.atan((hills(p.d+7)-hills(p.d-3))/10);
  const load=reduced?0:p.compression;
  eye.y=p.y+shot.height-.13*load;
  const pitch=shot.pitch+slope-.035*load;
  const bikePitch=slope+(reduced?0:clamp(p.pitch-slope,-.12,.22)-.026*load);
  const steer=.03*p.side+.12*p.drift;
  return {...shot,eye,yaw,pitch,bikePitch,steer};
}
