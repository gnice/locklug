import {storefront} from './signage.mjs?v=7';
import * as T from 'https://esm.sh/three@0.181.1';
import {paint} from './paint.mjs?v=7';
import {point,width,legs,beats} from './relay.mjs?v=7';

const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),lamp=new T.SphereGeometry(.5,12,10);
const cone=new T.CylinderGeometry(.07,.5,1,10),pole=new T.CylinderGeometry(.5,.5,1,8);
const up=new T.Vector3(0,1,0),pi=Math.PI;
export function alley(scene,time){
  const {map,tiles}=paint();
  const mat=new T.ShaderMaterial({
    uniforms:{atlas:{value:map},time},side:T.DoubleSide,
    vertexShader:`attribute vec3 tint; attribute float flicker;
      varying vec3 col;varying vec2 tex;uniform float time;
      void main(){
        float t=time+flicker;
        float dim=flicker==0.?1.:1.-.76*step(.88,sin(t*2.3))*step(.22,cos(41.*t+sin(t*37.)));
        col=tint*dim;tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform sampler2D atlas;varying vec3 col; varying vec2 tex;
      void main(){
        float z=gl_FragCoord.z/gl_FragCoord.w;
        vec3 c=texture2D(atlas,tex).rgb*col;
        gl_FragColor=vec4(mix(c,vec3(.056,.044,.182),1.-exp(-.00046*z*z)),1.);
      }`
  });
  const loaded=new Map();
  function district(id){
    const pos=[],uv=[],index=[],tints=[],flickers=[];
    const obj=new T.Object3D(),v=new T.Vector3(),rgb=new T.Color();
    let seed=3721+id*547;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    function add(shape,base,x,y,z,w,h,l,color,spin=0,tile='solid',gain=1,flicker=0,tilt=0){
      const start=pos.length/3,{yaw}=base;
      obj.position.set(base.x+x*Math.cos(yaw)-z*Math.sin(yaw),y,base.z+x*Math.sin(yaw)+z*Math.cos(yaw));
      if(spin.isQuaternion)obj.quaternion.copy(spin);
      else obj.rotation.set(tilt,spin-yaw,0,'YXZ');
      if(tile.startsWith('bar')||tile.startsWith('gate')){
        obj.rotateZ(-pi/2);[w,h]=[h,w];
      }
      obj.scale.set(w,h,l);obj.updateMatrix();
      const [a,b,c,e]=tiles[tile],{position,uv:st,normal}=shape.attributes;
      rgb.set(color).multiplyScalar(gain);
      for(let i=0;i<position.count;i++){
        v.fromBufferAttribute(position,i).applyMatrix4(obj.matrix);
        pos.push(v.x,v.y,v.z);uv.push(a+st.getX(i)*c,b+st.getY(i)*e);
        const shade=shape===cube?.66+.34*Math.abs(normal.getZ(i))+.19*normal.getY(i):1;
        tints.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);flickers.push(flicker);
      }
      for(const j of shape.index.array)index.push(start+j);
    }
    function wire(b,x,y,z,X,Y,Z,r,col){
      const u=new T.Vector3(X-x,Y-y,Z-z).applyAxisAngle(up,-b.yaw);
      const len=u.length(),rot=new T.Quaternion().setFromUnitVectors(up,u.normalize());
      add(cube,b,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,col,rot);
    }
    const black=0x0b0a1b,metal=0x42375a,white=0xffffff;
    function lantern(b,x,y,z,size=1){
      add(lamp,b,x,y,z,.42*size,.65*size,.42*size,white,0,'lamp',2.1);
      add(pole,b,x,y,z,.22*size,.64*size,.22*size,black);
    }
    for(let k=id*5;k<(id+1)*5;k++){
      const d=k*6,b=point(d),w=width(d),leg=d<270?0:d<540?1:2;
      const box=(...a)=>add(cube,b,...a),flat=(x,y,z,width,height,col,spin,...a)=>add(plane,b,x,y,z,width,height,1,col,spin,...a);
      const neon=leg===1?0x36eafa:leg===0?0xff3869:0xffb342;
      for(const s of [-1,1]){
        const angle=-s*pi/2,side=(off,y,z,width,height,col=white,...a)=>flat(s*(w+off),y,z,width,height,col,angle,...a);
        const h=4.9+random()*5.2,m=leg===1&&random()<.66?3:leg===2&&random()<.58?1:Math.floor(random()*4);
        box(s*(w+2),h*.5,0,3.4,h,6.45,[0x24172b,0x172040,0x311934,0x191427][m]);
        box(s*(w+1.9),h+.07,0,3.6,.15,6.5,black);
        for(let level=4.43;level<h-.3;level+=2.5){
          box(s*(w+.04),level-.87,0,.7,.1,6,black);
          for(let j=-2;j<=2;j+=2){
            const lit=random()>.49;
            side(.25,level,j,1.65,1.34,lit?(random()>.5?0xb5584c:0x57558f):0x121327);
            for(let q=-1;q<2;q++)box(s*(w+.22),level,j+q*.8,.06,1.41,.06,black);
            box(s*(w+.21),level+.28,j,.06,.054,1.62,black);
          }
          for(let i=0;i<2;i++)box(s*(w-.26),level-.25-i*.47,0,.045,.045,6,black);
          for(let z=-3;z<3;z+=.46)box(s*(w-.26),level-.59,z,.027,.73,.03,black);
        }
        // Recessed storefront, awning, noren, narrow timber frames and lit menu.
        box(s*(w+.14),1.52,0,.5,3.1,6.2,black);
        side(-.13,1.27,0,5.34,2.35,white,'window'+m,leg===1?.74:1.28);
        for(let z=-2.6;z<2.9;z+=1.31)box(s*(w-.19),1.22,z,.16,2.57,.095,0x2c1724);
        box(s*(w-.17),2.64,0,.65,.13,5.75,black);
        box(s*(w-.46),2.53,0,.14,.26,5.72,[0x992333,0x251945,0x711628,0x192143][m]);
        box(s*(w-.54),2.44,0,.024,.031,5.6,random()<.52?neon:0xff9854);
        const {blade,fascia,marquee}=storefront(k,s);
        side(-.28,3.04,-.46,3.67,.69,white,fascia===null?'bar'+m:'barLogo'+fascia,1.65,random()>.82?random()*13:0);
        side(-.32,1.39,1.91,.48,.67,white,'paper');
        box(s*(w-.14),.072,0,.88,.144,6.35,0x332745);
        box(s*(w-.17),2.55,-2.81,.12,5.1,.11,metal);
        if(random()>.80){
          box(s*(w-.46),1.03,-1.97,.65,1.88,1,0x71172d);
          side(-.801,1.03,-1.97,.99,1.87,white,'vending',1.38);
        }else{
          side(-.52,3.1,2.03,1.02,.66,0xaca3bf,'ac');
          for(let j=0;j<3;j++)lantern(b,s*(w-.6),2.05,-2.24+j*.58,.85);
        }
        if(leg===1){
          box(s*(w-.57),2.6,0,.05,.065,5.6,0x32fffa,0,'solid',2.4);
          for(let j=-2;j<=2;j+=2)box(s*(w-.3),1.22,j,.03,2.28,.03,0xfc37bf,0,'solid',2);
        }
        if(leg===2&&k%2===0){
          for(let j=0;j<5;j++){
            box(s*(w-.25),.32+j*.18,.1,.045,.08,3.55,0x542626);
            box(s*(w-.29),.32+j*.18,.1,.038,.016,3.55,0xcd5628);
          }
        }
        if(random()>.34)lantern(b,s*(w-.63),2.01,1.19,1.15);
        // Double-sided blade signs stand proud of the buildings.
        const length=1.55+random()*1.33,y=2.85+length*.5+random()*.55;
        const sign=leg===1?[1,5,7,9,13,15][Math.floor(random()*6)]:Math.floor(random()*16),x=s*(w-.68),z=s===1?1.75:-1.16;
        const flicker=random()>.6?random()*70:0;
        if(marquee===null){
          const art=blade===null?'sign'+sign:'blade'+blade;
          box(x,y,z,.789,length+.072,.185,black);
          flat(x,y,z+.098,.732,length,white,0,art,1.61,flicker);
          flat(x,y,z-.098,.732,length,white,pi,art,1.9);
          for(let j of [-1,1])box(s*(w-.33),y+j*length*.38,z,1.18,.05,.075,black);
        }else{
          // Short projecting neon on a steel arm, facing approaching riders.
          const mx=s*(w-1.33),mz=k===2 ? .57 : -2.04;
          box(mx,3.57,mz,2.28,.056,.12,black);
          box(s*(w-.15),3.57,mz,1.18,.08,.17,black);
          box(mx,3.16,mz,2.15,.74,.16,black);
          flat(mx,3.16,mz+.09,2.08,.66,white,0,'barLogo'+marquee,1.57);
          flat(mx,3.16,mz-.09,2.08,.66,white,pi,'barLogo'+marquee,1.57);
        }
        if(k%2===0){
          box(s*(w-.15),4.3,2.68,.139,8.6,.14,black);
          box(s*(w-.33),6.22,2.68,1.52,.09,.08,black);
          for(let u=0;u<4;u++){
            let xx=s*(w-.96+.116*u),yy=6.32+u*.22;
            wire(b,xx,yy,2.6,xx,yy-.58,-3.27,.026,black);
            const next=point(d+12,s*(width(d+12)-.96+.116*u));
            const loc=new T.Vector3(next.x-b.x,0,next.z-b.z).applyAxisAngle(up,b.yaw);
            wire(b,xx,yy-.58,-3.27,loc.x,yy,loc.z+2.7,.026,black);
          }
        }
        if(k%3===0){
          const tall=10+random()*20;
          box(s*(w+9),tall/2,0,7,tall,13,0x161634);
          side(5.42,tall/2,0,12.7,tall,0xc2c4f8,'tower'+(k%2===0?0:1));
        }
        // Broken white shoulder stripe and rain gutter follow curved sections.
        for(let j=-3;j<3;j+=1){
          const t=point(d+j+.5,s*(width(d+j+.5)-.88));
          add(cube,t,0,.008,0,.043,.012,.97,0x95798a);
          if(j===0)for(let f=-3;f<=3;f++)add(cube,t,s*.14,.015,f*.068,.19,.013,.03,black);
        }
      }
      for(let u=0;u<3;u++)wire(b,-w,5.23+.2*u,2.7,0,4.87+.13*u,.3,.023,black),
        wire(b,0,4.87+.13*u,.3,w,5.83+.2*u,-1.92,.023,black);
      if((k+2)%3===0){
        const count=9;
        const sag=t=>3.92+Math.pow(2*t-1,2)*.83;
        for(let j=0;j<count;j++){
          const a=j/count,t=(j+1)/count;
          wire(b,w*(2*a-1),sag(a),0,w*(2*t-1),sag(t),0,.03,black);
          if(j>0&&leg!==1)lantern(b,w*(2*a-1),sag(a)-.28,0,.94);
          if(j>0&&leg===1)add(lamp,b,w*(2*a-1),sag(a)-.17,0,.21,.45,.21,j%2?0x32ffff:0xff38b5,0,'solid',2.3);
        }
      }
      if(k===7){
        // A warm lattice beacon in the gap above the first bend.
        for(let y=0;y<30;y++){
          const r=t=>.16+4*Math.pow(1-t/30,2);
          for(let s of [-1,1]){
            wire(b,r(y)*s,y,-28,r(y+1)*s,y+1,-28,.18,0xff5620);
            wire(b,r(y)*s,y,-28,-r(y+1)*s,y+1,-28,.084,0xff8430);
          }
          if(y===13||y===22)box(0,y,-28,r(y)*3,.73,2,0xffedce);
        }
        box(0,31,-28,.19,4,.2,0xff3333);
      }
      const i=legs.findIndex(l=>l.end===d);
      if(i>=0){
        const color=[0x4dffff,0xffbf38,0xff2560][i];
        for(let s of [-1,1])box(s*(w-.74),1.92,0,.15,3.84,.16,color,0,'solid',3);
        box(0,3.39,0,w*2-1.29,1.16,.19,color,0,'solid',2);
        flat(0,3.4,.11,w*2-1.42,1,white,0,'gate'+i,2);
        for(let j=-6;j<6;j++)for(let r=0;r<2;r++)box(j*.29+.146,.012,.29*r,.29,.018,.29,(r+j)%2?white:black);
      }
    }
    for(const [d,x,l] of beats){
      if(Math.floor((d+3)/30)!==id)continue;
      const b=point(d,x),c=point(d,l);
      for(const off of [-.24,.24]){
        add(cube,b,off,.04,0,.35,.08,.35,0xff4106);
        add(cone,b,off,.36,0,.32,.63,.32,0xff4909,0,'solid',2);
        for(let j=0;j<2;j++)add(pole,b,off,.3+.18*j,0,.239-.08*j,.073,.239-.08*j,0xfff3c1,0,'solid',2);
      }
      for(let j=0;j<4;j++)for(let s of [-1,1])
        wire(c,0,.026,j*.56-.4,s*.57,.026,j*.56,.109,0x28ffce);
    }
    const g=new T.BufferGeometry();
    for(const [attr,arr,size] of [['position',pos,3],['tint',tints,3],['flicker',flickers,1],['uv',uv,2]])
      g.setAttribute(attr,new T.Float32BufferAttribute(arr,size));
    g.setIndex(index);g.computeBoundingSphere();
    const m=new T.Mesh(g,mat);scene.add(m);loaded.set(id,m);
  }
  return d=>{
    const start=Math.floor((d-12)/30),end=Math.floor((d+81)/30);
    for(const [i,m] of loaded)if(i<start||i>end){scene.remove(m);m.geometry.dispose();loaded.delete(i)}
    for(let i=start;i<=end;i++)if(!loaded.has(i))district(i);
  };
}
