import gripPose from './flat-grip.mjs?v=tops-1';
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

// Index through little finger, in the grip's local millimetres. Width
// and lift are [base, proximal shaft, middle joint] adjustments.
const gripProfiles=[
  {center:30,  start:814,end:836,shift:.27,  tip:-.34,width:[.04,.17,-.06], lift:[.76,.45,0],    radius:36},
  {center:9.6, start:817,end:837,shift:.20,  tip:-.82,width:[.035,.31,-.05],lift:[1.4,.62,.13],  radius:36},
  {center:-9,  start:815,end:830,shift:-.9,  tip:.15, width:[.08,.35,-.06], lift:[1.75,1.18,.14],radius:34},
  {center:-26.7,start:797,end:810,shift:-1.32,tip:1.5, width:[.02,.47,.2],   lift:[2.6,4.5,2],     radius:28}
];

// The bar clearance constraint on the baked pose flattens the phalanges,
// especially the little finger. Restore the dorsal volume before subdivision.
// Keep the tape-facing skin still and feather each change into the web.
function gripContour([x,y,w],[d,,z]){
  d=Math.abs(d);
  const r=Math.hypot(x,y);
  if(z>-21&&d>770){
    // Rotate the thumb under the index and tuck the exposed pad.
    const tip=smooth(770,815,d)*smooth(-18,14,z);
    const a=.17*tip,c=Math.cos(a),s=Math.sin(a);
    const f=1-.068*tip*smooth(24,46,r);
    return [(x*c+y*s)*f,(y*c-x*s)*f,w+tip*(3-.12*(w-27))];
  }
  if(d<780)return [x,y,w];
  const finger=fingerAt(d,z);
  const {center,start,end,shift,tip,width,lift,radius}=gripProfiles[finger];
  const root=smooth(start,end,d);
  const a=Math.atan2(x,y);
  const shaft=bell((a-1.04)/.47),joint=bell((a-1.63)/.38);
  const profile=([base,proximal,middle])=>base+proximal*shaft+middle*joint;
  const pad=smooth(1.5,2.7,a);
  // Preserve the two narrow webs bordering the ring finger.
  const web=smooth(4,17,Math.hypot(d-805,z+103))*smooth(4,16,Math.hypot(d-820,z+82));
  const lateral=w+web*root*(shift+tip*pad+(w-center)*profile(width));
  const rise=finger===3?smooth(784,808,d):root;
  const out=profile(lift)*rise*web*smooth(20,radius-pad*4,r);
  return [x*(1+out/r),y*(1+out/r),lateral];
}

// One authored grip for both hands. Keep the same topology, wrist loop,
// material cuts and skin normals as the standing model.
function bindGrip(points){
  const bytes=Uint8Array.from(atob(gripPose),c=>c.charCodeAt(0));
  const data=new DataView(bytes.buffer),bind=Array(points.length);
  for(let i=0;i<bytes.length;i+=10){
    const at=j=>data.getInt16(i+j,true);
    bind[at(0)]=bind[at(2)]=gripContour([at(4)/10,at(6)/10,at(8)/10],points[at(0)]);
  }
  return bind;
}

