// Shared bays use the same road coordinates as the rider. Each long panel
// follows the actual curve at 1.5 m intervals, including through the dive.
import {point,width,bend} from './relay.mjs?v=routes1';

const white=0xffffff,ink=0x0a1424,steel=0x526581,ice=0x5bdfff,amber=0xff942d;
const pi=Math.PI;
export function metro({d,w,box,flat,strip,roof,chevron}){
  const platform=d<=318||d>=492;
  const track=d>=492?-1:1;
  const light=platform?0xbefaff:0x27bfff;
  const curve=bend(d+5);
  for(const s of [-1,1]){
    const x=s*w,angle=-s*pi/2;
    if(platform){
      // A recessed track on opposite sides of the two platforms.
      if(s===track){
        box(x+s*1.26,1.96,0,.22,5.2,6.1,ink);
        flat(x+s*.96,1.45,0,6.01,3.24,white,angle,'barTrain',1.05);
        box(x+s*.78,3.11,0,.55,.14,6.1,steel);
        box(x+s*.45,-.24,0,1.23,.42,6.1,ink);
        if(d===270||d===318||d===492||d===534)
          box(x+s*.64,1.57,d===270||d===492?2.98:-2.98,1.35,3.18,.12,ink);
        for(const y of [.24,1.08])box(x,y,0,.065,.065,6.03,steel);
      }else{
        box(x+s*.17,2,0,.33,4.7,6.02,0x47647d);
        for(let y=.4;y<4;y+=.4)box(x,y,0,.015,.014,6,0x20354b);
        for(let z=-3;z<3;z+=.6)box(x,2,z,.018,4,.015,0x20354b);
        box(x,1.44,0,.04,.19,6.04,ice,0,'solid',1.35);
        if(d%18===0){
          box(x,2.04,0,.14,1.1,3.9,ink);
          flat(x-s*.09,2.04,0,3.75,.98,white,angle,'barStation',1.7);
        }else if(d%18===6){
          box(x,1.16,.7,.29,2.24,1.41,ink);
          flat(x-s*.16,1.16,.7,1.29,2.09,white,angle,'vending',1.12);
        }else{
          for(const z of [-1.4,0,1.4])flat(x-s*.04,1.93,z,1.1,1.94,white,angle,'blade'+Math.round(d/6+z*5+8)%8,1.1);
        }
      }
      box(x,2,2.84,.28,4.2,.32,steel);
      box(x,1.42,2.84,.31,.29,.36,ice,0,'solid',2);
      box(x-s*.27,.014,0,.22,.018,6,0xffbd46);
      for(let j=-3;j<3;j+=.3)box(x-s*.27,.026,j,.17,.009,.075,0xffe49f);
    }else{
      // Concrete lining, conduit runs and illuminated service recesses.
      strip(s,.02,-.3,.02,3.02,d%24?0x23364b:0x2e4058);
      strip(s,-.09,.03,-.09,.39,ink);
      strip(s,-.11,.32,-.11,.36,light,2.2);
      strip(s,-.022,1.08,-.022,1.21,0x197fce);
      strip(s,-.035,2.54,-.035,2.69,ink);
      for(const y of [2.38,2.48,2.79])strip(s,-.065,y,-.065,y+.038,steel);
      box(x,1.5,0,.14,3.1,.18,steel);
      if(Math.abs(curve)>.024&&s*curve<0){
        for(const z of [-1.4,0,1.4]){
          chevron(d-z,s,curve>0?'right':'left');
        }
      }else if(d%24===0){
        box(x,1.27,0,.16,2.38,1.32,ink);
        box(x-s*.095,1.23,0,.04,2.19,1.12,0x435169);
        box(x-s*.1,2.5,0,.06,.14,.84,0xff3808,0,'solid',3);
      }
    }
    roof(true);
    strip(s,0,3,-.81,4.14,platform?0x4d6480:0x283752);
    strip(s,-.81,4.14,-.81,4.14,0x101b2b,1,true);
    strip(s,-.63,3.79,-.72,3.92,light,d%24===0?.55:2.35);
    roof(false);
  }
  roof(true);
  box(0,4.02,0,w*2-.98,.26,.28,steel);
  if(platform){
    for(const s of [-1,1])box(s*1.11,3.86,0,.16,.075,5.58,light,0,'solid',2.8);
    if(d===294||d===510){
      box(0,3.45,0,3.46,.91,.16,ink);
      flat(0,3.45,.095,3.35,.83,white,0,'barStation',1.7);
    }
  }else{
    box(0,3.84,0,1.81,.072,.19,light,0,'solid',2.6);
  }
  roof(false);
}

