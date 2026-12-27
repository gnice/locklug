import {nearestSeam} from './part-placement.mjs?v=1';
import {planTiles,homePrintPage} from './home-print.mjs?v=pattern-guide';
import {createBagOrbit} from './orbit.mjs?v=bag-pan-1';
import {connectBagRender} from './render-view.mjs?v=alpha-paint-1';
import {styles,packStyles,makePattern,nest,svgSheet} from './pattern.mjs?v=wide-pocket-fit';

const form=document.querySelector('#bag-controls');
const preview=document.querySelector('#bag-preview'), layout=document.querySelector('#pattern-preview');
const cutList=document.querySelector('#cut-list'), hardware=document.querySelector('#hardware');
const workshopDialog=document.querySelector('#workshop-dialog');
document.querySelector('#open-workshop').onclick=()=>{
  workshopDialog.showModal();
  updateSheets();
};
const autoOrbitButton=document.querySelector('#bag-auto-orbit');
const bagViewport=document.querySelector('#bag-orbit');
const orbit=createBagOrbit(bagViewport,{
  onPartMove:moveBagPart,
  onPartCommit:()=>saveDraft({target:partEditor}),
  onAutoOrbit:active=>autoOrbitButton.setAttribute('aria-pressed',String(active)),
  onZipper:active=>document.querySelector('#orbit-open-top').setAttribute('aria-pressed',String(active))
});
connectBagRender(orbit);
autoOrbitButton.onclick=()=>{
  const active=autoOrbitButton.getAttribute('aria-pressed')!=='true';
  if(active)for(const button of orbitCameras)button.setAttribute('aria-pressed','false');
  orbit.autoOrbit(active);
};
const explodeButton=document.querySelector('#orbit-explode');
const explodeControl=document.querySelector('#bag-explode-control');
const explodeAmount=document.querySelector('#bag-explode-amount');
const explodeValue=document.querySelector('#bag-explode-value');
function updateExplode(){
  const enabled=explodeButton.getAttribute('aria-pressed')==='true';
  const amount=Number(explodeAmount.value);
  explodeControl.hidden=!enabled;
  explodeValue.value=amount+'%';
  explodeAmount.setAttribute('aria-valuetext',amount+'% separated');
  orbit.exploded(enabled,amount/100);
}
explodeButton.onclick=()=>{
  const enabled=explodeButton.getAttribute('aria-pressed')==='true';
  if(!enabled&&Number(explodeAmount.value)===0)explodeAmount.value=100;
  explodeButton.setAttribute('aria-pressed',String(!enabled));
  updateExplode();
};
explodeAmount.oninput=updateExplode;
const viewToolsToggle=document.querySelector('#bag-view-tools-toggle');
viewToolsToggle.onclick=()=>{
  viewToolsToggle.setAttribute('aria-expanded',String(viewToolsToggle.getAttribute('aria-expanded')==='false'));
};
document.querySelector('.orbit-bench').addEventListener('keydown',event=>{
  if(event.key!=='Escape'||viewToolsToggle.getAttribute('aria-expanded')!=='true'||!viewToolsToggle.offsetWidth)return;
  viewToolsToggle.setAttribute('aria-expanded','false');
  viewToolsToggle.focus();
});

const orbitCameras=[...document.querySelectorAll('[data-orbit-camera]')];
function selectOrbitCamera(name){
  orbit.camera(name);
  for(const button of orbitCameras)button.setAttribute('aria-pressed',String(button.dataset.orbitCamera===name));
}
for(const button of orbitCameras)button.onclick=()=>selectOrbitCamera(button.dataset.orbitCamera);
document.querySelector('#reset-bag-orbit').onclick=()=>{
  orbit.resetZoom();
  selectOrbitCamera('orbit');
};
document.querySelector('#bag-zoom-in').onclick=orbit.zoomIn;
document.querySelector('#bag-zoom-out').onclick=orbit.zoomOut;
document.querySelector('#bag-orbit').addEventListener('pointerdown',event=>{
  if(event.button===0)event.preventDefault();
  if(event.ctrlKey||event.shiftKey)return;
  for(const button of orbitCameras)button.setAttribute('aria-pressed','false');
});
for(const [selector,update] of [['#orbit-dimensions',orbit.dimensions],['#orbit-open-top',orbit.openTop]]){
  const button=document.querySelector(selector);
  update(button.getAttribute('aria-pressed')==='true');
  button.onclick=()=>{
    const pressed=button.getAttribute('aria-pressed')!=='true';
    button.setAttribute('aria-pressed',String(pressed));
    update(pressed);
  };
}

const status=document.querySelector('#pattern-status');
const saveAndMount=document.querySelector('#save-and-mount');
const numeric=['width','height','depth','frameNose','frameLow','fillLevel','seam','pockets','pocketWidth','pocketHeight','pocketPosition','pocketDepth','shoulderPadWidth','shoulderPadSpacing','padding','straps','webbing','strapLength','mountRear','mountFront','rearInset','topOffset','bedWidth','bedHeight'];
let options, packing, packPlan, artworkPieces=[];
const artworkByStyle=new Map();
const artworkJobs=new Map();
const corduraColors={
  Black:'#262628','Dark Grey':'#434449','Medium Grey':'#666973',Silverdust:'#a9a8a2',
  Sandstone:'#b3a080',Coyote:'#89734e',Coffee:'#574435',Clay:'#a4513d',
  Mariner:'#306878',Royal:'#314d92','Old Navy':'#272e49',Midnight:'#25293a',Peacock:'#147a7a'
};
const bagFabrics={
  ripstop:{color:'#423c57',grain:3},laminate:{color:'#78847f',grain:2},
  canvas:{color:'#806547',grain:5},cordura:{color:'#343b44',grain:6},ballistic:{color:'#32383c',grain:7},ecopak:{color:'#52634e',grain:2}
};
const palette=document.querySelector('#advanced-cordura-color');
palette.add(new Option('Custom',''));
for(const [name,color] of Object.entries(corduraColors))palette.add(new Option(name,color));
palette.addEventListener('input',event=>event.stopPropagation());
palette.onchange=()=>{
  if(!palette.value)return;
  form.elements.color.value=palette.value;
  form.elements.color.dispatchEvent(new Event('input',{bubbles:true}));
};
const artworkInput=document.querySelector('#advanced-artwork');
const removeArtwork=document.querySelector('#remove-advanced-artwork');
const exportArtwork=document.querySelector('#export-advanced-artwork');
const artworkStatus=document.querySelector('#advanced-artwork-status');
const validArtwork=art=>art===null||Boolean(art&&typeof art.name==='string'&&
  /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(art.url)&&art.url.length<2000000);
