import './seams.js?v=frame-zipper';
import {placePocket,seamAnchor,nearestSeam} from './part-placement.mjs?v=1';

const rectangle = (width, height) => [[0,0],[width,0],[width,height],[0,height]];
const length = ([x,y],[u,v]) => Math.hypot(x-u,y-v);
// Mating marks share an ID and the same station measured along the sewing line.
function seamRegistration(path,id,station=.5){
  const runs=path.slice(1).map((end,i)=>length(path[i],end));
  const total=runs.reduce((sum,run)=>sum+run,0);
  let distance=total*station;
  for(const [i,run] of runs.entries()){
    if(!run)continue;
    if(distance>run){distance-=run;continue;}
    const [ax,ay]=path[i],[bx,by]=path[i+1];
    const tx=(bx-ax)/run,ty=(by-ay)/run,x=ax+tx*distance,y=ay+ty*distance;
    const size=Math.min(4,Math.max(1.6,total*.18));
    return {id,line:[[x-tx*size*.55-ty*size,y-ty*size*.55+tx*size],[x,y],
      [x+tx*size*.55-ty*size,y+ty*size*.55+tx*size]],label:[x-ty*(size+4),y+tx*(size+4)]};
  }
}
function stripRegistration(w,h,id,station=.5,both=true){
  return [seamRegistration([[0,0],[w,0]],id,station),
    ...(both?[seamRegistration([[w,h],[0,h]],id,1-station)]:[])].filter(Boolean);
}
const svgText=value=>value.replace(/[&<>]/g,letter=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[letter]);
const polygonPath = points => 'M'+points.map(point => point.map(n=>n.toFixed(3)).join(',')).join('L')+'Z';

// All outlines are clockwise in SVG coordinates. Intersect adjacent offset edges
// so the distance from the stitch line to each straight cut edge is constant.
export function offset(points, allowance) {
  return points.map(([x,y], i) => {
    const [a,b]=points[(i+points.length-1)%points.length];
    const [c,d]=points[(i+1)%points.length];
    const before=Math.hypot(x-a,y-b), after=Math.hypot(c-x,d-y);
    const n=[(y-b)/before,(a-x)/before], m=[(d-y)/after,(x-c)/after];
    const factor=allowance/(1+n[0]*m[0]+n[1]*m[1]);
    return [x+factor*(n[0]+m[0]),y+factor*(n[1]+m[1])];
  });
}
export const styles={
  frame:{name:'Frame bag',width:420,height:220,depth:65},
  bar:{name:'Handlebar bag',width:250,height:145,depth:135},
  top:{name:'Top tube bag',width:220,height:95,depth:65},
  burrito:{name:'Burrito bag',width:250,height:115,depth:115},
  saddle:{name:'Saddle bag',width:230,height:105,depth:105},
  fork:{name:'Fork pair',width:115,height:210,depth:90},
  pannier:{name:'Pannier pair',width:280,height:320,depth:135},
  backpack:{name:'Backpack',width:280,height:390,depth:140}
};

export const packStyles = {
  traditional:{name:'Traditional backpack',width:280,height:390,depth:140},
  rolltop:{name:'Roll-top backpack',width:300,height:405,depth:145},
  messenger:{name:'Messenger bag',width:380,height:260,depth:110}
};