export function skyway({d,w,b,box,flat,wire,strip,roof}){
  const mast=[576,636,714,798,870].includes(d);
  for(const s of [-1,1]){
    const x=s*w;
    strip(s,.05,-.71,.05,.46,0x283047);
    strip(s,-.04,.42,-.04,.49,0xffbc67,1.7);
    strip(s,0,.76,0,.81,0xc9a4a5);
    for(const z of [-2,0,2]){
      const at=d-z,q=point(at,s*width(at)),dx=q.x-b.x,dz=q.z-b.z;
      const c=Math.cos(b.yaw),sn=Math.sin(b.yaw);
      box(c*dx+sn*dz,q.y-b.y+.41,c*dz-sn*dx,.088,.85,.11,ink);
    }
    box(x,.61,0,.13,.13,.32,amber,0,'solid',2.5);
    if(mast){
      // Fan stays terminate on the curved parapet, never across the lane.
      const top=17,base=w+1.05;
      box(s*base,-26,0,1.28,86,1.54,0x584657);
      box(s*(base-.6),8,.79,.085,17,.12,amber,0,'solid',3.6);
      box(s*base,top+.19,0,.23,.41,.23,0xff2211,0,'solid',3.5);
      for(let i=1;i<=5;i++)for(const dir of [-1,1]){
        const at=d+dir*i*3.6,q=point(at,s*(width(at)+.05));
        const dx=q.x-b.x,dz=q.z-b.z,c=Math.cos(b.yaw),sn=Math.sin(b.yaw);
        wire(b,s*base,top-4.8+i*.81,0,c*dx+sn*dz,q.y-b.y+.38,c*dz-sn*dx,.069,0xffcf97);
      }
    }else if(d%18===0){
      box(s*(w+.19),2.69,0,.15,5.59,.15,steel);
      box(s*(w-.46),5.46,0,1.48,.11,.24,ink);
      box(s*(w-.64),5.36,0,.96,.071,.16,0xffda97,0,'solid',3.9);
    }
    if(d%30===0&&d!==900){
      const x=s*(w+11+(d/30%4)*4),top=5+13*Math.cos(d*.42+s);
      box(x,top-54,0,9,108,12,ink);
      for(let j=0;j<4;j++){
        flat(x,top-10-j*20,6.02,9,20,white,0,'tower'+(j%2),1.26);
        flat(x-s*4.52,top-10-j*20,0,12,20,white,-s*pi/2,'tower'+(j%2),1.16);
      }
      box(x,top,6.1,9,.12,.17,amber,0,'solid',2.7);
      if(top>1)flat(x,top-3,6.15,7,1.82,white,0,'barLogo'+(d/30%8),1.8);
    }
  }
  if(mast){
    roof(true);
    box(0,15.4,0,2*w+2.5,.81,1.3,0x644959);
    box(0,15.1,.68,2*w+1.2,.12,.1,amber,0,'solid',3);
    if(d===576||d===870){
      box(0,6.4,0,2*w+2,.35,.4,ink);
      box(0,5.58,0,5.5,1.52,.18,ink);
      flat(0,5.58,.11,5.36,1.4,white,0,'barExpress',1.8);
    }
    roof(false);
  }
}
