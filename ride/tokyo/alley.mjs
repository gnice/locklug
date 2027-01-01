import {metro,skyway} from './lines.mjs?v=routes1';
import {quay,kitchen} from './streetside.mjs?v=routes1';
import {bankAt} from './waterfront.mjs?v=routes1';
import {shadeAt,fixtureAt} from './backstreet.mjs?v=13';
import {shopAt,festoon,stores} from './district.mjs?v=year2';
import * as T from 'https://esm.sh/three@0.181.1';
import {paint} from './paint.mjs?v=routes1';
import {point,width,legs,beats,grade,drops,districtAt,skyline as openness} from './relay.mjs?v=routes1';

const keg=new T.LatheGeometry([[0,-.5],[.41,-.5],[.46,-.45],[.5,-.26],[.51,0],[.5,.26],[.46,.45],[.41,.5],[0,.5]].map(p=>new T.Vector2(...p)),32);
for(let i=0;i<keg.attributes.uv.count;i++)keg.attributes.uv.setY(i,keg.attributes.position.getY(i)+.5);
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),lamp=new T.SphereGeometry(.5,12,10);
const cone=new T.CylinderGeometry(.07,.5,1,10),pole=new T.CylinderGeometry(.5,.5,1,8);
const lanternBodies=[lamp,new T.CylinderGeometry(.5,.5,1,12),new T.CylinderGeometry(.48,.48,1,4),
  new T.LatheGeometry([[.17,-.5],[.45,-.37],[.5,-.22],[.5,.22],[.45,.37],[.17,.5]].map(p=>new T.Vector2(...p)),12)];
