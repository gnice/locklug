import packed from './cyclist-scan.mjs';

const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>mul(a,1/(Math.sqrt(dot(a,a))||1));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const sat=x=>Math.min(1,Math.max(0,x));
const smooth=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u);};
const bell=x=>Math.exp(-x*x);
const avg=p=>mul(p.reduce(add),1/p.length);
const offset=(p,a,x,b,y)=>[p[0]+a[0]*x+b[0]*y,p[1]+a[1]*x+b[1]*y,p[2]+a[2]*x+b[2]*y];

function unpack(){
  const data=new DataView(Uint8Array.from(atob(packed),c=>c.charCodeAt(0)).buffer);
  let i=0;
  const next=()=>{i+=2;return data.getInt16(i-2,true);};
  const points=Array.from({length:next()},()=>[next()/10,next()/10,next()/10]);
  const polys=[];
  while(i<data.byteLength)polys.push(Array.from({length:next()},next));
  return {points,polys};
}

// Catmull-Clark refinement for still views. Keep the original cage for pedaling.
function refine({points,polys},select){
  const P=points.slice(),F=[],edges=new Map(),around=P.map(()=>[]),centers=P.map(()=>[]);
  const coarse=[];
  for(const face of polys){
    if(select&&!face.some(i=>select(...points[i]))){coarse.push(face);continue;}
    const n=face.length;
    const center=P.push(avg(face.map(i=>points[i])))-1;
    const mid=face.map((a,i)=>{
      const b=face[(i+1)%n],id=Math.min(a,b)*points.length+Math.max(a,b);
      let edge=edges.get(id);
      if(!edge){
        const m=mix(P[a],P[b],.5);
        edge={index:P.push(m)-1,m,centers:[]};edges.set(id,edge);
        around[a].push(m);around[b].push(m);
      }
      edge.centers.push(P[center]);centers[a].push(P[center]);
      return edge.index;
    });
    face.forEach((a,i)=>F.push([a,mid[i],center,mid[(i+n-1)%n]]));
  }
  for(const {index,m,centers} of edges.values())if(centers.length===2)P[index]=mix(m,avg(centers),.5);
  points.forEach((v,i)=>{
    const n=around[i].length;
    if(n>2&&centers[i].length===n)P[i]=mul(add(mul(v,n-3),add(avg(centers[i]),mul(avg(around[i]),2))),1/n);
  });
  // Share edge midpoints with the adjacent unrefined polygons.
  for(const face of coarse){
    const ring=[];
    face.forEach((a,i)=>{
      const b=face[(i+1)%face.length];
      const edge=edges.get(Math.min(a,b)*points.length+Math.max(a,b));
      ring.push(a);
      if(edge)ring.push(edge.index);
    });
    F.push(ring);
  }
  return {points:P,polys:F};
}
const cage=unpack();
let dense,riding;

