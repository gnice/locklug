import {styles,makePattern,nest,svgSheet} from './pattern.mjs';

const form=document.querySelector('#bag-controls'), picker=document.querySelector('#sheet');
const preview=document.querySelector('#bag-preview'), layout=document.querySelector('#pattern-preview');
const cutList=document.querySelector('#cut-list'), hardware=document.querySelector('#hardware');
const download=document.querySelector('#download'), reference=document.querySelector('#reference');
const status=document.querySelector('#pattern-status');
const numeric=['width','height','depth','frameNose','frameLow','seam','pockets','padding','straps','webbing','strapLength','bedWidth','bedHeight'];
let options, packing;
let fittedOutline;
try{
  const points=JSON.parse(new URLSearchParams(location.search).get('fit'));
  if(Array.isArray(points)&&points.length>=3&&points.length<=6&&points.every(p=>
    Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=850&&p[1]>=-.001&&p[1]<=450
  )&&Math.abs(points[0][1])<.01&&Math.abs(points[1][1])<.01&&points.every(([x,y],i)=>{
    const [a,b]=points[(i+1)%points.length],[c,d]=points[(i+2)%points.length];
    return (a-x)*(d-b)-(b-y)*(c-a)>.001;
  }))fittedOutline=points;
}catch{}

function resetDimensions(){
  const style=styles[form.elements.style.value];
  for(const key of ['width','height','depth'])form.elements[key].value=style[key];
  form.elements.straps.disabled=style===styles.backpack;
  if(style===styles.backpack)form.elements.straps.value=2;
}
function list(node,values){
  node.replaceChildren(...values.map(value=>{
    const item=document.createElement('li');
    item.textContent=value;
    return item;
  }));
}
function updateSheet(){
  const sheet=packing?.sheets[Number(picker.value)];
  const canExport=Boolean(sheet&&!packing.oversize.length);
  download.disabled=reference.disabled=!canExport;
  layout.replaceChildren();
  if(!sheet)return;
  const markup=svgSheet(sheet,options.bedWidth,options.bedHeight,true);
  const node=new DOMParser().parseFromString(markup,'image/svg+xml').documentElement;
  node.setAttribute('role','img');
  node.setAttribute('aria-label',sheet.material+' sheet cutting layout');
  layout.append(document.importNode(node,true));
}
function render(){
  if(!form.checkValidity()){
    packing=undefined;
    updateSheet();
    status.textContent='Enter sizes within the ranges shown by the fields.';
    return;
  }
  options=Object.fromEntries(new FormData(form));
  for(const name of numeric)options[name]=Number(options[name]);
  for(const field of form.querySelectorAll('[data-frame-shape]'))field.hidden=options.style!=='frame';
  if(options.style==='backpack')options.straps=2;
  const model=makePattern({...options,fittedOutline});
  const previous=picker.value;
  packing=nest(model.pieces,options.bedWidth,options.bedHeight);
  picker.replaceChildren(...packing.sheets.map(({material},i)=>new Option((i+1)+' · '+material,i)));
  if([...picker.options].some(option=>option.value===previous))picker.value=previous;
  const {width,height,depth}=options;
  document.querySelector('#finished-size').textContent=width+' × '+height+' × '+depth+' mm';
  preview.setAttribute('viewBox',[-24,-30,width+48,height+58].join(' '));
  const burrito=options.style==='burrito';
  const side=document.createElementNS('http://www.w3.org/2000/svg',burrito?'rect':'polygon');
  if(burrito){
    side.setAttribute('width',width);
    side.setAttribute('height',height);
    side.setAttribute('rx',Math.min(height*.42,width*.18));
  }else side.setAttribute('points',model.side.map(point=>point.join(',')).join(' '));
  side.setAttribute('fill',/^#[a-f\d]{6}$/i.test(fromStudio.get('color')??'')?fromStudio.get('color'):'#414537');
  side.setAttribute('stroke','#d0baff');
  side.setAttribute('stroke-width','2');
  preview.replaceChildren(side);
  for(const mark of (['burrito','backpack'].includes(options.style)?[]:model.pieces[0].marks)){
    const line=document.createElementNS(preview.namespaceURI,'line');
    for(const [name,value] of Object.entries({x1:mark[0][0],y1:mark[0][1]-18,x2:mark[1][0],y2:mark[1][1]}))line.setAttribute(name,value);
    line.setAttribute('stroke','#e1b47f');
    line.setAttribute('stroke-width','2');
    preview.append(line);
  }
  list(cutList,model.pieces.map(p=>p.label+' · '+p.material+' · '+Math.ceil(p.width)+' × '+Math.ceil(p.height)+' mm'));
  list(hardware,[
    options.closure==='zip'?model.copies+' × main zipper · '+Math.round(model.zipLength)+' mm each. Add tape at both ends.':model.copies+' snap set'+(model.copies===1?'':'s')+' for the main closure',
    ...(options.pockets&&options.pocketClosure==='snap'?[options.pockets*model.copies+' pocket snap sets']:[]),
    ...(options.pockets&&options.pocketClosure==='zip'?[options.pockets*model.copies+' pocket zippers · '+Math.round(model.pocketZip)+' mm opening each']:[]),
    ...(options.straps?[options.straps*model.copies+' × '+options.connector+' connectors',model.webbingTotal+' mm of '+options.webbing+' mm webbing']:[]),
    ...(options.padding?[options.padding+' mm padding foam']:[])
  ]);
  status.textContent=packing.oversize.length
    ? 'Increase the laser bed or resize the bag. These pieces do not fit: '+packing.oversize.join(', ')+'.'
    : packing.sheets.length+' sheet'+(packing.sheets.length===1?'':'s')+' · 1:1 scale · 8 mm spacing'+(fittedOutline?' · Fitted to Studio frame':'');
  updateSheet();
}
function exportSheet(showMarks){
  if(!packing||packing.oversize.length)return;
  const sheet=packing.sheets[Number(picker.value)];
  if(!sheet)return;
  const svg=svgSheet(sheet,options.bedWidth,options.bedHeight,showMarks);
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='locklug-'+options.style+'-'+sheet.material.toLowerCase()+'-'+(Number(picker.value)+1)+(showMarks?'-reference':'-cut')+'.svg';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
form.addEventListener('input',event=>{
  const name=event.target.name;
  if(name==='style')resetDimensions();
  if(['style','width','height','frameNose','frameLow'].includes(name))fittedOutline=undefined;
  render();
});
form.addEventListener('submit',event=>event.preventDefault());
picker.addEventListener('change',updateSheet);
download.addEventListener('click',()=>exportSheet(false));
reference.addEventListener('click',()=>exportSheet(true));
const fromStudio=new URLSearchParams(location.search);
if(Object.hasOwn(styles,fromStudio.get('style')))form.elements.style.value=fromStudio.get('style');
resetDimensions();
for(const key of ['width','height','depth']){
  const control=form.elements[key];
  if(!fromStudio.has(key))continue;
  const value=Number(fromStudio.get(key));
  if(Number.isFinite(value)&&value>=Number(control.min)&&value<=Number(control.max))control.value=value;
}
for(const key of ['closure','pocketClosure','connector','padding']){
  const field=form.elements[key];
  if([...field.options].some(option=>option.value===fromStudio.get(key)))field.value=fromStudio.get(key);
}
for(const key of ['pockets','webbing','strapLength','seam']){
  const field=form.elements[key];
  if(!fromStudio.has(key))continue;
  const value=Number(fromStudio.get(key));
  if(Number.isInteger(value)&&value>=Number(field.min)&&value<=Number(field.max))field.value=value;
}
render();