const up=new T.Vector3(0,1,0),pi=Math.PI;
export function alley(scene,time,light,grain){
  const {map,tiles}=paint(),openSky={value:0};
  const mat=new T.ShaderMaterial({
    uniforms:{...light,grain,train:{value:new T.Vector4(...tiles.barTrain)},atlas:{value:map},time,openSky},side:T.DoubleSide,
    vertexShader:`attribute vec3 tint; attribute float flicker;
      varying vec3 col,world;varying vec2 tex;uniform float time;
      uniform vec3 source;uniform vec2 forward;uniform float slope;varying vec3 beam;
      void main(){
        float t=time+flicker;
        float dim=flicker==0.?1.:1.-.76*step(.88,sin(t*2.3))*step(.22,cos(41.*t+sin(t*37.)));
        vec3 delta=position-source;
        float distanceAlong=dot(delta.xz,forward);
        beam=vec3(dot(delta.xz,vec2(-forward.y,forward.x)),delta.y+(.143-slope)*distanceAlong,distanceAlong);
        world=position;col=tint*dim;tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 beam,world; uniform sampler2D atlas,grain;uniform vec4 train;uniform float time;uniform float openSky;varying vec3 col; varying vec2 tex;
      void main(){
        float z=gl_FragCoord.z/gl_FragCoord.w;
        vec2 sampleAt=tex;
        // The train is the sole surface with a negative atlas coordinate.
        if(tex.y<0.)sampleAt.y=train.y+train.w*fract((-tex.y-train.y)/train.w+time*1.14);
        vec3 c=texture2D(atlas,sampleAt).rgb*col;
        // Mottled concrete and rain stains. Keep the lit lettering clean.
        vec2 wall=vec2(world.x+world.z,world.y);
        float grit=texture2D(grain,wall*.34).r-.5;
        float streak=texture2D(grain,wall*vec2(.053,.004)).r-.5;
        float quiet=1.-smoothstep(.09,.58,max(max(c.r,c.g),c.b));
        c*=1.+quiet*(.44*grit+.42*streak);
        // Spill from practical lights in the rain, kept local to the start.
        if(world.y>0.&&world.z>-38.&&world.z<9.){
          vec2 v=vec2(world.x-2.6,mod(world.z+10.1,18.)-9.);
          float falloff=1./(1.+dot(v,v)+.52*pow(abs(world.y-3.4),2.));
          c+=vec3(.15,.23,.26)*falloff*(quiet+.2);
        }
        if(beam.z>0.&&beam.z<12.){
          vec2 uvBeam=beam.xy/(vec2(.35,.16)+vec2(.24,.15)*beam.z);
          float hit=(1.-smoothstep(.05,1.35,dot(uvBeam,uvBeam)))*(1.-smoothstep(3.,12.,beam.z));
          c+=vec3(.12,.2,.28)*hit*(.16+min(c,vec3(.44)));
        }
        gl_FragColor=vec4(mix(c,mix(vec3(.044,.079,.096),vec3(.056,.044,.182),openSky),mix(1.-exp(-.00032*z*z),1.-exp(-.006*z),openSky)),1.);
      }`
  });
  const loaded=new Map();
  function* district(id){
    const pos=[],uv=[],index=[],tints=[],flickers=[],overhangs=[];
    // Keep bridges, gantries and strings of lanterns at the end of the
    // same draw call. Aerial shots can see through them without a shader pass.
    let faces=index;
    const obj=new T.Object3D(),v=new T.Vector3(),rgb=new T.Color();
    let seed=3721+id*547;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    let exposure=1;
    function add(shape,base,x,y,z,w,h,l,color,spin=0,tile='solid',gain=1,flicker=0,tilt=0){
      const start=pos.length/3,{yaw}=base;
      obj.position.set(base.x+x*Math.cos(yaw)-z*Math.sin(yaw),base.y+y,base.z+x*Math.sin(yaw)+z*Math.cos(yaw));
      if(spin.isQuaternion)obj.quaternion.copy(spin);
      else obj.rotation.set(tilt,spin-yaw,0,'YXZ');
      if(tile.startsWith('bar')||tile.startsWith('gate')||tile.startsWith('crest')){
        obj.rotateZ(-pi/2);[w,h]=[h,w];
      }
      obj.scale.set(w,h,l);obj.updateMatrix();
      const [a,b,c,e]=tiles[tile],{position,uv:st,normal}=shape.attributes;
      rgb.set(color).multiplyScalar(gain*exposure);
      for(let i=0;i<position.count;i++){
        v.fromBufferAttribute(position,i).applyMatrix4(obj.matrix);
        // Keep boost ribbons and cargo flush with the local road plane.
        if(base.slope)v.y+=base.slope*((v.x-base.x)*Math.sin(yaw)-(v.z-base.z)*Math.cos(yaw));
        pos.push(v.x,v.y,v.z);uv.push(a+st.getX(i)*c,(tile==='barTrain'?-1:1)*(b+st.getY(i)*e));
        let shade=1;
        if(shape===cube)shade=.66+.34*Math.abs(normal.getZ(i))+.19*normal.getY(i);
        // Curved metal picks up a thin highlight on the lamp side.
        if(shape!==cube&&shape!==plane){
          const nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i);
          shade=.61+.27*ny+.2*nz+.13*nx+.44*Math.pow(Math.abs(.88*nx+.475*nz),12);
        }
        if(shape===keg)shade=.55-.4*normal.getZ(i)+.13*normal.getX(i);
        // Warm spill under the eaves and cooler, dimmer upper stories.
        const height=v.y-base.y;
        const shop=tile==='solid'&&gain===1&&height>0&&height<4&&Math.abs(x)>1.86;
        const warm=shop?.26*Math.max(0,1-Math.abs(height-2.22)*.49):0;
        if(shop)shade*=.55+.35*Math.min(1,height);
        tints.push(rgb.r*shade*(1+warm),rgb.g*shade,rgb.b*shade*(1-.45*warm));flickers.push(flicker);
      }
      for(const j of shape.index.array)faces.push(start+j);
    }
    function wire(b,x,y,z,X,Y,Z,r,col,shape=cube){
      const u=new T.Vector3(X-x,Y-y,Z-z).applyAxisAngle(up,-b.yaw);
      const len=u.length(),rot=new T.Quaternion().setFromUnitVectors(up,u.normalize());
      add(shape,b,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,col,rot);
    }
    const black=0x15181c,metal=0x525052,white=0xffffff;
    function lantern(b,x,y,z,size,style){
      const form=(style*5+(style>>2))%4,h=[.51,.64,.6,.65][form]*size,r=[.5,.33,.4,.42][form]*size;
      add(lanternBodies[form],b,x,y,z,r,h,r,white,form===2?pi/4:pi/6,'lamp'+style,1.94);
      for(const dir of [-1,1])add(pole,b,x,y+dir*(h*.5-.012),z,r*(form===0?.47:.86),.057*size,r*(form===0?.47:.86),black);
      if(style%3===0)add(pole,b,x,y-h*.5-.065,z,.046,.13,.046,0xc32526);
      return h*.5;
    }
    for(let k=id*5;k<(id+1)*5;k++){
      if(k!==id*5)yield;
      const d=k*6,b=point(d),w=width(d),leg=districtAt(d);
      const box=(...a)=>add(cube,b,...a),flat=(x,y,z,width,height,col,spin,...a)=>add(plane,b,x,y,z,width,height,1,col,spin,...a);
      const shade=shadeAt(d),fixture=fixtureAt(k),canal=bankAt(k);
      const i=legs.findIndex(l=>l.end===d);
      if(i>=0){
        const color=[0x4dffff,0xffbf38,0xff2560][i],span=w-(i===2?.18:.74);
        for(let s of [-1,1])box(s*span,1.92,0,.15,3.84,.16,color,0,'solid',3);
        faces=overhangs;
        box(0,3.39,0,span*2+.19,1.16,.19,color,0,'solid',2);
        flat(0,3.4,.11,Math.min(5,span*2),1,white,0,'gate'+i,2);
        faces=index;
        const count=Math.round(span/.29),cell=span/count;
        for(let j=-count;j<count;j++)for(let r=0;r<2;r++)
          box((j+.5)*cell,.012,cell*r,cell,.018,cell,(r+j)%2?white:black);
      }
      if(leg){
        // Keep roof faces last for the drone cutaway. Join adjacent bays
        // exactly even on the inside of the steepest descending corners.
        const roof=on=>{faces=on?overhangs:index};
        const strip=(side,dx,y,dx2,y2,color,gain=1,toCenter=false)=>{
          rgb.set(color).multiplyScalar(gain);
          const [u,v]=tiles.solid;
          for(let j=0;j<=4;j++){
            const at=d-3+j*1.5,r=width(at);
            const start=pos.length/3;
            for(const edge of [false,true]){
              const offset=edge&&toCenter?0:side*(r+(edge?dx2:dx));
              const q=point(at,offset);
              pos.push(q.x,q.y+(edge?y2:y),q.z);
              uv.push(u,v);tints.push(rgb.r,rgb.g,rgb.b);flickers.push(0);
            }
            if(j)faces.push(start-2,start-1,start,start,start-1,start+1);
          }
        };
        function chevron(at,side,tile){
          const q=point(at,side*(width(at)-.085));
          q.slope=grade(at);
          add(plane,q,0,1.74,0,1.08,.92,1,white,-side*pi/2,tile,2.2);
        }
        (leg===1?metro:skyway)({d,w,b,box,flat,wire,strip,roof,chevron});
        continue;
      }
      const neon=0xff3869;
      if(d>drops[0].start&&d<drops[0].end){
        // Short open pylons preserve the view off the deck. Luminous
        // crossbars frame the transition to and from each street.
        const portal=d===drops[0].start+3||d===drops[0].end-3;
        const cyan=0x25eaff,pink=0xff2067;
        for(const dir of [-1,1]){
          const col=dir===1?cyan:pink,x=dir*(w-.035);
          box(x,.25,0,.11,.76,.14,black);
          box(x,.53,0,.13,.19,.16,col,0,'solid',3.2);
          if(portal){
            const r=dir*(w+.32);
            box(r,2.55,0,.39,5.7,.55,black);
            box(r-dir*.145,2.65,.29,.063,5.2,.052,col,0,'solid',3.7);
            box(r,4.06,0,.61,.36,.7,metal);
            box(r,4.06,.36,.62,.09,.03,col,0,'solid',3);
          }
        }
        if(portal){
          faces=overhangs;
          box(0,5.04,0,2*w+2.15,.42,.65,black);
          box(0,4.83,.31,2*w+2.13,.061,.07,neon,0,'solid',3.9);
          box(0,4.27,0,2*w+1.12,.13,.29,neon,0,'solid',1.5);
          faces=index;
          for(const s of [-1,1])lantern(b,s*(w-.26),3.78,0,1.12,1);
        }
        continue;
      }
      // The alley is a rooftop district with a foundation extending
      // below the road. Avoid a floating row of houses on re-entry.
      if(!canal&&(Math.abs(d-drops[0].start)<34||Math.abs(d-drops[0].end)<68)){
        box(0,-53,0,2*w+6.8,105.96,6.6,0x101128);
        if(d===drops[0].end+3){
          for(let y=2;y<84;y+=3.5){
            for(let x=-5;x<=5;x++)if(random()>.28)
              box(x,-y,3.32,.56,.87,.08,random()>.62?neon:0x528edd,0,'solid',.71);
          }
        }
      }
      if(canal)quay({k,b,canal,box,flat,wire,add,pole,lamp,cube});
      for(const s of [-1,1]){
        const across=canal?.side===s;
        const {wall,sign,kind,seed}=shopAt(k,s);
        const offHours=shade>.5,closed=offHours&&(k+Number(s>0)*2)%5!==0;
        const stall=!closed&&(k===0&&s===-1||k>0&&kind>=12&&kind!==15||across&&k%4===2);
        const w=(across?10.85:width(d))+(stall?1.09:0);
        const levelGain=1-shade*(closed?.936:.64);
        exposure=levelGain;
        const angle=-s*pi/2,side=(off,y,z,width,height,col=white,...a)=>flat(s*(w+off),y,z,width,height,col,angle,...a);
        const h=4.9+random()*5.2,m=Math.floor(random()*4);
        box(s*(w+2),h*.5,0,3.4,h,6.45,[0x3b3430,0x243238,0x433530,0x212c33][m]);
        box(s*(w+1.9),h+.07,0,3.6,.15,6.5,black);
        for(let level=4.43;level<h-.3;level+=2.5){
          box(s*(w+.04),level-.87,0,.7,.1,6,black);
          for(let j=-2;j<=2;j+=2){
            const lit=random()>.49;
            side(.25,level,j,1.65,1.34,lit?(random()>.5?0xb88553:0x596971):0x151e24);
            for(let q=-1;q<2;q++)box(s*(w+.22),level,j+q*.8,.06,1.41,.06,black);
            box(s*(w+.21),level+.28,j,.06,.054,1.62,black);
          }
          for(let i=0;i<2;i++)box(s*(w-.26),level-.25-i*.47,0,.045,.045,6,black);
          for(let z=-3;z<3;z+=.46)box(s*(w-.26),level-.59,z,.027,.73,.03,black);
        }
        const trim=stores[kind]?.[2]??neon,awning=stores[kind]?.[3]??0x951535;
        const glass=kind<12,traditional=!glass||[0,1,4,8,10].includes(kind);
        box(s*(w+.14),1.52,0,.5,3.1,6.2,black);
        if(stall){
          kitchen({s,w,b,box,side,add,wire,lantern,pole,lamp,seed});
        }else if(closed){
          // Rusted roll-up doors under steel lintels, with mismatched utility runs.
          exposure=1;
          const brightness=fixture?.side===s?1.28:.58+(seed%5)*.055;
          side(-.145,1.28,0,5.4,2.37,white,'shutter'+((k+(s===1?2:0))%4),brightness);
          for(const j of [-2.71,2.71])box(s*(w-.21),1.34,j,.28,2.64,.25,0x353342);
          box(s*(w-.32),2.55,0,.53,.22,5.66,0x392734);
          for(const y of [2.39,2.59])box(s*(w-.6),y,0,.07,.042,5.62,0x765139);
          for(let j=0;j<2;j++){
            const z=(seed%2===0?1:-1)*(2.48-j*.19);
            add(pole,b,s*(w-.29),2.2,z,.09,4.4,.09,j?0x553633:0x38405a);
            for(let y=.36;y<4;y+=1.14)box(s*(w-.29),y,z,.16,.08,.16,metal);
          }
          if(seed%3===1){
            box(s*(w-.26),1.69,-2.05,.25,1,.78,metal);
            side(-.397,1.69,-2.05,.74,.88,0x958d79,'ac');
          }
          if(seed%4===0){
            for(let y=.2;y<.65;y+=.15)box(s*(w-.34),y,1.94,.43,.1,1.16,0x654033);
            for(let j of [1.55,2.33])box(s*(w-.38),.4,j,.18,.58,.1,0x392537);
          }
          exposure=levelGain;
        }else{
          side(-.13,1.27,0,5.34,2.35,white,glass?'display'+kind:'window'+(kind-12),glass?.64:.9);
          const frame=traditional?0x441e23:0x221e32;
          for(const j of (glass?[-2.66,1.14,2.66]:[-2.6,-1.3,0,1.3,2.6]))box(s*(w-.2),1.25,s*j,.14,2.53,.088,frame);
          if(traditional){
            const count=2+seed%5;
            for(let j=0;j<count;j++)box(s*(w-.24),1.25,s*(-2.6+j*.11),.08,2.36,.05,frame);
          }else{
            for(const j of [-2.6,2.6])box(s*(w-.3),1.22,j,.03,2.3,.035,trim,0,'solid',1.5);
          }
          const canopy=kind===2||kind===8||kind===10;
          box(s*(w-.17),2.64,0,.65,.13,5.75,black);
          if(canopy){
            for(let j=0;j<14;j++){
              const z=-2.6+.4*j,col=j%2?awning:0xe6c398;
              box(s*(w-.4),2.61,z,.96,.08,.4,col,0);
              box(s*(w-.84),2.47,z,.08,.23,.4,col);
            }
          }else{
            box(s*(w-.46),2.53,0,.14,traditional?.26:.13,5.72,awning);
            box(s*(w-.54),2.44,0,.024,.032,5.6,trim,0,'solid',1.45);
          }
        }
        // Leave the occasional working sign on a closed shop.
        exposure=closed&&seed%6===1?.74:levelGain;
        side(-.33,3.04,0,3.72+seed%6*.19,.76,white,wall,1.32,random()>.82?random()*13:0);
        exposure=levelGain;
        if(!stall&&!closed&&(!glass||kind===2))side(-.32,1.36,1.86*s,.46,.66,white,'paper');
        box(s*(w-.14-(stall?.55:0)),.072,0,stall?1.98:.88,.144,6.35,0x45413b);
        if(!closed&&!stall){
          // Light boxes, menu stands and metal service fixtures break up
          // the repeated window plane at handlebar height.
          const end=seed%2?1:-1;
          for(const z of [-2.05,0,2.05]){
            box(s*(w-.41),2.39,z,.14,.069,.43,metal);
            box(s*(w-.41),2.34,z,.12,.031,.33,0xffefd1,0,'solid',1.6);
          }
          if(seed%3!==0){
            const z=end*1.67,x=s*(w-.53);
            box(x,.64,z,.48,.93,.09,black);
            flat(x,.65,z+.051,.43,.85,white,0,'menu'+seed%4,1.17);
            for(const dir of [-1,1])wire(b,x+dir*.2,1.1,z,x+dir*.2,.13,z-.43,.036,metal);
          }
          if(seed%4!==0){
            const z=-end*1.93;
            box(s*(w-.34),.47,z,.39,.66,1,metal);
            side(-.54,.47,z,.95,.61,0xa9a898,'ac');
          }
          if(seed%2===0)for(let j=0;j<3;j++)
            side(-.27,1.22,j*.59-1.94,.53,.63,white,'menu'+((j+seed)%4),1.16);
        }
        box(s*(w-.17),2.55,-2.81,.12,5.1,.11,metal);
        if(!stall&&!closed&&seed%9===0){
          box(s*(w-.46),1.03,-1.97,.65,1.88,1,0x71172d);
          side(-.801,1.03,-1.97,.99,1.87,white,'vending',1.27);
        }else if(!stall&&!closed&&(traditional||seed%3===0)){
          const num=traditional?1+(seed>>>7)%4:1;
          for(let j=0;j<num;j++){
            const z=(seed%2?1:-1)*(2.29-j*.57);
            const y=2.01-.11*((seed+j)%3);
            const half=lantern(b,s*(w-.61),y,z,num===1?1.17:.77,((seed>>>3)+j%2)%16);
            wire(b,s*(w-.61),y+half,z,s*(w-.47),2.61,z,.021,black);
          }
        }else if(seed%5===0)side(-.52,4.16,1.71,1.02,.66,0xaca3bf,'ac');
        if(kind===6||kind===9){
          for(let u=0;u<3;u++)box(s*(w-.37),.2+.088*u,0,.055,.04,5.1,trim);
        }
        // Two identities per address. Project the second toward the chase camera.
        exposure=closed&&seed%5===0?.83:levelGain;
        const x=s*(w-.68),z=s===1?1.75:-1.16;
        const flicker=random()>.63?random()*70:0;
        faces=overhangs;
        if(sign.startsWith('bar')){
          const mx=s*(w-(k<=2?1.33:1.14)),mz=k===2 ? .57 : -2.04;
          const y=k<=2?3.16:3.45;
          box(mx,y+.41,mz,2.28,.056,.12,black);
          box(s*(w-.15),y+.41,mz,1.18,.08,.17,black);
          box(mx,y,mz,2.15,.74,.16,black);
          for(const dir of [-1,1])flat(mx,y,mz+dir*.09,2.08,.66,white,dir===1?0:pi,sign,1.57);
        }else{
          const crest=sign.startsWith('crest');
          const length=crest?1.07:1.55+random()*1.33,y=2.76+length*.5+random()*.58;
          const span=crest?1.07:.74;
          box(x,y,z,span+.06,length+.072,.185,black);
          for(const dir of [-1,1])flat(x,y,z+dir*.098,span,length,white,dir===1?0:pi,sign,1.55,flicker);
          for(let j of [-1,1])box(s*(w-.33),y+j*length*.38,z,1.18,.05,.075,black);
        }
        faces=index;
        exposure=1-shade*.57;
        if(k%2===0&&!across){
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
        // Wrap the exit in illuminated facades. Set the adjacent towers on
        // deep piers so the outside of the bend reads from high above.
        const landing=d-drops[0].end;
        if(landing===3){
          const x=s*(w+1.96),col=s===1?0x27eaff:0xff3176;
          flat(x,h*.5,3.24,3.4,h,white,0,'tower'+Number(s>0),1.3);
          box(x,h*.5,3.32,1.87,7.43,.14,black);
          flat(x,h*.5,3.4,1.8,7.2,white,0,'blade'+(2+Number(s>0)),2.7);
          box(x-s*1.56,-14,3.39,.069,28+h,.08,col,0,'solid',2.3);
          for(let j=0;j<4;j++)flat(x,-6-12*j,3.38,3.4,11.85,white,0,'tower'+j%2,1.5);
        }
        if(k%3===0){
          const tall=10+random()*20;
          const pier=landing>0&&landing<78?108:0;
          box(s*(w+9),(tall-pier)/2,0,7,tall+pier,13,0x161634);
          if(pier){
            const x=s*(w+9),col=s===1?0xff3073:0x25eaff;
            for(let j=0;j<5;j++)flat(x,tall-9-18*j,6.53,7,17.97,white,0,'tower'+j%2,1.65);
            for(let j=0;j<5;j++)flat(x+s*3.52,tall-9-18*j,0,13,17.97,white,-angle,'tower0',1.4);
            box(x,tall-.36,6.58,7,.13,.12,col,0,'solid',2.65);
            box(x+s*3.28,tall-24,6.58,.13,48,.12,col,0,'solid',2.65);
          }
          side(5.42,tall/2,0,12.7,tall,0xc2c4f8,'tower'+(k%2===0?0:1));
        }
        if(across)continue;
        // Broken white shoulder stripe and rain gutter follow curved sections.
        for(let j=-3;j<3;j+=1){
          const t=point(d+j+.5,s*(width(d+j+.5)-.88));
          add(cube,t,0,.008,0,.043,.012,.97,0x968d75);
          if(j===0)for(let f=-3;f<=3;f++)add(cube,t,s*.14,.015,f*.068,.19,.013,.03,black);
        }
      }
      const left=canal?.side===-1?-10.95:-w,right=canal?.side===1?10.95:w;
      faces=overhangs;
      if(!canal||k%3===0)for(let u=0;u<3;u++){
        wire(b,left,5.23+.2*u,2.7,0,4.87+.13*u,.3,.023,black);
        wire(b,0,4.87+.13*u,.3,right,5.83+.2*u,-1.92,.023,black);
      }
      faces=index;
      exposure=1;
      if(shade>.65){
        if(k%3===0||k%3===1){
          faces=overhangs;
          // Overhead service bridge with exposed steel cross members.
          box(0,5.34,0,2*w+1.9,.31,6.7,0x181526);
          for(const z of [-2.73,0,2.73]){
            box(0,5.04,z,2*w+.8,.42,.16,0x362432);
            box(0,4.84,z,2*w+.8,.06,.37,0x633441);
          }
          faces=index;
        }
        if(fixture){
          const x=(w-.9)*fixture.side;
          box(x,3.94,0,.74,.15,.52,metal);
          box(x,3.82,0,.63,.11,.46,fixture.color,0,'solid',3);
          box(x,3.75,0,.42,.05,.23,0xffe7b1,0,'solid',2);
          box(x,4.43,0,.07,.96,.07,0x493645);
          for(let j=0;j<3;j++)box(fixture.side*(w-.41),.7+j*.38,2.66,.14,.13,.16,fixture.color);
        }
      }
      const string=shade>.5||canal?null:festoon(k);
      if(string){
        faces=overhangs;
        const {lamps,sag,skew}=string;
        const anchor=t=>[w*(2*t-1),4.54-sag*4*t*(1-t),skew*(t-.5)];
        let previous=anchor(0);
        lamps.forEach(({scale,style,drop},j)=>{
          const t=(j+1)/(lamps.length+1),pos=anchor(t),[x,y,z]=pos;
          wire(b,...previous,...pos,.027,black);
          const height=lantern(b,x,y-.34-drop,z,scale,style);
          wire(b,x,y-.34-drop+height,z,x,y,z,.022,black);
          previous=pos;
        });
        wire(b,...previous,...anchor(1),.027,black);
        faces=index;
      }
      if(k===7){
        // A warm lattice beacon in the gap above the first bend.
        box(0,-53,-28,9.5,106,7,0x161634);
        for(let j=0;j<5;j++)flat(0,-10-j*20,-24.48,9.5,20,white,0,'tower1');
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
    }
    for(const [d,x,l,type] of beats){
      if(Math.floor((d+3)/30)!==id)continue;
      const b=point(d,x),c=point(d,l);
      b.slope=c.slope=grade(d);
      if(type==='sake'){
        add(keg,b,0,.39,0,.74,.74,.74,white,pi,'riceStraw',.71);
        for(const y of [.085,.14,.64,.697]){
          add(pole,b,0,y,0,.744,.035,.744,0x992d1d);
          add(pole,b,0,y+.022,0,.746,.018,.746,0xffb735,0,'solid',.83);
        }
        add(pole,b,0,.766,0,.62,.025,.62,0xffdc98);
        for(let i=0;i<8;i++){
          const a=i*pi/4;
          add(pole,b,.37*Math.cos(a),.391,.37*Math.sin(a),.032,.6,.032,0xecaa57);
        }
      }else if(type){
        const tea=type==='tea',body=tea?0xbe5120:0x126599;
        for(let j=0;j<2;j++){
          const y=.175+j*.34,w=j?.693:.79;
          const cx=j?(tea?.048:-.042):0;
          add(cube,b,cx,y,0,w,.313,.52,body);
          for(const s of [-1,1]){
            add(plane,b,cx,y,s*.262,w*.985,.306,1,white,s<0?pi:0,type,.64);
            add(plane,b,cx+s*(w*.5+.002),y,0,.506,.29,1,white,s*pi/2,type,.38);
            add(cube,b,cx,y+s*.154,0,w+.028,.038,.55,tea?0xffb65a:0x49c3fa);
            for(let q of [-1,1])add(cube,b,cx+s*(w*.5-.058),y,q*.277,.063,.313,.033,tea?0xe79c48:0x2d9bce);
          }
        }
        if(!tea)for(let j=-1;j<=1;j++){
          const z=j*.15;
          add(lamp,b,-.05,.704,z,.44,.095,.129,0xb9deeb);
          add(lamp,b,-.23,.719,z+.035,.025,.027,.024,black);
          for(let s of [-1,1])wire(b,.12,.714,z,.224,.736,z+s*.056,.04,0x5986a2);
        }
      }else for(const off of [-.24,.24]){
        add(cube,b,off,.04,0,.35,.08,.35,0xff4106);
        add(cone,b,off,.36,0,.32,.63,.32,0xff4909,0,'solid',2);
        for(let j=0;j<2;j++)add(pole,b,off,.3+.18*j,0,.239-.08*j,.073,.239-.08*j,0xfff3c1,0,'solid',2);
      }
      if(type){
        // Match the orange/white reflective bands on the cones at night.
        for(let j=-3;j<=3;j++)add(cube,b,j*.109,.046,.324,.109,.081,.076,j%2?0xff3806:0xfff9d3,0,'solid',2);
      }
      for(let j=0;j<4;j++)for(let s of [-1,1])
        wire(c,0,.026,j*.56-.4,s*.57,.026,j*.56,.109,0x28ffce);
    }
    yield;
    const g=new T.BufferGeometry();
    for(const [attr,arr,size] of [['position',pos,3],['tint',tints,3],['flicker',flickers,1],['uv',uv,2]])
      g.setAttribute(attr,new T.Float32BufferAttribute(arr,size));
    g.userData.streetCount=index.length;
    g.setIndex(index.concat(overhangs));g.computeBoundingSphere();
    const m=new T.Mesh(g,mat);scene.add(m);loaded.set(id,m);
  }
  // Assemble one storefront bay per frame before it becomes visible.
  // Retain recently passed blocks for reverse angles without redrawing them.
  const pending=new Map();
  function build(id,immediate){
    if(loaded.has(id))return;
    if(!pending.has(id))pending.set(id,district(id));
    const gen=pending.get(id);
    do{
      if(gen.next().done){pending.delete(id);return}
    }while(immediate);
  }
  return (d,reverse=false,aerial=false)=>{
    openSky.value=openness(d);
    const keep=Math.max(-1,Math.floor((d-48)/30));
    const start=reverse?keep:Math.max(-1,Math.floor((d-12)/30)),end=Math.floor((d+81+Math.min(75,Math.max(0,d-403)))/30);
    const drop=d>=drops[0].start-18&&d<drops[0].end?drops[0]:null;
    const landing=drop?Math.floor((drop.end+3)/30):null;
    const warming=d>=drops[0].start-36&&d<drops[0].start-18?drops[0]:null;
    const approach=warming?Math.floor((warming.end+3)/30):null;
    const retain=i=>i===landing||i===approach||(i>=keep&&i<=end+1);
    for(const [i,m] of loaded)if(!retain(i)){scene.remove(m);m.geometry.dispose();loaded.delete(i)}
    for(const i of pending.keys())if(!retain(i))pending.delete(i);
    if(drop)build(landing,true);
    for(let i=start;i<=end;i++)build(i,true);
    if(d>0)build(warming&&!loaded.has(approach)?approach:end+1,false);
    for(const [i,m] of loaded){
      m.visible=i===landing||(i>=start&&i<=end);
      const g=m.geometry;
      g.setDrawRange(0,aerial?g.userData.streetCount:Infinity);
    }
  };
}