// Split material boundaries once in the rest mesh. New vertices interpolate the
// same two posed endpoints on either side, so the jersey and shorts stay sealed.
function cutFor(kit){
  const tee=['tee','crew'].includes(kit.top),gravel=['gravel','linen'].includes(kit.top);
  const end={regular:588,cargo:530,pants:136,chino:111}[kit.bottom]??650;
  const hem=(x,y,z)=>y-(tee?893:gravel?914:985)-(tee?4:gravel?12:18)*Math.tanh(z/105);
  return {hem,end,shape:kit.shape??{},lowerRoom:(kit.bottomFit??kit.fit??50)*.01,mitts:kit.gloves!=='bare',sleeveEnd:kit.top==='crew'?688:kit.top==='linen'?505:tee?458:gravel?429:kit.long?692:403,
    loose:tee||gravel,knit:kit.top==='crew',room:(kit.fit??50)*.01};
}
function tailor(scan,kit){
  const P=scan.points.slice(),splits=[],faces=[],cuts=new Map();
  const {skin,shorts,shirt,accent,socks,atlas}=kit;
  const {hem,end,sleeveEnd,loose}=cutFor(kit);
  const sock=kit.sockHeight===0?-1:90+10*(kit.sockHeight??20);
  function split(indices,fn,positive,negative){
    const ds=indices.map(i=>fn(...P[i]));
    if(ds.every(v=>v>=0))return positive(indices);
    if(ds.every(v=>v<=0))return negative(indices);
    const a=[],b=[];
    indices.forEach((i,k)=>{
      const l=(k+1)%indices.length,j=indices[l];
      if(ds[k]>=0)a.push(i);
      if(ds[k]<=0)b.push(i);
      if(ds[k]*ds[l]<0){
        const t=ds[k]/(ds[k]-ds[l]);
        const key=Math.min(i,j)+'/'+Math.max(i,j)+'/'+Math.round((i<j?t:1-t)*1e5);
        let m=cuts.get(key);
        if(m===undefined){
          m=P.push(mix(P[i],P[j],t))-1;
          splits.push([i,j,t]);cuts.set(key,m);
        }
        a.push(m);b.push(m);
      }
    });
    positive(a);negative(b);
  }
  function panel(ids,color,finish,uv){
    const face={ids,color,finish,points:[],corners:[]};
    if(uv){
      face.top=color===shirt;
      face.trousers=end<=136&&color===shorts;
      face.kitMap=atlas;
      face.kitUV=ids.map(i=>uv(...P[i]));
      if(face.kitUV[0][1]>.5){
        // Keep the cylindrical seam on the inside of a leg or sleeve. Never
        // interpolate across an entire panel on a single seam triangle.
        const us=face.kitUV.map(p=>p[0]);
        if(Math.max(...us)-Math.min(...us)>.26){
          const start=Math.floor(us[0]*2)*.5;
          const right=us.filter(u=>u>start+.25).length>=us.length/2;
          for(const coord of face.kitUV){
            if((coord[0]>start+.25)!==right)coord[0]=start+(right?.499:.001);
          }
        }
      }
    }
    faces.push(face);
  }
  const fill=(color,finish='kit')=>ids=>panel(ids,color,finish);
  const bare=fill(skin,'skin'),mitt=fill(mul(shorts,.68),'glove');

  const cell=(u,v,col,row)=>[(col+.002+.996*sat(u))*.5,(row+.002+.996*sat(v))*.5];
  function jersey(ids,back){
    panel(ids,shirt,'jersey',(x,y,z)=>{
      const u=.5+(back?-x:x)/(448-50*bell((y-1140)/115));
      return cell(u,1-hem(x,y,z)/((back?1515:1475)+hem(0,0,0)),back?1:0,0);
    });
  }
  function sleeve(ids){
    panel(ids,shirt,'jersey',(x,y,z)=>{
      const d=Math.abs(x),q=z+48+sat((d-250)/420)*20;
      const u=.5+Math.sign(x)*Math.atan2(q,y-1399)/(2*Math.PI);
      return cell(u,(d-152)/(sleeveEnd-152),0,1);
    });
  }
  function legs(ids){
    split(ids,(x,y)=>y-end,
      f=>panel(f,shorts,'jersey',(x,y,z)=>{
        const u=.5+Math.sign(x)*Math.atan2(z,Math.abs(x)-92)/(2*Math.PI);
        return cell(u,(1000-y)/(1000-end),1,1);
      }),
      f=>split(f,(x,y)=>y-sock,bare,
        g=>sock<110?fill(socks,'sock')(g):split(g,(x,y)=>y-sock+11,fill(shorts),j=>split(j,(x,y)=>y-sock+16,fill(accent),fill(socks,'sock')))));
  }
  function arms(ids){
    split(ids,x=>Math.abs(x)-sleeveEnd,
      f=>kit.gloves==='bare'?bare(f):split(f,x=>Math.abs(x)-697,
        g=>split(g,x=>Math.abs(x)-714,
          j=>split(j,(x,y,z)=>Math.abs(x)-822+Math.max(0,z+22)*.7,bare,mitt),fill(shorts)),bare),sleeve);
  }
  // Follow the clavicles, leaving the trapezius inside the jersey.
  const collar=(x,y,z)=>y-1490-14*(x/95)**2+11*Math.tanh(z/56)+
    (kit.top==='linen'?smooth(0,63,z)*81*sat(1-Math.abs(x)/63):0);
  function trunk(ids){
    split(ids,collar,bare,
      f=>split(f,(x,y,z)=>collar(x,y,z)+(loose?12:17),fill(loose?mul(shirt,.76):shorts),
        g=>split(g,(x,y,z)=>z+30*smooth(1240,1410,y),j=>jersey(j,false),j=>jersey(j,true))));
  }
  const raglan=(x,y)=>Math.abs(x)-221+Math.max(0,y-1330)*.48;
  for(const face of scan.polys){
    split(face,hem,f=>split(f,raglan,arms,trunk),legs);
  }
  // When one panel ends at a seam along another, share the inserted
  // vertices with its neighbor too (e.g. the side seam meeting the hem).
  const divisions=new Map();
  splits.forEach(([a,b,t],i)=>{
    divisions.set(a*100000+b,[scan.points.length+i,t]);
    divisions.set(b*100000+a,[scan.points.length+i,1-t]);
  });
  for(const face of faces){
    const {ids,kitUV}=face;
    for(let i=ids.length-1;i>=0;i--){
      const j=(i+1)%ids.length;
      const cut=divisions.get(ids[i]*100000+ids[j]);
      if(!cut)continue;
      const [index,t]=cut;
      if(kitUV)kitUV.splice(i+1,0,kitUV[i].map((u,k)=>u+(kitUV[j][k]-u)*t));
      ids.splice(i+1,0,index);
      i+=2;
    }
    // Start the triangle fan away from any straight split edge.
    if(ids.length>3){
      for(let j=0;j<ids.length;j++){
        if(!divisions.has(ids.at(-1)*100000+ids[1]))break;
        ids.push(ids.shift());if(kitUV)kitUV.push(kitUV.shift());
      }
    }
  }
  for(const face of faces)if(face.finish==='skin'){
    face.tints=face.ids.map(i=>{
      const [x,y,z]=P[i],d=Math.abs(x);
      const joint=bell((y-499)/63)+bell((d-456)/57);
      const cuff=y>1000?bell((d-sleeveEnd)/23):bell((y-end)/24);
      const palm=smooth(706,780,d);
      const joints=bell((d-810)/11)+.68*bell((d-850)/8)+.38*bell((d-875)/7);
      const shade=1-.17*cuff-.095*bell((y-1515)/54)-.08*joint
        -.16*smooth(1499,1551,y)*smooth(109,40,d)
        -palm*(.11*smooth(1391,1371,y)+.04*joints);
      const tone=[skin[0]*shade,skin[1]*(shade-.023*joint),skin[2]*(shade-.025*joint)];
      if(d<774)return tone;
      // A soft nail bed on the dorsal side and warmth over the joints.
      const thumb=z>-21;
      const [,width,depth,,finger]=handPoint(d,y,z);
      const [,tip,,,axis]=rays[finger];
      const along=thumb?.83*(d-767)+.56*(z+4)-49:d-tip+10;
      const across=thumb?.83*(z+4)-.56*(d-767):width-axis;
      const nail=(along/9)**2+(across/(thumb?7.7:6.1))**2;
      const plate=smooth(1.35,.65,nail)*smooth(3,7,thumb?y-1372:depth);
      const blush=joints*.055;
      return mix(mul(tone,1-blush),mix(skin,[255,204,186],.38),plate*.87);
    });
  }
  // Bake soft contact shadows into the shared cut, independent of artwork
  // and camera. These never enter the printed fabric or the rider fit math.
  const occlusion=P.map(([x,y,z])=>{
    const d=Math.abs(x);
    const underarm=bell((d-196)/51)*bell((y-1305)/102)*bell((z+26)/102);
    const sleeve=smooth(193,280,d)*smooth(1410,1348,y);
    const seat=bell(d/57)*bell((y-792)/156);
    const waist=bell((hem(x,y,z)+9)/22)*smooth(225,173,d);
    const neck=bell((y-1490)/46)*bell(d/88)*smooth(-25,62,z);
    return 1-.38*underarm-.18*sleeve-.24*seat-.25*waist-.21*neck;
  });
  for(const face of faces)if(face.kitMap)face.shade=face.ids.map(i=>occlusion[i]);
  // Build a cloth edge around each opening. A separate outside vertex lets
  // the fabric stand away from the forearm and waistband, with a dark return
  // to the underlying body. Adjacent panels still share their side seams.
  const bindings=[],rim=[],outer=new Map();
  const inside=new Set(faces.filter(f=>!f.top).flatMap(f=>f.ids));
  for(const face of faces)if(face.top||face.trousers){
    face.ids=face.ids.map(i=>{
      const [x,y,z]=P[i],d=Math.abs(x);
      const sleeve=d>223&&y>1230;
      const edge=face.trousers?y-end:sleeve?sleeveEnd-d:hem(x,y,z);
      if(face.trousers?Math.abs(edge)>.02:!inside.has(i)||Math.abs(edge)>6)return i;
      if(outer.has(i))return outer.get(i);
      const j=P.length+bindings.length;
      bindings.push([i,sleeve,face.trousers]);outer.set(i,j);
      return j;
    });
    face.ids.forEach((a,i)=>{
      const b=face.ids[(i+1)%face.ids.length];
      if(a<P.length||b<P.length)return;
      rim.push({ids:[b,a,bindings[a-P.length][0],bindings[b-P.length][0]],
        color:mul(face.color,.36),cuff:face.trousers,finish:'kit',points:[],corners:[],binding:true});
    });
  }
  const edges=bindings.map(()=>[]);
  for(const {ids:[a,b]} of rim){
    edges[a-P.length].push(b-P.length);
    edges[b-P.length].push(a-P.length);
  }
  // Keep a separate outer trouser loop. Only the fabric goes over the
  // shoe, leaving the sock and ankle at their original dimensions.
  const cuffs=new Map();
  for(const f of faces)if(f.trousers)for(const id of f.ids){
    const [x,y,z]=P[id<P.length?id:bindings[id-P.length][0]];
    if(y<549)cuffs.set(id,[x,y,z]);
  }
  return {splits,faces:faces.concat(rim),bindings,edges,cuffs};
}

// Body-local basis: X points in the direction of travel, Y up, Z across.
// The same joint targets are supplied by Rider Preview and the dressing room.
function armFrame(a,b,side){
  const axis=norm(sub(b,a));
  const front=mul(norm(cross([0,0,side],axis)),side);
  const outer=mul(cross(axis,front),side);
  return {front,outer};
}
function legFrame(a,b){
  const axis=norm(sub(b,a)),front=norm(cross([0,0,1],axis));
  return {front,across:cross(axis,front)};
}
// The source hand is a flat, splayed T-pose. Map each ray into a shared
// palm frame before posing. Distances are mm in the 180 cm rest body.
// Columns: metacarpal, fingertip, Z at base / tip, relaxed lateral offset.
const rays=[
  [808,899,-41,-41,31],
  [809,909,-67,-80,9.5],
  [804,891,-91,-110,-11.5],
  [793,851,-110,-144,-31]
];
function handPoint(d,y,z){
  const a=smooth(718,802,d);
  const across=(z+64+11*a)*(1-.13*a);
  const depth=(y-1391-7*(1-a))*(1.04-.07*a);
  const thumb=smooth(721,775,d)*smooth(-32,-8,z);
  if(thumb>0){
    const t=.855*(d-762)+.519*(z+2),w=.855*(z+2)-.519*(d-762);
    const step=smooth(-24,56,t);
    return [d-717+thumb*(763+t*.98-d),
      across+thumb*(44+w+7*step-across),depth+thumb*(y-1391-3-2*step-depth),thumb,0];
  }
  if(d<770)return [d-717,across,depth,0,0];
  const finger=z< -101-.31*(d-800)?3:z< -79-.183*(d-800)?2:z< -54-.058*(d-800)?1:0;
  const [base,tip,za,zb,offset]=rays[finger],u=sat((d-base)/(tip-base));
  const spread=za+(zb-za)*u;
  const weight=smooth(base-23,base+13,d);
  const s=finger===3?1.16:.93;
  const center=[-2,1,-3,-10][finger]-[4,4,3,4][finger]*u;
  return [d-717+(d-base)*(s-1)*weight,
    across+weight*(offset+(z-spread)*1.03-across),
    depth+weight*(y-1391-center-depth),0,finger];
}