// Apply the same subdivision stencils to the scan and its posed hand.
function refine({points,polys},select){
  const P=points.slice(),F=[],edges=new Map(),around=P.map(()=>[]),centers=P.map(()=>[]);
  const coarse=[],bind=select?bindGrip(points):null;
  const grip=bind?.slice(),rings=bind?.map(()=>({mid:[],centers:[]}));
  for(const face of polys){
    if(select&&!face.some(i=>select(...points[i]))){coarse.push(face);continue;}
    const n=face.length;
    const center=P.push(avg(face.map(i=>points[i])))-1;
    const hand=bind&&face.every(i=>bind[i]);
    if(hand)grip[center]=avg(face.map(i=>bind[i]));
    const mid=face.map((a,i)=>{
      const b=face[(i+1)%n],id=Math.min(a,b)*points.length+Math.max(a,b);
      let edge=edges.get(id);
      if(!edge){
        const m=mix(P[a],P[b],.5);
        edge={index:P.push(m)-1,m,centers:[]};edges.set(id,edge);
        around[a].push(m);around[b].push(m);
      }
      if(hand){
        if(!edge.grip){
          edge.grip=mix(bind[a],bind[b],.5);
          edge.patches=[];
          rings[a].mid.push(edge.grip);rings[b].mid.push(edge.grip);
        }
        edge.patches.push(grip[center]);rings[a].centers.push(grip[center]);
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
  if(bind){
    for(const {index,grip:m,patches} of edges.values())if(m)grip[index]=mix(m,avg(patches),.5);
    bind.forEach((v,i)=>{
      const {mid,centers}=rings[i],n=mid.length;
      if(n>2&&centers.length===n)grip[i]=mul(add(mul(v,n-3),add(avg(mid),mul(avg(centers),2))),1/n);
    });
  }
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
  return {points:P,polys:F,grip};
}
const cage=unpack();
let dense,riding;

// Split material boundaries once in the rest mesh. New vertices interpolate the
// same two posed endpoints on either side, so the jersey and shorts stay sealed.
function cutFor(kit){
  const tee=['tee','crew'].includes(kit.top),gravel=['gravel','linen'].includes(kit.top);
  const end={regular:588,cargo:530,pants:136,chino:111}[kit.bottom]??650;
  const hem=(x,y,z)=>y-(tee?893:gravel?914:985)-(tee?4:gravel?12:18)*Math.tanh(z/105);
  // Zero on the rider slider is the previous +20 calf setting.
  const calves=20+(kit.shape?.calves??0);
  return {hem,end,calves,shape:kit.shape??{},lowerRoom:(kit.bottomFit??kit.fit??50)*.01,mitts:kit.gloves!=='bare',sleeveEnd:kit.top==='crew'?688:kit.top==='linen'?505:tee?458:gravel?429:kit.long?692:403,
    loose:tee||gravel,knit:kit.top==='crew',room:(kit.fit??50)*.01};
}
// A collar stand and folded leaf follow the deformed neckline. Define
// the cut by rays from inside the upper chest, in the scan's coordinates.
function neckRise(a){
  return -.31+1.48*Math.min(a,.31)+.28*smooth(.29,.89,a)
    +.51*smooth(.77,1.52,a)-.07*smooth(1.65,2.75,a);
}
const collarPatterns=new WeakMap();
function collarPattern(scan){
  if(collarPatterns.has(scan))return collarPatterns.get(scan);
  const triangles=[];
  for(const face of scan.polys){
    const p=scan.points[face[0]];
    if(p[1]<1280||p[1]>1570||Math.abs(p[0])>215)continue;
    for(let i=2;i<face.length;i++){
      const ids=[face[0],face[i-1],face[i]];
      const [a,b,c]=ids.map(id=>sub(scan.points[id],[0,1410,-40]));
      triangles.push({ids,u:cross(b,c),v:cross(c,a),w:cross(a,b),det:dot(a,cross(b,c))});
    }
  }
  // Bind once per topology. At render time each anchor is just a weighted
  // sum of three existing vertices, even when the rider leans or turns.
  function anchor(a,slope){
    const ray=[-Math.sin(a),slope,Math.cos(a)];
    let hit,best=Infinity;
    for(const {ids,u,v,w,det} of triangles){
      const x=dot(ray,u),y=dot(ray,v),z=dot(ray,w),sum=x+y+z;
      if(!sum||det/sum<=0||det/sum>=best||Math.min(x/sum,y/sum,z/sum)<-1e-6)continue;
      best=det/sum;
      hit=[...ids,x/sum,y/sum,z/sum];
    }
    return hit;
  }
  const rows=[],steps=48,opening=.245;
  for(let i=0;i<=steps;i++){
    const a=opening+(2*Math.PI-2*opening)*i/steps,b=Math.min(a,2*Math.PI-a);
    const edgeAngle=a+Math.sign(Math.PI-a)*.22*(1-smooth(.25,1.56,b));
    const slope=neckRise(b);
    const edge=-.29+.62*smooth(.24,.89,b)+.41*smooth(.89,1.55,b)-.18*smooth(1.68,2.7,b);
    rows.push({a,b,base:anchor(a,slope),middle:anchor((a+edgeAngle)/2,(slope+edge)/2),end:anchor(edgeAngle,edge)});
  }
  collarPatterns.set(scan,rows);
  return rows;
}
function shirtCollar(scan,kit,start){
  const rows=collarPattern(scan),faces=[];
  // From the seam up the stand, over the roll, down the leaf and back
  // along its underside. A narrow turned edge gives the points thickness.
  const frontUV=[0,.12,.21,.25,.29,.36,.55,.80,.93,.95,1];
  const section=frontUV.concat(frontUV.slice().reverse());
  const shade=[.43,.62,.85,1,1,1,1,1,.77,1,.87];
  const n=section.length;
  function panel(ids,binding=false){
    const kitUV=ids.map(id=>{
      const i=id-start;
      // Sample the matching sleeve cloth away from cuffs and graphics.
      return [.06+.38*Math.floor(i/n)/(rows.length-1),.536+.09*section[i%n]];
    });
    faces.push({ids,points:[],corners:[],finish:'jersey',top:true,collar:true,binding,
      color:kit.shirt,kitMap:kit.atlas,kitUV,shade:ids.map(id=>binding?.52:(shade[(id-start)%n]??.36))});
  }
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){
    const a=start+i*n+j,b=start+i*n+(j+1)%n;
    panel([a,a+n,b+n,b],j===frontUV.length-1||j===n-1);
  }
  for(const offset of [start,start+(rows.length-1)*n]){
    for(let j=0;j<frontUV.length-1;j++){
      const a=offset+j,b=offset+n-1-j;
      const ids=[a,a+1,b-1,b];
      panel(offset===start?ids:ids.reverse(),true);
    }
  }
  function drape(points,rider){
    const k=rider.height/1800,up=norm(sub(rider.shoulder,rider.hip)),front=cross(up,[0,0,1]);
    const sample=([a,b,c,x,y,z])=>add(add(mul(points[a],x),mul(points[b],y)),mul(points[c],z));
    const strips=rows.map(({a,b,base,middle,end})=>{
      const side=add(mul(front,Math.cos(a)),[0,0,Math.sin(a)]);
      const shoulder=smooth(.6,1.44,b)*smooth(2.51,1.66,b);
      const out=norm(add(side,mul(up,.32+1.8*shoulder)));
      const p=sample(base),q=sample(middle),r=sample(end);
      // Stay the back of the neck so that a head turn cannot pull a
      // notch into the roll. Keep the front open down to the placket.
      const lift=k*(23-8*shoulder+6*smooth(2,3,b));
      const rearHeight=k*(rider.standing?149:121)-dot(sub(p,rider.shoulder),up);
      const high=add(p,mul(up,lift+smooth(1.33,2.44,b)*(Math.max(15*k,rearHeight)-lift)));
      return {p,q,r,high,side,out};
    });
    // Smooth the cloth independently of the underlying scan triangles.
    for(let i=0;i<strips.length;i++){
      const strip=strips[i];
      const fair=name=>i===0||i===strips.length-1?strip[name]:
        mix(strip[name],mix(strips[i-1][name],strips[i+1][name],.5),.61);
      const {side,out}=strip,p=fair('p'),q=fair('q'),r=fair('r'),high=fair('high');
      const roll=add(high,mul(side,k*8));
      const mid=add(mix(q,mix(roll,r,.5),.35),mul(out,13*k));
      const tip=add(r,mul(out,k*(6+3*bell(Math.min(i,strips.length-1-i)/3))));
      const hem=mix(mid,tip,.88);
      const outer=[add(p,mul(out,-3*k)),offset(mix(p,high,.55),side,3*k,out,3*k),
        add(high,mul(side,3*k)),add(roll,mul(up,3*k)),add(roll,mul(side,5*k)),
        mix(add(roll,mul(side,7*k)),mid,.24),mid,mix(mid,tip,.65),
        hem,add(mix(mid,tip,.91),mul(out,-.43*k)),tip];
      points.push(...outer);
      for(let j=outer.length-1;j>=0;j--){
        const inside=j<3?side:j===3?mul(up,-1):mul(out,-1);
        points.push(add(outer[j],mul(inside,2.1*k)));
      }
    }
  }
  return {faces,drape};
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
          j=>split(j,(x,y,z)=>Math.abs(x)-822+Math.max(0,z+22)*.7+17*smooth(-87,-117,z),bare,mitt),fill(shorts)),bare),sleeve);
  }
  // Follow the clavicles, leaving the trapezius inside the jersey.
  const buttonUp=kit.top==='linen'||kit.top==='gravel';
  const collar=buttonUp?(x,y,z)=>y-1410-neckRise(Math.atan2(Math.abs(x),z+40))*Math.hypot(x,z+40):
    (x,y,z)=>y-1476-13*(x/95)**2+20*Math.tanh(z/56);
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
    face.rest=face.ids.map(i=>P[i]);
    face.tints=face.ids.map(i=>{
      const [x,y,z]=P[i],d=Math.abs(x);
      const joint=bell((y-499)/63)+bell((d-456)/57);
      const cuff=y>1000?bell((d-sleeveEnd)/23):bell((y-end)/24);
      const palm=smooth(706,780,d);
      const joints=bell((d-810)/11)+.68*bell((d-850)/8)+.38*bell((d-875)/7);
      // Warm joints and cool the underside of the arm. Fixed in the scan
      // so the detail follows both skin tones and pedal motion.
      const tendon=bell((d-622)/97)*(.6*bell((z+59)/9)+bell((z+76)/7));
      const forearm=smooth(408,529,d)*smooth(739,655,d);
      const vein=bell((z+66+7*Math.sin(d*.044))/3)*forearm;
      const shade=1-.20*cuff-.13*bell((y-1515)/54)-.09*joint
        -.09*forearm*smooth(1397,1365,y)+.036*tendon-.024*vein
        -.16*smooth(1480,1545,y)*smooth(109,40,d)
        -palm*(.11*smooth(1391,1371,y)+.04*joints);
      const tone=[skin[0]*shade,skin[1]*(shade-.023*joint),skin[2]*(shade-.025*joint)];
      if(d<774)return tone;
      // A soft nail bed on the dorsal side and warmth over the joints.
      const thumb=z>-29;
      const {tip,u,lateral,depth}=digit(d,y,z);
      const along=thumb?.83*(d-767)+.56*(z+4)-49:d-tip+10;
      const across=thumb?.83*(z+4)-.56*(d-767):lateral;
      const nail=(along/9)**2+(across/(thumb?7.7:6.1))**2;
      const plate=smooth(1.35,.65,nail)*smooth(3,7,thumb?y-1372:depth);
      // Contact shade in the interdigital folds. The middle and distal
      // creases follow each digit's actual length in the source scan.
      const fold=thumb?0:smooth(778,811,d)*smooth(4,11,Math.abs(across))*smooth(.96,.59,u);
      const jointLines=thumb?bell((along+16)/2.7):bell((u-.42)/.043)+.7*bell((u-.71)/.036);
      const blush=joints*.044+fold*.142+jointLines*.074;
      return mix(mul(tone,1-blush),mix(skin,[255,204,186],.43),plate*.9);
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
    const neck=bell((y-1476)/46)*bell(d/88)*smooth(-25,62,z);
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
  // Follow both cut edges of the actual collar. Their samples are
  // irregularly spaced where the pattern intersects the shoulder seam.
  const neckline=new Map();
  for(const face of faces)if(face.finish==='kit')face.ids.forEach((a,j)=>{
    const b=face.ids[(j+1)%face.ids.length];
    if(!P[a]||!P[b]||P[a][1]<1380||Math.abs(P[a][0])>148)return;
    for(const offset of [0,loose?12:17]){
      if(Math.abs(collar(...P[a])+offset)>1||Math.abs(collar(...P[b])+offset)>1)continue;
      for(const [v,w] of [[a,b],[b,a]]){
        if(!neckline.has(v))neckline.set(v,new Set());
        neckline.get(v).add(w);
      }
    }
  });
  const collarEdges=Array.from(neckline,([i,set])=>[i,...set]).filter(a=>a.length===3);
  // Pin the fabric to skin, collar and shared cut edges. Store travel
  // distance, wave phase and lateral bias once in rest space so the
  // pattern and both sides of a seam always flutter together.
  const flow=new Map();
  const anchored=new Set(faces.filter(f=>!f.kitMap).flatMap(f=>f.ids));
  function response(i){
    if(anchored.has(i))return null;
    if(flow.has(i))return flow.get(i);
    const [x,y,z]=P[i]??P[bindings[i-P.length][0]],d=Math.abs(x);
    const sleeve=d>216&&y>1130;
    const leg=y<890;
    const free=leg?smooth(868,650,y)*(.22+.78*smooth(end+252,end,y)):
      sleeve?smooth(227,sleeveEnd,d)*(kit.top==='crew'?.48:.69):
      smooth(1430,1080,y)*(.36+.64*bell(hem(x,y,z)/143));
    const slack=leg?(kit.bottom==='bib'?1.3:8):loose?(kit.top==='crew'?12:18):2.9;
    const coeff=[free*slack,(y-1000)*.029-z*.034+x*.016,Math.tanh(x/98)];
    flow.set(i,coeff);
    return coeff;
  }
  for(const face of faces)if(face.kitMap)face.flow=face.ids.map(response);
  for(const face of rim)face.flow=face.ids.map(response);
  const throatFaces=faces.filter(f=>f.finish==='skin'&&f.rest.some(([x,y])=>y>1420&&Math.abs(x)<120));
  for(const f of throatFaces)f.jawShadow=true;
  const folded=buttonUp?shirtCollar(scan,kit,P.length+bindings.length):null;
  return {splits,faces:faces.concat(rim,folded?.faces??[]),bindings,edges,cuffs,collarEdges,throatFaces,folded};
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
// Metacarpal, fingertip, Z at base / tip, relaxed offset, length scale,
// proximal and distal dorsal centers in the 1800 mm source scan.
const rays=[
  [808,899,-41,-41,31,.87,0,-6],
  [809,909,-67,-80,9.5,.93,2,-3],
  [804,891,-91,-110,-11.5,1,-2,-6],
  [793,851,-110,-144,-31,1.09,-9,-14]
];
// The clefts fan out at different angles. Use the same axis for skin
// detail and flexion so a nail cannot drift across a finger when curled.
function fingerAt(d,z){
  return z< -103-.39*(d-800)?3:z< -79-.18*(d-800)?2:z< -55-.07*(d-800)?1:0;
}
function digit(d,y,z){
  const finger=fingerAt(d,z);
  const [root,tip,za,zb,offset,scale,ha,hb]=rays[finger];
  const u=(d-root)/(tip-root);
  return {finger,root,tip,offset,scale,u,lateral:z-za-(zb-za)*u,depth:y-1391-ha-(hb-ha)*u};
}

function grasp(s,k){
  const {side,gripCenter,gripAxis,gripRadius,elbow}=s;
  const axis=mul(norm(gripAxis),(Math.sign(gripAxis[2])||1)*side);
  const top=norm(sub([0,1,0],mul(axis,axis[1])));
  const ahead=mul(cross(top,axis),side);
  const radial=mul(axis,-1);
  const barrel=(gripRadius||15)+(s.clearance||0);
  // Turn the complete fist about the bar. The thumb, fingers and palm
  // move together, and the same wrist anchors the elbow solver.
  const delta=sub(elbow,gripCenter);
  const pitch=s.gripPitch??Math.atan2(dot(delta,top),-dot(delta,ahead))-.30;
  const c=Math.cos(pitch),t=Math.sin(pitch);
  const forward=add(mul(ahead,c),mul(top,-t));
  const up=add(mul(top,c),mul(ahead,t));
  const adjust=barrel-19*k;
  const wrist=s.gripPitch!=null?s.wrist:offset(gripCenter,forward,-73*k,up,46*k+adjust);
  const lower=armFrame(elbow,wrist,side);
  const roll=Math.atan2(dot(radial,lower.outer),dot(radial,lower.front));
  const span=add(mul(lower.front,Math.cos(roll)),mul(lower.outer,Math.sin(roll)));
  const dorsal=add(mul(lower.outer,Math.cos(roll)),mul(lower.front,-Math.sin(roll)));
  const tangent=norm(sub(wrist,elbow));
  function palm([x,h,width],d,y,z){
    const r=Math.hypot(x,h),heel=smooth(48,81,r)*smooth(800,724,d);
    const dr=Math.max(barrel+.52-r*k,adjust);
    const center=offset(gripCenter,forward,x*(k+dr/r*(1-heel)),up,h*(k+dr/r*(1-heel))+adjust*heel);
    const posed=add(center,mul(radial,width*k));
    if(d>=752)return posed;
    const base=offset(add(wrist,mul(tangent,(d-719)*k)),span,(z+64)*.91*k,dorsal,(y-1398)*.92*k);
    return mix(base,posed,smooth(686,752,d));
  }
  return {wrist,lower,roll,palm};
}

// Rest scan to palm space (distal, thumbward, dorsal), in mm. The thumb
// already has a diverging axis in the scan. Preserve the web instead of
// pivoting the thenar eminence as if it were another finger joint.
function relaxedPoint(d,y,z,pointing){
  const heel=smooth(708,803,d);
  const length=d-717;
  const width=(z+65+10*heel)*(.94-.09*heel);
  const depth=(y-1391-7*(1-heel))*(.91-.04*heel);
  if(z>-29){
    const thumb=smooth(708,775,d)*smooth(-29,-4,z);
    const t=.83*(d-767)+.558*(z+4);
    const fold=smooth(-26,62,t);
    const pad=z+4-.67*(d-767);
    return [length+thumb*(3+4*fold),width-thumb*(6+15*fold-.16*pad),depth-thumb*(2+10*fold)];
  }
  if(d<777)return [length,width,depth];
  const {finger,root,tip,offset,scale,u,lateral,depth:pad}=digit(d,y,z);
  const span=(tip-root)*scale;
  const blend=smooth(root-14,root+24,d);
  const thickness=pad*.99;
  const fan=[1.1,.45,-.6,-.7][finger]*smooth(0,1,u);
  const across=offset+fan+lateral*(finger===3?.89:.96);
  // Chain the three phalanges. Ease the rotations around each joint
  // so the pads stay round instead of folding at a sharp hinge.
  let along=root-717,back=[0,1,-2,-6][finger],angle=0,normal=0;
  const reach=(d-root)*scale;
  for(let i=0;i<3;i++){
    const pivot=[0,.45,.74][i]*span;
    const bend=pointing&&finger===0?.02:[.15,.48,.69][i]+finger*[.041,.068,.097][i];
    // Integrate the smoothstep for position, use its value for rotation.
    // This keeps the surface normal aligned to the curved bone path.
    const t=sat((reach-pivot+11)/22);
    const arc=reach>pivot+11?reach-pivot:22*t*t*t*(1-.5*t);
    along+=arc*(Math.cos(bend)-Math.cos(angle));
    back-=arc*(Math.sin(bend)-Math.sin(angle));
    normal+=t*t*(3-2*t)*(bend-angle);
    angle=bend;
  }
  return mix([length,width,depth],[along+reach+thickness*Math.sin(normal),across,back+thickness*Math.cos(normal)],blend);
}

function poseHand(s,k,lower){
  const {side,wrist}=s;
  // Keep the hand close to the forearm axis, including when the user
  // edits the elbow. Transport the forearm frame through the wrist.
  const axis=norm(sub(wrist,s.elbow));
  const direction=norm(mix(axis,s.pointing??axis,s.gripCenter?1:.56));
  const tangent=norm(sub(lower.front,mul(direction,dot(lower.front,direction))));
  const outside=mul(cross(direction,tangent),side);
  const roll=s.gripCenter?-.56:side>0?-.79:-.52;
  const radial=add(mul(tangent,Math.cos(roll)),mul(outside,Math.sin(roll)));
  const dorsal=add(mul(tangent,-Math.sin(roll)),mul(outside,Math.cos(roll)));
  function palm(d,y,z){
    const [length,width,depth]=relaxedPoint(d,y,z,!!(s.pointing&&s.gripCenter));
    return offset(add(wrist,mul(direction,k*length)),radial,k*width,dorsal,k*depth);
  }
  return {palm,roll};
}

function limb(s,k,cut,bulk,up){
  const {loose,room,end,sleeveEnd}=cut;
  const {side,hip,knee,ankle,shoulder,elbow}=s;
  const grip=s.gripCenter&&s.gripAxis&&!s.pointing?grasp(s,k):null;
  const wrist=grip?.wrist??s.wrist;
  const upper=armFrame(shoulder,elbow,side),lower=grip?.lower??armFrame(elbow,wrist,side);
  const quad=legFrame(hip,knee),shin=legFrame(knee,ankle);
  const heelOffset=s.footPoint?sub(ankle,s.footPoint(-.064,.043)):null;
  const frame=grip??poseHand(s,k,lower),hand=frame.palm;
  // When the torso tips forward, the top of a T-pose sleeve must turn
  // with the clavicle. Unwind that rotation progressively toward the elbow.
  const along=norm(sub(elbow,shoulder));
  const twist=Math.atan2(dot(up,upper.front),Math.max(.1,-dot(up,along)));
  function arm(x,y,z,bind){
    const d=Math.abs(x),bend=smooth(382,523,d);
    if(grip&&d>=686)return hand(bind,d,y,z);
    const palm=smooth(626,750,d);
    const station=mix(mix(shoulder,elbow,(d-193)/261),mix(elbow,wrist,(d-454)/265),bend);
    let front=norm(mix(upper.front,lower.front,bend)),outer=norm(mix(upper.outer,lower.outer,bend));
    if(d<439){
      const angle=twist*smooth(439,190,d),c=Math.cos(angle),s=Math.sin(angle);
      const rotated=add(mul(front,c),mul(outer,-s));
      outer=add(mul(outer,c),mul(front,s));
      front=rotated;
    }
    if(d>464){
      const a=frame.roll*smooth(464,707,d);
      const c=Math.cos(a),s=Math.sin(a);
      front=add(mul(lower.front,c),mul(lower.outer,s));
      outer=add(mul(lower.outer,c),mul(lower.front,-s));
    }
    const v=y-1398-17*bell((d-222)/90)+(grip?0:palm);
    const u=z+50+16*smooth(307,620,d)+(grip?-2:-1)*palm;
    const volume=1+(bulk.arm-1)*smooth(178,249,d)*smooth(696,534,d)+.01*((cut.shape.arms||0)*bell((d-328)/98)+(cut.shape.forearms||0)*bell((d-540)/74));
    const carpus=grip?.75*smooth(628,685,d):0;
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
      if(d>500)p=add(p,mul(front,-k*1.7*smooth(500,626,d)));
      if(d>664)p=mix(p,hand(d,y,z),smooth(664,749,d));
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
    const volume=1+(bulk.leg-1)*smooth(100,302,y)+.01*((cut.shape.thighs||0)*bell((y-704)/136)+cut.calves*bell((y-336)/100));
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
      const calf=bulk.leg*(1+.01*cut.calves);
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
    // Add room over the calf without flaring the hem or moving the shoe.
    const allowance=.26*Math.max(0,cut.calves-20)*bell((y-334)/86);
    const radius=k*(opening+allowance+stack+3*Math.sin(4*angle+.008*y+s.side)+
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
function crossSections(build,female){
  const mass=Math.max(.68,Math.min(1.42,build??1));
  if(female)return {arm:.83*mass,leg:.92*mass,depth:.87*mass**1.23,
    waist:.82*mass**1.2,chest:.91*mass**.66,seat:1.045*mass**.83};
  return {arm:.93*mass,leg:.92*mass,depth:.91*mass**1.23,
    waist:.94*mass**1.2,chest:.96*mass**.66,seat:.94*mass**.83};
}

function bendBody(scan,rider,kit,cut,mesh,data){
  const {hip,shoulder,height,shoulderWidth,sides}=rider;
  const up=norm(sub(shoulder,hip)),forward=norm(cross(up,[0,0,1]));
  const female=kit.bodyType==='female';
  const k=height/1800,bulk=crossSections(rider.build,female),build=k*bulk.depth;
  // Slide the sleeve cap with the shoulder. Keep the joint targets used
  // for fit, and both hands' grip transforms, independent of styling.
  const {shoulders=0,chest=0,waist=0,hips=0}=cut.shape;
  const spanScale=(female?.925:1)*(1+.007*shoulders);
  const hipScale=1+.008*hips;
  const chestDrape=cut.loose?.60-.22*cut.room:1;
  const legs=sides.map(s=>limb(spanScale!==1?{...s,shoulder: add(s.shoulder,[0,0,s.side*shoulderWidth*(spanScale-1)/2])}:s,k,cut,bulk,up));
  const span=shoulderWidth/384;
  const skull=skullFrame(rider,kit);
  // Arms, hands and head are stationary through ordinary pedaling. Keep
  // the raw points before smoothing, never the fitted cuffs or moving lap.
  const poseKey=JSON.stringify([height,shoulderWidth,rider.build,hip,shoulder,rider.neck,rider.head,
    rider.headPitch,rider.gazePitch,kit.shape,kit.bodyType,sides.map(s=>[s.shoulder,s.elbow,s.wrist,
      s.gripCenter,s.gripAxis,s.gripPitch,s.gripRadius,s.clearance,s.pointing,s.gesture])]);
  const reuse=poseKey===data.poseKey;
  const points=scan.points.map(([x,y,z],i)=>{
    if(reuse&&(Math.abs(x)>296||y>=1110&&!cut.loose))return data.restPose[i];
    const d=Math.abs(x),side=legs[x>0?0:1];
    if(y<670)return side.leg(x,y,z);
    if(d>296){
      const p=side.arm(x,y,z,scan.grip?.[i]);
      return d<362?side.cap(p,d,y):p;
    }
    const center=mix(hip,shoulder,(y-949)/462);
    const width=.95-.055*bell((y-1145)/142)+.074*bell((y-1350)/111);
    const depth=(z+16+32*smooth(1180,1410,y)-Math.max(0,z)*.30*bell((y-1110)/180));
    const crease=bell((y-1050)/65)*Math.sin(.124*y+.018*x)*2;
    const lean=rider.standing?smooth(955,1418,y):0;
    const tilt=rider.standing?-.095+.17*lean:0;
    const turn=rider.standing?.18-.32*lean:0;
    const waistBand=bell((y-1090)/121);
    const volume=1+.01*(chest*bell((y-1325)/108)+waist*waistBand);
    const girth=volume*(bulk.waist+(bulk.chest-bulk.waist)*smooth(1110,1320,y));
    const breadth=girth+(spanScale-girth)*smooth(1320,1440,y)*smooth(65,158,d);
    let p=add(add(center,mul(forward,build*(depth*volume*(female?1-.105*waistBand:1)+crease)+x*turn)),
      [0,x*tilt,-x*width*span*breadth+depth*turn]);
    if(y<1110){
      const seat=[hip[0]+(z+15)*build*.84,hip[1]+(y-949)*k*(rider.standing?1:.7),hip[2]-x*k*bulk.seat*.96*hipScale];
      if(rider.standing){seat[0]+=.18*x;seat[1]-=.11*x;seat[2]+=.18*(z+15);}
      const pelvis=mix(seat,p,smooth(899,1110,y));
      // Blend the posterior thigh into the saddle contact over a longer
      // span. At the front of the hip the leg can rotate under the hem
      // without folding a second layer of vertices through the pelvis.
      const outer=smooth(0,75,d);
      const flex=rider.standing?0:smooth(-375,-42,(sides[x>0?0:1].knee[1]-hip[1])/k);
      const front=smooth(-42,68,z);
      const turn=smooth(960+flex*(45-81*front),769-flex*(40+9*front),y);
      const inner=rider.standing?smooth(775,710,y):smooth(861,710,y);
      const weight=outer*turn+(1-outer)*inner;
      p=mix(pelvis,side.leg(x,y,z),weight);
      // Round the outer thigh into the pelvis, tapering to the same knee.
      if(female||hips){
        const fullness=(female?10:0)+hips*.85;
        p[2]-=Math.sign(x)*k*fullness*smooth(68,158,d)*weight*bell((y-860)/142);
        p[0]-=k*((female?13:0)+hips*.55)*smooth(-20,-94,z)*bell((y-931)/106);
      }
      if(!rider.standing){
        // As the knee rises, distribute the hip fold along the upper quad.
        // Fade both ends so the crease joins the waist and lower thigh smoothly.
        const lap=front*bell((d-88)/104);
        const fade=smooth(670,735,y)*smooth(1110,1030,y);
        p[0]+=k*fade*lap*((15+flex*36)*bell((y-934)/108)+flex*15*bell((y-841)/115));
        p[1]+=k*fade*lap*flex*(47*bell((y-911)/84)-15*bell((y-753)/94));
        const seatLoad=bell((y-881)/94)*smooth(-42,-117,z);
        p[0]+=k*seatLoad*13;
        p[1]+=k*seatLoad*8;
      }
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
      const width=smooth(161,57,d);
      const u=z+44-35*smooth(1465,1556,y);
      const insert=smooth(1523,1553,y);
      // Bend in two stages. The shoulder line and collar stay with the
      // torso when the head is posed, while the top follows the skull.
      const base=add(shoulder,mul(up,k*(y-1411)));
      const depth=k*(u*.89-4-4*back);
      const root=add(add(base,mul(forward,depth)),[0,0,-x*k*.91]);
      // Sweep the neck into the underside of the skull. The back meets
      // the occiput higher than the throat meets the jaw. Keep the rear
      // silhouette inside the skull before rounding off the attachment.
      const station=y-24*smooth(49,110,d);
      const radial=(female?.92:1);
      const throat=radial*59*Math.tanh((u-4)/64);
      const lateral=x*radial*(.81-.14*smooth(46,91,d));
      const rise=smooth(1490,1547,station);
      const nape=skull([-18+throat+5*rise-(rider.standing?0:15)*(1-rise),
        (rider.standing?-110:-88)+.90*(station-1501)
        -(rider.standing?.12:.55)*throat,-lateral]);
      const end=skull([-12+.58*throat,-28+.24*(y-1554),-x*.56]);
      const path=mix(root,nape,smooth(1430,1522,station));
      const attachment=mix(path,end,insert);
      p=mix(p,attachment,smooth(1412,1503,y)*width);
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
    }else if(!mesh&&!cut.loose){
      const ridge=bell((dy-9)/15);
      if(ridge>.001)p=add(p,mul(norm([z,0,-x]),4*k*ridge));
    }
    if(female&&y>1030&&y<1460&&d<195){
      // A single cloth surface across the chest. Let jersey fabric contour
      // the rib cage and let looser shirts bridge the waist.
      const front=smooth(8,75,z)*smooth(179,106,d);
      const fullness=bell((y-1283)/(cut.loose?112:83))*bell((d-58)/108);
      const bust=front*fullness*(29+7*chestDrape)*volume;
      const bridge=front*bell((y-1170)/112)*(1-chestDrape)*21;
      p=add(p,mul(forward,k*(bust+bridge)));
    }
    return p;
  });
  data.poseKey=poseKey;
  data.restPose=points;
  return points;
}

function adjacency(scan){
  const neighbors=scan.points.map(([x,y])=>({ids:[],weight:scan===dense?
    Math.max(.72*bell((Math.abs(x)-453)/70),.51*bell((Math.abs(x)-180)/64)*bell((y-1411)/92)):
    Math.abs(x)>645?0:
    Math.max(.46*bell((y-508)/100),.42*bell((y-900)/115),.82*bell((Math.abs(x)-197)/90)*bell((y-1381)/122),.29*bell((y-1390)/116))}));
  for(const f of scan.polys)f.forEach((a,i)=>neighbors[a].ids.push(f[(i+1)%f.length]));
  scan.hands=[];
  scan.neck=[];
  scan.shoulders=[];
  scan.seat=[];
  scan.points.forEach(([x,y],i)=>{
    const d=Math.abs(x);
    if(scan===dense&&d>630){
      // Only fair the wrist, thenar pad and webs. Preserve the pad loops.
      const fair=.59*smooth(630,708,d)*smooth(851,820,d);
      if(fair>0){scan.hands.push(i);neighbors[i].fair=fair;}
    }
    if(y>745&&y<989){
      scan.seat.push(i);
      neighbors[i].fair=.68*smooth(745,844,y)*smooth(989,920,y);
    }
    if(y>1460&&d<94)scan.neck.push(i);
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
export function bodyMesh(rider,kit,secondary=false,mesh=false){
  // Keep the seated thigh at the same subdivision level as the pelvis.
  const scan=rider.standing?(dense??=refine(cage)):
    (riding??=refine(cage,(x,y,z)=>y<1495||Math.abs(x)<110));
  let variants=cache.get(kit);
  if(!variants){variants=new Map();cache.set(kit,variants);}
  // A second rider can appear on the tandem. Never share deformed points.
  const slot=(rider.standing?'standing':secondary?'secondary':'bike')+(mesh?'-mesh':'');
  let data=variants.get(slot);
  if(!data){
    // Fit mode uses the original continuous scan without garment panels,
    // hems or wind weights. Dressed faces keep their own posed buffers.
    data=mesh?{faces:scan.polys.map(ids=>({ids,color:kit.shirt,
      points:new Array(ids.length),corners:new Array(ids.length)})),throatFaces:[]}:tailor(scan,kit);
    variants.set(slot,data);
  }
  const cut=cutFor(mesh?{shape:kit.shape,gloves:'bare'}:kit);
  let points=bendBody(scan,rider,kit,cut,mesh,data);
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
    function fair(indices){
      for(const i of indices){
        const {fair,ids}=neighbors[i];
        let a=0,b=0,c=0;
        for(const j of ids){a+=points[j][0];b+=points[j][1];c+=points[j][2];}
        points[i]=mix(points[i],mul([a,b,c],1/ids.length),fair);
      }
    }
    for(let pass=0;pass<9;pass++)fair(scan.shoulders);
    if(rider.standing)for(let pass=0;pass<9;pass++)fair(scan.hands);
    if(!rider.standing)for(let pass=0;pass<6;pass++)fair(scan.seat);
  }
  if(mesh)return finishBody(scan,rider,kit,points,data);
  const {splits,faces,bindings}=data;
  for(const [a,b,t] of splits)points.push(mix(points[a],points[b],t));
  for(let pass=0;pass<4;pass++)for(const [i,a,b] of data.collarEdges){
    const v=points[i],da=sub(v,points[a]),db=sub(v,points[b]);
    const t=Math.sqrt(dot(da,da)),u=Math.sqrt(dot(db,db));
    points[i]=mix(v,mix(points[a],points[b],t/(t+u||1)),.48);
  }
  // The offset is driven by the posed surface, never by the world axes.
  const edgeNormals=bindings.map(()=>[0,0,0]);
  const edgeStart=points.length;
  for(const [i] of bindings)points.push(points[i]);
  for(const f of faces)if(f.top&&!f.collar&&f.ids.some(i=>i>=edgeStart)){
    const a=points[f.ids[0]],n=cross(sub(points[f.ids[1]],a),sub(points[f.ids.at(-1)],a));
    for(const i of f.ids)if(i>=edgeStart)edgeNormals[i-edgeStart]=add(edgeNormals[i-edgeStart],n);
  }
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
  data.folded?.drape(points,rider);
  return finishBody(scan,rider,kit,points,data);
}

function finishBody(scan,rider,kit,points,data){
  const {faces}=data;
  // The topology stays fixed while the pedals turn. Reuse normal storage
  // and accumulate the area-weighted cross products without vector garbage.
  const normals=data.normals??=points.map(()=>[0,0,0]);
  for(const v of normals)v[0]=v[1]=v[2]=0;
  function normalize(out,x,y,z){
    const inv=1/(Math.sqrt(x*x+y*y+z*z)||1);
    out[0]=x*inv;out[1]=y*inv;out[2]=z*inv;
  }
  for(const face of faces){
    const {ids,points:p}=face;
    for(let j=0;j<ids.length;j++)p[j]=points[ids[j]];
    const quad=p.length===4,a=p[0],b=p[quad?2:1],c=p[quad?1:0],d=p[p.length-1];
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-c[0],v=d[1]-c[1],w=d[2]-c[2];
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
    normalize(face.normal??=[0,0,0],nx,ny,nz);
    if(face.binding)continue;
    for(const i of ids){
      const n=normals[i];
      n[0]+=nx;n[1]+=ny;n[2]+=nz;
    }
  }
  for(const n of normals)normalize(n,n[0],n[1],n[2]);
  // Both sides of the jaw junction use the same continuous lighting
  // field, including when the head turns independently of the collar.
  const blend=neckNormals(rider,kit);
  for(const i of scan.neck)normals[i]=blend(points[i],normals[i]);
  // Use the same jaw shadow on both surfaces. The shadow follows the
  // head pitch, including where the rider looks up from a low tuck.
  const headUp=sub(skullFrame(rider,kit)([0,1,0]),rider.head);
  const axis=mul(headUp,1/dot(headUp,headUp));
  for(const f of data.throatFaces)for(let j=0;j<f.points.length;j++){
    const y=dot(sub(f.points[j],rider.head),axis);
    f.tints[j]=mul(kit.skin,headShade(y));
  }
  for(const f of faces)for(let j=0;j<f.ids.length;j++)f.corners[j]=f.binding?f.normal:normals[f.ids[j]];
  return faces;
}

// Continuous shaped shells in head coordinates. The visor and helmet have
// separate finishes so the studio lights skim the lens and the vent ridges.
// Model in head coordinates once per look. During pedaling only translate the
// finished vertices, keeping the eye, hat and frame registration exact.
const heads=new WeakMap();
export function headwear(rider,kit,out,secondary=false,mesh=false){
  let cache=heads.get(kit);
  if(!cache){cache=new Map();heads.set(kit,cache);}
  // Mesh keeps the rider's hair and original skull alignment. Leave the
  // selected cap or helmet intact for Rider Studio and dressed mode.
  const headgear=mesh?'hair':kit.headgear;
  const key=rider.height+'-'+!!rider.standing+'-'+secondary+'-'+headgear+'-'+kit.hairStyle;
  let model=cache.get(key);
  const pitch=(rider.headPitch||0)+(rider.gazePitch||0);
  if(!model||model.pitch!==pitch){
    const local=[];
    sculptHead({...rider,head:[0,0,0]},kit,local,headgear);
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
function headShade(y){
  return 1-.15*bell((y+98)/36)-.10*smooth(22,51,y);
}
// Approximate the union of the skull and the neck in head coordinates.
// Restrict the blend to the underside of the ear and the nape so the
// front edge of the jaw and the collar keep their own normals.
function neckNormals(rider,kit){
  const at=skullFrame(rider,kit),center=rider.head;
  const xAxis=sub(at([1,0,0]),center),yAxis=sub(at([0,1,0]),center),zAxis=sub(at([0,0,1]),center);
  const scale=1/dot(xAxis,xAxis);
  const tilt=rider.standing?.15:.72;
  return (point,normal)=>{
    const delta=sub(point,center),y=dot(yAxis,delta)*scale;
    if(y> -31||y< -130)return normal;
    const x=dot(xAxis,delta)*scale,z=dot(zAxis,delta)*scale;
    const weight=smooth(-130,-105,y)*smooth(-31,-54,y)*smooth(38,3,x);
    if(!weight)return normal;
    const dx=x+22-tilt*(y+80);
    const neck=norm([dx,-tilt*dx,z*1.1]);
    const skull=norm([x+8,y-4,z*1.54]);
    const n=mix(neck,skull,smooth(-103,-48,y+.22*Math.abs(z)));
    const shared=add(add(mul(xAxis,n[0]),mul(yAxis,n[1])),mul(zAxis,n[2]));
    return norm(mix(normal,shared,weight));
  };
}
// One continuous shell built in latitude bands. All bands share the same
// 96 samples at their boundaries, even where the vent count changes.
function ventedHelmet(patch,rings,helmet,rubber,rim,accent){
  const turn=2*Math.PI;
  const shell=(a,t,depth=0)=>{
    const c=Math.cos(a),s=Math.sin(a),r=Math.cos(t),h=Math.sin(t);
    const tail=Math.max(0,-c)**3;
    const edge=12+17*c+9*bell((c+.11)/.38)-6*bell((c+.72)/.23);
    const flare=1+.046*Math.sin(3*t);
    return [-16+(122+24*tail-depth)*c*r*flare-14*h*h,
      edge*r*r+(139-depth)*h+8*tail*Math.sin(2*t),s*(98-depth)*r*flare];
  };
  // A charcoal cradle behind the openings conceals the scalp. Roll the
  // lower edge of the shell inward to meet the liner above both ears.
  patch(96,9,(u,v)=>shell(turn*u,v*1.57,16),()=>[[10,11,14],'rubber']);
  patch(96,4,(u,v)=>{
    const [inset,dy]=[[16,0],[9,-2],[4,-2],[1,-1],[0,0]][Math.round(4*v)];
    const p=shell(turn*u,0,inset);
    p[1]+=dy;
    return p;
  },(u,v,j)=>j<2?[rim,'rubber']:[helmet,'helmet']);
  const bands=[[16,0,.46,3],[12,.46,.88,0],[8,.88,1.32,6]];
  for(const [count,low,high,shift] of bands){
    const n=96/count;
    for(let i=0;i<count;i++){
      const a=turn*((i+.5)/count-shift/96);
      const theta=Math.PI/count,c=Math.cos(a);
      const surface=(x,y,d)=>shell(a+x*theta,low+(high-low)*(.5+.5*y),d);
      if(count===16&&Math.abs(c)<.41){
        // Leave a solid bridge above each strap anchor.
        patch(n,6,(u,v)=>surface(2*u-1,2*v-1,0),()=>[helmet,'helmet']);
        continue;
      }
      const sweep=Math.sin(a)*(count===8?.07:.19);
      const rx=count===16?.66:.71,ry=count===16&&c>.8?.76:.68;
      // Traverse each cell counterclockwise, morph the border to a
      // rounded pear shape, then turn it down into a deep air channel.
      const steps=2*n+12;
      const profile=[[0,0],[.58,-.45],[.88,-.86],[1,.35],[1.04,3.1],[1.08,10],[1.04,17]];
      patch(steps,6,(u,v)=>{
        const k=Math.round(u*steps),j=Math.round(v*6);
        const x=k<n?2*k/n-1:k<n+6?1:k<2*n+6?1-2*(k-n-6)/n:-1;
        const y=k<n?-1:k<n+6?(k-n)/3-1:k<2*n+6?1:(steps-k)/3-1;
        const l=Math.hypot(x,y),b=y/l;
        const [t,d]=profile[j];
        const dx=rx*x/l*(1+.15*b)+sweep*b,dy=ry*b+.045;
        return surface(x+(dx-x)*t,y+(dy-y)*t,d);
      },(u,v,j)=>j<3?[helmet,'helmet']:j===3?[mul(helmet,.6),'helmet']:
          [j===4?rubber:[12,13,16],'rubber']);
    }
  }
  patch(96,3,(u,v)=>shell(turn*u,1.32+.25079*v),()=>[helmet,'helmet']);
  // Webbing follows the cheeks and meets under the mandible. Give it
  // thickness so the edge remains visible when viewed head-on.
  for(const side of [-1,1]){
    function strap(path,width,color){
      patch(8,path.length-1,(u,v)=>{
        const i=Math.round(v*(path.length-1));
        const tangent=norm(sub(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]));
        const across=norm(sub([1,0,0],mul(tangent,tangent[0])));
        const a=u*turn,flat=x=>Math.sign(x)*Math.abs(x)**.48;
        const p=offset(path[i],across,width*flat(Math.cos(a)),cross(tangent,across),1.6*flat(Math.sin(a)));
        p[2]*=side;
        return p;
      },()=>[color,'rubber'],side<0);
    }
    const junction=[-6,-52,70];
    strap([[-92,19,65],[-74,3,72],[-53,-18,75],[-33,-37,74],junction],7,rubber);
    strap([[37,37,79],[24,14,79],[13,-9,77],[2,-34,74],junction],7,rubber);
    strap([junction,[-2,-63,66],[5,-75,61],[12,-85,54],[18,-94,46],
      [23,-102,36],[27,-108,24],[29,-110,11],[29,-110,0]],7.6,rubber);
    rings([[-3,-62,side*67,8,3],[-5,-59,side*69,10,4],[-7,-48,side*71,11,4],
      [-7,-46,side*71,9,3]],()=>[rim,'helmet'],12);
  }
  rings([[-157,-10,0,2,5],[-155,-5,0,5,13],[-153,8,0,6,16],
    [-152,11,0,4,15]],(u,v,j)=>[j===2?accent:rim,'rubber'],18);
}

function sculptHead(rider,kit,out,headgear){
  const {skin,helmet,accent}=kit;
  const at=skullFrame(rider,kit);
  const rubber=[21,22,28],rim=[37,39,50];
  const blend=neckNormals(rider,kit);
  function patch(w,h,point,style,reverse=false,tint=null,skinPatch=true){
    const shades=tint?Array.from({length:h+1},(_,j)=>Array.from({length:w+1},(_,i)=>tint(point(i/w,j/h)))):null;
    const local=Array.from({length:h+1},(_,j)=>Array.from({length:w+1},(_,i)=>point(i/w,j/h)));
    const P=local.map(row=>row.map(at));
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
    if(tint&&skinPatch)for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)N[j][i]=blend(P[j][i],N[j][i]);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const [color,finish]=style((i+.5)/w,(j+.5)/h,j);
      const corners=[N[j][i],N[j][i+1],N[j+1][i+1],N[j+1][i]];
      const tints=shades?[shades[j][i],shades[j][i+1],shades[j+1][i+1],shades[j+1][i]]:null;
      const rest=finish==='skin'||finish==='hair'?[local[j][i],local[j][i+1],local[j+1][i+1],local[j+1][i]]:null;
      out.push({rest,tints,points:[P[j][i],P[j][i+1],P[j+1][i+1],P[j+1][i]],corners,normal:norm(avg(corners)),color,finish});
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
  const female=kit.bodyType==='female';
  const tied=kit.hairStyle==='bun'||(female&&(!kit.hairStyle||kit.hairStyle==='auto'));
  const hair=headgear==='cap'?[32,23,21]:[45,32,27];
  // A single continuous, blank mannequin surface with a soft jawline.
  // No eyes, nose, brows, mouth, beard or painted facial features.
  patch(rider.standing?64:36,rows.length-1,(u,v)=>{
    const a=u*Math.PI*2,[y,c,r,w]=rows[Math.round(v*(rows.length-1))];
    const b=Math.cos(a);
    const jaw=female?smooth(-18,-96,y):0;
    const nape=smooth(-.21,-1,b)*bell((y+76)/21);
    return [c+r*b+Math.max(0,b)*(1-b)*13-4*jaw-9*nape,y+3*jaw,w*Math.sin(a)*(1-.12*jaw)];
  },()=>[skin,'skin'],false,([x,y])=>mul(skin,headShade(y)));
  for(const side of [-1,1]){
    rings([[-17,-42,side*68,2,2],[-17,-33,side*71,9,6],[-18,-14,side*73,13,8],
      [-20,1,side*72,10,7],[-21,6,side*70,2,2]],()=>[mul(skin,.95),'skin'],14);
  }
  function hairline(a){
    const b=Math.cos(a);
    return 1+40*b+10*b*b-12*bell((b-.22)/.14)+2*Math.sin(a*7);
  }
  if(tied){
    // Gather hair high on a bare head, behind the nape under headwear.
    const high=headgear==='hair',x=high?-77:-121,y=high?99:-42;
    const size=high?46:35;
    patch(48,22,(u,t)=>{
      const a=2*Math.PI*u,v=Math.PI*(t-.5);
      const strand=1+.043*Math.cos(12*a+6*v)+.023*Math.sin(17*a-8*v);
      const r=size*Math.cos(v)*strand;
      return [x+1.04*r*Math.cos(a),y+size*.91*Math.sin(v),r*Math.sin(a)];
    },(u,t)=>[mul(hair,.94+.16*Math.cos(75*u+18*t)+.17*Math.sin(147*u+12*t)),'kit']);
  }
  if(headgear==='hair'&&!tied){
    // Follow the skull at the temples and nape. Break the outline above
    // the fade with short, asymmetric ridges rooted in head coordinates.
    const buzz=kit.hairStyle==='buzz',crew=kit.hairStyle==='crew';
    const messy=kit.hairStyle==='undercut',swept=kit.hairStyle==='swept';
    const cut=buzz?3:crew?11:messy?31:swept?23:16;
    const grain=([x,y,z])=>Math.sin(x*.57+y*.29-z*.32)*Math.cos(z*.45+y*.54)+
      .46*Math.cos(x*1.6+z*.69-y*.34);
    function hairRoot(b){
      const temple=smooth(.28,.61,b);
      const hairline=56+5*bell((b-.7)/.16)-3*smooth(.8,1,b);
      return 9+temple*(hairline-9)-16*bell((b-.26)/.085)-44*smooth(-.1,-.79,b);
    }
    function density([x,y]){
      const front=smooth(22,70,x);
      return smooth(messy?46:9,messy?64:67,y+13*(1-front))+front;
    }
    function crown(u,t){
      const a=u*2*Math.PI,b=Math.cos(a),s=Math.sin(a);
      const low=hairRoot(b)+.95*Math.sin(27*a)+.72*Math.cos(41*a);
      const y=low+(113-low)*Math.sin(t*Math.PI*.5);
      let i=1;
      while(i<rows.length-1&&rows[i][0]<y)i++;
      const [lo,c,r,w]=rows[i-1],[hi,C,R,W]=rows[i],v=(y-lo)/(hi-lo);
      const x=c+(C-c)*v+(r+(R-r)*v)*b+Math.max(0,b)*(1-b)*13,z=(w+(W-w)*v)*s;
      const front=smooth(-30,74,x),top=smooth(messy?53:35,messy?78:90,y);
      const edge=smooth(0,.09,t);
      const curl=swept?Math.cos(z*.47+x*.042+.8*Math.cos(.05*x)):
        grain([x,y,z])+.56*Math.sin(.19*z+.25*x);
      const rough=buzz?.39:crew?1.15:messy?4.1:swept?1.8:2.3;
      const h=1.65+edge*(1+top*(cut*(.58+.42*front)+rough*curl));
      const normal=norm([(x+13)/96,Math.max(0,y-38)/68,z/78]);
      const lift=top*front*edge;
      return [x+normal[0]*h+lift*(swept?-19:crew?-3:messy?9:buzz?0:4),
        y+normal[1]*h+lift*(crew?6:swept?10:messy?3:0),
        z+normal[2]*h+lift*(messy?9:swept?5:0)];
    }
    const tone=p=>{
      const value=grain(p);
      const fade=sat(density(p)+.045*value);
      return mix(mul(skin,.90),mul(hair,.91+.21*value),.12+.88*fade);
    };
    patch(rider.standing?120:56,rider.standing?26:13,crown,()=>[hair,'hair'],false,tone,false);
  }else if(headgear==='cap'||tied){
    // Grow the surface from the same skull cross sections, so the occiput
    // stays covered when viewed from the back or in profile.
    patch(rider.standing?96:56,headgear!=='hair'?9:rider.standing?19:13,(u,t)=>{
      const a=Math.PI*2*u,b=Math.cos(a),s=Math.sin(a);
      const bottom=hairline(a)-(tied?26:headgear==='cap'?20:0)*smooth(.55,-.88,b);
      const covered=headgear!=='hair';
      const y=bottom+((covered?60:113)-bottom)*Math.sin(t*Math.PI*.5);
      let i=1;
      while(i<rows.length-1&&rows[i][0]<y)i++;
      const [lo,c,r,w]=rows[i-1],[hi,C,R,W]=rows[i],v=(y-lo)/(hi-lo);
      const wave=1.2*Math.cos(23*a+7*t)+Math.sin(38*a+14*t)+2.3*Math.cos(9*a+3*t);
      const edge=Math.sin(t*Math.PI),lift=tied?4+4*Math.max(0,b):8+9*Math.max(0,b);
      const gather=(tied?10:covered?4:0)*smooth(.2,-.92,b);
      const length=covered?(5+.64*wave+gather)*(1-t)-4*t:
        (5+wave+gather*.63)*(1-t)+(lift+wave+gather)*edge;
      return [c+(C-c)*v+(r+(R-r)*v+length)*b-9*t*t,
        y+6*t+edge*(lift*.56+wave),s*(w+(W-w)*v+length*.73)-10*t*t];
    },(u,v)=>[mul(hair,.69+.33*v+.19*Math.sin(u*145+v*8)),'kit']);
  }
  if(headgear==='cap'){
    patch(64,15,(u,t)=>{
      const a=2*Math.PI*u,b=Math.cos(a),v=t*Math.PI*.5;
      const r=Math.cos(v)*(1+.08*Math.sin(v*3)-.01*Math.cos(a*8)**8);
      return [-6+119*b*r,21+10*b*r+97*Math.sin(v)-24*b*Math.sin(2*v),97*r*Math.sin(a)];
    },(u,v,j)=>[mul(helmet,j===0?.45:.92+.08*Math.sin(50*u)),'kit']);
    patch(32,4,(u,v)=>{
      const a=2*u-1;
      return [64+v*76-(41+25*v)*a*a,37-11*v-10*a*a,80*a];
    },()=>[mul(helmet,.72),'kit']);
  }else if(headgear!=='hair'){
    const first=out.length;
    ventedHelmet(patch,rings,helmet,rubber,rim,accent);
    // Share normals on panel boundaries to keep the clear coat unbroken.
    const seams=new Map();
    for(let i=first;i<out.length;i++){
      const f=out[i];
      if(f.finish!=='helmet')continue;
      f.points.forEach((p,j)=>{
        const key=p.map(v=>Math.round(v*1000)).join(',');
        if(!seams.has(key))seams.set(key,[0,0,0]);
        const sum=seams.get(key),n=f.corners[j];
        for(let k=0;k<3;k++)sum[k]+=n[k];
        f.corners[j]=sum;
      });
    }
    for(const n of seams.values()){
      const len=Math.hypot(...n)||1;
      for(let k=0;k<3;k++)n[k]/=len;
    }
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
