const rectangle = (width, height) => [[0,0],[width,0],[width,height],[0,height]];
const length = ([x,y],[u,v]) => Math.hypot(x-u,y-v);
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

export function makePattern(o) {
  const {width:w,height:h,depth:d,seam:s}=o;
  const side=o.style==='frame'?(o.fittedOutline??[[0,0],[w,0],[w*(o.frameNose??79)/100,h*.64],[w*(o.frameLow??38)/100,h]])
    :o.style==='top'?[[0,0],[w*.82,0],[w,h*.48],[w,h],[0,h]]
    :o.style==='saddle'?[[0,h*.4],[w*.72,0],[w,h*.25],[w*.86,h],[w*.28,h]]
    :o.style==='pannier'?[[0,0],[w,0],[w,h*.7],[w*.76,h],[0,h]]
    :o.style==='backpack'?[[w*.15,0],[w*.85,0],[w,h*.14],[w*.98,h*.91],[w*.85,h],[w*.15,h],[w*.02,h*.91],[0,h*.14]]
    :rectangle(w,h);
  const pieces=[];
  function add(label, outline, material='Shell', allowance=s, marks=[]) {
    const cut=offset(outline,allowance);
    const xs=cut.map(p=>p[0]),ys=cut.map(p=>p[1]);
    const minX=Math.min(...xs),minY=Math.min(...ys);
    pieces.push({label,material,cut,outline,marks,minX,minY,width:Math.max(...xs)-minX,height:Math.max(...ys)-minY});
  }
  const straps=[];
  for(let i=0;i<o.straps;i++){
    const t=(i+1)/(o.straps+1);
    const x=side[0][0]+(side[1][0]-side[0][0])*t;
    straps.push([[x-o.webbing/2,0],[x-o.webbing/2,10]],[[x+o.webbing/2,0],[x+o.webbing/2,10]]);
  }
  if(o.style==='backpack'){
    add('Pack outer panel',side);
    add('Pack back panel',side,'Shell',s,[.23,.77].flatMap(t=>[
      [[w*t-12,h*.08],[w*t+12,h*.08]],[[w*t-12,h*.80],[w*t+12,h*.80]]
    ]));
    const strapWidth=Math.max(43,(o.webbing??25)+16);
    const strapLength=h*.61;
    const strap=[[0,0],[strapWidth,0],[strapWidth,strapLength*.76],[strapWidth*.75,strapLength],[strapWidth*.25,strapLength],[0,strapLength*.76]];
    for(const name of ['Left shoulder strap','Right shoulder strap']){
      add(name+' outer',strap);
      add(name+' lining',strap,'Lining');
      if(o.padding)add(name+' foam',strap,'Padding',0);
    }
  }else if(o.style!=='burrito')add('Left side',side,'Shell',s,straps);
  const mirror=side.map(([x,y])=>[w-x,y]).reverse();
  if(!['burrito','backpack'].includes(o.style))add('Right side',mirror,'Shell',s,straps.map(line=>line.map(([x,y])=>[w-x,y])));
  const lengths=side.map((point,i)=>length(point,side[(i+1)%side.length]));
  const top=lengths[0];
  let barrel;
  if(o.style==='burrito'){
    const cap=Array.from({length:48},(_,i)=>{
      const angle=i/48*2*Math.PI;
      return [d*(1+Math.cos(angle))/2,h*(1+Math.sin(angle))/2];
    });
    barrel=cap.reduce((sum,p,i)=>sum+length(p,cap[(i+1)%cap.length]),0);
    add('Left end cap',cap);
    add('Right end cap',cap);
    add(o.closure==='zip'?'Barrel wrap · zipper joins long edges':'Barrel wrap · snap overlap',rectangle(w,barrel), 'Shell',s,straps);
    if(o.closure==='snap')add('Snap overlap facing',rectangle(w,28),'Shell',s);
    if(o.padding){
      add('Left end padding',cap,'Padding',0);
      add('Right end padding',cap,'Padding',0);
      add('Barrel padding',rectangle(w,barrel),'Padding',0);
    }
  }else if(o.closure==='zip'){
    add('Zipper panel A',rectangle(top,d/2));
    add('Zipper panel B',rectangle(top,d/2));
  }else{
    add('Snap top A',rectangle(top,d/2), 'Shell',s,[[[top*.5,d/2-9],[top*.5,d/2-3]]]);
    add('Snap overlap flap',rectangle(top,d/2+24), 'Shell',s,[[[top*.5,d/2+15],[top*.5,d/2+21]]]);
  }
  if(o.style!=='burrito')for(let i=1;i<lengths.length;i++)add('Gusset '+i,rectangle(lengths[i],d));
  const pocketW=(w*(o.style==='frame'?.29:.65))/Math.max(1,Math.ceil(o.pockets/2));
  const pocketH=h*(o.style==='frame'?.27:.48);
  for(let i=0;i<o.pockets;i++){
    const pw=Math.max(24,pocketW),ph=Math.max(20,pocketH);
    const label='Pocket '+(i+1);
    if(o.pocketClosure==='zip'){
      add(label+' zipper facing',rectangle(pw,ph*.32));
      add(label+' body',rectangle(pw,ph*.68));
    }else{
      add(label,rectangle(pw,ph),'Shell',s,o.pocketClosure==='snap'?[[[pw/2,5],[pw/2,13]]]:[]);
    }
  }
  if(o.padding&&o.style!=='burrito') {
    if(o.style==='backpack')add('Pack back padding',side,'Padding',0);
    else{
      add('Left padding',side,'Padding',0);
      add('Right padding',mirror,'Padding',0);
      add('Base padding',rectangle(lengths[Math.min(lengths.length-1,o.style==='top'?3:2)],d),'Padding',0);
    }
  }
  const copies=['fork','pannier'].includes(o.style)?2:1;
  const cutPieces=copies===2?['Left bag','Right bag'].flatMap(label=>pieces.map(piece=>({...piece,label:label+' · '+piece.label}))):pieces;
  return {pieces:cutPieces,side,lengths,copies,webbingTotal:(o.style==='backpack'?2:o.straps)*o.strapLength*copies,zipLength:o.closure==='zip'?top:0,
    pocketZip:o.pocketClosure==='zip'?Math.max(24,pocketW):0};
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
export function svgSheet(sheet,w,h,showMarks=false) {
  const placements=sheet.pieces.map(({piece:p,x,y,rotated})=>{
    const transform='translate('+x+' '+y+') '+(rotated?'translate('+p.height+' 0) rotate(90) ':'')+'translate('+(-p.minX)+' '+(-p.minY)+')';
    const cuts='<path d="'+polygonPath(p.cut)+'"/>';
    const marks='<path d="'+polygonPath(p.outline)+'"/>'+p.marks.map(line=>'<path d="M'+line.map(point=>point.join(',')).join('L')+'"/>').join('');
    return {transform,cuts,marks};
  });
  const group=(id,color,key)=>'<g id="'+id+'" fill="none" stroke="'+color+'" stroke-width="0.15">'+placements.map(p=>'<g transform="'+p.transform+'">'+p[key]+'</g>').join('')+'</g>';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="0 0 '+w+' '+h+'">'
    +group('cut','#ff0000','cuts')+(showMarks?group('reference','#5959ff','marks'):'')+'</svg>';
}