// The fit solver supplies the contact point and joint targets. In the render
// the carpus sits behind the palm, and the forearm rolls gradually towards
// the grip. Rotating the section instead of interpolating its opposite edges
// preserves the oval cross-section even with a fully pronated hand.
// The hoods run fore-aft. Lay the metacarpals diagonally across the
// rubber and curl each finger down the outside, with the thumb inboard.
// Cross-bar grips below instead wrap around the axis of the tube.
function hoodHand(s,k){
  const {side,gripCenter,elbow}=s;
  const at=(x,y,z)=>add(gripCenter,[x,y,side*z]);
  const wrist=s.hoodWrist??at(-72*k,54*k,5*k);
  const lower=armFrame(elbow,wrist,side);
  const tangent=norm(sub(wrist,elbow));
  // Project each ray from the rest scan onto the corresponding phalanges.
  // X points along the hood, positive Z towards the back of this hand.
  function palm(ray,d,y,z){
    const t=d-717;
    const base=offset(add(wrist,mul(tangent,k*t)),lower.front,k*(z+64)*.87,lower.outer,k*(y-1397)*.9);
    const h=y-1390;
    // Broad metacarpal arch. The thumb/index web lies on top of the
    // rubber while the heel of the palm sits on the bar behind it.
    const out=smooth(-38,-88,z);
    const web=smooth(-62,-15,z);
    const arch=smooth(720,805,d);
    const x=-72+.83*t+(.37+.35*arch)*(Math.min(z,-40)+64+11*arch)-10*web;
    const section=h+6*out*arch+13*web;
    const ridges=bell((z+42)/9)+bell((z+65)/9)+bell((z+89)/9)+bell((z+110)/9);
    const ridge=(6*bell((d-803)/13)+2.4*bell((d-771)/29))*ridges*smooth(1,12,h);
    const depth=21*Math.tanh(section/17);
    const pad=at(k*x,k*(49-.36*t-10*out+4*web+depth*(.13+.64*web)+ridge),
      k*(26-33*web+depth*(1-web)+ridge));
    let p=mix(base,pad,smooth(-8,58,t));

    // Oppose the thumb across the grip. Its proximal joint sits to the
    // inside, then the distal joint flexes under the rubber toward the index.
    if(z>-90){
      const a=.83*(d-767)+.56*(z+4);
      const b=.83*(z+4)-.56*(d-767);
      const flex=smooth(5,57,a);
      const webbing=smooth(-7,-26,b);
      const thickness=h+15+4*flex;
      const heel=bell((a+16)/24);
      const thumb=at(k*(-4+.96*a-.36*b+2*flex),
        k*(21-.24*a-.74*b-8*flex-7*webbing-6*heel),
        k*(-26-3*heel+10*webbing-thickness*(1.10-.25*webbing)+flex));
      p=mix(p,thumb,smooth(-53,-13,z)*smooth(706,756,d));
      // The thenar pad supports the heel of the hand.
      const mound=bell((d-739)/26)*smooth(-90,-40,z)*smooth(7,-19,h);
      p=add(p,mul([-5,-5,-side*13],mound*k));
    }
    const bridge=bell((d-781)/18)*bell((z+23)/14);
    p[1]-=9*k*bridge;
    // Distribute the turn into the thumb across the base of the palm.
    const roll=bell((d-735)/21)*bell((z+35)/25);
    p[2]-=side*k*roll*(2+3*smooth(-10,7,h));
    p[1]-=k*roll*3;
    if(d<770||z>-25)return p;
    const finger=ray[4];
    const [start,tip,za,zb,offsetX]=rays[finger];
    const u=sat((d-start)/(tip-start));
    const lateral=z-za-(zb-za)*u;
    const thick=h-[-1,1,-3,-10][finger]+[4,4,3,4][finger]*u;
    // Bend at the proximal and distal joints. Carry the section around
    // the bend to preserve the pads and round the tips against the lever.
    const short=finger===3;
    const index=finger===0;
    const straight=index?19:short?6:10;
    const baseRadius=index?19:short?22:24;
    const angle=index?1.49*smooth(.19,1,u):2.37*sat((u-.21)/.79);
    const joint=bell((u-.38)/.092)+.58*bell((u-.71)/.075);
    const radius=baseRadius+(thick+1.1*joint)*(short?1.16:1.05);
    const under=27-baseRadius+radius*Math.cos(angle);
    const drop=straight*Math.min(1,u/(index?.54:.21))+radius*Math.sin(angle);
    const forward=offsetX*.91+2+lateral+5*Math.sin(2.28*u)+(index?17*smooth(-.15,.74,u):0);
    const hook=at(k*forward,k*(10+offsetX*.21-drop),k*under);
    return mix(p,hook,smooth(start-27,start+13,d)*smooth(-25,-33,z));
  }
  return {wrist,lower,roll:0,palm};
}

function grasp(s,k){
  const {side,gripCenter,gripAxis,gripRadius,elbow}=s;
  if(Math.abs(gripAxis[0])>.82)return hoodHand(s,k);
  const axis=mul(norm(gripAxis),Math.sign(gripAxis[2])*side);
  const top=norm(sub([0,1,0],mul(axis,axis[1])));
  const ahead=mul(cross(top,axis),side);
  const radial=mul(axis,-1);
  const barrel=gripRadius||15;
  const wrist=offset(gripCenter,top,barrel+32*k,ahead,-58*k);
  const lower=armFrame(elbow,wrist,side);
  const roll=Math.atan2(dot(radial,lower.outer),dot(radial,lower.front));
  const ca=Math.cos(roll),sa=Math.sin(roll);
  const span=add(mul(lower.front,ca),mul(lower.outer,sa));
  const back=add(mul(lower.outer,ca),mul(lower.front,-sa));
  const tangent=norm(sub(wrist,elbow));
  function palm([length,width,depth,thumb,finger]){
    const start=rays[finger][0]-717;
    const curl=sat((length-start+12)/(finger===3?73:94));
    const angle=.49+curl*(finger===3?2.39:2.98);
    const radius=barrel+k*(11.2+depth*.89+5*bell((length-64)/31));
    const wrap=offset(gripCenter,top,radius*Math.cos(angle),ahead,radius*Math.sin(angle));
    const bridge=offset(gripCenter,top,radius,ahead,k*(length-52)*.68);
    const target=add(mix(bridge,wrap,smooth(40,82,length)),mul(radial,width*k));
    const t=sat((length-25)/82),a=-.55-2.14*t;
    const r=barrel+(11+(width-49)*.72)*k;
    const tuck=add(offset(gripCenter,top,r*Math.cos(a),ahead,r*Math.sin(a)),
      mul(radial,k*(34+(depth+18)*.79-14*t)));
    const base=offset(add(wrist,mul(tangent,length*k)),span,k*width,back,k*depth);
    return mix(base,mix(target,tuck,thumb),smooth(0,66,length));
  }
  return {wrist,lower,roll,palm};
}