function refreshArtwork(){
  const art=artworkByStyle.get(form.elements.style.value);
  artworkStatus.textContent=art?.name??'';
  removeArtwork.disabled=!art;
  exportArtwork.disabled=!art||!artworkPieces.length;
}
artworkInput.onchange=async()=>{
  const file=artworkInput.files[0],style=form.elements.style.value;
  artworkInput.value='';
  if(!file)return;
  const job=Symbol();
  artworkJobs.set(style,job);
  try{
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024){
      throw Error('Choose a JPEG, PNG, or WebP up to 20 MB.');
    }
    const bitmap=await createImageBitmap(file);
    const canvas=document.createElement('canvas');
    const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close();
    if(artworkJobs.get(style)!==job)return;
    const art={name:file.name,url:canvas.toDataURL('image/jpeg',.88)};
    if(!validArtwork(art))throw Error('Choose a smaller image.');
    artworkByStyle.set(style,art);
    render();
    saveDraft({target:artworkInput});
  }catch(error){
    if(artworkJobs.get(style)===job&&form.elements.style.value===style)artworkStatus.textContent=error.message;
  }
};
removeArtwork.onclick=()=>{
  const style=form.elements.style.value;
  artworkJobs.delete(style);
  artworkByStyle.set(style,null);
  render();
  saveDraft({target:removeArtwork});
};
exportArtwork.onclick=()=>{
  const art=artworkByStyle.get(options.style);
  if(!art||!artworkPieces.length)return;
  const width=Math.max(...artworkPieces.map(piece=>piece.width));
  let y=0;
  const panels=artworkPieces.map(({cut,minX,minY,width:w,height:h},i)=>{
    const points=cut.map(([x,y])=>[x-minX,y-minY].join(',')).join(' ');
    const markup=`<g transform="translate(0 ${y})"><clipPath id="art-${i}"><polygon points="${points}"/></clipPath><image href="${art.url}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#art-${i})"/></g>`;
    y+=h+8;
    return markup;
  }).join('');
  const mirror=form.elements.mirrorArtwork.checked, height=y-8;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}"><g${mirror?` transform="translate(${width} 0) scale(-1 1)"`:''}>${panels}</g></svg>`;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  link.download='locklug-'+options.style+'-sublimation.svg';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
let fittedOutline,fittedCurves,customCorners,cornerCurves=[];
const profileEditor=document.querySelector('#profile-editor');
const profileSides=document.querySelector('#profile-sides');
const profileStatus=document.querySelector('#profile-status');
const profileMode=form.elements.profileMode;
const customCarousel=document.querySelector('#carousel-custom-shape');
const addProfileCorner=document.querySelector('#add-profile-corner');
const curveButton=document.querySelector('#curve-profile-corner');
const curveField=document.querySelector('#profile-curve-field');
const curveRange=document.querySelector('#profile-curve-range');
const curveSize=document.querySelector('#profile-curve-size');
let selectedCorner=1;
function restoreCornerCurves(values){
  return Array.from({length:customCorners?.length??0},(_,i)=>
    Number.isFinite(values?.[i])&&values[i]>=5&&values[i]<=45?values[i]:null);
}
function updateCornerCurve(value){
  fittedOutline=undefined;
  cornerCurves[selectedCorner]=value;
  render();
  saveDraft({target:curveButton});
}
curveButton.onclick=()=>updateCornerCurve(cornerCurves[selectedCorner]?null:25);
curveRange.oninput=event=>{
  event.stopPropagation();
  updateCornerCurve(Number(curveRange.value));
};
function starterCorners(){
  return Number(profileSides.value)===4?[[8,0],[92,0],[92,92],[8,92]]
    :Number(profileSides.value)===5?[[8,0],[92,0],[92,72],[74,92],[8,92]]
    :[[8,0],[92,0],[92,72],[74,92],[26,92],[8,72]];
}
function validCorners(points){
  return Array.isArray(points)&&points.length>=4&&points.length<=12
    &&points.every(point=>Array.isArray(point)&&point.length===2&&point.every(v=>Number.isFinite(v)&&v>=0&&v<=100))
    &&points[0][1]===0&&points[1][1]===0&&points[0][0]<points[1][0]
    &&points.every(([x,y],i)=>{
      const [a,b]=points[(i+1)%points.length],[c,d]=points[(i+2)%points.length];
      return Math.hypot(a-x,b-y)>=5&&(a-x)*(d-b)-(b-y)*(c-a)>2;
    });
}
function drawProfileEditor(){
  if(!customCorners)return;
  const create=(tag,attributes)=>{
    const element=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [name,value] of Object.entries(attributes))element.setAttribute(name,value);
    return element;
  };
  if(profileEditor.children.length!==customCorners.length+1){
    profileEditor.replaceChildren(create('path',{fill:'#68578f',stroke:'#dfceff','stroke-width':1}));
    customCorners.forEach((_,i)=>profileEditor.append(create('circle',{
      r:4,fill:'#e5d5ff',stroke:'#251a37','stroke-width':1,tabindex:0,role:'button','data-corner':i,style:'cursor:grab'
    })));
  }
  addProfileCorner.disabled=customCorners.length>=12;
  const activeCurve=cornerCurves[selectedCorner];
  curveButton.setAttribute('aria-pressed',String(Boolean(activeCurve)));
  curveButton.textContent=activeCurve?'Remove curve':'Curve corner';
  curveField.hidden=!activeCurve;
  if(activeCurve){
    curveRange.value=activeCurve;
    curveSize.value=activeCurve+'%';
  }
  const corners=globalThis.locklugBagSeamCorners(customCorners,cornerCurves);
  const path=customCorners.map((point,i)=>{
    const samples=corners[i];
    return cornerCurves[i]?`L${samples[0].join(',')}Q${point.join(',')} ${samples.at(-1).join(',')}`
      :'L'+point.join(',');
  });
  const last=cornerCurves[customCorners.length-1]?corners.at(-1).at(-1):customCorners.at(-1);
  profileEditor.firstElementChild.setAttribute('d','M'+last.join(',')+path.join('')+'Z');
  customCorners.forEach(([x,y],i)=>{
    const handle=profileEditor.children[i+1];
    handle.setAttribute('fill',i===selectedCorner?'#ffc667':'#e5d5ff');
    handle.setAttribute('aria-pressed',String(i===selectedCorner));
    handle.setAttribute('cx',x);
    handle.setAttribute('cy',y);
    handle.setAttribute('aria-label',`Corner ${i+1}, X ${x} percent, Y ${y} percent`);
  });
}
function moveCorner(index,x,y){
  const next=customCorners.map((point,i)=>i===index
    ?[Math.max(0,Math.min(100,Math.round(x))),i<2?0:Math.max(0,Math.min(100,Math.round(y)))]
    :point);
  if(!validCorners(next)){
    profileStatus.textContent='Keep the outline convex, with space between corners.';
    return;
  }
  if(next[index].every((value,i)=>value===customCorners[index][i]))return;
  profileStatus.textContent='';
  fittedOutline=undefined;
  customCorners=next;
  render();
}
function selectProfileCorner(index){
  selectedCorner=index;
  drawProfileEditor();
}
profileEditor.addEventListener('focusin',event=>{
  if(event.target.dataset.corner!==undefined)selectProfileCorner(Number(event.target.dataset.corner));
});
addProfileCorner.onclick=()=>{
  const edges=customCorners.map((_,i)=>i).slice(1);
  if(edges.includes(selectedCorner))edges.unshift(...edges.splice(edges.indexOf(selectedCorner),1));
  for(const i of edges){
    const [x,y]=customCorners[i],[a,b]=customCorners[(i+1)%customCorners.length];
    const dx=a-x,dy=b-y,length=Math.hypot(dx,dy);
    for(const push of [2,4,7,11]){
      const point=[Math.round((x+a)/2+dy/length*push),Math.round((y+b)/2-dx/length*push)];
      const next=customCorners.toSpliced(i+1,0,point);
      if(!validCorners(next))continue;
      fittedOutline=undefined;
      customCorners=next;
      cornerCurves=Array.from({length:next.length},(_,index)=>index===i+1?null:cornerCurves[index-(index>i+1?1:0)]??null);
      selectedCorner=i+1;
      profileStatus.textContent='Point added. Drag it or use the arrow keys.';
      render();
      profileEditor.children[selectedCorner+1].focus();
      saveDraft({target:profileEditor});
      return;
    }
  }
  profileStatus.textContent='Move a side inward to make room for another corner.';
};
let movingCorner;
profileEditor.addEventListener('pointerdown',event=>{
  if(event.target.dataset.corner===undefined||movingCorner)return;
  selectProfileCorner(Number(event.target.dataset.corner));
  movingCorner={index:selectedCorner,pointer:event.pointerId};
  profileEditor.setPointerCapture(event.pointerId);
});
profileEditor.addEventListener('pointermove',event=>{
  if(movingCorner?.pointer!==event.pointerId)return;
  const transform=profileEditor.getScreenCTM();
  if(!transform)return;
  const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse());
  moveCorner(movingCorner.index,point.x,point.y);
});
profileEditor.addEventListener('lostpointercapture',()=>{
  movingCorner=undefined;
  saveDraft({target:profileEditor});
});
profileEditor.addEventListener('keydown',event=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
  if(!delta||event.target.dataset.corner===undefined)return;
  event.preventDefault();
  const index=Number(event.target.dataset.corner),[x,y]=customCorners[index],step=event.shiftKey?5:1;
  moveCorner(index,x+delta[0]*step,y+delta[1]*step);
  saveDraft({target:profileEditor});
});
function resetCorners(){
  fittedOutline=undefined;
  customCorners=starterCorners();
  cornerCurves=[];
  selectedCorner=1;
  profileStatus.textContent='';
  render();
  saveDraft({target:profileEditor});
}
profileSides.addEventListener('change',resetCorners);
document.querySelector('#reset-profile').onclick=resetCorners;
try{
  const points=JSON.parse(new URLSearchParams(location.search).get('fit'));
  if(Array.isArray(points)&&points.length>=3&&points.length<=24&&points.every(p=>
    Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=850&&p[1]>=-.001&&p[1]<=450
  )&&Math.abs(points[0][1])<.01&&Math.abs(points[1][1])<.01&&points.every(([x,y],i)=>{
    const [a,b]=points[(i+1)%points.length],[c,d]=points[(i+2)%points.length];
    return (a-x)*(d-b)-(b-y)*(c-a)>.001;
  })){
    fittedOutline=points;
    const curves=JSON.parse(new URLSearchParams(location.search).get('fitCurves'));
    if(Array.isArray(curves)&&curves.length===points.length)fittedCurves=curves;
  }
}catch{}

