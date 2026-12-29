import * as T from 'https://esm.sh/three@0.181.1';
import {blocks as B} from './course.mjs';
const PI=Math.PI,TAU=2*PI;
let seed=251;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function canvas(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}
const names=['PALMA','VELO CLUB','SUNDOWN','LIDO','MIRAGE','SURF   CO.','CIELO','THE   RIVIERA','TANO','COAST   FM','MOTEL','AFTER HOURS','SUN   ROOM','PACIFIC','SALT','ARCADE'];
function signs(){
  return canvas(1024,2048,(c,w)=>{
    for(let i=0;i<16;i++){
      const j=i*128;c.fillStyle=['#451832','#13283e','#261933'][i%3];c.fillRect(0,j,w,128);
      c.fillStyle=c.shadowColor=['#ff4866','#32f5ff','#ffa54d','#ed6dff'][i%4];c.shadowBlur=17;
      c.fillRect(0,j+7,w,3);c.fillRect(0,j+118,w,3);
      c.font='italic 900 89px Helvetica,Arial';c.textAlign='center';c.fillText(names[i],w/2,j+95,970);
      c.fillStyle='#fff6dd';c.fillText(names[i],w/2,j+95,970);c.shadowBlur=0;
    }
  });
}
function windows(){
  return canvas(512,1024,(c,w,h)=>{
    c.fillStyle='#333244';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){
      const glow=rnd()<.28;
      c.fillStyle=glow?['#ffe8b6','#ed8768','#ffb262'][Math.floor(rnd()*3)]:['#514061','#343653','#4c4568','#252b41'][Math.floor(rnd()*4)];
      c.fillRect(x+3,y+4,59,50);c.fillStyle='#1012256b';c.fillRect(x+4,y+5,12+rnd()*28,50);
      c.fillRect(x+32,y,2,55);c.fillRect(x,y+37,64,2);c.fillStyle='#1f1f36';c.fillRect(x,y+51,64,11);
    }
  });
}
// Each frond has a curved rib and pendant, tapered leaflets.
function palm(){
  const v=[],rgb=[];
  function tri(a,b,c,f){v.push(...a,...b,...c);for(let i=0;i<3;i++)rgb.push(.021*f,.072*f,.047*f)}
  for(let i=0;i<18;i++){
    const a=i*2.40,l=2.8+rnd()*1.9,angle=.23+i*.096,f=.55+rnd();
    function pos(t,w=0,d=0){
      const r=l*t*Math.sin(angle+.47*t);
      return [r*Math.cos(a)-w*Math.sin(a),l*t*(Math.cos(angle)-.76*t)-d,r*Math.sin(a)+w*Math.cos(a)];
    }
    for(let j=0;j<21;j++){
      const t=j/21,w=(.12+.46*Math.sin(t*PI))*(.72+.35*rnd());
      for(const s of [-1,1]){
        tri(pos(t),pos(t+.10,w*s,w*.7),pos(t+.058),f);
        if(j<19)tri(pos(t,-.08*s),pos(t+.06),pos(t+.033,.12*s),f*.76);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();return g;
}
export function city(scene){
  const box=new T.BoxGeometry(),pole=new T.CylinderGeometry(.8,1,1,7),leaves=palm();
  const solid=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial(),dark=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const glass=new T.MeshBasicMaterial({map:windows()}),brand=new T.MeshBasicMaterial({map:signs(),side:T.DoubleSide});
  const ghost=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvas(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#100c24cf');g.addColorStop(1,'#100c2400');c.fillStyle=g;c.fillRect(0,0,128,128);
  })});
  const flat=new T.PlaneGeometry().rotateX(-PI/2);
  const boutique=new T.MeshBasicMaterial({map:canvas(512,256,c=>{
    const g=c.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#150f2c');g.addColorStop(.45,'#88566c');g.addColorStop(.95,'#f6a567');
    c.fillStyle=g;c.fillRect(0,0,512,256);
    for(let i=0;i<20;i++){
      c.fillStyle=i%2?'#42253d':'#281932';c.fillRect(i*26,135+25*Math.sin(i),13,74);
      c.fillStyle='#664254';c.fillRect(i*26+4,117+25*Math.sin(i),5,20);
    }
    c.fillStyle='#25182c';c.fillRect(0,184,512,65);
    for(let i=0;i<4;i++){
      const x=i*128;
      c.fillStyle='#211c2c';c.fillRect(x,0,7,256);c.fillRect(x+68,0,2,44);
      c.fillStyle='#ffedd3';c.beginPath();c.arc(x+69,48,13,Math.PI,0);c.fill();
      c.fillStyle='#e1bdff22';c.fillRect(x+12,0,18,256);
    }
    c.fillStyle='#281f3a';c.fillRect(0,86,512,6);
  })});
  const boards=names.map((_,i)=>{
    const g=new T.PlaneGeometry(),uv=g.attributes.uv;
    for(let j=0;j<4;j++)uv.setY(j,1-(i+1-uv.getY(j))/16);return g;
  });
  const groups=new Map(),ob=new T.Object3D(),color=new T.Color();
  function put(g,m,c){
    const k=g.id+'-'+m.id;
    if(!groups.has(k))groups.set(k,{g,m,matrices:[],colors:[]});
    const batch=groups.get(k);ob.updateMatrix();batch.matrices.push(ob.matrix.clone());batch.colors.push(color.set(c).clone());
  }
  function add(x,y,z,w,h,d,c,m=solid,rot=0,g=box){
    ob.position.set(x,y,z);ob.scale.set(w,h,d);ob.rotation.set(0,rot,0);put(g,m,c);
  }
  const up=new T.Vector3(0,1,0);
  function rod(a,b,r,c,m=solid){
    const delta=new T.Vector3(...b).sub(new T.Vector3(...a));
    ob.position.set(...a).addScaledVector(delta,.5);ob.scale.set(r,delta.length(),r);
    ob.quaternion.setFromUnitVectors(up,delta.normalize());put(pole,m,c);
  }
  const ink=0x211b2c,cream=0xfdddb6,red=0xff4a4a,ice=0x89ffff;
  function tree(x,z,scale){
    const h=(6+rnd()*6)*scale,s=h*.014,dx=rnd()*1.8-.9;
    let prev=[x,.08,z];
    for(let i=1;i<=5;i++){
      const next=[x+dx*Math.sin(i*.38),h*i/5,z+.16*i];
      rod(prev,next,s*(1.7-i*.13),i%2?0x4b3034:0x593935);prev=next;
    }
    add(...prev,scale,scale,scale,0xffffff,dark,rnd()*TAU,leaves);
    add(x,.18,z,3,.1,4,0xffffff,ghost,0,flat);
  }
  function lamp(x,z,s){
    rod([x,.15,z],[x,6.9,z],.083,ink);
    rod([x,6.1,z],[x+1.3*s,7.12,z],.058,ink);
    rod([x,6.88,z],[x+2.6*s,7.28,z],.08,ink);
    add(x+2.7*s,7.25,z,1.15,.18,.42,ink);add(x+2.7*s,7.14,z,1,.085,.38,0xfff0ca,lit);
  }
  function facade(x,z,rot,w,H,id){
    const cos=Math.cos(rot),sin=Math.sin(rot);
    const local=(u,y,t,a,h,d,c,m,g)=>add(x+u*cos+t*sin,y,z-u*sin+t*cos,a,h,d,c,m,rot,g);
    const tint=[0xe68c79,0xe7bfac,0x7aa0af,0x865678,0xb5a2b8,0x57a3a1][id%6];
    local(0,H/2,-10,w,H,20,tint);
    local(0,2.1,.03,w-.6,4.1,.18,0x27213a);
    local(0,H+.25,-10,w+.6,.5,20.65,tint);
    local(-w*.17,H+1.1,-8,6,2,6,0x78657b);
    local(0,H-.4,.18,w,.12,.15,id%2?red:ice,lit);
    local(0,(H+4)/2,.06,w-1,H-6,.1,0xffffff,glass);
    if(H<32){
      for(let y=5;y<H-.2;y+=3.25){
        local(0,y,.42,w+.32,.36,1.5,tint);
        local(0,y-.24,1.12,w,.06,.1,0x513845);
      }
    }
    for(let i=-1;i<=1;i++){
      local(i*w*.43,H*.5,.24,.48,H,.59,tint);
      local(i*w*.31,1.9,.14,w*.27,3.1,.16,0xffffff,boutique);
    }
    local(0,4.25,.83,w+.18,.39,2.15,ink);
    local(0,4.16,1.94,w,.11,.07,[red,ice,0xffbe6e][id%3],lit);
    local(0,3.28,1.95,Math.min(12,w*.88),1.45,1,0xffffff,brand,boards[id]);
    // Glass corner returns and wraparound marquee, visible down the cross street.
    for(const side of [-1,1]){
      local(side*(w*.5+.025),H*.5+.75,-10,.11,H-4,18,0xf8dbeb,glass);
      local(side*(w*.5+.10),3.65,-10,.2,.14,20,ice,lit);
      local(side*(w*.5+.025),1.75,-10,.12,3.1,18,0xffffea,boutique);
    }
    if(id%3===0){
      local(-w*.4,7,1.7,.55,7,2.4,ink);
      for(const s of [-1,1]){
        local(-w*.4+s*.29,7,1.7,.035,6.8,2,0xff3b76,lit);
        const u=-w*.4+s*.32;
        ob.position.set(x+u*cos+1.7*sin,7,z-u*sin+1.7*cos);
        ob.scale.set(6.55,1.74,1);ob.rotation.set(0,rot+s*PI/2,-PI/2,'YXZ');put(boards[id],brand,0xffffff);
      }
    }
  }
  function bench(x,z){
    for(let s of [-1,1]){
      add(x,.43,z+s*1.05,.55,.46,.14,ink);
      add(x-.28,.83,z+s*1.05,.08,.97,.09,ink);
    }
    for(let k=0;k<3;k++){
      add(x+.19-k*.19,.63,z,.16,.075,2.6,0x995649);
      add(x-.27,.82+k*.18,z,.075,.145,2.6,0xb37963);
    }
    add(x,.18,z,2,.05,4,0xffffff,ghost,0,flat);
  }
  function planter(x,z){
    add(x,.41,z,.98,.51,3.5,0x785560);add(x,.69,z,1.06,.08,3.6,cream);
    for(let j=-3;j<=3;j++){
      add(x,1,z+.44*j,.5,.52+Math.cos(j*41)*.2,.45,0x234535,solid,j,pole);
      add(x+.21,1.31,z+.44*j,.11,.13,.09,j%2?0xf05565:0xff916b);
    }
  }
  // Six by six blocks with open junctions. All roads join the coastal route.
  for(let i=0;i<=6;i++)for(let j=-3;j<=3;j++){
    const x=i*B,z=j*B;
    if(i<6&&j<3){
      add(x+70,-.16,z+70,124,.64,124,0xb29898);
      add(x+70,.17,z+70,123.2,.035,123.2,0x8a7884);
      const h=20+rnd()*83;
      add(x+70,h*.5,z+70,43,h,45,0xa98889);
      add(x+70,h*.53,z+70,44,h*.85,46,0xd9b9bb,glass);
      add(x+70,h,z+70,32,5,36,0x736675);
      rod([x+70,h,z+70],[x+70,h+18,z+70],.3,ink);
      add(x+70,h+18,z+70,.65,.7,.65,red,lit);
      for(let k=0;k<4;k++){
        const a=k*PI/2;
        for(let n=-2;n<=2;n++){
          if(Math.abs(n)===2&&k%2)continue;
          const u=22*n;
          facade(x+70+Math.sin(a)*55+u*Math.cos(a),z+70+Math.cos(a)*55-u*Math.sin(a),
            a,21.96,10+Math.floor(rnd()*5)*3.25+(rnd()<.25?24:0),Math.floor(rnd()*16));
        }
      }
    }
    if(j<3){
      for(let n=0;n<6;n++){
        const t=z+15+n*22;
        if(i<6)tree(x+9.65,t,.78+rnd()*.45);
        if(i<1)tree(x-9.7,t+7,.9+rnd()*.48);
        if(i===0){
          if(n%2)bench(-11.6,t);else planter(-9.16,t);
          planter(9.5,t+4);if(n%2)bench(11.8,t+8);
        }
        if(n%2===0){lamp(x+8.55,t+7,-1);lamp(x-8.55,t-5,1)}
      }
    }
    if(i<6&&j<3)for(let n=0;n<3;n++)lamp(x+25+n*41,z+8.8,-1);
    rod([x+8.6,0,z+8.6],[x+8.6,5.9,z+8.6],.11,ink);
    rod([x+8.6,5.9,z+8.6],[x-3,5.9,z+8.6],.085,ink);
    for(let dx of [2,6]){
      add(x+dx,5.2,z+8.6,.58,1.52,.42,ink);
      add(x+dx,4.75,z+8.83,.32,.32,.05,0x49ffba,lit);
    }
    add(x-.75,5.43,z+8.6,3,.85,.16,0x11706b);
    add(x-.75,5.4,z+8.69,2.5,.055,.05,cream,lit);
    if(i===0){
      add(-14,.02,z,12,.24,140,0xcb9e87);
      for(let y of [.53,.94])add(-14,y,z,.075,.076,140,ink);
      for(let k=-70;k<70;k+=5)add(-14,.52,z+k,.15,1,.15,ink);
    }
  }
  for(let i=0;i<40;i++){
    const a=i/40*TAU,x=390+Math.sin(a)*880;
    if(x< -90)continue;
    const h=50+rnd()*200;
    add(x,0,Math.cos(a)*840,240,h,220,0x65567b,solid,a,new T.ConeGeometry(1,1,7));
  }
  for(let i=0;i<7;i++)for(let k=-4;k<=4;k++){
    const x=i*B,z=(i-3)*B;
    for(const end of [-1,1]){
      add(x+k*1.9,.46,end*428,1.9,.92,.6,k%2?0xf54c3c:cream);
    }
    add(848,.46,z+k*1.9,.6,.92,1.9,k%2?0xf54c3c:cream);
  }
  // Beachfront kiosks and boats on the horizon.
  for(let k=-3;k<=2;k++){
    const z=k*140+34;
    add(-12,1.58,z,3.3,2.92,6,0x388389);
    add(-12,3.25,z,4.55,.34,7.5,0xff7762);
    add(-10.3,1.97,z,.09,1.52,5.2,0xffffff,boutique);
    add(-10,1.21,z,.85,.12,5.4,cream);
    for(let i=-4;i<=4;i++)add(-12+i*.5,3.48,z,.45,.18,7.5,i%2?0xff5d61:cream);
    for(let j=0;j<3;j++){
      const v=z+j*38,x=-52-54*(1+Math.sin(z+j));
      add(x,.54,v,3,1.28,10,0xdacdea);
      rod([x,0,v],[x,14,v],.085,ink);
      add(x,7,v,.15,11,2.3,0xf9ebda,solid,.85,pole);
    }
  }
  // Boardwalk pier and illuminated observation wheel.
  add(-58,1.1,163,90,1.2,19,0x503444);
  for(let i=0;i<15;i++)add(-18-i*6,.55,163,.6,1.5,16,ink);
  const hub=[-53,31,163];
  for(const s of [-1,1])rod(hub,[-53+s*14,1,163],.67,0xffaa83);
  for(let i=0;i<64;i++){
    const at=j=>[-53+Math.cos(j*TAU/64)*26,31+Math.sin(j*TAU/64)*26,163];
    rod(at(i),at(i+1),.32,0xff7282,lit);
    if(i%2===0){rod(hub,at(i),.09,cream);add(...at(i),1.85,1.4,2.1,ink);add(...at(i),2,.32,2.18,i%4?ice:cream,lit)}
  }
  const foliage=[];
  for(const {g,m,matrices,colors} of groups.values()){
    if(g===leaves){
      // Cull dense palm crowns individually beyond the fog.
      for(const matrix of matrices){
        const leaf=new T.Mesh(g,m);leaf.matrix.copy(matrix);leaf.matrixAutoUpdate=false;
        foliage.push(leaf);scene.add(leaf);
      }
      continue;
    }
    const batch=new T.InstancedMesh(g,m,matrices.length);
    matrices.forEach((matrix,i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,colors[i])});
    scene.add(batch);
  }
  // Small moving fleet with rolling routes and collision boxes.
  const cars=[];
  const walkers=[];
  const dot=new T.SphereGeometry(1,8,5);
  for(let j=0;j<72;j++){
    const person=new T.Group();
    const parts=[];
    function part(g,x,y,z,w,h,d,c){
      const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);
      m.scale.set(w,h,d);person.add(m);return m;
    }
    const skin=[0x83402e,0xd78758,0xad6242][j%3];
    const shirt=[0xe4495a,0xffcb51,0x193650,0xd9ecff,0x713550][j%5];
    part(dot,0,1.56,0,.117,.149,.131,skin);
    part(dot,0,1.645,-.035,.134,.10,.129,0x241828);
    part(pole,0,1.13,0,.19,.59,.153,shirt);
    for(let s of [-1,1]){
      parts.push(part(pole,s*.105,.47,0,.082,.79,.083,0x202137));
      parts.push(part(pole,s*.217,1.119,0,.049,.565,.055,skin));
      part(dot,s*.202,1.32,0,.084,.14,.09,shirt);
    }
    scene.add(person);
    walkers.push({person,parts,dir:j%2?1:-1,x:[-12.7,10.9,11.55,-10.85][j%4]+(j>=44?B*(1+j%5):0),z:Math.floor(j/12)*140-406+rnd()*102});
  }
  // Build each vehicle as a single coloured mesh, lofted through horizontal
  // sections. The headlights and rear light strip use a separate unlit pass.
  function coupe(paint,tall){
    const vs=[],cs=[],bright=[],rgb=new T.Color();
    function face(points,tint,light=false){
      rgb.set(tint);const dst=light?bright:vs;
      for(const j of [0,1,2,0,2,3]){
        dst.push(...points[j]);if(!light)cs.push(rgb.r,rgb.g,rgb.b);
      }
    }
    let ring;
    function section(y,w,nose,tail,r,c){
      const next=[[-w+r,y,-nose],[w-r,y,-nose],[w,y,r-nose],[w,y,tail-r],
        [w-r,y,tail],[-w+r,y,tail],[-w,y,tail-r],[-w,y,r-nose]];
      if(ring)for(let j=0;j<8;j++){const k=(j+1)%8;face([ring[j],next[j],next[k],ring[k]],c)}
      ring=next;
    }
    section(.17,.82,2.13,2.07,.17,ink);
    section(.28,.94,2.24,2.21,.19,0x181424);
    section(.65,.98,2.24,2.18,.16,paint);
    section(.79,.95,2.15,2.14,.14,paint);
    section(.85,.9,1.34,tall?2.04:1.75,.16,paint);
    section(tall?1.48:1.26,.72,.42,tall?1.76:1.03,.16,0x26223a);
    section(tall?1.56:1.32,.61,.28,tall?1.64:.92,.01,paint);
    face([ring[0],ring[7],ring[6],ring[5]],paint);face([ring[0],ring[5],ring[4],ring[1]],paint);
    face([ring[1],ring[4],ring[3],ring[2]],paint);
    function strip(x,y,z,w,h,c,l=false){
      face([[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z]],c,l);
    }
    strip(0,.67,2.2,.79,.079,0x331424);
    strip(0,.68,2.204,.78,.022,0xff1717,true);
    strip(0,.42,2.21,.218,.065,cream);
    strip(0,.434,-2.25,.54,.13,ink);
    for(const s of [-1,1]){
      strip(s*.59,.73,-2.22,.208,.05,cream,true);
      strip(s*.64,.71,2.203,.124,.038,red,true);
      for(const z of [-1.45,1.45]){
        const point=(j,r,x)=>[s*x,.34+Math.cos(j*TAU/16)*r,z+Math.sin(j*TAU/16)*r];
        for(let j=0;j<16;j++){
          face([point(j,.336,.74),point(j+1,.336,.74),point(j+1,.336,.99),point(j,.336,.99)],0x0d0d16);
          for(const [r,c] of [[.336,0x14141d],[.228,0x686472],[.17,0x231f30]])
            face([point(j,r,1-r*.02),point(j+1,r,1-r*.02),point(0,0,1-r*.02),point(0,0,1-r*.02)],c);
        }
      }
    }
    const geometry=new T.BufferGeometry();
    for(let j=0;j<bright.length;j+=3)cs.push(...(bright[j+2]>0?[1,.022,.044]:[1,.94,.75]));
    geometry.setAttribute('position',new T.Float32BufferAttribute(vs.concat(bright),3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(cs,3));geometry.computeVertexNormals();
    geometry.addGroup(0,vs.length/3,0);geometry.addGroup(vs.length/3,bright.length/3,1);
    const shell=new T.Mesh(geometry,[new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:32}),
      new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})]);
    const shade=new T.Mesh(flat,ghost);shade.scale.set(3.9,1,6.7);shade.position.y=.018;shell.add(shade);
    return shell;
  }
  const fleet=[0x298493,0xefb530,0x951c28,0xa89fbd,0x38364c].map((c,i)=>coupe(c,i%2));
  for(let i=0;i<55;i++){
    const vehicle=fleet[i%5].clone(),east=i>=34,dir=i%2?1:-1;
    const lane=(east?i%7-3:i%7)*B+dir*5.9;
    vehicle.rotation.y=(east?-PI/2:0)+(dir===1?0:PI);
    scene.add(vehicle);cars.push({vehicle,east,dir,lane,pos:i===0?808:i===7?109:rnd()*850,pace:6+rnd()*4});
  }
  return (dt,p)=>{
    const near=[];
    for(const leaf of foliage){
      const m=leaf.matrix.elements;
      leaf.visible=(m[12]-p.x)**2+(m[14]-p.z)**2<290**2;
    }
    for(const a of walkers){
      a.z+=a.dir*dt*1.28;
      const block=(a.z+420)%140;
      if(block<12||block>128){a.dir*=-1;a.z+=a.dir*dt*1.28}
      a.person.visible=Math.hypot(a.x-p.x,a.z-p.z)<90;
      if(!a.person.visible)continue;
      a.person.position.set(a.x,.18,a.z);a.person.rotation.y=a.dir>0?0:PI;
      for(let i=0;i<4;i++){
        const part=a.parts[i],swing=Math.sin(a.z*4.6)*.39*(i===1||i===2?1:-1);
        part.rotation.x=swing;part.position.z=-Math.sin(swing)*(i%2?.25:.385);
      }
    }
    for(const c of cars){
      const {vehicle,east,dir,lane}=c;
      const v=(c.pos+dt*dir*c.pace+860)%860;
      const x=east?v-10:lane,z=east?lane:430-v;
      if(Math.abs(x-p.x)>(east?3.1:1.42)||Math.abs(z-p.z)>(east?1.42:3.1)){
        c.pos=v;c.x=x;c.z=z;vehicle.position.set(x,0,z);
      }
      const dist=Math.hypot(c.x-p.x,c.z-p.z);
      vehicle.visible=dist<195;if(dist<10)near.push(c);
    }
    return near;
  };
}