function poseHand(s,k,lower){
  const {side,wrist}=s;
  const direction=norm(s.pointing??sub(wrist,s.elbow));
  const tangent=norm(sub(lower.front,mul(direction,dot(lower.front,direction))));
  const outside=mul(cross(direction,tangent),side);
  // Neutral rotation puts the thumb slightly inside the thigh line.
  const radial=add(mul(tangent,.847),mul(outside,-.532));
  const dorsal=add(mul(tangent,.532),mul(outside,.847));
  return ([length,width,depth,thumb,finger])=>{
    const start=rays[finger][0]-717;
    const span=(rays[finger][1]-rays[finger][0])*(finger===3?1.16:.93);
    const reach=Math.max(0,length-start),f=s.pointing&&s.gripCenter&&finger===0?.08:1;
    let down=length-reach,inward=0,angle=0;
    // Rotate the proximal, middle and distal phalanges from their own joints.
    for(let i=0;i<3;i++){
      const a=[0,.45,.76][i]*span;
      const len=Math.max(0,Math.min(reach,[.45,.76,1][i]*span)-a);
      const bend=f*([.19,.51,.75][i]+finger*[.044,.085,.105][i]);
      down+=len*Math.cos(bend);inward+=len*Math.sin(bend);
      angle+=smooth(a-7,a+7,reach)*(bend-angle);
    }
    const flex=(1-thumb)*inward;
    const dist=down+thumb*(length-down)+depth*Math.sin(angle)*(1-thumb);
    const knuckle=bell((length-start+3)/12)*bell((width-rays[finger][4])/8);
    const back=depth*Math.cos(angle*(1-thumb))-flex-9*thumb*smooth(45,115,length)
      +1.8*knuckle*smooth(1,11,depth);
    return offset(add(wrist,mul(direction,k*dist)),radial,k*width,dorsal,k*back);
  };
}

function limb(s,k,cut,bulk,up){
  const {loose,room,end,sleeveEnd}=cut;
  const {side,hip,knee,ankle,shoulder,elbow}=s;
  const grip=s.gripCenter&&s.gripAxis&&!s.pointing?grasp(s,k):null;
  const wrist=grip?.wrist??s.wrist;
  const upper=armFrame(shoulder,elbow,side),lower=grip?.lower??armFrame(elbow,wrist,side);
  const quad=legFrame(hip,knee),shin=legFrame(knee,ankle);
  const heelOffset=s.footPoint?sub(ankle,s.footPoint(-.064,.043)):null;
  const hand=grip?.palm??poseHand(s,k,lower);
  // When the torso tips forward, the top of a T-pose sleeve must turn
  // with the clavicle. Unwind that rotation progressively toward the elbow.
  const along=norm(sub(elbow,shoulder));
  const twist=Math.atan2(dot(up,upper.front),Math.max(.1,-dot(up,along)));
  function arm(x,y,z){
    const d=Math.abs(x),bend=smooth(382,523,d);
    if(grip&&d>=717)return hand(handPoint(d,y,z),d,y,z);
    const palm=smooth(626,750,d);
    const station=mix(mix(shoulder,elbow,(d-193)/261),mix(elbow,wrist,(d-454)/265),bend);
    let front=norm(mix(upper.front,lower.front,bend)),outer=norm(mix(upper.outer,lower.outer,bend));
    if(d<439){
      const angle=twist*smooth(439,190,d),c=Math.cos(angle),s=Math.sin(angle);
      const rotated=add(mul(front,c),mul(outer,-s));
      outer=add(mul(outer,c),mul(front,s));
      front=rotated;
    }
    if(grip&&d>464){
      const a=grip.roll*smooth(464,707,d);
      const c=Math.cos(a),s=Math.sin(a);
      front=add(mul(lower.front,c),mul(lower.outer,s));
      outer=add(mul(lower.outer,c),mul(lower.front,-s));
    }
    const v=y-1398-17*bell((d-222)/90)+(grip?0:7*palm);
    const u=z+50+16*smooth(307,620,d)+(grip?-2:5)*palm;
    const volume=1+(bulk.arm-1)*smooth(178,249,d)*smooth(696,534,d)+.01*((cut.shape.arms||0)*bell((d-328)/98)+(cut.shape.forearms||0)*bell((d-540)/74));
    const carpus=grip&&Math.abs(s.gripAxis[0])>.82? smooth(647,716,d):0;
    let p=offset(station,front,k*u*volume*(1-.13*carpus),outer,k*v*volume*(1-.1*carpus));
    if(grip){
      const soften=bell((d-454)/127)*k;
      p=offset(p,front,-8*soften,outer,3*soften);
      const muscle=.085*bell((d-532)/61)+.06*bell((d-440)/40);
      const cuff=cut.mitts?.09*smooth(684,698,d):0;
      p=offset(p,front,k*u*(muscle+cuff),outer,k*v*(muscle+cuff));
    }
    if(loose&&d<sleeveEnd+26){
      const flare=smooth(197,307,d)*smooth(sleeveEnd+12,sleeveEnd-10,d);
      const seam=bell((d-sleeveEnd+30)/19);
      const crease=Math.sin(d*.132+v*.052+u*.024)*bell((d-437)/89);
      const elbowFold=grip?0:bell((d-459)/71)*Math.sin(.164*d-.079*u+.01*v);
      const pull=bell((d-328)/81)*Math.sin(.082*d-.052*u+.032*v);
      const ease=grip?flare*(.12+room*.23+.08*crease+.08*pull+.055*seam+(cut.knit?.17*smooth(451,610,d):0)):
        flare*(.095+room*.23+.075*crease+.038*elbowFold+.09*seam+(cut.knit?.16*smooth(451,610,d):0));
      p=offset(p,front,u*k*ease*bulk.arm,outer,(v-12)*k*ease*bulk.arm);
    }
    // Center the radius and ulna on the wrist before blending into the palm.
    if(!grip){
      if(d>500)p=add(p,mul(front,-k*6*smooth(500,706,d)));
      if(d>667)p=mix(p,hand(handPoint(d,y,z)),smooth(667,718,d));
    }
    return p;
  }
  function leg(x,y,z){
    const a=(949-y)/447,b=(502-y)/413,bend=smooth(565,449,y);
    const center=mix(mix(hip,knee,a),mix(knee,ankle,b),bend);
    const front=norm(mix(quad.front,shin.front,bend)),across=norm(mix(quad.across,shin.across,bend));
    const d=(z+15-4*bell((y-565)/99)+42*smooth(487,318,y));
    const w=-x-side*(90+11*smooth(550,344,y));
    const muscle=1+.08*bell((y-692)/110)+.02*bell((y-340)/58)-.14*smooth(178,70,y)-.075*bell((y-503)/40);
    const volume=1+(bulk.leg-1)*smooth(100,302,y)+.01*((cut.shape.thighs||0)*bell((y-704)/136)+(cut.shape.calves||0)*bell((y-336)/100));
    let p=offset(center,front,k*d*muscle*volume,across,k*w*muscle*volume);
    if(y>85&&y<504){
      // Recover the angular position on the scan independently from its
      // rest-pose offset. Form each section in the knee-to-ankle plane.
      const rise=smooth(362,503,y);
      const angle=Math.atan2(-x-side*(104-9*rise),z+55-36*rise);
      const a=Math.cos(angle),lateral=Math.sin(angle);
      const inside=-side*lateral;
      const belly=bell((y-352+12*inside)/99);
      const lower=smooth(127,322,y);
      const calf=bulk.leg*(1+.01*(cut.shape.calves||0));
      // The shin has a straight leading edge. Muscle grows behind the
      // tibia, tapering into the Achilles above the heel.
      const frontRadius=30+10*lower+15*rise;
      const rearRadius=36+10*lower+belly*39*calf+10*rise;
      const radius=(frontRadius+rearRadius)*.5;
      const breadth=29+10*lower+17*belly*calf+10*rise;
      const scale=1+(calf-1)*.46*smooth(125,290,y);
      const shinDepth=frontRadius+(a-1)*radius*scale;
      const tibia=offset(mix(knee,ankle,b),shin.front,k*shinDepth,
        shin.across,k*breadth*scale*lateral);
      p=mix(p,tibia,smooth(85,126,y)*smooth(504,445,y));
    }
    if(end!==650&&y>end-36){
      const fullness=smooth(end-36,end+16,y)*smooth(985,742,y);
      const folds=Math.sin(y*.115+w*.052+d*.026)*(1.3+4*bell((y-492)/65)+3*bell((y-180)/52))
        +Math.sin(y*.08-w*.058)*bell((y-817)/77)*5;
      const taper=end<=136?.4+.6*smooth(158,420,y):1;
      const drape=end<=136?10*bell((y-515)/93):16*bell((y-end-30)/87);
      const ease=fullness*((7+14*cut.lowerRoom)*taper+drape*.72+folds);
      const r=Math.max(30,Math.hypot(d,w));
      p=offset(p,front,k*d*ease/r,across,k*w*ease/r*smooth(-85,-26,side*w));
      if(end===530||end===136){
        const pocket=smooth(34,80,side*w)*smooth(558,604,y)*smooth(780,744,y);
        p=add(p,mul(across,side*k*pocket*(15+5*bell((y-714)/16))));
      }
    }
    // Turn the ankle into the actual heel cup, even with the foot pitched
    // and the shin oblique. Keep the lower scan seam inside the shoe.
    if(s.footPoint&&y<184){
      const section=smooth(54,116,y);
      const a=Math.atan2(w,z+54);
      const heel=s.footPoint(-.063+(.015+.004*section)*Math.cos(a),
        .023+.00035*(Math.max(48,y)-48),(.010+.004*section)*Math.sin(a));
      p=mix(add(heel,heelOffset),p,smooth(112,193,y));
    }
    return p;
  }
  // Keep a continuous sleeve around the upper arm, including the inside
  // of the shoulder where blending a T-pose directly can flatten the cap.
  function cap(p,d,y){
    const section=sub(p,shoulder),distance=dot(section,along);
    const radial=sub(section,mul(along,distance));
    const radius=Math.sqrt(dot(radial,radial));
    const fullness=smooth(147,228,d)*smooth(362,253,d)*smooth(1295,1355,y);
    const width=(loose?66+room*6:60)*k*bulk.arm;
    const target=width*(1-.21*smooth(44,145,distance))*
      Math.sqrt(Math.max(0,1-Math.min(0,distance/width)**2));
    return add(p,mul(radial,fullness*Math.max(0,target-radius)/Math.max(radius,10)));
  }
  return {arm,leg,cap};
}