function makeBackpack(o){
  const {width:w,height:h,depth:d,seam:s}=o;
  const style=Object.hasOwn(packStyles,o.packStyle)?o.packStyle:'traditional';
  const roll=style==='rolltop', messenger=style==='messenger';
  const lining=o.packLining==='lined',sleeve=o.packSleeve==='sleeve',sidePockets=Number(o.packSidePockets)||0;
  const collar=Number(o.packCollar)||125,flap=Math.min(h*.88,Number(o.packFlap)||210);
  const webbing=Number(o.webbing)||25,adjuster=Number(o.strapLength)||280;
  const profile=(messenger?[[.04,0],[.96,0],[1,.09],[1,.88],[.93,1],[.07,1],[0,.88],[0,.09]]
    :roll?[[0,0],[1,0],[1,.92],[.91,1],[.09,1],[0,.92]]
    :[[.25,0],[.75,0],[.98,.19],[1,.72],[.85,1],[.15,1],[0,.72],[.02,.19]]).map(([x,y])=>[x*w,y*h]);
  const cornerSize=profile.map((_,i)=>roll?17:messenger?22:[34,34,31,23,27,27,23,31][i]);
  const rounded=globalThis.locklugBagSeamCorners(profile,cornerSize);
  const side=rounded.flat();
  const sections=rounded.map((section,i)=>{
    const next=rounded[(i+1)%rounded.length];
    return [...section.slice(Math.floor(section.length/2)),...next.slice(0,Math.ceil(next.length/2))];
  });
  const lengths=sections.map(section=>section.slice(1).reduce((sum,end,i)=>sum+length(section[i],end),0));
  const top=lengths[0];
  const pieces=[],hardware=[],steps=[];
  const add=(label,outline,material='Shell',allowance=s,marks=[],registration=[])=>{
    const cut=offset(outline,allowance);
    const xs=cut.map(([x])=>x),ys=cut.map(([,y])=>y);
    const minX=Math.min(...xs),minY=Math.min(...ys);
    pieces.push({label,material,cut,outline,marks,registration,labelOnReference:true,minX,minY,width:Math.max(...xs)-minX,height:Math.max(...ys)-minY});
  };
  const part=(label,w,h,material,allowance,marks,registration)=>add(label,rectangle(w,h),material,allowance,marks,registration);
  const tick=(x,y)=>[[x-5,y],[x+5,y]];
  const panelMatch=sections.map((section,i)=>seamRegistration(section,'G'+i)).filter(Boolean);
  const anchors=messenger?[[w*.13,h*.20],[w*.87,h*.20]]:
    [-1,1].flatMap(sign=>{
      const spacing=(Number(o.shoulderPadSpacing)||38)/200;
      return [[w*(.5+sign*spacing*.78),h*.10],[w*(.5+sign*spacing*1.05),h*.80]];
    });
  const pockets=[];
  const count=Number(o.pockets)||0,cols=Math.min(count,3);
  for(let i=0;i<count;i++){
    const slot=w*.76/cols-5;
    let pw=slot*(o.pocketWidth??100)/100;
    const ph=h*(count===1?.25:.16)*(o.pocketHeight??100)/100;
    const x=w*.12+i%cols*w*.76/cols+(slot-pw)/2;
    const y=h*Math.min(.81-ph/h,(o.pocketPosition??54)/100+Math.floor(i/cols)*.20);
    const depth=Number(o.pocketDepth)||0;
    let pocket={index:i,x,y,width:pw,height:ph,depth};
    if(o.partLayout){
      const saved=o.partLayout.pockets[i];
      const target=saved?[saved[0]*w,saved[1]*h]:[x+pw/2,y+ph/2];
      const keepClear=pockets.map(p=>[p.x,p.y,p.width,p.height]);
      pocket=count===1?widestPocket(side,pocket,target,keepClear):placePocket(side,pocket,target,keepClear);
      if(!pocket)continue;
      pw=pocket.width;
    }
    pockets.push(pocket);
    if(depth)add('Pocket '+(i+1)+' gusset',rectangle(pw+2*ph,depth));
    const marks=o.pocketClosure==='snap'?[tick(pw/2,9)]:[];
    if(o.pocketClosure==='zip'){
      const facing=Math.min(9,ph*.36);
      part('Pocket '+(i+1)+' upper facing',pw,facing);
      part('Pocket '+(i+1)+' lower face',pw,ph-facing);
      part('Pocket '+(i+1)+' backing',pw,ph,'Lining');
    }else{
      part('Pocket '+(i+1)+' face',pw,ph,'Shell',s,marks);
    }
  }
  const messengerCover=messenger?{width:top,drop:flap,buckles:[.26,.74],anchorY:Math.min(h*.91,flap+22)}:null;
  const buckleMarks=messengerCover?messengerCover.buckles.map(t=>tick(w/2+(t-.5)*top,messengerCover.anchorY)):[];
  const pocketMarks=pockets.flatMap(p=>[
    [[p.x,p.y],[p.x+p.width,p.y]],[[p.x,p.y+p.height],[p.x+p.width,p.y+p.height]]
  ]);
  add('Pack outer panel',side,'Shell',s,[...pocketMarks,...buckleMarks],panelMatch);
  add('Pack back panel',side,'Shell',s,anchors.map(([x,y])=>tick(x,y)),panelMatch);
  if(lining){
    add('Front lining',side,'Lining',s,[],panelMatch);
    add('Back lining',side,'Lining',s,[],panelMatch);
  }
  const zip=!roll&&!messenger&&o.closure!=='snap';
  const zipperEdges=zip&&o.access!=='side'?[6,7,0,1,2]:[];
  const zipperPath=zipperEdges.flatMap((edge,i)=>sections[edge].slice(i?1:0));
  const zipLength=zipperEdges.length?zipperEdges.reduce((sum,i)=>sum+lengths[i],0):zip?top:0;
  if(roll){
    for(const [label,width] of [['Front',top],['Back',top],['Left',d],['Right',d]]){
      part('Roll collar · '+label,width,collar,'Shell',s,[
        [[0,collar-18],[width,collar-18]],[[0,collar-45],[width,collar-45]],tick(width/2,0)
      ],['Front','Back'].includes(label)?stripRegistration(width,collar,'G0',.5,false):[]);
    }
    hardware.push('1 × closure buckle matching '+webbing+' mm webbing','2 × '+Math.ceil(collar*.8)+' mm roll-closure webbing tabs');
  }else if(messenger){
    part('Open top rim facing · front',top,35,'Shell',s,[],stripRegistration(top,35,'G0',.5,false));
    part('Open top rim facing · back',top,35);
    part('Open top rim facing · ends',d,35);
    part('Open top rim facing · ends',d,35);
    const coverDepth=d+flap;
    const cover=[[0,0],[top,0],[top,coverDepth*.86],[top*.90,coverDepth],[top*.10,coverDepth],[0,coverDepth*.86]];
    const folds=[[[0,d],[top,d]],tick(top/2,0),...messengerCover.buckles.map(t=>tick(top*t,coverDepth-24))];
    add('Messenger flap outer',cover,'Shell',s,folds);
    add('Messenger flap lining',cover,'Lining',s,folds);
    hardware.push('2 × side-release buckles with mating webbing tabs','2 × shoulder-strap attachment rings');
  }else if(zipperEdges.length){
    part('Gusset 0 · crown',top,d,'Shell',s,[],stripRegistration(top,d,'G0'));
    if(lining)part('Lining gusset 0 · crown',top,d,'Lining',s,[],stripRegistration(top,d,'G0'));
    hardware.push('1 × '+Math.ceil(zipLength)+' mm wraparound main zipper · add tape beyond both stops');
  }else if(zip){
    for(const label of ['Left','Right'])part('Top zipper channel · '+label,top,d/2,'Shell',s,[],stripRegistration(top,d/2,'G0',.5,false));
    if(lining)for(const label of ['Left','Right'])part('Top zipper lining · '+label,top,d/2,'Lining',s,[],stripRegistration(top,d/2,'G0',.5,false));
    hardware.push('1 × '+Math.round(top)+' mm main zipper opening · add tape beyond both stops');
  }else{
    part('Snap opening · underlap',top,d/2,'Shell',s,[],stripRegistration(top,d/2,'G0',.5,false));
    part('Snap opening · cover',top,d/2+26,'Shell',s,[tick(top*.25,d/2+14),tick(top*.75,d/2+14)],stripRegistration(top,d/2+26,'G0',.5,false));
    hardware.push('2 × main closure snap sets');
  }
  for(let i=1;i<lengths.length;i++){
    const a=profile[i],b=profile[(i+1)%profile.length];
    const named=a[1]===h&&b[1]===h?'base':(a[0]+b[0])/2>w/2?'right':'left';
    const zipNote=zipperEdges.includes(i)?' · zipper edge':'';
    const len=lengths[i],registration=stripRegistration(len,d,'G'+i);
    part('Gusset '+i+' · '+named+zipNote,len,d,'Shell',s,[],registration);
    if(lining)part('Lining gusset '+i+' · '+named,len,d,'Lining',s,[],registration);
    if(named==='base'&&o.packBase==='reinforced')part('Base reinforcement overlay',len,d,'Reinforcement',s,[],registration);
  }
  for(let i=0;i<sidePockets;i++){
    part((i===0?'Left':'Right')+' bottle pocket',d*1.22,h*.38,'Stretch woven',s,[
      [[0,15],[d*1.22,15]]
    ]);
  }
  if(sidePockets)hardware.push(sidePockets+' × '+Math.round(d)+' mm elastic for gathered side pockets');
  if(sleeve){
    part('Floating sleeve',w*.84,h*.71,'Lining',s,[[[0,16],[w*.84,16]]]);
    if(o.padding)part('Floating sleeve foam',w*.80,h*.66,'Padding',0);
  }
  const straps=messenger?1:2;
  const padW=messenger?Math.max(43,webbing+16):Number(o.shoulderPadWidth)||56,padH=messenger?Math.max(140,w*.60):h*.61;
  const strap=[[0,0],[padW,0],[padW,padH*.76],[padW*.75,padH],[padW*.25,padH],[0,padH*.76]];
  for(const name of messenger?['Cross-body strap pad']:['Left shoulder strap','Right shoulder strap']){
    add(name+' outer',strap);
    add(name+' lining',strap,'Lining');
    if(o.padding)add(name+' foam',strap,'Padding',0);
  }
  if(o.padding&&!messenger)add('Back panel foam',side.map(([x,y])=>[w*.5+(x-w*.5)*.92,h*.5+(y-h*.5)*.92]),'Padding',0);
  for(let i=0;i<anchors.length;i++)part('Anchor backing patch '+(i+1),Math.max(42,webbing*2),50,'Reinforcement',0);
  const shoulderWebbing=messenger?Math.ceil(w*2+h+adjuster):adjuster*straps;
  hardware.push(straps+' × '+o.connector+' shoulder adjuster'+(straps===1?'':'s'),
    shoulderWebbing+' mm of '+webbing+' mm shoulder webbing · test-fit before trimming',
    '90 mm of webbing per anchor tab · '+anchors.length+' tabs',
    Math.ceil(w*.75+60)+' mm top grab-loop webbing');
  if(o.packSternum==='sternum')hardware.push(messenger
    ?'1 × detachable cross-chest stabilizer buckle, 2 × attachment loops and 400 mm of adjustable webbing'
    :'1 × sternum buckle, 2 × strap slides and 400 mm of adjustable chest webbing');
  if(count&&o.pocketClosure==='zip')hardware.push(count+' × '+Math.round(pockets[0].width)+' mm pocket zipper opening');
  if(count&&o.pocketClosure==='snap')hardware.push(count+' × pocket snap sets');
  if(o.padding)hardware.push(o.padding+' mm closed-cell foam or sew-in padding');
  if(!lining)hardware.push(Math.ceil((top+lengths.reduce((sum,n)=>sum+n,0))*2+100)+' mm binding tape for exposed seams');
  steps.push(
    'Print or import the SVG at 100%. Check a panel’s listed width against the imported outline before cutting. Red is cut, blue is stitch, fold or registration. Transfer blue marks by hand.',
    'Mock up the body in paper and the harness in scrap. Check torso length, shoulder clearance, and strap range with your intended clothing and typical contents.',
    'Cut Shell, Lining, Reinforcement and Padding separately. Keep paired harness layers mirrored. Use matching thread and test stitch length and fabric feeding on offcuts. Only laser-cut materials approved for your machine.',
    'On flat panels, install pockets first. For zipper pockets, sandwich the zipper between the facing and face, then sew to the backing. Finish slip-pocket hems and install snap backers before mounting.',
    'Place the anchor backing patches on the wrong side at the marked locations. Sew webbing and grab-loop anchors through the shell and backing. Test a box-X or bar tack on the same fabric stack before stitching your anchors.',
    messenger?'Build the cross-body pad and thread its adjustable strap through both rings. Set the flap seam into the rear mouth edge and check coverage before fixing its two mating closure tabs.':
      'Build both shoulder straps right sides together, turn, add padding and topstitch. Baste the upper and lower anchors at the marked locations. Fit the adjusters and leave extra webbing for the final fitting.',
    roll?'Join the four collar panels into a ring, match the front and rear centers, then sew it into the open mouth. Use the blue lines to finish the edge and check roll depth. Fit buckle tabs after checking the rolled closure.':
      messenger?'Join the numbered side and base gussets in order, leaving the entire mouth open. Attach the four rim facings and finish the flap over the opening.':
      zipperEdges.length?'Join the crown and numbered gussets first. Baste the wraparound zipper between the front panel and the marked zipper edges. Leave the lower panel edge sewn as a hinge.':
      'Install the main opening in its top panels. Join the numbered gussets, then sew the top assembly to the loop. Match the center mark of each gusset to its front and back panel.',
    'Baste the front and back panels to the numbered gusset loop. Match every mid-edge registration mark. Clip or notch seam allowances at corners as appropriate for your fabric.',
    lining?'Sew the lining body, leaving a turning gap. Place the sleeve on the lining before assembly, if selected. Join shell and lining around the opening, turn, and close the gap.':
      'Bind the exposed interior edges. If you selected a sleeve, mount it inside before binding the back seams.',
    'Fit the hardware and test the bag with a light load first. Inspect webbing anchors, corners and slippage, then test the intended load before routine use.'
  );
  const materialArea={};
  for(const {material,cut} of pieces){
    const area=Math.abs(cut.reduce((sum,[x,y],i)=>{const [a,b]=cut[(i+1)%cut.length];return sum+x*b-y*a;},0))/2;
    materialArea[material]=(materialArea[material]??0)+area/1e6;
  }
  return {pieces,side,lengths,copies:1,hardware,steps,materialArea,pockets,zipperPath,zipLength,lined:lining,messengerCover,packName:packStyles[style].name,collar:roll?collar:0};
}