function resetDimensions(){
  const style=form.elements.style.value==='backpack'?packStyles[form.elements.packStyle.value]:styles[form.elements.style.value];
  for(const key of ['width','height','depth'])form.elements[key].value=style[key];
  form.elements.straps.disabled=form.elements.style.value==='backpack';
}
function list(node,values){
  node.replaceChildren(...values.map(value=>{
    const item=document.createElement('li');
    item.textContent=value;
    return item;
  }));
}
function sheetDiagram(sheet,screenPreview=false){
  const markup=svgSheet(sheet,options.bedWidth,options.bedHeight,true);
  const diagram=document.importNode(new DOMParser().parseFromString(markup,'image/svg+xml').documentElement,true);
  for(const layer of diagram.querySelectorAll('g[id]')){
    layer.classList.add('cut-sheet-'+layer.id);
    layer.removeAttribute('id');
  }
  if(screenPreview&&sheet.pieces.length){
    const left=Math.min(...sheet.pieces.map(({x})=>x))-8;
    const top=Math.min(...sheet.pieces.map(({y})=>y))-8;
    const right=Math.max(...sheet.pieces.map(({x,piece,rotated})=>x+(rotated?piece.height:piece.width)))+8;
    const bottom=Math.max(...sheet.pieces.map(({y,piece,rotated})=>y+(rotated?piece.width:piece.height)))+8;
    diagram.setAttribute('viewBox',[left,top,right-left,bottom-top].join(' '));
    diagram.removeAttribute('width');
    diagram.removeAttribute('height');
  }
  diagram.setAttribute('role','img');
  diagram.setAttribute('aria-label',sheet.material+' sheet cutting layout');
  return diagram;
}
const homePaper=document.querySelector('#home-paper');
const printHome=document.querySelector('#print-home');
let homePieces=[];
function updateHomePrint(){
  printHome.disabled=!homePieces.length;
  const count=homePieces.length?planTiles(homePieces,homePaper.value).length:0;
  document.querySelector('#home-print-count').textContent=count?count+' pages · 12 mm overlap · 50 mm scale check':'';
}
homePaper.onchange=updateHomePrint;
printHome.onclick=()=>{
  if(!homePieces.length)return;
  const tiles=planTiles(homePieces,homePaper.value);
  const destination=document.querySelector('#home-pattern-print');
  const pageStyle=document.createElement('style');
  pageStyle.textContent=`@page { size: ${tiles[0].pageWidth}mm ${tiles[0].pageHeight}mm; margin:0; }`;
  destination.replaceChildren(pageStyle,...tiles.map(homePrintPage));
  document.body.classList.add('print-home-pattern');
  try{window.print();}
  finally{
    document.body.classList.remove('print-home-pattern');
    destination.replaceChildren();
  }
};
const printWorkshop=document.querySelector('#print-workshop');
const printSheets=document.querySelector('#print-sheets');
printWorkshop.onclick=()=>{
  printSheets.replaceChildren(...packing.sheets.map((sheet,index)=>{
    const page=document.createElement('section');
    const heading=document.createElement('h3');
    heading.className='bag-blueprint-print-heading';
    heading.textContent='TANO LOCKLUG / Cut sheet '+(index+1)+' · '+sheet.material+' · '+options.bedWidth+' × '+options.bedHeight+' mm';
    page.append(heading,sheetDiagram(sheet));
    return page;
  }));
  window.print();
};
function updateSheets(){
  if(!workshopDialog.open)return;
  const sheets=packing?.sheets??[];
  layout.replaceChildren(...sheets.map((sheet,index)=>{
    const page=document.createElement('section');
    page.className='cut-sheet-page';
    const heading=document.createElement('h3');
    heading.textContent=`Sheet ${index+1} of ${sheets.length} · ${sheet.material}`;
    const actions=document.createElement('div');
    actions.className='export-bar';
    for(const [label,showMarks] of [['Download cut SVG',false],['Download reference SVG',true]]){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.setAttribute('aria-label',label+' for sheet '+(index+1));
      button.disabled=Boolean(packing.oversize.length);
      button.onclick=()=>exportSheet(index,showMarks);
      actions.append(button);
    }
    page.append(heading,sheetDiagram(sheet,true),actions);
    return page;
  }));
}
const sliders=new Map();
let sliderFrame=null,sliderSettle;
function flushSlider(){
  if(sliderFrame===null&&!sliderSettle)return;
  clearTimeout(sliderSettle);
  sliderSettle=undefined;
  cancelAnimationFrame(sliderFrame);
  sliderFrame=null;
  render();
  saveDraft({target:form});
}
window.addEventListener('pagehide',flushSlider);
document.addEventListener('click',flushSlider,true);
for(const name of ['width','height','depth','frameNose','frameLow','fillLevel','seam','pockets','pocketWidth','pocketHeight','pocketPosition','pocketDepth','shoulderPadWidth','shoulderPadSpacing','straps','webbing','strapLength','mountRear','mountFront','rearInset','topOffset','packCollar','packFlap']){
  const number=form.elements[name];
  const label=number.closest('label');
  const slider=document.createElement('input');
  slider.type='range';
  slider.className='construction-slider';
  slider.min=number.min;
  slider.max=number.max;
  slider.step=number.step||'1';
  slider.setAttribute('aria-label',label.textContent.trim());
  label.after(slider);
  slider.addEventListener('input',event=>{
    event.stopPropagation();
    number.value=slider.value;
    if(['width','height','frameNose','frameLow'].includes(name))fittedOutline=undefined;
    clearTimeout(sliderSettle);
    sliderSettle=setTimeout(flushSlider,180);
    sliderFrame??=requestAnimationFrame(()=>{
      sliderFrame=null;
      render(true);
    });
  });
  slider.addEventListener('change',flushSlider);
  sliders.set(number,slider);
}
const packFields=document.querySelector('#pack-build-options');
const packWorkshop=document.querySelector('#pack-workshop');
function drawBagOutline(model,options){
  const plate=document.querySelector('#bag-outline-plate');
  const barrel=options.style==='burrito';
  const profile=barrel?Array.from({length:48},(_,i)=>{
    const angle=i*Math.PI/24;
    return [options.depth*Math.cos(angle)/2,options.height*Math.sin(angle)/2];
  }):model.side;
  const depth=barrel?options.width:options.depth;
  const project=([x,y],z)=>[x*.92+z*.55,y*.94-z*.34-x*.13];
  const back=profile.map(point=>project(point,-depth/2));
  const front=profile.map(point=>project(point,depth/2));
  const vertices=[...back,...front],xs=vertices.map(([x])=>x),ys=vertices.map(([,y])=>y);
  const left=Math.min(...xs),top=Math.min(...ys);
  const width=Math.max(...xs)-left,height=Math.max(...ys)-top;
  const margin=Math.max(width,height)*.075;
  plate.setAttribute('viewBox',[left-margin,top-margin,width+2*margin,height+2*margin].join(' '));
  plate.replaceChildren();
  const draw=(tag,attrs)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    plate.append(node);
  };
  const polygon=(points,fill,stroke,weight)=>draw('polygon',{
    points:points.map(p=>p.join(',')).join(' '),fill,stroke,'stroke-width':weight,
    'stroke-linejoin':'round','vector-effect':'non-scaling-stroke'
  });
  polygon(back,'#e6eef6','#375575',1.4);
  for(let i=0;i<front.length;i++){
    const next=(i+1)%front.length;
    const a=front[i],b=front[next];
    const facing=(b[0]-a[0])*(-depth*.34)-(b[1]-a[1])*(depth*.55);
    if(facing>0)polygon([back[i],back[next],b,a],'#dce7f1','#7791ad',.75);
  }
  polygon(front,'#f8fafc','#203b5c',1.5);
  const center=front.reduce(([x,y],p)=>[x+p[0]/front.length,y+p[1]/front.length],[0,0]);
  const seam=front.map(point=>point.map((value,i)=>value*.955+center[i]*.045));
  draw('polygon',{points:seam.map(point=>point.join(',')).join(' '),fill:'none',stroke:'#6888aa',
    'stroke-width':1,'stroke-dasharray':'4 3','vector-effect':'non-scaling-stroke'});
}
const partEditor=document.querySelector('#part-placement');
const partDetails=partEditor.closest('details');
const partMessage=document.querySelector('#part-placement-status');
const partLayouts=Object.create(null);
let placementModel,partDrag,partFrame;
function placementKey(){
  const style=form.elements.style.value;
  return style==='backpack'?style+'-'+form.elements.packStyle.value:style;
}
function partLayout(){
  return partLayouts[placementKey()]??={pockets:{},straps:{}};
}
function drawPartEditor(model){
  placementModel=model;
  const {width,height}=options;
  const active=document.activeElement?.getAttribute('data-part');
  const handleSize=Math.max(width,height)*.036;
  partEditor.setAttribute('viewBox',[-handleSize*2,-handleSize*2,width+handleSize*4,height+handleSize*4].join(' '));
  partEditor.replaceChildren();
  const draw=(tag,attrs,parent=partEditor)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    parent.append(node);
    return node;
  };
  draw('polygon',{points:model.side.map(point=>point.join(',')).join(' '),class:'part-panel'});
  const handle=(type,index,x,y)=>{
    const label=type==='pockets'?'Pocket':'Strap';
    const group=draw('g',{'data-part':type+':'+index,tabindex:0,role:'button',
      'aria-label':label+' '+(index+1)+'. Use arrow keys to move.',transform:'translate('+x+' '+y+')'});
    draw('circle',{r:handleSize,class:'part-handle'},group);
    draw('text',{y:handleSize*.31,'font-size':handleSize*.92,'text-anchor':'middle'},group).textContent=index+1;
    return group;
  };
  for(const pocket of model.pockets??[]){
    if(pocket.x==null)continue;
    const {index,x,y,width,height}=pocket;
    const group=handle('pockets',index,x+width/2,y+height/2);
    const rect=draw('rect',{x:-width/2,y:-height/2,width,height,rx:3,class:'part-pocket'},group);
    group.prepend(rect);
  }
  for(const {index,point:[x,y]} of model.strapAnchors??[])handle('straps',index,x,y).classList.add('part-strap');
  if(active)partEditor.querySelector('[data-part="'+active+'"]')?.focus({preventScroll:true});
  const pocketSize=options.pockets===1&&model.pockets[0]?' Pocket width: '+Math.round(model.pockets[0].width)+' mm.':'';
  partMessage.textContent=model.pockets?.length||model.strapAnchors?.length
    ? 'Drag a pocket or strap. Straps snap to seams.'+pocketSize
    : 'Increase the pocket or strap count to add a part.';
}
function moveBagPart(key,x,y){
  const [type,index]=key.split(':');
  const layout=partLayout();
  if(type==='pockets'){
    layout.pockets[index]=[Math.max(0,Math.min(1,x/options.width)),Math.max(0,Math.min(1,y/options.height))];
  }else{
    const anchor=nearestSeam(placementModel.seamSections,x,y,Math.min(options.webbing,options.width*.10));
    if(!anchor)return;
    layout.straps[index]={edge:anchor.edge,station:anchor.station};
  }
  render();
}
function queuePartMove(event){
  const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(partEditor.getScreenCTM().inverse());
  partDrag.target=[point.x+partDrag.dx,point.y+partDrag.dy];
  if(partFrame==null)partFrame=requestAnimationFrame(()=>{
    partFrame=null;
    if(partDrag)moveBagPart(partDrag.key,...partDrag.target);
  });
}
partEditor.addEventListener('pointerdown',event=>{
  const handle=event.target.closest('[data-part]');
  if(!handle||event.button!==0||partDrag)return;
  event.preventDefault();
  const [type,index]=handle.dataset.part.split(':');
  const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(partEditor.getScreenCTM().inverse());
  const center=type==='pockets'?placementModel.pockets.find(p=>p.index===Number(index)):null;
  const [x,y]=center?[center.x+center.width/2,center.y+center.height/2]:
    placementModel.strapAnchors.find(p=>p.index===Number(index)).point;
  partDrag={id:event.pointerId,key:handle.dataset.part,dx:x-point.x,dy:y-point.y};
  partEditor.setPointerCapture(event.pointerId);
});
partEditor.addEventListener('pointermove',event=>{
  if(partDrag?.id===event.pointerId)queuePartMove(event);
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])partEditor.addEventListener(type,event=>{
  if(partDrag?.id!==event.pointerId)return;
  if(partFrame!=null){cancelAnimationFrame(partFrame);partFrame=null;}
  const {key,target}=partDrag;
  partDrag=null;
  if(target){
    moveBagPart(key,...target);
    saveDraft({target:partEditor});
  }
});
partEditor.addEventListener('keydown',event=>{
  const key=event.target.dataset.part;
  const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
  if(!key||!step)return;
  const [type,index]=key.split(':');
  const pocket=type==='pockets'?placementModel.pockets.find(p=>p.index===Number(index)):null;
  const [x,y]=pocket?[pocket.x+pocket.width/2,pocket.y+pocket.height/2]:
    placementModel.strapAnchors.find(p=>p.index===Number(index)).point;
  event.preventDefault();
  const distance=event.shiftKey?15:5;
  moveBagPart(key,x+step[0]*distance,y+step[1]*distance);
  saveDraft({target:partEditor});
});
partDetails.addEventListener('toggle',()=>{if(partDetails.open&&placementModel)drawPartEditor(placementModel);});
document.querySelector('#reset-part-placement').onclick=()=>{
  delete partLayouts[placementKey()];
  render();
  saveDraft({target:partEditor});
};
function syncPocketWidthLimit(style=form.elements.style.value){
  const field=form.elements.pocketWidth;
  const single=Number(form.elements.pockets.value)===1;
  field.max=single?({frame:300,backpack:125,burrito:100}[style]??145):100;
  if(Number(field.value)>Number(field.max))field.value=field.max;
  const slider=sliders.get(field);
  if(slider)slider.max=field.max;
}
function render(sliding=false){
  syncPocketWidthLimit();
  const isPack=form.elements.style.value==='backpack';
  const style=form.elements.packStyle.value;
  packFields.hidden=!isPack;
  for(const field of packFields.elements)field.disabled=!isPack;
  for(const field of packFields.querySelectorAll('[data-pack-style]')){
    const target=field.dataset.packStyle;
    field.hidden=target==='shoulder'?false:target!==style;
    if(target==='shoulder')field.firstChild.textContent=style==='messenger'?'Cross-chest stabilizer':'Sternum strap';
    field.querySelector('input,select').disabled=!isPack||field.hidden;
  }
  form.elements.closure.disabled=isPack&&style!=='traditional';
  form.elements.closure.closest('label').hidden=form.elements.closure.disabled;
  const access=form.elements.access;
  access.disabled=['burrito','frame'].includes(form.elements.style.value)||(isPack&&style!=='traditional');
  access.closest('label').hidden=access.disabled;
  const topButton=document.querySelector('#orbit-open-top');
  const bagStyle=form.elements.style.value;
  const hasZipper=form.elements.closure.value==='zip'&&(!isPack||style==='traditional');
  topButton.hidden=!hasZipper&&(['burrito','frame'].includes(bagStyle)||(!access.disabled&&access.value!=='top'));
  const openLabel=hasZipper?'Open or close zipper':'Open top';
  topButton.setAttribute('aria-label',openLabel);
  topButton.title=openLabel;
  if(topButton.hidden&&topButton.getAttribute('aria-pressed')==='true'){
    topButton.setAttribute('aria-pressed','false');
    orbit.openTop(false);
  }
  for(const label of form.querySelectorAll('[data-backpack-fit]')){
    label.hidden=!isPack||style==='messenger';
    label.querySelector('input').disabled=label.hidden;
  }
  const shield=form.elements.zipShield;
  shield.disabled=isPack||form.elements.closure.value!=='zip'||form.elements.style.value==='burrito';
  shield.closest('label').hidden=shield.disabled;
  const frameMount=['frame','top'].includes(form.elements.style.value);
  for(const label of form.querySelectorAll('[data-frame-fit]')){
    label.hidden=label.dataset.frameFit!==form.elements.style.value;
    label.querySelector('input,select').disabled=label.hidden;
  }
  palette.closest('label').hidden=form.elements.material.value!=='cordura';
  palette.value=Object.values(corduraColors).includes(form.elements.color.value)?form.elements.color.value:'';
  const straps=form.elements.straps;
  straps.disabled=isPack||frameMount||form.elements.style.value==='bar';
  straps.closest('label').hidden=straps.disabled;
  for(const label of form.querySelectorAll('[data-frame-mount]')){
    label.hidden=!frameMount;
    label.querySelector('input,select').disabled=!frameMount;
  }
  form.elements.connector.closest('label').hidden=frameMount;
  form.elements.connector.disabled=frameMount;
  packWorkshop.hidden=!isPack;
  document.querySelector('#general-assembly').hidden=isPack;
  const isFrame=form.elements.style.value==='frame';
  const custom=isFrame&&profileMode.value==='custom';
  customCarousel.setAttribute('aria-pressed',String(custom));
  document.querySelector('#custom-profile-tools').hidden=!isFrame;
  document.querySelector('#custom-profile-editor').hidden=!custom;
  const depthField=form.elements.depth;
  depthField.labels[0].firstChild.textContent=custom?'Extrusion depth ':'Depth ';
  sliders.get(depthField).setAttribute('aria-label',custom?'Extrusion depth in millimeters':'Depth in millimeters');
  profileMode.disabled=!isFrame;
  if(custom){
    customCorners??=starterCorners();
    drawProfileEditor();
  }
  for(const field of form.querySelectorAll('[data-frame-shape]'))field.hidden=!isFrame||custom;
  for(const label of form.querySelectorAll('[data-pocket-sizing]')){
    const hidden=!Number(form.elements.pockets.value)||(label.hasAttribute('data-pack-pocket-position')&&!isPack)||(label.hasAttribute('data-pocket-depth')&&form.elements.style.value==='burrito');
    label.hidden=hidden;
    label.querySelector('input').disabled=hidden;
  }
  for(const [number,slider] of sliders){
    slider.value=number.value;
    slider.hidden=number.disabled||number.closest('label').hidden;
    slider.setAttribute('aria-valuetext',number.value+' '+(number.closest('label').querySelector('span')?.textContent??''));
  }
  saveAndMount.disabled=!form.checkValidity();
  if(saveAndMount.disabled){
    packPlan=undefined;
    artworkPieces=[];
    refreshArtwork();
    document.querySelector('#download-pack-plan').disabled=true;
    packing=undefined;
    homePieces=[];
    updateHomePrint();
    printWorkshop.disabled=true;
    document.querySelector('.workshop-heading').hidden=true;
    updateSheets();
    status.textContent='Enter sizes within the ranges shown by the fields.';
    return;
  }
  options=Object.fromEntries(new FormData(form));
  for(const name of numeric)if(name in options)options[name]=Number(options[name]);
  if(frameMount||options.style==='bar')options.straps=options.style==='frame'?Number(options.mountCount):2;
  let panelOutline=fittedOutline;
  if(custom&&!fittedOutline){
    const xs=customCorners.map(([x])=>x),left=Math.min(...xs),span=Math.max(...xs)-left;
    const height=Math.max(...customCorners.map(([,y])=>y));
    panelOutline=customCorners.map(([x,y])=>[(x-left)*options.width/span,y*options.height/height]);
  }
  partDetails.hidden=options.style==='burrito';
  const model=makePattern({...options,partLayout:partDetails.hidden?undefined:partLayout(),
    fittedOutline:panelOutline,cornerCurves:fittedOutline?fittedCurves:custom?cornerCurves:undefined});
  // Nest cut sheets and save once on release. Geometry still follows every input.
  if(sliding===true){
    orbit.update(model,{...options,artworkURL:artworkByStyle.get(options.style)?.url},options.color,true);
    return;
  }
  placementModel=model;
  if(partDetails.open&&!partDetails.hidden)drawPartEditor(model);
  drawBagOutline(model,options);
  artworkPieces=model.pieces.filter(piece=>/(?:Left side|Right side|end cap|Barrel wrap|Pack outer panel)/i.test(piece.label));
  refreshArtwork();
  model.pieces.forEach((piece,index)=>{piece.id='P'+String(index+1).padStart(2,'0');});
  homePieces=model.pieces;
  updateHomePrint();
  packing=nest(model.pieces,options.bedWidth,options.bedHeight);
  document.querySelector('.workshop-heading').hidden=false;
  printWorkshop.disabled=Boolean(packing.oversize.length||!packing.sheets.length);
  document.querySelector('#build-title').textContent=model.packName??styles[options.style].name;
  document.querySelector('#build-caption').textContent=fittedOutline&&options.style==='frame'
    ? 'Fitted to your Studio frame. Check the paper mock-up on the bike before cutting fabric.'
    : custom?'Custom panel outline. Check the paper mock-up before cutting fabric.':'From flat fabric to the bag you wished existed. Start with a paper mock-up.';
  document.querySelector('#piece-count').textContent=model.pieces.length;
  document.querySelector('#sheet-count').textContent=packing.sheets.length;
  document.querySelector('#seam-size').textContent=options.seam+' mm';
  const {width,height,depth}=options;
  document.querySelector('#finished-size').textContent=width+' × '+height+' × '+depth+' mm';
  const collar=model.collar??0;
  preview.setAttribute('viewBox',[-24,-30-collar,width+48,height+58+collar].join(' '));
  const burrito=options.style==='burrito';
  const side=document.createElementNS('http://www.w3.org/2000/svg',burrito?'rect':'polygon');
  if(burrito){
    side.setAttribute('width',width);
    side.setAttribute('height',height);
    side.setAttribute('rx',Math.min(height*.42,width*.18));
  }else side.setAttribute('points',model.side.map(point=>point.join(',')).join(' '));
  side.setAttribute('fill',options.color);
  orbit.update(model,{...options,artworkURL:artworkByStyle.get(options.style)?.url},options.color);
  side.setAttribute('stroke','#203750');
  side.setAttribute('stroke-width','2');
  preview.replaceChildren(side);
  const annotate=(tag,attributes,text)=>{
    const element=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attributes))element.setAttribute(key,value);
    if(text)element.textContent=text;
    preview.append(element);
  };
  const baseline=height+12,labelSize=Math.max(8,Math.min(16,width*.035));
  annotate('path',{d:`M0 ${baseline-5}v10m0 -5H${width}m0 -5v10 M-12 0h8m-4 0V${height}m-4 0h8`,
    fill:'none',stroke:'#264766','stroke-width':1});
  annotate('text',{x:width/2,y:baseline+labelSize+3,'font-size':labelSize,'text-anchor':'middle',fill:'#173553'},width+' mm');
  annotate('text',{x:-12,y:height/2,'font-size':labelSize,'text-anchor':'middle',
    transform:`rotate(-90 -12 ${height/2})`,fill:'#173553'},height+' mm');
  if(isPack){
    const detail=(tag,values)=>{
      const element=document.createElementNS(preview.namespaceURI,tag);
      for(const [name,value] of Object.entries(values))element.setAttribute(name,value);
      preview.append(element);
    };
    const stroke='#d0baff';
    if(collar){
      detail('rect',{x:0,y:-collar,width,height:collar,fill:side.getAttribute('fill'),stroke});
      detail('path',{d:`M0,${-collar+18} H${width} M0,${-collar+45} H${width}`,fill:'none',stroke,'stroke-dasharray':'5 4'});
    }
    for(const p of model.pockets)detail('rect',{x:p.x,y:p.y,width:p.width,height:p.height,rx:3,fill:'none',stroke});
    if(style==='messenger'){
      const flap=Math.min(height*.88,Number(options.packFlap));
      detail('path',{d:`M ${width*.04},0 H ${width*.96} V ${flap*.86} L ${width*.87},${flap} H ${width*.13} L ${width*.04},${flap*.86} Z`,fill:side.getAttribute('fill'),stroke});
    }
  }
  for(const mark of (['burrito','backpack'].includes(options.style)?[]:model.pieces[0].marks)){
    const line=document.createElementNS(preview.namespaceURI,'line');
    for(const [name,value] of Object.entries({x1:mark[0][0],y1:mark[0][1]-18,x2:mark[1][0],y2:mark[1][1]}))line.setAttribute(name,value);
    line.setAttribute('stroke','#e1b47f');
    line.setAttribute('stroke-width','2');
    preview.append(line);
  }
  list(cutList,model.pieces.map(p=>p.id+' · '+p.label+' · '+p.material+' · '+Math.ceil(p.width)+' × '+Math.ceil(p.height)+' mm'));
  list(hardware,model.hardware??[
    options.closure==='zip'?model.copies+' × main zipper · '+Math.round(model.zipLength)+' mm each. Add tape at both ends.':model.copies+' snap set'+(model.copies===1?'':'s')+' for the main closure',
    ...(options.pockets&&options.pocketClosure==='snap'?[options.pockets*model.copies+' pocket snap sets']:[]),
    ...(options.pockets&&options.pocketClosure==='zip'?[options.pockets*model.copies+' pocket zippers · '+Math.round(model.pocketZip)+' mm opening each']:[]),
    ...(options.straps?[options.straps*model.copies+' × '+(frameMount?form.elements.mountType.selectedOptions[0].textContent:options.connector+' connectors'),model.webbingTotal+' mm of '+options.webbing+' mm webbing']:[]),
    ...(model.stabilizerStations?.length?[model.stabilizerStations.length+' × stabilizer straps · 120 mm webbing each']:[]),
    ...(options.padding?[options.padding+' mm padding foam']:[])
  ]);
  if(isPack){
    document.querySelector('#pack-workshop-title').textContent=model.packName+' build plan';
    const materials=Object.entries(model.materialArea).map(([name,area])=>name+' · '+area.toFixed(3)+' m² of cut pieces');
    list(document.querySelector('#pack-materials'),[...materials,'Allow extra yardage for nesting, directional fabric and test pieces.']);
    list(document.querySelector('#pack-assembly'),model.steps);
    packPlan=[model.packName,width+' × '+height+' × '+depth+' mm body · '+options.seam+' mm seam allowance',
      ...(model.collar?['Extended roll collar · '+model.collar+' mm']:[]),
      '', 'MATERIAL BREAKDOWN',...materials,'', 'CUT LIST',
      ...model.pieces.map(p=>p.label+' · '+p.material+' · '+Math.ceil(p.width)+' × '+Math.ceil(p.height)+' mm'),
      '', 'HARDWARE',...model.hardware,'','ASSEMBLY ORDER',...model.steps.map((step,i)=>(i+1)+'. '+step)].join('\n');
    document.querySelector('#download-pack-plan').disabled=false;
  }
  status.textContent=packing.oversize.length
    ? 'Increase the laser bed or resize the bag. These pieces do not fit: '+packing.oversize.join(', ')+'.'
    : packing.sheets.length+' sheet'+(packing.sheets.length===1?'':'s')+' · 1:1 scale · 8 mm spacing'+(custom?' · Custom panel outline':fittedOutline?' · Fitted to Studio frame':'');
  updateSheets();
}
function exportSheet(index,showMarks){
  if(!packing||packing.oversize.length)return;
  const sheet=packing.sheets[index];
  if(!sheet)return;
  const svg=svgSheet(sheet,options.bedWidth,options.bedHeight,showMarks);
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='locklug-'+options.style+'-'+sheet.material.toLowerCase()+'-'+(index+1)+(showMarks?'-reference':'-cut')+'.svg';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function updatePattern(event){
  const name=event.target.name;
  if(name==='style'||name==='packStyle')resetDimensions();
  if(name==='placement')form.elements.topOffset.value=event.target.value==='handlebars'?100:0;
  if(name==='material')form.elements.color.value=bagFabrics[event.target.value].color;
  if(['style','width','height','frameNose','frameLow','profileMode'].includes(name))fittedOutline=undefined;
  render();
}
form.addEventListener('input',updatePattern);
const stylePicker=document.querySelector('#bag-style-picker');
stylePicker.addEventListener('input',updatePattern);
const frameRadio=stylePicker.querySelector('input[value="frame"]');
frameRadio.addEventListener('click',()=>{
  if(profileMode.value!=='custom')return;
  profileMode.value='standard';
  render();
  saveDraft({target:profileMode});
});
customCarousel.onclick=()=>{
  if(!frameRadio.checked){
    frameRadio.checked=true;
    resetDimensions();
  }
  profileMode.value='custom';
  render();
  profileEditor.querySelector('[aria-pressed="true"]')?.focus();
  saveDraft({target:profileMode});
};
stylePicker.style.setProperty('--bag-thumbnail-accent','rgb(180 120 210)');
for(const tile of stylePicker.querySelectorAll('label, #carousel-custom-shape')){
  const style=tile.querySelector('input')?.value??'frame';
  const svg=tile.querySelector('svg');
  const preset={...styles[style],style,packStyle:'traditional',material:'cordura',seam:10,
    closure:'zip',pockets:0,straps:0};
  if(tile===customCarousel)preset.fittedOutline=[[0,0],[330,0],[385,110],[320,190],[95,190],[0,125]];
  svg.setAttribute('viewBox','40 20 620 314');
  createBagOrbit(svg,{thumbnail:true,brandedThumbnail:true,id:'picker-'+(tile.id||style)})
    .update(makePattern(preset),preset,'#686a6b');
}
form.addEventListener('submit',event=>event.preventDefault());
document.querySelector('#download-pack-plan').onclick=()=>{
  if(!packPlan)return;
  const url=URL.createObjectURL(new Blob([packPlan],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;link.download='locklug-'+options.packStyle+'-build-plan.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
const shareBagDesign=document.querySelector('#share-bag-design');
shareBagDesign.addEventListener('click',event=>{
  if(!form.reportValidity()){
    event.preventDefault();
    return;
  }
  const query=new URLSearchParams(new FormData(form));
  query.delete('mirrorArtwork');
  query.set('catalog','1');
  query.set('shared','1');
  if(fittedOutline&&options.style==='frame'){
    query.set('fit',JSON.stringify(fittedOutline));
    if(fittedCurves)query.set('fitCurves',JSON.stringify(fittedCurves));
  }else if(options.style==='frame'&&profileMode.value==='custom'&&validCorners(customCorners)){
    query.set('customCorners',JSON.stringify(customCorners));
    query.set('cornerCurves',JSON.stringify(cornerCurves));
  }
  const layout=partLayout();
  if(Object.keys(layout.pockets).length||Object.keys(layout.straps).length){
    query.set('partPlacement',JSON.stringify(layout));
  }
  shareBagDesign.hash=new URLSearchParams({design:query.toString()}).toString();
});

function restorePartLayout(layout){
  const result={pockets:{},straps:{}};
  for(const [index,p] of Object.entries(layout?.pockets??{})){
    if(/^\d$/.test(index)&&Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1))result.pockets[index]=p;
  }
  for(const [index,p] of Object.entries(layout?.straps??{})){
    if(/^\d$/.test(index)&&p&&Number.isInteger(p.edge)&&p.edge>=0&&Number.isFinite(p.station)&&p.station>=0&&p.station<=1)result.straps[index]=p;
  }
  return result;
}

const fromStudio=new URLSearchParams(location.search);
const draftInput=new URLSearchParams(fromStudio);
draftInput.delete('v');
draftInput.sort();
const draftKey='locklug-advanced-bag-v1:'+draftInput.toString();
const saveStatus=document.querySelector('#bag-save-status');
const savedFields=[...form.elements].filter(control=>control.name&&['number','select-one','color'].includes(control.type));
function saveDraft(event){
  if(event.target.type==='range'||!form.checkValidity())return;
  const fields=Object.fromEntries(savedFields.filter(control=>control.validity.valid)
    .map(control=>[control.name,control.value]));
  try{
    localStorage.setItem(draftKey,JSON.stringify({
      style:form.elements.style.value,fields,hasFit:Boolean(fittedOutline),customCorners,cornerCurves,paper:homePaper.value,
      artwork:[...artworkByStyle],mirrorArtwork:form.elements.mirrorArtwork.checked,partLayouts
    }));
    saveStatus.textContent='Saved on this device.';
  }catch{
    saveStatus.textContent='Automatic saving is unavailable on this device.';
  }
}
function restoreDraft(){
  try{
    const draft=JSON.parse(localStorage.getItem(draftKey));
    if(!draft||!Object.hasOwn(styles,draft.style))return;
    if(fromStudio.has('catalog')&&(draft.style!==fromStudio.get('style')||
      (fromStudio.has('packStyle')&&draft.fields?.packStyle!==fromStudio.get('packStyle'))))return;
    for(const [key,layout] of Object.entries(draft.partLayouts??{})){
      if(!/^[a-z-]+$/.test(key)||!layout)continue;
      partLayouts[key]=restorePartLayout(layout);
    }
    form.elements.style.value=draft.style;
    for(const control of savedFields){
      if(control.name==='pocketWidth')syncPocketWidthLimit(draft.style);
      const value=draft.fields?.[control.name];
      if(typeof value!=='string')continue;
      const allowed=control.type==='color'?/^#[a-f\d]{6}$/i.test(value):control.type==='select-one'?[...control.options].some(option=>option.value===value):
        value!==''&&Number.isFinite(Number(value))&&Number(value)>=Number(control.min)&&Number(value)<=Number(control.max);
      if(allowed)control.value=value;
    }
    for(const [style,art] of Array.isArray(draft.artwork)?draft.artwork:[]){
      if(Object.hasOwn(styles,style)&&validArtwork(art))artworkByStyle.set(style,art);
    }
    if(typeof draft.mirrorArtwork==='boolean')form.elements.mirrorArtwork.checked=draft.mirrorArtwork;
    if(!draft.hasFit||draft.style!=='frame')fittedOutline=undefined;
    if(validCorners(draft.customCorners)){
      customCorners=draft.customCorners;
      cornerCurves=restoreCornerCurves(draft.cornerCurves);
      if(customCorners.length<=6)profileSides.value=String(customCorners.length);
    }
    if(['letter','a4'].includes(draft.paper))homePaper.value=draft.paper;
    saveStatus.textContent='Saved draft restored.';
  }catch{}
}

if(Object.hasOwn(packStyles,fromStudio.get('packStyle')))form.elements.packStyle.value=fromStudio.get('packStyle');
if(Object.hasOwn(styles,fromStudio.get('style')))form.elements.style.value=fromStudio.get('style');
resetDimensions();
for(const key of ['width','height','depth']){
  const control=form.elements[key];
  if(!fromStudio.has(key))continue;
  const value=Number(fromStudio.get(key));
  if(Number.isFinite(value)&&value>=Number(control.min)&&value<=Number(control.max))control.value=value;
}
for(const key of ['material','closure','pocketClosure','connector','padding','packLining','packSleeve','packSidePockets','packBase','packSternum','mountType','placement','mountCount','zipShield','stabilizers','access']){
  const field=form.elements[key];
  if([...field.options].some(option=>option.value===fromStudio.get(key)))field.value=fromStudio.get(key);
}
for(const key of ['pockets','webbing','strapLength','seam','fillLevel','packCollar','packFlap','mountRear','mountFront','rearInset','topOffset']){
  const field=form.elements[key];
  if(!fromStudio.has(key))continue;
  const value=Number(fromStudio.get(key));
  if(Number.isInteger(value)&&value>=Number(field.min)&&value<=Number(field.max))field.value=value;
}
try{
  const points=JSON.parse(fromStudio.get('customCorners'));
  if(validCorners(points)){
    customCorners=points;
    cornerCurves=restoreCornerCurves(JSON.parse(fromStudio.get('cornerCurves')??'null'));
    profileSides.value=String(points.length);
    profileMode.value='custom';
  }
}catch{}
const suppliedColor=fromStudio.get('color');
if(/^#[a-f\d]{6}$/i.test(suppliedColor??''))form.elements.color.value=suppliedColor;
if(fromStudio.has('shared')||fromStudio.has('design')){
  syncPocketWidthLimit();
  for(const control of savedFields){
    if(control.name==='profileMode')continue;
    const value=fromStudio.get(control.name);
    if(value===null)continue;
    if(control.type==='select-one'&&[...control.options].some(option=>option.value===value))control.value=value;
    if(control.type==='number'&&value!==''&&Number.isFinite(Number(value))&&
      Number(value)>=Number(control.min)&&Number(value)<=Number(control.max))control.value=value;
  }
  try{
    partLayouts[placementKey()]=restorePartLayout(JSON.parse(fromStudio.get('partPlacement')));
  }catch{}
}
let incomingArtwork;
try{
  const handoff=JSON.parse(sessionStorage.getItem('locklug-bag-editor-artwork'));
  if(handoff&&Object.hasOwn(styles,handoff.style)&&validArtwork(handoff.art)){
    if(handoff.art)incomingArtwork=handoff;
  }
  sessionStorage.removeItem('locklug-bag-editor-artwork');
}catch{}
restoreDraft();
if(incomingArtwork){
  artworkByStyle.set(incomingArtwork.style,incomingArtwork.art);
  if(typeof incomingArtwork.mirror==='boolean')form.elements.mirrorArtwork.checked=incomingArtwork.mirror;
}
const editingShape=fromStudio.get('edit-shape')==='1';
if(editingShape){
  if(form.elements.style.value!=='frame'){
    form.elements.style.value='frame';
    resetDimensions();
  }
  profileMode.value='custom';
}
render();
const styleTrack=stylePicker.querySelector('.bag-style-track');
const activeStyle=styleTrack.querySelector('[aria-pressed="true"]')??styleTrack.querySelector('label:has(:checked)');
if(activeStyle&&styleTrack.scrollWidth>styleTrack.clientWidth){
  styleTrack.scrollLeft=activeStyle.getBoundingClientRect().left-styleTrack.getBoundingClientRect().left-4;
}
if(editingShape)profileEditor.querySelector('[aria-pressed="true"]')?.focus();
form.addEventListener('input',saveDraft);
stylePicker.addEventListener('input',saveDraft);
homePaper.addEventListener('change',saveDraft);
saveAndMount.onclick=event=>{
  if(!form.reportValidity())return;
  saveDraft(event);
  const bag={...options,mirrorArtwork:form.elements.mirrorArtwork.checked};
  if(bag.style==='frame'){
    const guide=fromStudio.get('rearGuide'),angle=Number(fromStudio.get('rearAngle'));
    const position=Number(fromStudio.get('frameOffset'));
    if(Number.isFinite(position)&&position>=0&&position<=100)bag.frameOffset=position;
    if(['seat','stay','manual'].includes(guide))bag.rearGuide=guide;
    if(Number.isFinite(angle)&&angle>=-65&&angle<=65)bag.rearAngle=angle;
  }
  if(artworkByStyle.has(bag.style))bag.artwork=artworkByStyle.get(bag.style);
  if(bag.style==='frame'&&profileMode.value==='custom'){
    bag.customCorners=customCorners;
    bag.cornerCurves=cornerCurves;
  }
  try{
    sessionStorage.setItem('locklug-advanced-mount',JSON.stringify(bag));
    const url=new URL('../',location.href);
    url.searchParams.set('mount-bag','1');
    location.assign(url);
  }catch{
    saveStatus.textContent='Could not send this bag to Studio. Check that browser storage is available.';
  }
};