// Shape the cloth in the plane normal to each shin. Most of the lower
// leg hangs straight with a soft break and a double fold above the shoe.
function trouserLeg(s,k,cut){
  const shin=legFrame(s.knee,s.ankle),axis=norm(sub(s.knee,s.ankle));
  const room=cut.lowerRoom;
  const opening=(cut.end===136?75:72)+12*room;
  const foot=s.footPoint;
  const soleNormal=foot&&norm(sub(foot(0,.01),foot(0,0)));
  return (p,x,y,z)=>{
    const t=(y-cut.end)/(502-cut.end);
    const center=mix(s.ankle,s.knee,t);
    const angle=Math.atan2(Math.abs(x)-101,z+55-42*smooth(328,502,y));
    const a=Math.cos(angle),b=Math.sin(angle);
    const height=y-cut.end;
    const fold=height+17*a+8*b*s.side;
    const stack=6*bell((fold-32)/13)-4*bell((fold-50)/9)+5*bell((fold-74)/15);
    const radius=k*(opening+stack+3*Math.sin(4*angle+.008*y+s.side)+
      4*Math.cos(2*angle)*bell((height-180)/144));
    const drop=k*(8+7*b-5*a)*smooth(98,0,height);
    const cloth=offset(add(center,mul(axis,-drop)),shin.front,a*radius*1.055,shin.across,b*s.side*radius*.94);
    // A descending shin tilts the leading hem toward the sole. Drape
    // that edge over the instep rather than letting it pass through.
    if(foot&&height<165){
      const clearance=dot(sub(cloth,s.ankle),soleNormal);
      const lift=Math.max(0,k*(8*a-4)-clearance)*smooth(165,48,height);
      for(let i=0;i<3;i++)cloth[i]+=soleNormal[i]*lift;
    }
    return mix(cloth,p,smooth(303,549,y));
  };
}

// Convert the height-relative mass estimate to local soft-tissue radii.
// Bone endpoints, hands and feet stay fixed. Ease is added afterwards.
function crossSections(build){
  const mass=Math.max(.68,Math.min(1.42,build??1));
  return {arm:.93*mass,leg:.92*mass,depth:.91*mass**1.23,
    waist:.94*mass**1.2,chest:.96*mass**.66,seat:.94*mass**.83};
}

