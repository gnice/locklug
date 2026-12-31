// Personal bests are local to the browser, just like the course clocks.
export const cards=[
  ['tokyo','After Dark','Tokyo Alleycat','#ff3b69','Finish the solo relay'],
  ['gravel','Mud Club','Gnice Gravel','#d9f862','Finish all three sectors'],
  ['coast','Pacific Sun','Coast Ride','#ffab69','Finish a Coast event'],
  ['lift','Steeez','All locations','#59ebea','Land a 100 m wheelie'],
  ['clean','Unscathed','Tokyo / Gravel','#c6aaff','Finish either race with zero hits']
];
export function read(key,def=null){
  try{return JSON.parse(localStorage.getItem('ll-'+key))??def}catch{return def}
}
export function save(key,value){
  try{localStorage.setItem('ll-'+key,JSON.stringify(value));return true}catch{return false}
}
export function earned(route,p){
  const ids=[route];
  if(p.longest>=100)ids.push('lift');
  if(route!=='coast'&&p.hits===0)ids.push('clean');
  return ids;
}
export function unlock(id){
  if(read('spoke-'+id))return false;
  const serial=crypto.getRandomValues(new Uint32Array(1))[0].toString(16).toUpperCase().padStart(8,'0');
  if(!save('spoke-'+id,serial))return false;
  if(!read('equipped'))save('equipped',id);
  return true;
}
export function complete(route,p,target){
  const names=earned(route,p).filter(id=>unlock(id)||(id==='lift'&&p.newLift)).map(id=>cards.find(row=>row[0]===id)[1]);
  if(names.length){
    const line=document.createElement('p');
    line.textContent='Spoke cards earned · '+names.join(' / ');
    line.style.color='var(--mint,var(--lime))';
    target.append(line);
  }
}
// A single original print design for the web, the wheel and the paper card.
export function cardArt(id){
  const [,name,route,color]=cards.find(row=>row[0]===id);
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=960;
  const c=canvas.getContext('2d');
  c.fillStyle=color;c.fillRect(0,0,640,960);c.fillStyle=c.strokeStyle='#10111a';
  c.lineWidth=6;c.strokeRect(24,24,592,912);
  c.font='italic 1000 52px Arial';c.fillText('/// LOCKLUG',50,98);
  c.font='bold 25px monospace';c.fillText(route.toUpperCase(),52,143);
  c.save();c.beginPath();c.rect(46,181,548,487);c.clip();
  c.translate(320,425);
  const index=cards.findIndex(row=>row[0]===id);
  for(let i=0;i<26;i++){
    c.save();c.rotate(i*(.06+.024*index));
    if(index%2===0)c.strokeRect(-270+i*10,-270+i*10,540-i*20,540-i*20);
    else{c.beginPath();c.ellipse(0,0,299-i*10,136-i*4,0,0,Math.PI*2);c.stroke()}
    c.restore();
  }
  c.restore();c.font='italic 1000 88px Arial';c.fillText(name.toUpperCase(),44,792,540);
  c.fillRect(48,827,544,5);c.font='bold 27px monospace';c.fillText('ED. 01    /    '+(read('spoke-'+id)||'LOCKED'),51,896);
  return canvas;
}
export function mountCard(T,wheel,radius){
  const id=read('equipped');
  if(!cards.some(c=>c[0]===id)||!read('spoke-'+id))return;
  const map=new T.CanvasTexture(cardArt(id));map.colorSpace=T.SRGBColorSpace;
  const tag=new T.Mesh(new T.PlaneGeometry(60,90),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  tag.position.set(0,radius*.55,1);tag.rotation.z=.12;wheel.add(tag);
}
