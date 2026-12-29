import {artwork,svg,esc,styles} from './kit-art.mjs?v=collar-14';

// Body measurements in cm. All construction and file coordinates in mm.
export const fields={
  chest:['Chest',96,70,152],waist:['Waist',82,54,148],hip:['Full hip',98,74,158],
  neck:['Neck',38,29,54],length:['Shoulder to hem',61,46,84],arm:['Upper arm',32,22,52],
  wrist:['Wrist',17,12,28],short:['Underarm to cuff',11,5,29],long:['Underarm to wrist',47,30,66],
  thigh:['Upper thigh',56,38,88],leg:['Thigh at hem',43,28,78],rise:['Front rise',26,18,40],
  pantsLength:['Pants inseam',78,45,105],ankle:['Cuff circumference',50,28,60],
  inseam:['Shorts inseam',24,12,40],ease:['Negative ease (%)',6,0,18],
  seam:['Seam (mm)',7,4,16],bleed:['Bleed (mm)',12,3,30]
};
export const defaults=()=>Object.fromEntries(Object.entries(fields).map(([key,[,v]])=>[key,v]));
const distance=([x,y],[u,v])=>Math.hypot(u-x,v-y);
const bounds=p=>{
  const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);
  const x=Math.min(...xs),y=Math.min(...ys);
  return {x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y};
};
const curve=(n,fn)=>Array.from({length:n},(_,i)=>fn((i+1)/n));
const path=p=>'M'+p.map(([x,y])=>x.toFixed(3)+' '+y.toFixed(3)).join('L')+'Z';
// Intersect adjacent offset lines to keep allowance measured normal to each edge.
export function offset(p,d){
  const n=p.length,sign=Math.sign(p.reduce((a,[x,y],i)=>a+x*p[(i+1)%n][1]-y*p[(i+1)%n][0],0));
  const normals=p.map(([x,y],i)=>{
    const [u,v]=p[(i+1)%n],s=sign/Math.hypot(u-x,v-y);
    return [(v-y)*s,(x-u)*s];
  });
  return p.map(([x,y],i)=>{
    const [a,b]=normals[(i+n-1)%n],[c,e]=normals[i];
    const f=d/Math.max(.36,1+a*c+b*e);
    return [x+f*(a+c),y+f*(b+e)];
  });
}
export function draft(m,long,k={}){
  const button=['gravel','linen'].includes(k.top),loose=button||['tee','crew'].includes(k.top);
  const casual=k.bottom&&k.bottom!=='bib',pants=['pants','chino'].includes(k.bottom),cargo=k.bottom==='cargo';
  const room=(k.fit??50)/100;
  m={pantsLength:78,ankle:50,...m};
  for(const [key,[label,,min,max]] of Object.entries(fields)){
    if(!Number.isFinite(m[key])||m[key]<min||m[key]>max)throw Error(label+' must be '+min+'–'+max);
  }
  const stretch=10*(1-m.ease/100);
  const f=loose?(button?11:11.6)+room*1.6:stretch;
  const c=m.chest*f/4,h=loose?Math.max(c,m.hip*f/4):m.hip*f/4;
  const w=loose?Math.max((c+h)/2,m.waist*f/4):m.waist*f/4,L=m.length*10+(button?60:loose?90:0);
  const neck=m.neck*1.55,bridge=m.neck*1.52,rise=115+m.chest;
  const raglan=Math.hypot(c-neck,rise),arm=m.arm*f/2;
  if(arm-bridge/2>=raglan-10)throw Error('Check upper arm and chest measurements.');
  const cap=Math.sqrt(raglan**2-(arm-bridge/2)**2);
  const fullSleeve=long||['linen','crew'].includes(k.top);
  const cuff=fullSleeve&&loose?Math.max(m.wrist*f*.7,arm*.68):long?m.wrist*f*.54:loose?arm:arm*.90;
  const sleeve=Math.sqrt((10*(fullSleeve?m.long:m.short)+(fullSleeve?0:button?30:loose?55:0))**2-(arm-cuff)**2);
  const pieces=[];
  function add(name,zone,points,marks=[],details=[]){
    const {x,y,w,h}=bounds(points),translate=([a,b])=>[a-x,b-y];
    const line=points.map(translate),cut=offset(line,m.seam),bleed=offset(cut,m.bleed);
    pieces.push({name,zone,w,h,line,cut,bleed,marks:marks.map(translate),details:details.map(l=>l.map(translate))});
  }
  const rect=(a,b)=>[[0,0],[a,0],[a,b],[0,b]];
  let opening=2*bridge;
  for(const back of [false,true]){
    const dip=m.neck*(back?.45:1.7);
    const edge=[[-neck,0],...curve(24,t=>[neck*(2*t-1),4*dip*t*(1-t)])];
    opening+=edge.slice(1).reduce((a,p,i)=>a+distance(p,edge[i]),0);
    const tail=back?curve(16,t=>[h*(1-2*t),L+140*t*(1-t)]):[[-h,L]];
    const marks=[-1,1].flatMap(s=>(back?[.46,.52]:[.5]).map(t=>[s*(neck+(c-neck)*t),rise*t]));
    add(back?'Back':'Front',back?'back':'front',[...edge,[c,rise],[w,L*.69],[h,L],...tail,[-w,L*.69],[-c,rise]],marks,button&&!back?[[[0,dip],[0,L]]]:[]);
  }
  for(const s of [-1,1]){
    const marks=[.46,.52,.5].map((t,i)=>[(i===2?s:-s)*(bridge/2+(arm-bridge/2)*t),cap*t]);
    add(s===1?'Right sleeve':'Left sleeve','sleeve',[[-bridge/2,0],[bridge/2,0],[arm,cap],[cuff,cap+sleeve],[-cuff,cap+sleeve],[-arm,cap]],marks);
  }
  if(button){
    const band=opening+2*(28-m.seam),placket=L-m.neck*1.7;
    for(const side of ['Left','Right']){
      add(side+' front band','collar',rect(56,placket),[],[[[28,0],[28,placket]]]);
      add(side+' collar layer','collar',[[0,0],[band,0],[band+26,78],[band*.79,61],[band*.21,61],[-26,78]]);
    }
    add('Chest pocket','chestPocket',[[0,0],[113,0],[113,119],[56,133],[0,119]]);
    add('Chest flap','chestPocket',rect(113,76),[],[[[0,38],[113,38]]]);
  }else{
    const band=opening*.91;
    add('Neckband • fold lengthwise','collar',rect(band,40),[],[[[0,20],[band,20]]]);
    const pocket=1.64*Math.min(w,h);
    if(!loose)add('Rear pocket','pocket',rect(pocket,158),[],[1,2].map(i=>[[pocket*i/3,0],[pocket*i/3,158]]));
  }
  const r=m.rise*10+(casual?25:0),len=pants?10*m.pantsLength:m.inseam*10+(cargo?80:casual?35:0);
  if(!casual&&m.leg>m.thigh)throw Error('Thigh at hem must be at most the upper thigh.');
  const lowerRoom=(k.bottomFit??k.fit??50)/100;
  const hf=casual?11+lowerRoom*1.35:stretch,lf=casual?11.5+lowerRoom*2:stretch;
  for(const back of [false,true]){
    const hip=m.hip*hf/4*(back?1.06:.94);
    const waist=casual?Math.max(hip,m.waist*hf/4*(back?1.06:.94)):m.waist*stretch/4*(back?1.06:.94);
    const thigh=m.thigh*lf*(back?.54:.46);
    const taper=pants?(m.thigh*lf-m.ankle*10)/2:casual?24:(m.thigh-m.leg)*lf/2;
    const leg=thigh-taper;
    const fork=Math.min(hip,thigh-(back?35:17));
    if((thigh-leg)/2>=len)throw Error('Increase inseam or check thigh at hem.');
    const drop=Math.sqrt(len**2-((thigh-leg)/2)**2);
    // Match inseams and outseams between front and back. Raise center back.
    const inseamX=(thigh-leg)/2;
    const shape=[[0,0],[waist,back?-36:0],[hip,r*.48],[fork,r*.66],
      ...curve(12,t=>[fork+(thigh-fork)*t*t,r*(1-.34*(1-t)**2)]),
      [thigh-inseamX,r+drop],[inseamX,r+drop],[0,r]];
    for(const side of [-1,1]){
      const p=shape.map(([x,y])=>[x*side,y]);
      add((side===1?'Left':'Right')+(back?' back':' front')+(pants?' leg':' short'),'shorts',p,[[0,r*.65]]);
    }
  }
  if(cargo||k.bottom==='pants')for(const side of ['Left','Right']){
    const width=Math.min(172,m.thigh*lf*.235);
    add(side+' patch','shorts',rect(width,166));
    add(side+' flap','shorts',rect(width,94),[],[[[0,47],[width,47]]]);
  }
  return pieces;
}
// Compare mark bounds with the stitch outline, allowing a 5 mm safety margin.
export function markWarnings(k,panels){
  const zones=new Set();
  for(const {zone,line,w,h} of panels){
    const mark=k.marks[zone];
    if(!mark?.on||!k.logo&&!k.team.trim())continue;
    const width=w*mark.size/100;
    const height=k.logo?Math.min(width/k.ratio,h*.18):Math.min(width*.235,h*.12);
    const x=w*mark.x/100,y=h*mark.y/100;
    const half=(k.logo?Math.min(width,height*k.ratio):width)/2+5;
    if(zone==='front'&&['gravel','linen'].includes(k.top)&&Math.abs(x-w/2)<half+22)zones.add(zone);
    const top=y-height/2-5,bottom=y+height/2+5;
    const spans=[top,bottom,...line.map(p=>p[1]).filter(t=>t>top&&t<bottom)];
    for(const t of spans){
      const crossings=[];
      line.forEach(([a,b],i)=>{
        const [c,d]=line[(i+1)%line.length];
        if((b>t)!==(d>t))crossings.push(a+(c-a)*(t-b)/(d-b));
      });
      if(crossings.length!==2||x-half<Math.min(...crossings)||x+half>Math.max(...crossings)){
        zones.add(zone);break;
      }
    }
  }
  return zones.size?'Check the '+[...zones].join(' and ')+' mark. Move it away from the seam or reduce its width.':'';
}
export function panelArt(k,p,id,print=false){
  const outer=print?p.bleed:p.line;
  return '<clipPath id="'+id+'"><path d="'+path(outer)+'"/></clipPath><g clip-path="url(#'+id+')">'+artwork(k,p.zone,p.w,p.h,id,120)+'</g>';
}
export function sheet(k,m,mode,mirror=false,garment='jersey'){
  const lower=garment==='shorts',button=!lower&&['gravel','linen'].includes(k.top);
  const relaxed=lower?k.bottom&&k.bottom!=='bib':button||['tee','crew'].includes(k.top);
  const item=lower?styles.bottom[k.bottom]||'Stretch shorts':styles.top[k.long?'long':k.top]||'Raglan jersey';
  const print=mode==='print';
  const pieces=draft(m,k.long,k).filter(p=>(p.zone==='shorts')===(garment==='shorts'));
  const label=(x,y,size,t)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" fill="#161820">'+esc(t)+'</text>';
  let x=16,y=142,row=0,width=0;
  let body='';
  for(const [i,p] of pieces.entries()){
    // Use identical layout relative to each piece on the sewing and print sheets.
    const box=bounds(p.bleed);
    if(x+box.w>1320&&x>16){x=16;y+=row+16;row=0;}
    body+='<g transform="translate('+(x-box.x)+' '+(y-box.y)+')">';
    // Registration crosses sit outside the bleed, never on a finished panel.
    const cross=(u,v)=>'<path d="M'+u+' '+v+'m-3 0h6m-3 -3v6" fill="none" stroke="#222" stroke-width=".35"/>';
    body+=cross(box.x-4,box.y-4)+cross(box.x+box.w+4,box.y+box.h+4);
    if(print)body+=panelArt(k,p,'panel'+i,true);
    else{
      const cx=p.w/2,cy=p.h*.58;
      body+='<g fill="none" stroke-width=".45"><path d="'+path(p.cut)+'" stroke="#111"/><path d="'+path(p.line)+'" stroke="#4865b1" stroke-dasharray="4 2"/>';
      for(const [[a,b],[c,d]] of p.details)body+='<path stroke="#4865b1" stroke-dasharray="2 2" d="M'+a+' '+b+'L'+c+' '+d+'"/>';
      for(const [a,b] of p.marks)body+='<circle stroke="#151515" cx="'+a+'" cy="'+b+'" r="2.4"/>';
      body+='</g><g text-anchor="middle">'+label(cx,cy,7,(i+1)+'  '+p.name+'  /  cut 1')+'</g>';
      if(p.h>100&&p.zone!=='pocket')body+='<path stroke="#111" stroke-width=".6" fill="none" d="M'+cx+' '+(cy+10)+'v32m-4 -5 4 5 4 -5"/>';
    }
    body+='</g>';
    row=Math.max(row,box.h);width=Math.max(width,x+box.w+16);x+=box.w+16;
  }
  width=Math.ceil(Math.max(700,width));
  body+='<rect x="15" y="15" width="100" height="100" fill="none" stroke="black" stroke-width=".35"/>';
  if(!print)body+=label(37,67,8,'100 × 100 mm')+label(137,31,12,'TANO  /  '+k.name+'  •  '+item+'  /  SAMPLE')+
    label(137,51,7,'Print 100% • solid cut • dashed stitch / fold • circles match • arrow lengthwise • greatest stretch across body')+
    label(137,66,7,'Seams and single turns '+m.seam+' mm included • '+(relaxed?'Relaxed fit '+(lower?k.bottomFit??k.fit:k.fit)+'%':m.ease+'% negative ease')+' • test fabric stretch, openings and fit first')+
    label(137,81,7,button?'Split front on center guide. Fold bands, sew to split edges with '+m.seam+' mm seams, overlap '+(28-m.seam)+' mm. Fit buttons on sample.':garment==='shorts'?'Join rises, side seams and inseams. Apply separate elastic at waist. Turn hems. Unpadded.':'Match single dots to front, doubles to back. Join raglans, sides and underarms. Fit folded band, turn hems.')+
    label(137,96,7,button?'Join raglans and sides. Fit collar layers to neckline. Test pocket, band and closure positions before transfer.':
      lower&&['pants','cargo'].includes(k.bottom)?'Fit patches over outer seams. Fold flaps and test pedal clearance before attaching.':
      !lower&&['tee','crew'].includes(k.top)?'Check head clearance and neckband recovery before stitching.':garment==='shorts'?'Adjust rise and leg grip on sample before pressing.':'Finish pocket top. Center pocket on back 45 mm above hem, turn edges and stitch sides, bottom and dividers.');
  if(print&&mirror)body='<g transform="translate('+width+' 0) scale(-1 1)">'+body+'</g>';
  return svg(width,Math.ceil(y+row+16),body,true);
}