function bendBody(scan,rider,kit){
  const cut=cutFor(kit);
  const {hip,shoulder,height,shoulderWidth,sides}=rider;
  const up=norm(sub(shoulder,hip)),forward=norm(cross(up,[0,0,1]));
  const k=height/1800,bulk=crossSections(rider.build),build=k*bulk.depth;
  // Slide the sleeve cap with the shoulder. Keep the joint targets used
  // for fit, and both hands' grip transforms, independent of styling.
  const {shoulders=0,chest=0,waist=0}=cut.shape;
  const spanScale=1+.007*shoulders;
  const legs=sides.map(s=>limb(shoulders?{...s,shoulder: add(s.shoulder,[0,0,s.side*shoulderWidth*(spanScale-1)/2])}:s,k,cut,bulk,up));
  const span=shoulderWidth/384;
  const skull=skullFrame(rider,kit);
  const points=scan.points.map(([x,y,z])=>{
    const d=Math.abs(x),side=legs[x>0?0:1];
    if(y<710)return side.leg(x,y,z);
    if(d>296){
      const p=side.arm(x,y,z);
      return d<362?side.cap(p,d,y):p;
    }
    const center=mix(hip,shoulder,(y-949)/462);
    const width=.95-.055*bell((y-1145)/142)+.074*bell((y-1350)/111);
    const depth=(z+16+32*smooth(1180,1410,y)-Math.max(0,z)*.30*bell((y-1110)/180));
    const crease=bell((y-1050)/65)*Math.sin(.124*y+.018*x)*2;
    const lean=rider.standing?smooth(955,1418,y):0;
    const tilt=rider.standing?-.095+.17*lean:0;
    const turn=rider.standing?.18-.32*lean:0;
    const volume=1+.01*(chest*bell((y-1325)/108)+waist*bell((y-1090)/121));
    const girth=volume*(bulk.waist+(bulk.chest-bulk.waist)*smooth(1110,1320,y));
    const breadth=girth+(spanScale-girth)*smooth(1320,1440,y)*smooth(65,158,d);
    let p=add(add(center,mul(forward,build*(depth*volume+crease)+x*turn)),
      [0,x*tilt,-x*width*span*breadth+depth*turn]);
    if(y<1110){
      const seat=[hip[0]+(z+15)*build*.84,hip[1]+(y-949)*k*(rider.standing?1:.7),hip[2]-x*k*bulk.seat*.96];
      if(rider.standing){seat[0]+=.18*x;seat[1]-=.11*x;seat[2]+=.18*(z+15);}
      const pelvis=mix(seat,p,smooth(899,1110,y));
      const weight=smooth(960,769,y)*smooth(0,75,d)+(1-smooth(0,75,d))*smooth(775,710,y);
      p=mix(pelvis,side.leg(x,y,z),weight);
    }
    if(y>1230&&d>85){
      // Rotate the shoulder girdle into the reach before the sleeve turns
      // down the arm. The clavicle falls gently from neck to deltoid.
      const cap=smooth(85,191,d)*smooth(300,210,d)*smooth(1230,1400,y);
      if(!rider.standing){
        p=add(p,mul(forward,k*cap*31));
        p=add(p,mul(up,-k*cap*20));
      }
      const armWeight=smooth(107,280,d+Math.min(0,y-1390)*.23)*smooth(1230,1308,y);
      p=mix(p,side.arm(x,y,z),armWeight);
      const slope=bell((d-148)/60)*smooth(1370,1496,y)*smooth(85,116,d);
      p=add(p,mul(up,k*(slope*13-cap*6)));
      if(d>148)p=side.cap(p,d,y);
    }
    if(y>1380&&d<162){
      // The base of the neck spreads over the clavicles. Run the nape
      // up behind the ears, leaving room under the chin for the throat.
      const back=smooth(20,-99,z);
      const width=smooth(164,63,d);
      const u=z+44-35*smooth(1465,1556,y);
      const insert=smooth(1523,1553,y);
      // Bend in two stages. The shoulder line and collar stay with the
      // torso when the head is posed, while the top follows the skull.
      const base=add(shoulder,mul(up,k*(y-1411)));
      const depth=k*(u*.89-4-4*back);
      const root=add(add(base,mul(forward,depth)),[0,0,-x*k*.91]);
      const rear=smooth(-6,-64,u);
      const nape=skull([-26+.76*u-13*rear,-92+.96*(y-1520)
        -(rider.standing?.05:.25)*u+20*rear,-x*.84]);
      const end=skull([-22+.49*u,-25+.28*(y-1554),-x*.63]);
      const path=mix(root,nape,smooth(1472,1530,y));
      const attachment=mix(path,end,insert);
      p=mix(p,attachment,smooth(1425,1504,y)*width);
    }
    const dy=cut.hem(x,y,z);
    if(!rider.standing&&y>905&&y<1480){
      // Carry the shoulder blades forward and round the spine above the hips.
      const bow=bell((y-1230)/188)*smooth(240,115,d)*smooth(920,1110,y);
      p=add(p,mul(forward,-k*bow*(6+9*smooth(12,-103,z))));
      // The flexed lumbar spine carries the back of the jersey from
      // the pelvis to the ribs without an hourglass pinch.
      const lumbar=bell((y-1097)/112)*smooth(-23,-89,z)*smooth(181,80,d);
      p=add(p,mul(forward,-k*lumbar*(cut.loose?9:17)));
    }
    if(cut.loose&&dy>-42){
      // Hang cloth from the chest, bridging the natural waist. Ease out
      // just inside the hem to keep the shared surface closed in motion.
      const fall=smooth(-18,19,dy)*smooth(1440,1300,y)*smooth(210,122,d);
      const wave=Math.sin(x*.083+y*.009)+.46*Math.sin(x*.162-y*.017);
      const ease=fall*bulk.chest*((kit.top==='tee'?15:9)+cut.room*20+10*bell((y-1135)/139)+wave*2.1);
      // Cloth spans the sternum and hangs from the high chest.
      const drape=smooth(46,98,z)*smooth(176,94,d)*bell((y-1306)/115);
      const front=(rider.standing?150:133)-.00154*d*d-.00091*(y-1304)**2;
      p=add(p,mul(forward,.84*drape*(build*front*volume-dot(sub(p,center),forward))));
      const side=Math.sign(x);
      const tension=dy+.25*d+side*9+.06*z;
      // Long diagonal pull from the lower shoulder and finer compression
      // ridges on the loaded side. Keep the central chest clear for artwork.
      let extra=0;
      if(rider.standing){
        const load=smooth(50,-143,x);
        const seam=dy-.47*x+.0008*x*x+.12*z;
        const fold=(a,w)=>bell((seam-a)/w);
        const pinch=(fold(179,18)*7-fold(202,13)*5+fold(224,11)*4
          -fold(91,12)*6+fold(72,16)*6)*(.16+load);
        extra=pinch+smooth(18,153,d)*bell((dy-220)/201)*Math.sin(.072*dy+.035*x+.06*z)*2.2;
      }
      const gather=bell((dy-79)/76)*(6*Math.sin(tension*.095)+4*Math.sin(.15*dy-.06*d));
      const shoulderFold=bell((y-1315)/103)*smooth(65,175,d)*6*Math.sin(.082*y+.09*d+.013*z+.00025*(y-1370)**2);
      const normal=norm(add(mul(forward,z+9),[0,0,-x]));
      // The underside of the shirt drops toward the road between chest and lap.
      if(!rider.standing){
        const slack=fall*smooth(8,94,z)*bell((y-1130)/177);
        // Pull the back taut, gather the front over the rising thigh, and
        // let the lower edge follow gravity between the crests of the hips.
        const across=smooth(-94,32,z);
        const lift=sat((rider.sides[x>0?0:1].knee[1]-hip[1]+315)/(k*313));
        const load=bell((dy-114)/128)*across;
        const crease=dy+.38*d+side*14-.22*z-34*lift;
        const pinch=bell((crease-124)/17)-.72*bell((crease-147)/13)+.6*bell((crease-179)/21);
        extra=(7+6*lift)*pinch*load+3.6*Math.sin(.056*x+.025*dy)*bell((dy-248)/144)*across;
        p[1]+=k*(load*lift*17-slack*(9+cut.room*15));
        p=add(p,mul(up,k*bell(dy/68)*(across*22-10+4*Math.cos(.044*x))));
      }
      const wrinkles=rider.standing?gather*.42+shoulderFold*.58+extra:gather*.44+shoulderFold*.70+extra;
      p=add(p,mul(normal,k*(ease+fall*wrinkles)));
    }else if(!cut.loose){
      const ridge=bell((dy-9)/15);
      if(ridge>.001)p=add(p,mul(norm([z,0,-x]),4*k*ridge));
    }
    return p;
  });
  return points;
}