function widestPocket(outline,pocket,target,keepClear){
  const exact=placePocket(outline,pocket,target,keepClear);
  if(exact)return exact;
  let low=Math.min(24,pocket.width),high=pocket.width;
  let best=placePocket(outline,{...pocket,width:low},target,keepClear);
  if(!best)return null;
  while(high-low>1){
    const width=(high+low)/2;
    const fit=placePocket(outline,{...pocket,width},target,keepClear);
    if(fit){best=fit;low=width;}
    else high=width;
  }
  return best;
}
export function makePattern(o) {
  if(o.style==='backpack')return makeBackpack(o);
  const {width:w,height:h,depth:d,seam:s}=o;
  const profile=o.style==='frame'?(o.fittedOutline??[[0,0],[w,0],[w*(o.frameNose??79)/100,h*.64],[w*(o.frameLow??38)/100,h]])
    :o.style==='top'?[[0,0],[w*.82,0],[w,h*.48],[w,h],[0,h]]
    :o.style==='saddle'?[[0,h*.4],[w*.72,0],[w,h*.25],[w*.86,h],[w*.28,h]]
    :o.style==='pannier'?[[0,0],[w,0],[w,h*.7],[w*.76,h],[0,h]]
    :rectangle(w,h);
  const corners=o.style==='frame'?globalThis.locklugBagSeamCorners(profile,o.cornerCurves):null;
  const side=corners?corners.flat():profile;
  const pieces=[];
  function add(label, outline, material='Shell', allowance=s, marks=[], registration=[]) {
    const cut=offset(outline,allowance);
    const xs=cut.map(p=>p[0]),ys=cut.map(p=>p[1]);
    const minX=Math.min(...xs),minY=Math.min(...ys);
    pieces.push({label,material,cut,outline,marks,registration,minX,minY,width:Math.max(...xs)-minX,height:Math.max(...ys)-minY});
  }
  const straps=[];
  const frameMount=['frame','top'].includes(o.style)&&Number.isFinite(o.mountRear)&&Number.isFinite(o.mountFront);
  const count=o.style==='frame'?Number(o.mountCount??3):2;
  const mountStations=o.style==='bar'?[.23,.77]:frameMount?Array.from({length:count},(_,i)=>
    (o.mountRear+(o.mountFront-o.mountRear)*i/(count-1))/100):null;
  const stations=mountStations??Array.from({length:o.straps??0},(_,i)=>(i+1)/(o.straps+1));
  for(const t of stations){
    const x=frameMount&&o.style==='top'?w*t:profile[0][0]+(profile[1][0]-profile[0][0])*t;
    const y=frameMount&&o.style==='top'?h:0;
    const inward=y?-10:10;
    const half=(o.webbing??16)/2;
    straps.push([[x-half,y],[x-half,y+inward]],[[x+half,y],[x+half,y+inward]]);
  }
  const sections=profile.map((point,i)=>{
    if(!corners)return [point,profile[(i+1)%profile.length]];
    const current=corners[i],next=corners[(i+1)%corners.length];
    return [...current.slice(Math.floor(current.length/2)),...next.slice(0,Math.ceil(next.length/2))];
  });
  const lengths=sections.map(section=>section.slice(1).reduce((sum,next,j)=>sum+length(section[j],next),0));
  const registration=sections.map((section,i)=>seamRegistration(section,'G'+i)).filter(Boolean);
  const stabilizerStations=[];
  if(o.style==='frame'&&Number(o.stabilizers)>0){
    const edges=profile.flatMap((a,i)=>{
      const b=profile[(i+1)%profile.length],span=length(a,b);
      return i&&span>=24&&Math.abs(a[1]-b[1])>span*.34?[{a,b,span,i}]:[];
    }).sort((u,v)=>u.a[0]+u.b[0]-v.a[0]-v.b[0]);
    const chosen=Number(o.stabilizers)>1&&edges.length>1?[edges[0],edges.at(-1)]:edges.slice(0,1);
    for(const {a,b,span,i} of chosen){
      const id='S'+(stabilizerStations.length+1);
      const mark=seamRegistration(sections[i],id,.33);
      if(!mark)continue;
      const tangent=a.map((value,axis)=>(b[axis]-value)/span);
      stabilizerStations.push({id,point:mark.line[1],tangent});
      registration.push(mark);
    }
  }
  const frameZipper=o.style==='frame'&&o.closure==='zip'?globalThis.locklugFrameBagZipper(side):null;
  const zipMark=frameZipper?[[[frameZipper.left,frameZipper.y],[frameZipper.right,frameZipper.y]]]:[];
  const flip=([x,y])=>[w-x,y];
  const mirror=side.map(flip).reverse();
  const strapPlacement=o.partLayout&&o.style!=='burrito';
  const webbing=Math.min(o.webbing??20,w*.10);
  const strapAnchors=strapPlacement?stations.flatMap((station,index)=>{
    const saved=o.partLayout.straps[index];
    if(saved&&sections[saved.edge]){
      const span=lengths[saved.edge],margin=(webbing/2+5)/span;
      if(margin<.5){
        const anchor=seamAnchor(sections,saved.edge,Math.max(margin,Math.min(1-margin,saved.station)));
        if(anchor)return [{...anchor,index,id:'M'+(index+1),webbing}];
      }
    }
    const preferred=o.style==='top'?sections.length-2:0;
    const anchor=seamAnchor(sections,preferred,station)??nearestSeam(sections,w*station,0,webbing);
    return anchor?[{...anchor,index,id:'M'+(index+1),webbing}]:[];
  }):[];
  const anchorMarks=strapAnchors.flatMap(({point:[x,y],tangent:[tx,ty],webbing})=>[-1,1].map(sign=>{
    const a=x+tx*webbing/2*sign,b=y+ty*webbing/2*sign;
    return [[a,b],[a-ty*10,b+tx*10]];
  }));
  const anchorRegistration=strapAnchors.map(({edge,id,station})=>seamRegistration(sections[edge],id,station)).filter(Boolean);
  const stripMountMarks=(edge,height,both=true)=>strapAnchors.filter(anchor=>anchor.edge===edge)
    .flatMap(({id,station})=>stripRegistration(lengths[edge],height,id,station,both));
  const leftPanel=pieces.length;
  if(o.style!=='burrito')add('Left side',side,'Shell',s,strapPlacement?anchorMarks:straps,[...registration,...anchorRegistration]);
  if(o.style!=='burrito')add('Right side',mirror,'Shell',s,[
    ...(strapPlacement?anchorMarks:o.style==='bar'?[]:straps),...zipMark
  ].map(line=>line.map(flip)),[...registration,...anchorRegistration].map(mark=>({...mark,line:mark.line.map(flip),label:flip(mark.label)})));
  const top=lengths[0];
  let barrel;
  if(o.style==='burrito'){
    const cap=Array.from({length:48},(_,i)=>{
      const angle=i/48*2*Math.PI;
      return [d*(1+Math.cos(angle))/2,h*(1+Math.sin(angle))/2];
    });
    barrel=cap.reduce((sum,p,i)=>sum+length(p,cap[(i+1)%cap.length]),0);
    const fractions=[.125,.375,.625,.875];
    const capMarks=fractions.map((station,i)=>seamRegistration([...cap,cap[0]],'B'+(i+1),station)).filter(Boolean);
    const wrapMarks=fractions.flatMap((station,i)=>[
      seamRegistration([[w,0],[w,barrel]],'B'+(i+1),station),
      seamRegistration([[0,barrel],[0,0]],'B'+(i+1),1-station)
    ]).filter(Boolean);
    add('Left end cap',cap,'Shell',s,[],capMarks);
    add('Right end cap',cap,'Shell',s,[],capMarks);
    add(o.closure==='zip'?'Barrel wrap · zipper joins long edges':'Barrel wrap · snap overlap',rectangle(w,barrel), 'Shell',s,straps,wrapMarks);
    if(o.closure==='snap')add('Snap overlap facing',rectangle(w,28),'Shell',s);
    if(o.padding){
      add('Left end padding',cap,'Padding',0);
      add('Right end padding',cap,'Padding',0);
      add('Barrel padding',rectangle(w,barrel),'Padding',0);
    }
  }else if(frameZipper){
    add('Top gusset',rectangle(top,d),'Shell',s,[],stripRegistration(top,d,'G0'));
    add('Side zipper facing',rectangle(frameZipper.right-frameZipper.left+12,24));
  }else if(o.closure==='zip'){
    add('Zipper panel A',rectangle(top,d/2),'Shell',s,[],[...stripRegistration(top,d/2,'G0',.5,false),...stripMountMarks(0,d/2,false)]);
    add('Zipper panel B',rectangle(top,d/2),'Shell',s,[],[...stripRegistration(top,d/2,'G0',.5,false),...stripMountMarks(0,d/2,false)]);
  }else{
    add('Snap top A',rectangle(top,d/2), 'Shell',s,[[[top*.5,d/2-9],[top*.5,d/2-3]]],[...stripRegistration(top,d/2,'G0',.5,false),...stripMountMarks(0,d/2,false)]);
    add('Snap overlap flap',rectangle(top,d/2+24), 'Shell',s,[[[top*.5,d/2+15],[top*.5,d/2+21]]],[...stripRegistration(top,d/2+24,'G0',.5,false),...stripMountMarks(0,d/2+24,false)]);
  }
  if(!frameZipper&&o.style!=='burrito'&&o.closure==='zip'&&o.zipShield==='garage')add('Zipper garage',rectangle(32,25));
  if(o.style!=='burrito'&&o.closure==='zip'&&(o.zipShield==='flap'||frameZipper&&o.zipShield!=='none'))add('Zipper rain flap',rectangle(frameZipper?frameZipper.right-frameZipper.left+8:top,22));
  for(const {id} of stabilizerStations)add(id+' stabilizer reinforcement',rectangle(32,25),'Reinforcement',s,[],stripRegistration(32,25,id,.5,false));
  if(o.style!=='burrito')for(let i=1;i<lengths.length;i++)add('Gusset '+i,rectangle(lengths[i],d),'Shell',s,[],[...stripRegistration(lengths[i],d,'G'+i),...stripMountMarks(i,d)]);
  const pockets=[];
  const pocketW=(w*(o.style==='frame'?.29:.65))/Math.max(1,Math.ceil(o.pockets/2))*(o.pocketWidth??100)/100;
  const pocketH=h*(o.style==='frame'?.27:.48)*(o.pocketHeight??100)/100;
  for(let i=0;i<o.pockets;i++){
    let pw=Math.max(24,pocketW),ph=Math.max(20,pocketH);
    const label='Pocket '+(i+1);
    const depth=o.style==='burrito'?0:Number(o.pocketDepth)||0;
    let pocket={index:i,width:pw,height:ph,depth};
    if(o.partLayout&&o.style!=='burrito'){
      const columns=Math.min(3,o.pockets);
      const saved=o.partLayout.pockets[i];
      const keepClear=[...pockets.map(p=>[p.x,p.y,p.width,p.height]),
        ...(frameZipper?[[frameZipper.left,frameZipper.y-8,frameZipper.right-frameZipper.left,17]]:[])];
      const target=saved?[saved[0]*w,saved[1]*h]:
        [o.pockets===1?w/2:w*(.14+.72*(i%columns)/columns)+pw/2,
          h*(.47+Math.floor(i/columns)*.24)+ph/2];
      pocket=(o.pockets===1?widestPocket(side,pocket,target,keepClear):null)??[1,.85,.7,.55]
        .reduce((placed,scale)=>placed??placePocket(side,{index:i,depth,width:pw*scale,height:ph*scale},target,keepClear),null);
      if(!pocket)continue;
      pw=pocket.width;ph=pocket.height;
      const {x,y}=pocket;
      const pocketMark=seamRegistration([[x,y+ph],[x+pw,y+ph]],'K'+(i+1));
      const targetPanel=pieces[leftPanel+1];
      targetPanel.registration.push({...pocketMark,line:pocketMark.line.map(flip),label:flip(pocketMark.label)});
      targetPanel.marks.push(...[
        [[x,y],[x+pw,y]],[[x,y],[x,y+ph],[x+pw,y+ph],[x+pw,y]]
      ].map(line=>line.map(flip)));
    }
    pockets.push(pocket);
    if(depth)add(label+' gusset',rectangle(pw+2*ph,depth));
    if(o.pocketClosure==='zip'){
      add(label+' zipper facing',rectangle(pw,ph*.32));
      add(label+' body',rectangle(pw,ph*.68),'Shell',s,[],o.partLayout&&o.style!=='burrito'?
        [seamRegistration([[0,ph*.68],[pw,ph*.68]],'K'+(i+1))]:[]);
    }else{
      add(label,rectangle(pw,ph),'Shell',s,o.pocketClosure==='snap'?[[[pw/2,5],[pw/2,13]]]:[],
        o.partLayout&&o.style!=='burrito'?[seamRegistration([[0,ph],[pw,ph]],'K'+(i+1))]:[]);
    }
  }
  if(o.padding&&o.style!=='burrito') {
    add('Left padding',side,'Padding',0);
    add('Right padding',mirror,'Padding',0);
    add('Base padding',rectangle(lengths[Math.min(lengths.length-1,o.style==='top'?3:2)],d),'Padding',0);
  }
  const copies=['fork','pannier'].includes(o.style)?2:1;
  const cutPieces=copies===2?['Left bag','Right bag'].flatMap(label=>pieces.map(piece=>({...piece,label:label+' · '+piece.label}))):pieces;
  return {pieces:cutPieces,side,lengths,copies,pockets,frameZipper,mountStations,stabilizerStations,strapPlacement,strapAnchors,seamSections:sections,webbingTotal:(mountStations?.length??o.straps)*o.strapLength*copies,zipLength:o.closure==='zip'?(frameZipper?frameZipper.right-frameZipper.left:top):0,
    pocketZip:o.pocketClosure==='zip'?Math.max(0,...pockets.map(pocket=>pocket.width)):0};
}

