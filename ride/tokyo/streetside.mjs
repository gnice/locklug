import * as T from 'https://esm.sh/three@0.181.1';
import {point,width} from './relay.mjs?v=routes1';

const tyre=new T.TorusGeometry(.327,.019,5,30);
const gear=new T.TorusGeometry(.091,.012,5,22);
const rim=new T.TorusGeometry(.302,.008,4,30);
const bowl=new T.LatheGeometry([[0,-.5],[.25,-.5],[.47,.16],[.5,.5],[.43,.5],[.35,0],[0,-.1]].map(a=>new T.Vector2(...a)),10);
const iron=0x232829,steel=0x898477,cream=0xffe1a9,ivory=0xfff9d5;

// Extra details are baked into the same 30 m street mesh as the buildings.
export function quay({k,b,canal,box,flat,wire,add,pole,lamp,cube}){
  const s=canal.side;
  const x=s*(width(k*6)-.15),bank=8.65*s;
  const rail=(i,y)=>[s*(width(k*6+i)-.15),y,-i];
  for(let j=-3;j<3;j+=2){
    const [xx,,zz]=rail(j,0);
    box(xx,.53,zz,.085,1.06,.085,iron);
    box(xx,.13,zz,.135,.26,.135,0x303539);
    box(xx,.88,zz,.095,.06,.095,cream);
    for(const y of [.35,.67,1.03])wire(b,...rail(j,y),...rail(j+2,y),y===1.03?.071:.036,iron);
    wire(b,...rail(j,1.069),...rail(j+2,1.069),.012,steel);
  }
  for(let j=-3;j<3;j++){
    const curb=point(k*6+j+.5,s*(width(k*6+j+.5)-.34));
    add(cube,curb,0,.009,0,.067,.013,.98,0xb3934c);
  }
  box(9.86*s,.027,0,2.53,.27,6.01,0x374141);
  box(bank,.12,0,.13,.18,6,0x797267);
  for(let j=-3;j<3;j+=1.5)box(bank,.61,j,.07,.95,.07,iron);
  for(const y of [.51,1.02])box(bank,y,0,.063,.057,6,0x464b46);
  if(k===canal.last||k===canal.first){
    const end=k===canal.last?-2.9:2.9;
    box(s*6,.09,end,7,.38,.29,0x383833);
    box(s*6,1.17,end,7,.092,.083,steel);
    for(let j=3;j<10;j+=.5)box(s*j,.63,end,.05,1.06,.05,iron);
    if(k===canal.last){
      box(s*6,5,end-.49,7.3,11,1,0x222831);
      flat(s*6,4.74,end+.06,6.95,8.76,0xb9bfc9,0,'tower1',.7);
    }
  }
  if(k%3===0){
    const l=x+.12*s;
    add(pole,b,l,1.78,-1.1,.091,3.56,.091,iron);
    for(const dy of [-.32,.32])box(l,3.4+dy,-1.1,.29,.074,.29,iron);
    box(l,3.4,-1.1,.235,.61,.235,0xd9faff,0,'solid',2);
    for(const dir of [-1,1])box(l+dir*.115,3.41,-.976,.023,.66,.025,iron);
    box(l,3.41,-.974,.251,.026,.027,iron);
  }
  if(k%4===1||k===3){
    // Step-through commuter with a front basket, rack, hubs and spokes.
    const xx=x-s*.3,col=k===1?0x8f4a26:0x40666c;
    const tube=(y,z,Y,Z,r=.029,paint=col)=>wire(b,xx,y,z,xx,Y,Z,r,paint,pole);
    for(const z of [-.54,.54]){
      add(tyre,b,xx,.348,z,1,1,1,0x121318,Math.PI/2);
      add(rim,b,xx,.348,z,1,1,1,steel,Math.PI/2);
      for(let a=0;a<6.28;a+=Math.PI/11)tube(.348,z,.348+.3*Math.cos(a),z+.3*Math.sin(a),.004,steel);
      add(pole,b,xx,.348,z,.048,.11,.048,steel,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2));
      add(lamp,b,xx,.006,z,.145,.01,.42,0x101116);
    }
    tube(.348,.54,.35,.04,.021);tube(.348,.54,.74,.21,.018);
    add(gear,b,xx-s*.044,.35,.04,1,1,1,iron,Math.PI/2);
    tube(.435,.04,.38,.54,.014,iron);tube(.262,.04,.32,.54,.012,iron);
    tube(.232,.15,.468,-.07,.022,steel);
    for(const dir of [-1,1])box(xx+.08*dir,.35+.118*dir,.04-.11*dir,.118,.024,.066,iron);
    tube(.348,.54,.743,.59,.012,steel);
    tube(.35,.04,.85,.26,.043);tube(.35,.04,.72,-.36,.044);
    tube(.348,-.54,1.02,-.29);tube(1.02,-.29,1.11,-.13,.026,steel);
    wire(b,xx-.258,1.11,-.13,xx+.258,1.11,-.13,.022,steel,pole);
    for(const dir of [-1,1])wire(b,xx+.25*dir,1.11,-.13,xx+.25*dir,1.13,.015,.034,iron,pole);
    tube(.348,-.54,.81,-.66,.012,steel);
    add(lamp,b,xx,.87,.23,.2,.088,.29,iron);
    for(const dir of [-1,1])wire(b,xx+dir*.074,.74,.3,xx+dir*.074,.74,.72,.014,steel,pole);
    for(let j=0;j<5;j++)box(xx,.74,.32+j*.1,.15,.012,.012,steel);
    box(xx,.7,.72,.074,.049,.03,0xff3319);
    for(let j=0;j<5;j++)for(const dir of [-1,1]){
      box(xx,.81+.054*j,-.57+dir*.16,.39,.013,.013,iron);
      box(xx+dir*.19,.81+.054*j,-.57,.014,.013,.32,iron);
    }
    for(let j=-2;j<=2;j++)for(const dir of [-1,1]){
      box(xx+.089*j,.92,-.57+.16*dir,.012,.226,.017,iron);
      box(xx+.19*dir,.92,-.57+.076*j,.014,.226,.013,iron);
    }
  }
  if(k===canal.last-1){
    const xx=s*4.34;
    box(xx,6.84,0,7.56,6.61,.33,iron);
    flat(xx,6.84,.18,7.32,6.42,0xffffff,0,'moon',1.83);
    for(const dir of [-1,1]){
      box(xx+dir*2.36,3.54,-.29,.17,7.08,.21,iron);
      box(xx+dir*3.67,6.84,.18,.045,6.48,.04,0xff7745,0,'solid',1.77);
    }
  }
}