function adjacency(scan){
  const neighbors=scan.points.map(([x,y])=>({ids:[],weight:scan===dense?
    Math.max(.72*bell((Math.abs(x)-453)/70),.51*bell((Math.abs(x)-180)/64)*bell((y-1411)/92)):
    Math.abs(x)>645?0:
    Math.max(.46*bell((y-508)/100),.42*bell((y-900)/115),.82*bell((Math.abs(x)-197)/90)*bell((y-1381)/122),.29*bell((y-1390)/116))}));
  for(const f of scan.polys)f.forEach((a,i)=>neighbors[a].ids.push(f[(i+1)%f.length]));
  scan.shoulders=[];
  scan.palms=[];
  scan.points.forEach(([x,y],i)=>{
    const d=Math.abs(x);
    if(d>695&&y>1210){
      scan.palms.push(i);
      neighbors[i].relax=.5*smooth(695,748,d)*(.21+.79*smooth(840,792,d));
    }
    if(y>1370&&d<104){
      scan.shoulders.push(i);
      neighbors[i].fair=.58*smooth(1370,1445,y)*smooth(1552,1512,y);
      return;
    }
    if(d<=80||d>=334||y<=1210)return;
    scan.shoulders.push(i);
    neighbors[i].fair=Math.max(neighbors[i].weight*.75,.57*smooth(95,177,d)*smooth(334,260,d));
  });
  return neighbors;
}
const cache=new WeakMap();
export function bodyMesh(rider,kit,secondary=false){
  const scan=rider.standing?(dense??=refine(cage)):
    (riding??=refine(cage,(x,y,z)=>y>816&&y<1495||y<550));
  let variants=cache.get(kit);
  if(!variants){variants=new Map();cache.set(kit,variants);}
  // A second rider can appear on the tandem. Never share deformed points.
  const slot=rider.standing?'standing':secondary?'secondary':'bike';
  let data=variants.get(slot);
  if(!data){data=tailor(scan,kit);variants.set(slot,data);}
  const {splits,faces,bindings}=data;
  let points=bendBody(scan,rider,kit);
  {
    // Fair sleeve joins and articulated elbows without blunting fingers or hems.
    const neighbors=scan.neighbors??=adjacency(scan);
    points=points.map((p,i)=>{
      const weight=neighbors[i].weight;
      if(weight<.001)return p;
      const around=neighbors[i].ids;
      let x=0,y=0,z=0;
      for(const j of around){x+=points[j][0];y+=points[j][1];z+=points[j][2];}
      return mix(p,[x/around.length,y/around.length,z/around.length],weight);
    });
  }
  {
    const neighbors=scan.neighbors;
    // Relax only the hand on a hood. The thumb web is stretched across
    // the rubber while adjacent fingers travel down the outside.
    if(!rider.standing&&rider.sides.some(s=>Math.abs(s.gripAxis?.[0])>.82)){
      for(let pass=0;pass<15;pass++)for(const i of scan.palms){
        const d=Math.abs(scan.points[i][0]);
        if(pass>=3&&d>791||pass>=6&&d>763)continue;
        const s=rider.sides[scan.points[i][0]>0?0:1];
        if(s.pointing||!(Math.abs(s.gripAxis?.[0])>.82))continue;
        const {ids,relax}=neighbors[i];
        let a=0,b=0,c=0;
        for(const j of ids){a+=points[j][0];b+=points[j][1];c+=points[j][2];}
        points[i]=mix(points[i],mul([a,b,c],1/ids.length),relax);
      }
    }
    for(let pass=0;pass<9;pass++){
      for(const i of scan.shoulders){
        const {fair,ids}=neighbors[i];
        let a=0,b=0,c=0;
        for(const j of ids){a+=points[j][0];b+=points[j][1];c+=points[j][2];}
        points[i]=mix(points[i],mul([a,b,c],1/ids.length),fair);
      }
    }
  }
  for(const [a,b,t] of splits)points.push(mix(points[a],points[b],t));
  // The offset is driven by the posed surface, never by the world axes.
  const edgeNormals=bindings.map(()=>[0,0,0]);
  const edgeStart=points.length;
  for(const [i] of bindings)points.push(points[i]);
  for(const f of faces)if(f.top&&f.ids.some(i=>i>=edgeStart)){
    const a=points[f.ids[0]],n=cross(sub(points[f.ids[1]],a),sub(points[f.ids.at(-1)],a));
    for(const i of f.ids)if(i>=edgeStart)edgeNormals[i-edgeStart]=add(edgeNormals[i-edgeStart],n);
  }
  const cut=cutFor(kit);
  if(data.cuffs.size){
    const legs=rider.sides.map(s=>trouserLeg(s,rider.height/1800,cut));
    for(const [i,[x,y,z]] of data.cuffs)points[i]=legs[x>0?0:1](points[i],x,y,z);
  }
  for(let j=0;j<bindings.length;j++){
    if(bindings[j][2])continue;
    const [id,sleeve]=bindings[j],p=points[id];
    // Tiny seam triangles can flip on the inside of a bend. Blend the
    // neighboring edge normals to keep the rolled hem continuous.
    const n=norm(data.edges[j].reduce((v,i)=>add(v,edgeNormals[i]),edgeNormals[j]));
    const gap=(cut.loose?(sleeve?7+8*cut.room:10+13*cut.room):3)*rider.height/1800;
    points[edgeStart+j]=add(p,mul(n,gap*.53));
    points[id]=sub(p,mul(n,gap*.47));
  }
  const normals=points.map(()=>[0,0,0]);
  for(const face of faces){
    const {ids}=face;
    for(let j=0;j<ids.length;j++)face.points[j]=points[ids[j]];
    const p=face.points;
    const n=p.length===4?cross(sub(p[2],p[0]),sub(p[3],p[1])):cross(sub(p[1],p[0]),sub(p[p.length-1],p[0]));
    face.normal=norm(n);
    if(face.binding)continue;
    for(const i of ids){
      const v=normals[i];
      v[0]+=n[0];v[1]+=n[1];v[2]+=n[2];
    }
  }
  for(let i=0;i<normals.length;i++)normals[i]=norm(normals[i]);
  for(const f of faces)for(let j=0;j<f.ids.length;j++)f.corners[j]=f.binding?f.normal:normals[f.ids[j]];
  return faces;
}

