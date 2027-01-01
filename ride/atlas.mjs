import {cards,read,save,cardArt} from './collection.mjs';
import {height} from './tokyo/relay.mjs?v=routes1';
import {surface} from './gravel/trail.mjs?v=ridge1';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const routes=[
 {id:'tokyo',region:'Tokyo, Japan   /   Midnight',city:'Tokyo',race:'Alleycat',name:'Tokyo',url:'./tokyo/',focus:1280,
  color:'#ff3864',facts:['900 m','3 bikes','3 districts'],go:'Start relay',profile:height,length:900,
  axis:['Lantern Row','Skyline Express'],path:'M1127 794 q-10 -40 40 -58 t18 -50 Q1143 646 1196 621 L1233 584 c30 -26 -33 -36 8 -56 s90 -12 44 -52 S1343 449 1330 410 Q1319 378 1354 366 C1500 311 1356 274 1535 216',labels:[[1127,794,'Lantern Row'],[1241,528,'Metro Line 02'],[1535,216,'Skyline Express']]},
 {id:'gravel',region:'Santa Cruz, CA   /   Sunrise',city:'Gnice',race:'Gravel',name:'Gravel',url:'./gravel/',focus:1320,
  color:'#deff64',facts:['1.2 km','10 jumps','Time trial'],go:'Start race',profile:surface,length:1200,
  axis:['Cathedral Grove','Sunset Ridge'],path:'M1075 765 C1170 680 1530 620 1320 502 C1095 428 1670 419 1520 351 C1471 331 1355 327 1459 300 S1302 269 1410 250',labels:[[1075,765,'Cathedral Grove'],[1410,250,'Sunset Ridge']]},
 {id:'coast',region:'Pacific Coast, CA   /   Sunset',city:'Coast',race:'Ride',name:'Coast',url:'./coast.html',focus:1160,
  color:'#ffab70',facts:['3 events','Open streets','Free ride'],go:'Ride coast',profile:()=>0,length:700,
  axis:['Ocean Drive','700 m sprint'],path:'M1114 795 C1034 613 1175 590 1186 492 Q1195 466 1263 449 C1352 413 1141 349 1213 327',labels:[[1114,795,'Palma Beach'],[1213,327,'Ocean Drive']]}
];
// Warm the shared ride engine on launch intent. Never prefetch other
// destinations, personal settings or artwork for an unselected course.
const warmed=new Set();
function prime(){
  if(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType))return;
  const main=['tokyo/game.mjs?v=routes1','gravel/race.mjs?v=finish1','game.mjs?v=finish1'][selected];
  for(const url of ['./'+main,'./rider.mjs?v=finish1','../studio/cyclist-scan.mjs','../studio/cyclist.mjs?v=hair-17','./road.json']){
    if(warmed.has(url))continue;
    warmed.add(url);
    const link=document.createElement('link');
    link.rel='prefetch';link.href=url;link.fetchPriority='low';
    document.head.append(link);
  }
}
for(const event of ['pointerenter','focus','pointerdown'])$('go').addEventListener(event,prime);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let selected=Math.max(0,routes.findIndex(r=>r.id===params.get('route'))),crew=params.get('crew')==='1';
const plates=routes.map((r,i)=>{
  const el=document.createElement('div');el.className='plate';el.style.setProperty('--tint',r.color);
  el.innerHTML='<svg xmlns="http://www.w3.org/2000/svg"><image width="1672" height="941"/><path d="'+r.path+'"/><path class="trail" d="'+r.path+'" pathLength="1"/>'+
    r.labels.map(([x,y,label])=>'<circle cx="'+x+'" cy="'+y+'" r="8"/><text text-anchor="end" x="'+(x-20)+'" y="'+(y+6)+'">'+label+'</text>').join('')+
    '<circle class="dot" r="10"/></svg>';
  $('landscape').append(el);
  const btn=document.createElement('button');btn.textContent=r.name;
  btn.dataset.route=r.id;
  btn.onclick=()=>select(i);$('routes').append(btn);
  const path=el.querySelector('path');
  return {el,btn,path,photo:el.querySelector('image'),len:path.getTotalLength(),dot:el.querySelector('.dot'),trail:el.querySelector('.trail')};
});
function fit(){
  const ratio=innerWidth/innerHeight,w=Math.min(1672,941*ratio),h=w/ratio;
  plates.forEach(({el},i)=>{
    const x=Math.min(1672-w,Math.max(0,routes[i].focus-w*.45));
    el.firstChild.setAttribute('viewBox',[x,(941-h)*.44,w,h].join(' '));
  });
}
fit();addEventListener('resize',fit);
function destination(){
  const r=routes[selected],url=new URL(r.url,location.href);
  for(const k of ['look','body','studio','stock','view','display','paint','event','flip','zoom'])if(params.has(k))url.searchParams.set(k,params.get(k));
  if(crew)url.searchParams.set('crew','1');
  url.searchParams.set('launch','1');
  $('go').href=url;
  $('company').setAttribute('aria-pressed',crew);
  $('company').querySelector('span').textContent=crew?'Pacer on':'Pacer';
}
if(!params.has('view'))try{
  const preferred=sessionStorage.getItem('ll-lens');
  if(preferred)params.set('view',preferred);
}catch{}
if(params.has('view'))$('lens').value=params.get('view');
if(!$('lens').value)$('lens').value='chase';
$('lens').onchange=()=>{
  params.set('view',$('lens').value);destination();
  try{sessionStorage.setItem('ll-lens',$('lens').value)}catch{}
};
let since=0,prior=-1,lastDraw=-Infinity;
function reveal(i){
  const plate=plates[i];
  if(plate.loaded)return;
  const url='./scenes/'+routes[i].id+'.jpg';
  const image=new Image();
  image.onload=()=>{
    plate.photo.setAttribute('href',url);
    plate.loaded=true;
  };
  image.onerror=()=>{plate.loaded=false};
  plate.loaded=true;
  image.src=url;
}
function update(f){
  if(f===prior)return;
  prior=f;
  const {path,dot,len,trail,profile}=plates[selected],pos=path.getPointAtLength(len*f);
  dot.setAttribute('cx',pos.x);dot.setAttribute('cy',pos.y);
  trail.style.strokeDasharray=f+' 1';
  // Sample by course distance, not by pixel length along the elevation line.
  const x=300*f,i=Math.min(299,Math.floor(x));
  $('progress').setAttribute('cx',x);
  $('progress').setAttribute('cy',profile[i]+(profile[i+1]-profile[i])*(x-i));
}
function select(i){
  selected=(i+routes.length)%routes.length;
  const r=routes[selected];
  reveal(selected);prior=-1;
  document.body.style.setProperty('--ink',r.color);
  document.body.style.setProperty('--button',selected?'#0b1016':'#fff');
  $('region').textContent=r.region;
  $('current').textContent='0'+(selected+1)+' / 03';
  for(const k of ['city','race'])$(k).textContent=r[k];
  $('facts').innerHTML=r.facts.join('<i></i>');
  $('go').firstChild.textContent=r.go;
  plates.forEach(({btn,el},j)=>{btn.setAttribute('aria-pressed',selected===j);el.classList.toggle('active',selected===j)});
  const ys=Array.from({length:301},(_,j)=>r.profile(j*r.length/300));
  const hi=Math.max(...ys),lo=Math.min(...ys),loss=Math.round(ys[0]-ys.at(-1));
  const profile=plates[selected].profile=ys.map(y=>hi===lo?34:4+43*(hi-y)/(hi-lo));
  const d='M'+profile.map((y,j)=>j+','+y.toFixed(1)).join(' ');
  $('fill').setAttribute('d',d+'L300 51H0Z');$('line').setAttribute('d',d);
  $('profile').querySelector('b').textContent=loss?'↓ '+loss+' M NET':'FLAT';
  $('axis').innerHTML=r.axis.map(a=>'<span>'+a+'</span>').join('');
  if(!motion.matches)$('details').animate([{opacity:.1,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:340});
  since=performance.now();update(motion.matches?1:0);destination();
}
function tick(now){
  task=0;
  if(motion.matches||$('panel').open||document.hidden)return;
  if(now-lastDraw>=30){update(Math.min(1,Math.max(0,(now-since)%9000)/7900));lastDraw=now}
  task=requestAnimationFrame(tick);
}
let task=0;
function resume(){
  if(motion.matches)update(1);
  else if(!task)task=requestAnimationFrame(tick);
}
$('panel').addEventListener('close',resume);
document.addEventListener('visibilitychange',resume);
motion.addEventListener('change',resume);
select(selected);resume();
$('company').onclick=()=>{crew=!crew;destination()};
$('next').onclick=()=>select(selected+1);
$('prev').onclick=()=>select(selected-1);
let down;
document.addEventListener('pointerdown',e=>{
  down=e.isPrimary&&!$('panel').open&&!e.target.closest('button,a,select,label')?e:null;
});
document.addEventListener('pointercancel',()=>{down=null});
document.addEventListener('pointerup',e=>{
  if(down&&e.pointerId===down.pointerId){
    const dx=down.clientX-e.clientX,dy=down.clientY-e.clientY;
    if(Math.abs(dx)>Math.max(55,Math.abs(dy)*1.3))select(selected+Math.sign(dx));
  }
  down=null;
});
document.addEventListener('keydown',e=>{
  if(e.target===$('lens')||$('panel').open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  if(e.key==='ArrowRight')select(selected+1);
  if(e.key==='ArrowLeft')select(selected-1);
  if(e.code==='KeyR')$('go').click();
});
$('go').onclick=()=>{
  const here=new URL(location.href);here.searchParams.set('route',routes[selected].id);
  for(const key of ['paint','look','view'])if(params.has(key))here.searchParams.set(key,params.get(key));else here.searchParams.delete(key);
  if(crew)here.searchParams.set('crew','1');else here.searchParams.delete('crew');
  history.replaceState(null,'',here);
};
function panel(title){
  $('panel').querySelector('h2').textContent=title;
  $('contents').replaceChildren();
  if(!$('panel').open)$('panel').showModal();
}
$('close').onclick=()=>$('panel').close();
function refreshCount(){$('count').textContent=cards.filter(([id])=>read('spoke-'+id)).length+'/'+cards.length}
refreshCount();addEventListener('pageshow',refreshCount);addEventListener('storage',refreshCount);
function deck(){
  panel('Spoke cards');
  const host=$('contents');
  host.innerHTML='<p>Finish rides to collect prints. Equip one on your rear wheel or save the artwork.</p><div class="cards"></div>';
  for(const [id,name,,color,goal] of cards){
    const open=read('spoke-'+id),active=read('equipped')===id;
    const box=document.createElement('article'),art=cardArt(id);
    box.className=open?'unlocked':'locked';box.append(art);
    const desc=document.createElement('p');desc.textContent=open?'#'+open:goal;box.append(desc);
    if(open){
      const equip=document.createElement('button');equip.textContent=active?'Remove':'Equip';
      equip.setAttribute('aria-pressed',active);equip.onclick=()=>{save('equipped',active?'none':id);deck()};
      const file=document.createElement('a');file.download='LOCKLUG-'+id+'.png';file.href='#';file.textContent='Save PNG';
      file.onclick=()=>{if(file.protocol!=='data:')file.href=art.toDataURL()};
      box.append(equip,file);
    }
    art.setAttribute('aria-label',name+' spoke card');host.querySelector('.cards').append(box);
  }
}
$('deck').onclick=deck;
$('garage').onclick=async()=>{
  panel('Garage');
  const host=$('contents');host.textContent='Preparing your bike…';
  try{
    const {garage}=await import('./garage.mjs?v=finish1');
    if($('panel').open&&$('panel').querySelector('h2').textContent==='Garage')
      await garage(host,params,routes[selected].id,destination);
  }catch(e){console.error(e);host.textContent='Garage unavailable. Check your connection and try again.'}
};
