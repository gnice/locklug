import {styles,makePattern,nest,svgSheet} from './pattern.mjs';

const form=document.querySelector('#bag-controls'), picker=document.querySelector('#sheet');
const preview=document.querySelector('#bag-preview'), layout=document.querySelector('#pattern-preview');
const cutList=document.querySelector('#cut-list'), hardware=document.querySelector('#hardware');
const download=document.querySelector('#download'), reference=document.querySelector('#reference');
const status=document.querySelector('#pattern-status');
const numeric=['width','height','depth','frameNose','frameLow','seam','pockets','padding','straps','webbing','strapLength','bedWidth','bedHeight'];
let options, packing;

function resetDimensions(){
  const style=styles[form.elements.style.value];
  for(const key of ['width','height','depth'])form.elements[key].value=style[key];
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
  const model=makePattern(options);
  const previous=picker.value;
  packing=nest(model.pieces,options.bedWidth,options.bedHeight);
  picker.replaceChildren(...packing.sheets.map(({material},i)=>new Option((i+1)+' · '+material,i)));
  if([...picker.options].some(option=>option.value===previous))picker.value=previous;
  const {width,height,depth}=options;
  document.querySelector('#finished-size').textContent=width+' × '+height+' × '+depth+' mm';
  preview.setAttribute('viewBox',[-24,-30,width+48,height+58].join(' '));
  const side=document.createElementNS('http://www.w3.org/2000/svg','polygon');
  side.setAttribute('points',model.side.map(point=>point.join(',')).join(' '));
  side.setAttribute('fill',/^#[a-f\d]{6}$/i.test(fromStudio.get('color')??'')?fromStudio.get('color'):'#414537');
  side.setAttribute('stroke','#d0baff');
  side.setAttribute('stroke-width','2');
  preview.replaceChildren(side);
  for(const mark of model.pieces[0].marks){
    const line=document.createElementNS(preview.namespaceURI,'line');
    for(const [name,value] of Object.entries({x1:mark[0][0],y1:mark[0][1]-18,x2:mark[1][0],y2:mark[1][1]}))line.setAttribute(name,value);
    line.setAttribute('stroke','#e1b47f');
    line.setAttribute('stroke-width','2');
    preview.append(line);
  }
  list(cutList,model.pieces.map(p=>p.label+' · '+p.material+' · '+Math.ceil(p.width)+' × '+Math.ceil(p.height)+' mm'));
  list(hardware,[
    options.closure==='zip'?'Main zipper opening · '+Math.round(model.zipLength)+' mm. Add tape at both ends.':'1 snap set for the main flap',
    ...(options.pockets&&options.pocketClosure==='snap'?[options.pockets+' pocket snap sets']:[]),
    ...(options.pockets&&options.pocketClosure==='zip'?[options.pockets+' pocket zippers · '+Math.round(model.pocketZip)+' mm opening each']:[]),
    ...(options.straps?[options.straps+' × '+options.connector+' connectors',model.webbingTotal+' mm of '+options.webbing+' mm webbing']:[]),
    ...(options.padding?[options.padding+' mm padding foam']:[])
  ]);
  status.textContent=packing.oversize.length
    ? 'Increase the laser bed or resize the bag. These pieces do not fit: '+packing.oversize.join(', ')+'.'
    : packing.sheets.length+' sheet'+(packing.sheets.length===1?'':'s')+' · 1:1 scale · 8 mm spacing';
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
form.elements.style.addEventListener('change',()=>{resetDimensions();render();});
form.addEventListener('input',event=>{if(event.target!==form.elements.style)render();});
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
if(['zip','snap'].includes(fromStudio.get('closure')))form.elements.closure.value=fromStudio.get('closure');
render();