// Continuous shaped shells in head coordinates. The visor and helmet have
// separate finishes so the studio lights skim the lens and the vent ridges.
// Model in head coordinates once per look. During pedaling only translate the
// finished vertices, keeping the eye, hat and frame registration exact.
const heads=new WeakMap();
export function headwear(rider,kit,out,secondary=false){
  let cache=heads.get(kit);
  if(!cache){cache=new Map();heads.set(kit,cache);}
  const key=rider.height+'-'+!!rider.standing+'-'+secondary;
  let model=cache.get(key);
  const pitch=(rider.headPitch||0)+(rider.gazePitch||0);
  if(!model||model.pitch!==pitch){
    const local=[];
    sculptHead({...rider,head:[0,0,0]},kit,local);
    const nodes=new Map();
    for(const f of local)f.points=f.points.map(p=>{
      if(!nodes.has(p))nodes.set(p,[0,0,0]);
      return nodes.get(p);
    });
    model={local,nodes,pitch};cache.set(key,model);
  }
  const [x,y,z]=rider.head;
  for(const [src,dst] of model.nodes){
    dst[0]=src[0]+x;dst[1]=src[1]+y;dst[2]=src[2]+z;
  }
  for(const f of model.local)out.push(f);
}
// Both the head shell and the upper end of the neck use this frame.
function skullFrame(rider,kit){
  // Headgear varies less than stature, especially on taller riders.
  const k=.96*(rider.standing?1:Math.pow(rider.height/1800,.72));
  const casual=kit.headgear==='hair'||kit.headgear==='cap';
  const pitch=(rider.standing?.11:casual?.035:.115)+(rider.headPitch||0)+(rider.gazePitch||0),cs=Math.cos(pitch),sn=Math.sin(pitch);
  const gaze=rider.standing?.16:casual?.18:0;
  const at=([x,y,z])=>{
    const a=cs*x+sn*y;
    return add(rider.head,mul([a*Math.cos(gaze)-z*Math.sin(gaze),cs*y-sn*x,
      z*Math.cos(gaze)+a*Math.sin(gaze)],k));
  };
  return at;
}
function sculptHead(rider,kit,out){
  const {skin,helmet,accent}=kit;
  const at=skullFrame(rider,kit);
  const rubber=[21,22,28],rim=[37,39,50];
  function patch(w,h,point,style,reverse=false,tint=null){
    const shades=tint?Array.from({length:h+1},(_,j)=>Array.from({length:w+1},(_,i)=>tint(point(i/w,j/h)))):null;
    const P=Array.from({length:h+1},(_,j)=>Array.from({length:w+1},(_,i)=>at(point(i/w,j/h))));
    const N=P.map((row,j)=>row.map((p,i)=>{
      const along=sub(row[Math.min(i+1,w)],row[Math.max(i-1,0)]);
      const up=sub(P[Math.min(j+1,h)][i],P[Math.max(j-1,0)][i]);
      return norm(reverse?cross(along,up):cross(up,along));
    }));
    // Weld shading across the periodic seam, including the forehead.
    for(let j=0;j<=h;j++){
      const diff=sub(P[j][0],P[j][w]);
      if(dot(diff,diff)<1e-8)N[j][0]=N[j][w]=norm(add(N[j][0],N[j][w]));
    }
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const [color,finish]=style((i+.5)/w,(j+.5)/h,j);
      const corners=[N[j][i],N[j][i+1],N[j+1][i+1],N[j+1][i]];
      const tints=shades?[shades[j][i],shades[j][i+1],shades[j+1][i+1],shades[j+1][i]]:null;
      out.push({tints,points:[P[j][i],P[j][i+1],P[j+1][i+1],P[j+1][i]],corners,normal:norm(avg(corners)),color,finish});
    }
  }
  function rings(rows,style,n=32){
    patch(n,rows.length-1,(u,v)=>{
      const [x,y,z,length,radius]=rows[Math.round(v*(rows.length-1))],a=u*2*Math.PI;
      return [x+length*Math.cos(a),y,z+radius*Math.sin(a)];
    },style);
  }
  // Cross sections from chin to crown. Local positive X points forward.
  const rows=[[-109,42,10,12],[-104,39,29,26],[-98,33,45,36],[-91,25,58,43],
    [-83,18,63,51],[-75,11,69,57],[-70,8,74,60],[-64,6,77,62],
    [-58,3,78,64],[-52,1,80,65],[-46,0,82,66],[-41,-1,83,67],
    [-36,-2,85,68],[-30,-3,86,69],[-23,-5,88,71],[-16,-6,89,72],
    [-10,-7,89,73],[-5,-8,89,73],[0,-9,90,73],[6,-10,91,74],[12,-11,93,75],
    [18,-12,94,76],[25,-13,94,77],[37,-14,93,78],[50,-15,90,77],[64,-16,85,73],
    [79,-17,77,66],[92,-18,64,55],[103,-18,44,41],[110,-18,24,23],[113,-18,.3,.3]];
  // Fair the profile before sampling normals. The old scan stations were
  // spaced unevenly and left horizontal ridges across the blank face.
  for(let pass=0;pass<7;pass++){
    const copy=rows.map(row=>row.slice());
    for(let i=1;i<rows.length-1;i++){
      const [a,b,c]=[copy[i-1],copy[i],copy[i+1]];
      const t=(b[0]-a[0])/(c[0]-a[0]);
      const w=.65*bell((b[0]+33)/78);
      for(let j=1;j<=3;j++)rows[i][j]+=w*(a[j]+t*(c[j]-a[j])-b[j]);
    }
  }
  const hair=kit.headgear==='cap'?[32,23,21]:[45,32,27];
  // A single continuous, blank mannequin surface with a soft jawline.
  // No eyes, nose, brows, mouth, beard or painted facial features.
  patch(rider.standing?64:36,rows.length-1,(u,v)=>{
    const a=u*Math.PI*2,[y,c,r,w]=rows[Math.round(v*(rows.length-1))];
    const b=Math.cos(a);
    return [c+r*b+Math.max(0,b)*(1-b)*13,y,w*Math.sin(a)];
  },()=>[skin,'skin'],false,([x,y])=>mul(skin,1-.14*smooth(-69,-106,y)-.10*smooth(22,51,y)));
  for(const side of [-1,1]){
    rings([[-17,-42,side*68,2,2],[-17,-33,side*71,9,6],[-18,-14,side*73,13,8],
      [-20,1,side*72,10,7],[-21,6,side*70,2,2]],()=>[mul(skin,.95),'skin'],14);
  }
  function hairline(a){
    const b=Math.cos(a);
    return 1+40*b+10*b*b-12*bell((b-.22)/.14)+2*Math.sin(a*7);
  }
  if(kit.headgear==='hair'){
    // Grow the surface from the same skull cross sections, so the occiput
    // stays covered when viewed from the back or in profile.
    patch(rider.standing?96:64,rider.standing?19:13,(u,t)=>{
      const a=Math.PI*2*u,b=Math.cos(a),s=Math.sin(a);
      const bottom=hairline(a);
      const y=bottom+(113-bottom)*Math.sin(t*Math.PI*.5);
      let i=1;
      while(i<rows.length-1&&rows[i][0]<y)i++;
      const [lo,c,r,w]=rows[i-1],[hi,C,R,W]=rows[i],v=(y-lo)/(hi-lo);
      const wave=1.2*Math.cos(23*a+7*t)+Math.sin(38*a+14*t)+2.3*Math.cos(9*a+3*t);
      const edge=Math.sin(t*Math.PI),lift=8+9*Math.max(0,b);
      const length=(4+wave)*(1-t)+(lift+wave)*edge;
      return [c+(C-c)*v+(r+(R-r)*v+length)*b-9*t*t,
        y+6*t+edge*(lift*.56+wave),s*(w+(W-w)*v+length*.73)-10*t*t];
    },(u,v)=>[mul(hair,.69+.33*v+.19*Math.sin(u*145+v*8)),'kit']);
  }else if(kit.headgear==='cap'){
    patch(64,15,(u,t)=>{
      const a=2*Math.PI*u,b=Math.cos(a),v=t*Math.PI*.5;
      const r=Math.cos(v)*(1+.08*Math.sin(v*3)-.01*Math.cos(a*8)**8);
      return [-6+119*b*r,21+10*b*r+97*Math.sin(v)-24*b*Math.sin(2*v),97*r*Math.sin(a)];
    },(u,v,j)=>[mul(helmet,j===0?.45:.92+.08*Math.sin(50*u)),'kit']);
    patch(32,4,(u,v)=>{
      const a=2*u-1;
      return [64+v*76-(41+25*v)*a*a,37-11*v-10*a*a,80*a];
    },()=>[mul(helmet,.72),'kit']);
  }else{
  for(const side of [-1,1]){
    for(const back of [true,false]){
      const from=back?[-76,17,side*72]:[29,25,side*77],join=[-7,-62,side*66];
      patch(4,8,(u,v)=>{
        const pos=mix(join,from,v);
        return [pos[0]+(u-.5)*12,pos[1],pos[2]+side*(3+9*Math.sin(Math.PI*v))];
      },()=>[rubber,'rubber'],side>0);
    }
    patch(3,9,(u,v)=>[1+(u-.5)*14,-105+45*v,side*(31+40*Math.sqrt(v))],()=>[rim,'rubber'],side>0);
  }
  const n=rider.standing?112:72;
  patch(n,16,(u,t)=>{
    const a=Math.PI*2*u,front=Math.cos(a),s=Math.sin(a);
    const v=t*Math.PI/2,r=Math.max(.002,Math.cos(v));
    const slot=Math.pow(Math.max(0,Math.cos(s*13.4)),2)*Math.sin(Math.PI*t)**.48;
    const depth=slot*8;
    return [-19+(131-depth)*front*r-13*(1-front)*r,
      (22+17*front)*r+(132-depth)*Math.sin(v),s*(99-depth*.36)*r];
  },(u,v,j)=>{
    const slot=Math.cos(Math.sin(u*Math.PI*2)*13.4);
    if(j===0)return [rubber,'rubber'];
    if(j===1&&Math.cos(u*2*Math.PI)<.2)return [accent,'helmet'];
    if(j>1&&j<12&&slot>.63)return [rubber,'rubber'];
    return [helmet,'helmet'];
  });
  }
  if(kit.glasses==='none')return;
  if(kit.glasses==='round'||kit.glasses==='square'){
    const round=kit.glasses==='round';
    const shape=t=>round?t:Math.sign(t)*Math.abs(t)**.46;
    for(const side of [-1,1]){
      patch(44,10,(u,v)=>{
        const a=u*2*Math.PI,r=.002+.998*v;
        const z=side*39+(round?32:36)*shape(Math.cos(a))*r;
        return [100-.004*z*z-4*r*r+(v>=.9?2:0),-3+(round?31:25)*shape(Math.sin(a))*r,z];
      },(u,v,j)=>j>=9?[rim,'helmet']:[mix([19,26,42],round?[144,96,57]:[47,116,120],1-v),'visor']);
      patch(16,3,(u,v)=>[79-u*108,5+10*v-8*u**5,side*((round?68:73)+14*Math.sin(u*2.4))],
        u=>[u<.12?accent:rim,'helmet'],side>0);
    }
    patch(8,2,(u,v)=>[98,3+6*v+3*Math.sin(Math.PI*u),24*u-12],()=>[rim,'helmet']);
    return;
  }
  // Wraparound shield with a nose relief and tinted gradient.
  patch(46,12,(u,v)=>{
    const a=(u-.5)*3.34,f=Math.abs(2*u-1);
    const lower=-32+12*bell(f/.11)+21*f**3,upper=21-8*f**3;
    return [(102-10*(1-v))*Math.cos(a)+1,lower+(upper-lower)*v,(85+3*v)*Math.sin(a)];
  },(u,v,j)=>[j===11?rim:mix([29,31,54],[120,186,204],v**2),j===11?'helmet':'visor']);
}
