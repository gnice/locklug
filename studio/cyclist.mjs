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
function refine({points,polys}){
  const P=points.slice(),F=[],edges=new Map(),around=P.map(()=>[]),centers=P.map(()=>[]);
  for(const face of polys){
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
    if(centers[i].length===n)P[i]=mul(add(mul(v,n-3),add(avg(centers[i]),mul(avg(around[i]),2))),1/n);
  });
  return {points:P,polys:F};
}
const cage=unpack();
let dense;

// Split material boundaries once in the rest mesh. New vertices interpolate the
// same two posed endpoints on either side, so the jersey and shorts stay sealed.
function cutFor(kit){
  const tee=kit.top==='tee',gravel=kit.top==='gravel';
  const end={regular:588,cargo:530,pants:136}[kit.bottom]??650;
  const hem=(x,y,z)=>y-(tee?893:gravel?914:985)-(tee?4:gravel?12:18)*Math.tanh(z/105);
  return {hem,end,sleeveEnd:tee?458:gravel?429:kit.long?692:403,
    loose:tee||gravel,room:(kit.fit??50)*.01};
}
function tailor(scan,kit){
  const P=scan.points.slice(),splits=[],faces=[],cuts=new Map();
  const {skin,shorts,shirt,accent,socks,atlas}=kit;
  const {hem,end,sleeveEnd,loose}=cutFor(kit);
  const sock=90+10*(kit.sockHeight??20);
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
      f=>split(f,x=>Math.abs(x)-697,
        g=>split(g,x=>Math.abs(x)-714,
          j=>split(j,(x,y,z)=>Math.abs(x)-822+Math.max(0,z+22)*.7,bare,mitt),fill(shorts)),bare),sleeve);
  }
  // Follow the clavicles, leaving the trapezius inside the jersey.
  const collar=(x,y,z)=>y-1500-41*(x/95)**2+19*Math.tanh(z/56);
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
  return {splits,faces};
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
function limb(s,k,cut){
  const {loose,room,end,sleeveEnd}=cut;
  const {side,hip,knee,ankle,shoulder,elbow,wrist,gripCenter,gripAxis,gripRadius}=s;
  const upper=armFrame(shoulder,elbow,side),lower=armFrame(elbow,wrist,side);
  const quad=legFrame(hip,knee),shin=legFrame(knee,ankle);
  const grip=gripCenter&&gripAxis&&!s.pointing;
  const hood=grip&&Math.abs(gripAxis[0])>.82;
  const axis=grip?mul(gripAxis,hood?(gripAxis[0]>0?-1:1):gripAxis[2]*side<0?-1:1):null;
  const top=grip?norm(sub([0,1,0],mul(axis,axis[1]))):null;
  const ahead=grip?mul(cross(top,axis),side):null;
  function arm(x,y,z){
    const d=Math.abs(x),bend=smooth(403,500,d);
    const palm=smooth(626,750,d);
    const station=mix(mix(shoulder,elbow,(d-193)/261),mix(elbow,wrist,(d-454)/265),bend);
    const front=norm(mix(upper.front,lower.front,bend)),outer=norm(mix(upper.outer,lower.outer,bend));
    const v=y-1398-17*bell((d-222)/90)+7*palm;
    const u=z+50+16*smooth(307,620,d)+5*palm;
    let p=offset(station,front,k*u,outer,k*v);
    if(loose&&d<sleeveEnd+26){
      const flare=smooth(179,342,d)*smooth(sleeveEnd+23,sleeveEnd-9,d);
      const ease=flare*(.24+room*.36+.055*Math.sin(d*.12+u*.05));
      p=offset(p,front,u*k*ease,outer,(v-12)*k*ease);
    }
    if(d>621){
      const dist=d-719;
      if(grip){
        // Rotate both radial axes together before the palm reaches the bar.
        // Preserve wrist thickness even on wide bars and forward-facing hoods.
        const twist=smooth(621,722,d);
        const rotation=hood?0:twist*Math.PI/2;
        const thumbAxis=add(mul(front,Math.cos(rotation)),mul(outer,-Math.sin(rotation)));
        const lifted=add(mul(outer,Math.cos(rotation)),mul(front,Math.sin(rotation)));
        const cuff=offset(station,thumbAxis,k*u,lifted,k*v);
        const distance=Math.max(0,d-720);
        const theta=Math.min(4.22,-.63+distance/37);
        const radius=(gripRadius||15)+k*(12+14*bell(distance/40)+v*.8);
        const curl=offset(gripCenter,top,radius*Math.cos(theta),ahead,radius*Math.sin(theta));
        const thumb=smooth(-26,18,z)*smooth(741,795,d);
        const tuck=offset(gripCenter,top,-(gripRadius||15)*.84,ahead,-21*k);
        const wrapped=add(mix(curl,tuck,thumb),mul(axis,-u*k*.86));
        p=mix(cuff,wrapped,smooth(hood?676:690,hood?770:746,d));
      }else{
        // A relaxed palm with slightly bent knuckles and a separate thumb.
        const thumb=smooth(-25,12,z);
        const amount=smooth(784,918,d)*(1-.80*thumb);
        const rotation=smooth(673,799,d)*.32;
        const flex=u*(1-.34*smooth(776,886,d))-.085*dist-15*thumb;
        const curl=v-51*amount-5*thumb;
        const direction=s.pointing??norm(sub(wrist,elbow));
        const hand=offset(add(wrist,mul(direction,k*(dist-32*amount+13*thumb))),
          front,k*(flex*Math.cos(rotation)+curl*Math.sin(rotation)),
          outer,k*(curl*Math.cos(rotation)-flex*Math.sin(rotation)));
        p=mix(p,hand,smooth(675,761,d));
      }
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
    let p=offset(center,front,k*d*muscle,across,k*w*muscle);
    if(end!==650&&y>end-36){
      const fullness=smooth(end-36,end+16,y)*smooth(985,742,y);
      const folds=Math.sin(y*.1+w*.048)*(.8+3*bell((y-492)/65)+2*bell((y-180)/52));
      const taper=end===136?.4+.6*smooth(158,420,y):1;
      const drape=end===136?10*bell((y-515)/93):16*bell((y-end-30)/87);
      const ease=fullness*((11+18*room)*taper+drape+folds);
      const r=Math.max(30,Math.hypot(d,w));
      p=offset(p,front,k*d*ease/r,across,k*w*ease/r*smooth(-85,-26,side*w));
      if(end<=530){
        const pocket=smooth(34,80,side*w)*smooth(558,604,y)*smooth(780,744,y);
        p=add(p,mul(across,side*k*pocket*(15+5*bell((y-714)/16))));
      }
    }
    return p;
  }
  return {arm,leg};
}

function bendBody(scan,rider,kit){
  const cut=cutFor(kit);
  const {hip,shoulder,head,height,shoulderWidth,sides}=rider;
  const up=norm(sub(shoulder,hip)),forward=norm(cross(up,[0,0,1]));
  const k=height/1800,build=k*(.66+.34*rider.build);
  const legs=sides.map(s=>limb(s,k,cut));
  const span=shoulderWidth/384;
  const points=scan.points.map(([x,y,z])=>{
    const d=Math.abs(x),side=legs[x>0?0:1];
    if(y<710)return side.leg(x,y,z);
    if(d>296)return side.arm(x,y,z);
    const center=mix(hip,shoulder,(y-949)/462);
    const width=(.95-.086*bell((y-1145)/142)+.074*bell((y-1350)/111));
    const depth=(z+16+32*smooth(1180,1410,y)-Math.max(0,z)*.30*bell((y-1110)/180));
    const crease=bell((y-1050)/65)*Math.sin(.124*y+.018*x)*2;
    let p=add(add(center,mul(forward,build*(depth+crease))),[0,0,-x*width*span]);
    if(y<1110){
      const seat=[hip[0]+(z+15)*build*.84,hip[1]+(y-949)*k*(rider.standing?1:.7),hip[2]-x*build*.96];
      const pelvis=mix(seat,p,smooth(899,1110,y));
      const weight=smooth(960,769,y)*smooth(0,75,d)+(1-smooth(0,75,d))*smooth(775,710,y);
      p=mix(pelvis,side.leg(x,y,z),weight);
    }
    if(y>1230&&d>121){
      const armWeight=smooth(141,277,d+Math.min(0,y-1390)*.31);
      p=mix(p,side.arm(x,y,z),armWeight);
    }
    if(y>1420&&d<151){
      const tuck=smooth(1490,1550,y);
      const neck=add(head,[(z*(1-.47*tuck)-12)*k,(y-1634)*k,-x*k*(1-.34*tuck)]);
      p=mix(p,neck,smooth(1420,1550,y)*(1-smooth(70,151,d)));
    }
    const dy=cut.hem(x,y,z);
    if(cut.loose&&dy>-42){
      // Hang cloth from the chest, bridging the natural waist. Ease out
      // just inside the hem to keep the shared surface closed in motion.
      const fall=smooth(-40,9,dy)*smooth(1480,1330,y)*smooth(234,174,d);
      const wave=Math.sin(x*.083+y*.009)+.46*Math.sin(x*.162-y*.017);
      const ease=fall*((kit.top==='tee'?23:14)+cut.room*29+18*bell((y-1135)/139)+wave*4);
      const normal=norm(add(mul(forward,z+9),[0,0,-x]));
      p=add(p,mul(normal,k*ease));
    }else if(!cut.loose){
      const ridge=bell((dy-9)/15);
      if(ridge>.001)p=add(p,mul(norm([z,0,-x]),4*k*ridge));
    }
    return p;
  });
  return points;
}

function adjacency(scan){
  const neighbors=scan.points.map(([x,y])=>({ids:[],weight:Math.abs(x)>645?0:
    Math.max(.48*bell((y-508)/100),.56*bell((y-899)/120),.5*bell((y-1390)/116))}));
  for(const f of scan.polys)f.forEach((a,i)=>neighbors[a].ids.push(f[(i+1)%f.length]));
  return neighbors;
}
const cache=new WeakMap();
export function bodyMesh(rider,kit,secondary=false){
  const scan=rider.standing?(dense??=refine(cage)):cage;
  let variants=cache.get(kit);
  if(!variants){variants=new Map();cache.set(kit,variants);}
  // A second rider can appear on the tandem. Never share deformed points.
  const slot=rider.standing?'standing':secondary?'secondary':'bike';
  let data=variants.get(slot);
  if(!data){data=tailor(scan,kit);variants.set(slot,data);}
  const {splits,faces}=data;
  let points=bendBody(scan,rider,kit);
  if(!rider.standing){
    // Fair the creases at moving joints while preserving hand and calf contours.
    const neighbors=scan.neighbors??=adjacency(scan);
    points=points.map((p,i)=>{
      const weight=neighbors[i].weight;
      if(!weight)return p;
      const around=neighbors[i].ids;
      let x=0,y=0,z=0;
      for(const j of around){x+=points[j][0];y+=points[j][1];z+=points[j][2];}
      return mix(p,[x/around.length,y/around.length,z/around.length],weight);
    });
  }
  for(const [a,b,t] of splits)points.push(mix(points[a],points[b],t));
  const normals=points.map(()=>[0,0,0]);
  for(const face of faces){
    const {ids}=face;
    for(let j=0;j<ids.length;j++)face.points[j]=points[ids[j]];
    const p=face.points;
    const n=p.length===4?cross(sub(p[2],p[0]),sub(p[3],p[1])):cross(sub(p[1],p[0]),sub(p[p.length-1],p[0]));
    face.normal=norm(n);
    for(const i of ids){
      const v=normals[i];
      v[0]+=n[0];v[1]+=n[1];v[2]+=n[2];
    }
  }
  for(let i=0;i<normals.length;i++)normals[i]=norm(normals[i]);
  for(const f of faces)for(let j=0;j<f.ids.length;j++)f.corners[j]=normals[f.ids[j]];
  return faces;
}

// Continuous shaped shells in head coordinates. The visor and helmet have
// separate finishes so the studio lights skim the lens and the vent ridges.
export function headwear(rider,kit,out){
  const {skin,helmet,accent}=kit,k=rider.height/1800;
  const pitch=rider.standing?.035:.19,cs=Math.cos(pitch),sn=Math.sin(pitch);
  const at=([x,y,z])=>add(rider.head,mul([cs*x+sn*y,cs*y-sn*x,z],k));
  const rubber=[21,22,28],rim=[37,39,50];
  function patch(w,h,point,style,reverse=false){
    const P=Array.from({length:h+1},(_,j)=>Array.from({length:w+1},(_,i)=>at(point(i/w,j/h))));
    const N=P.map((row,j)=>row.map((p,i)=>{
      const along=sub(row[Math.min(i+1,w)],row[Math.max(i-1,0)]);
      const up=sub(P[Math.min(j+1,h)][i],P[Math.max(j-1,0)][i]);
      return norm(reverse?cross(along,up):cross(up,along));
    }));
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const [color,finish]=style((i+.5)/w,(j+.5)/h,j);
      const corners=[N[j][i],N[j][i+1],N[j+1][i+1],N[j+1][i]];
      out.push({points:[P[j][i],P[j][i+1],P[j+1][i+1],P[j+1][i]],corners,normal:norm(avg(corners)),color,finish});
    }
  }
  function rings(rows,style,n=32){
    patch(n,rows.length-1,(u,v)=>{
      const [x,y,z,length,radius]=rows[Math.round(v*(rows.length-1))],a=u*2*Math.PI;
      return [x+length*Math.cos(a),y,z+radius*Math.sin(a)];
    },style);
  }
  // High cheekbones, sloped jaw, chin, ears. No facial texture.
  rings([[41,-108,0,4,6],[34,-103,0,31,34],[21,-91,0,51,50],[5,-69,0,71,63],
    [-3,-43,0,82,71],[-6,-22,0,89,77],[-7,-4,0,87,77],[-10,21,0,91,79],
    [-12,46,0,88,76],[-10,73,0,65,62],[-8,94,0,30,29],[-8,97,0,1,1]],
    ()=>[skin,'skin'],40);
  for(const side of [-1,1]){
    rings([[-15,-39,side*71,1,2],[-15,-28,side*73,11,8],[-16,-6,side*76,14,10],
      [-21,7,side*75,10,6],[-20,9,side*74,2,1]],()=>[skin,'skin'],12);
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