export function kitchen({s,w,b,box,side,add,wire,lantern,pole,lamp,seed}){
  const front=o=>s*(w-o),wood=0x85422a;
  side(-.13,1.36,0,5.49,2.63,0xffffff,'cedar',.87);
  side(-.15,1.67,0,3.88,1.48,0xffdc9d,'window'+(seed%2),.22);
  for(const y of [1.48,1.78,2.08])box(front(.245),y,0,.22,.036,3.86,0x482518);
  for(let j=-5;j<=5;j++){
    const z=j*.348;
    box(front(.30),1.62,z,.012,.22,.155,j%2?0xe4c598:0xb69c76);
    box(front(.31),1.66,z,.012,.025,.112,0x4b2315);
    box(front(.31),1.59,z,.012,.041,.057,0xa73216);
  }
  for(const z of [-2.61,-2,2,2.61])box(front(.22),1.37,z,.23,2.75,.096,wood);
  box(front(.58),.52,0,.76,1.03,5.24,wood);
  side(-.97,.52,0,5.26,1,0xffffff,'cedar');
  box(front(.61),1.03,0,1.01,.085,5.5,0xc37745);
  box(front(1.12),1.068,0,.017,.019,5.47,cream);
  box(front(.6),2.62,0,1.31,.1,5.8,0x4a291b);
  for(let i=-2.8;i<=2.8;i+=.29)box(front(.66),2.55,i,1.32,.09,.064,0x743a23);
  for(let i=0;i<8;i++)side(-1.12,2.29+.02*Math.sin(i*3.9),s*(i-3.5)*.567,.553,.55,ivory,'flap'+i,1.14);
  for(const j of [-2.21,2.21]){
    lantern(b,front(1.13),1.87,j,1.01,1);
    side(-.255,1.5,j,.42,.59,ivory,'paper');
  }
  for(let i=-2;i<=2;i++){
    const z=i*.87;
    add(pole,b,front(1.4),.704,z,.37,.075,.37,0x913d22);
    for(const a of [-1,1])for(const h of [-1,1])
      wire(b,front(1.4+.089*a),.69,z+.082*h,front(1.4+.15*a),.13,z+.147*h,.027,steel);
    for(const a of [-1,1]){
      box(front(1.4+.126*a),.34,z,.023,.026,.26,steel);
      box(front(1.4),.34,z+.126*a,.26,.026,.023,steel);
    }
    add(lamp,b,front(1.4),.149,z,.48,.01,.48,0x26201d);
    const cx=front(.74);
    add(bowl,b,cx,1.14,z,.222,.129,.222,0xb7a084);
    add(pole,b,cx,1.184,z,.187,.014,.187,0x884217);
    add(lamp,b,cx,1.076,z,.259,.01,.241,0x4f2d1c);
    add(pole,b,cx,1.15,z+.29,.085,.16,.085,iron);
    for(let q=-1;q<=1;q++)wire(b,cx,1.22,z+.29,cx+q*.034,1.34,z+.29+q*.02,.012,cream);
  }
  for(let i=0;i<11;i++){
    const z=i*.304-1.58;
    add(pole,b,front(.4),1.217,z,.095,.29,.095,[iron,0x6d471c,0x16271a][i%3]);
    add(pole,b,front(.4),1.39,z,.038,.107,.038,steel);
    add(pole,b,front(.4),1.19,z,.097,.115,.097,i%2?cream:0x903b23);
    add(pole,b,front(.4),1.21,z,.105,.018,.105,iron);
    add(lamp,b,front(.4),1.075,z,.133,.01,.141,0x48281c);
  }
  for(const z of [-1.63,1.63])box(front(.81),2.48,z,.064,.04,1.09,cream,0,'solid',1.72);
}