export function nest(pieces, bedWidth, bedHeight) {
  const sheets=[], oversize=[];
  const gap=8;
  for(const material of new Set(pieces.map(p=>p.material))){
    let sheet, x, y, rowHeight;
    const next=()=>{sheet={material,pieces:[]};sheets.push(sheet);x=y=gap;rowHeight=0;};
    const sorted=pieces.filter(p=>p.material===material).sort((a,b)=>b.height-a.height);
    for(const piece of sorted){
      let rotated=false;
      if(piece.width+gap*2>bedWidth||piece.height+gap*2>bedHeight){
        if(piece.height+gap*2>bedWidth||piece.width+gap*2>bedHeight){oversize.push(piece.label);continue;}
        rotated=true;
      }
      const width=rotated?piece.height:piece.width, height=rotated?piece.width:piece.height;
      if(!sheet)next();
      if(x+width+gap>bedWidth){x=gap;y+=rowHeight+gap;rowHeight=0;}
      if(y+height+gap>bedHeight)next();
      sheet.pieces.push({piece,x,y,rotated});
      x+=width+gap;rowHeight=Math.max(rowHeight,height);
    }
  }
  return {sheets,oversize};
}
export function pieceGrainline(piece){
  const shape=piece.outline;
  const axis=piece.width>piece.height*1.5?0:1,across=1-axis;
  const center=shape.reduce((sum,point)=>sum+point[across],0)/shape.length;
  const intersections=shape.flatMap((point,i)=>{
    const next=shape[(i+1)%shape.length];
    if((point[across]>center)===(next[across]>center))return [];
    const t=(center-point[across])/(next[across]-point[across]);
    return [point[axis]+(next[axis]-point[axis])*t];
  }).sort((a,b)=>a-b);
  if(intersections.length!==2||intersections[1]-intersections[0]<36)return null;
  const span=intersections[1]-intersections[0];
  const point=(along,offset=0)=>axis===0?[along,center+offset]:[center+offset,along];
  const start=intersections[0]+span*.20,end=intersections[1]-span*.20;
  return {lines:[[point(start),point(end)],[point(start+4,-2),point(start),point(start+4,2)],
    [point(end-4,-2),point(end),point(end-4,2)]],label:point((start+end)/2,-4)};
}
export function svgSheet(sheet,w,h,showMarks=false) {
  const placements=sheet.pieces.map(({piece:p,x,y,rotated})=>{
    const transform='translate('+x+' '+y+') '+(rotated?'translate('+p.height+' 0) rotate(90) ':'')+'translate('+(-p.minX)+' '+(-p.minY)+')';
    const cuts='<path d="'+polygonPath(p.cut)+'"/>';
    const marks='<path stroke-dasharray="2 1" d="'+polygonPath(p.outline)+'"/>'+p.marks.map(line=>'<path d="M'+line.map(point=>point.join(',')).join('L')+'"/>').join('');
    const label='<text class="piece-label" x="'+(p.minX+2)+'" y="'+(p.minY+6)+'" fill="#142842" stroke="none" font-size="4.5">'+svgText(p.id??p.label)+'</text>';
    const notches=(p.registration??[]).map(({id,line,label:[x,y]})=>
      '<path class="seam-notch" d="M'+line.map(point=>point.join(',')).join('L')+'"/>'+
      '<text class="seam-notch-label" x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" fill="#143e70" stroke="none" font-size="3.8">'+svgText(id)+'</text>').join('');
    const grain=showMarks?pieceGrainline(p):null;
    const paths=grain?.lines.map(line=>'<path d="M'+line.map(point=>point.join(',')).join('L')+'"/>').join('')??'';
    const grainLabel=grain?'<text x="'+grain.label[0]+'" y="'+grain.label[1]+'" text-anchor="middle" stroke="none" fill="#20558c" font-size="3.4">Grainline</text>':'';
    const name=p.width>=90?'<text x="'+(p.minX+2)+'" y="'+(p.minY+12)+'" fill="#142842" stroke="none" font-size="4">'+svgText(p.label)+'</text>':'';
    return {transform,cuts,marks:marks+label+name+notches+paths+grainLabel};
  });
  const group=(id,color,key,width)=>'<g id="'+id+'" fill="none" stroke="'+color+'" stroke-width="'+width+'">'+placements.map(p=>'<g transform="'+p.transform+'">'+p[key]+'</g>').join('')+'</g>';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="0 0 '+w+' '+h+'">'
    +group('cut',showMarks?'#9f2424':'#ff0000','cuts',showMarks?.55:.15)+(showMarks?group('reference','#20558c','marks',.4)+'<path d="M8 2v4m0 -2h50m0 -2v4" stroke="#142842" stroke-width=".4" fill="none"/><text x="62" y="5" font-size="3.4" fill="#142842">50 mm scale check</text>':'')+'</svg>';
}
