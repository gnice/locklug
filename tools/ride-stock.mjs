// Bake the default road pose from the Studio solver for visitors entering directly.
import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {capture} from '../ride/capture.mjs';
const src=readFileSync('studio-runtime.js','utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const solve=runInNewContext(part('const vec =','const frameMetals=')+
 part('function riderJoint(','// Meshcapade SMPL_male')+'\nriderSilhouette',
 {activeBikePreset:'road',riderProfile:{},pedalPlatform:{radius:10,thicknessScale:1},trackCrankAngle:()=>0});
const contact={saddle:[-191,716,0],crank:[0,0,0],wheels:[[[601,68,0],342],[[-407,68,0],342]],
 sides:[-1,1].map(side=>({side,grip:[505,611,side*130],gripCenter:[505,592,side*130],gripAxis:[0,0,1],gripRadius:17,pedal:[side*170,0,side*104]}))};
const bike=capture({bb:contact.crank,seatTop:[-155,514,0],headTop:[398,548,0],headBottom:[436,414,0],
 riderContact:contact,level:p=>p},a=>solve(contact,a,{measurements:{height:180,weight:66,inseam:84}},0,44,0,null,true),'#ff5729');
writeFileSync('ride/road.json',JSON.stringify(bike,(_,v)=>typeof v==='number'?+v.toFixed(4):v)+'\n');
