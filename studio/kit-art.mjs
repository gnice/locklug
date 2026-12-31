// The same normalized panels drive the wardrobe, rider texture and print file.
export const wardrobe={top:'jersey',bottom:'bib',headgear:'helmet',gloves:'mitt',shoes:'road',glasses:'shield',sockHeight:20,fit:50};
export const styles={
  top:{jersey:'Cycling jersey',long:'Long sleeve jersey',tee:'Oversized T-shirt',gravel:'Gravel button-up',linen:'Rolled-sleeve shirt',crew:'Crewneck sweater'},
  bottom:{bib:'Cycling shorts',regular:'Regular shorts',cargo:'Cargo shorts',pants:'Cargo pants',chino:'Chinos'},
  headgear:{helmet:'Helmet',hair:'None'},
  gloves:{mitt:'Cycling gloves',bare:'Bare hands'},
  glasses:{shield:'Race shield',square:'Wayfarer',round:'Round',none:'None'},
  shoes:{road:'Road cycling',trail:'Trail shoes',skate:'Skate sneakers'}
};
export const looks=[
  ['Afterglow','#c6acf9','#232036','#ecff71'],
  ['Sundown','#fe622f','#351e3a','#ffda78'],
  ['Alpine','#125541','#101f23','#b5fcd4'],
  ['Velocity','#223bbe','#101938','#ecf8ff'],
  ['Sorbet','#ff9ba9','#542544','#ffe2bd'],
  ['Monument','#f5f1e4','#191a20','#be302a']
];
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
export function palette(style){
  const [name,jersey,shorts,accent]=looks[style];
  return {style,name,jersey,shorts,accent,socks:jersey,helmet:shorts};
}
export function startingKit(){
  return {...wardrobe,...palette(0),skin:'#bc805d',bodyType:'male',hairStyle:'auto',print:'solid',long:false,team:'TANO',logo:'',ratio:1,
    marks:{front:{on:true,x:50,y:34,size:46},back:{on:true,x:50,y:33,size:47},
      sleeve:{on:false,x:50,y:60,size:28}}};
}
export function outfit(id,previous){
  const k=startingKit();
  const casual=id==='city'||Object.hasOwn(everyday,id);
  k.outfit=casual?id:'race';
  if(casual){
    Object.assign(k,{style:5,team:'',sockHeight:0,glasses:'none',gloves:'bare',shoes:'skate',headgear:'hair'},
      everyday[id]??{name:'City linen',fit:39,jersey:'#f1ebe1',shorts:'#7e807f',socks:'#eae3d8',
        accent:'#bcac94',helmet:'#423a32',top:'linen',bottom:'regular'});
  }
  if(previous){
    if(previous.skin)k.skin=previous.skin;
    if(previous.bodyType)k.bodyType=previous.bodyType;
    if(previous.hairStyle)k.hairStyle=previous.hairStyle;
    if(previous.shape)k.shape={...previous.shape};
    if(previous.logo||previous.customTeam||previous.team&&previous.team!=='TANO'){
      k.customTeam=previous.customTeam;
      k.team=previous.team;k.logo=previous.logo;k.ratio=previous.ratio;
      k.marks=structuredClone(previous.marks);
    }
  }
  if(k.top==='linen'&&k.marks.front.x===50&&k.marks.front.size===46)
    Object.assign(k.marks.front,{x:68,y:32,size:19});
  return k;
}
export const svg=(w,h,body,mm=false)=>'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+(mm?'mm':'')+'" height="'+h+(mm?'mm':'')+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const prints={solid:'Solid',stripe:'Breton stripe',garden:'Wildflowers',raglan:'Contrast sleeves',
  block:'Color block',oxford:'Oxford stripe',sun:'Sun club'};
const casualTops=['linen','crew','tee'];
export const printableTop=top=>casualTops.includes(top);
// The same repeat or placement graphic is used in the carousel, atlas and
// transfer artwork. Extend the background repeat through the print bleed.
function fabric(k,zone,id,band){
  const ink=k.accent,sleeve=zone==='sleeve';
  const tile=(w,h,body)=>'<pattern id="'+id+'repeat" patternUnits="userSpaceOnUse" width="'+w+'" height="'+h+'">'+body+
    '</pattern><rect x="-100" y="-100" width="300" height="300" fill="url(#'+id+'repeat)"/>';
  switch(k.print){
    case 'stripe':return tile(10,sleeve?14:8,'<rect width="10" height="'+(sleeve?5:3)+'" fill="'+ink+'"/>');
    case 'oxford':return tile(5,10,'<path d="M1 0V10M2 0V10" stroke="'+ink+'" stroke-width=".45"/>');
    case 'raglan':return sleeve?band(-100,300,ink)+band(77,2,k.jersey)+band(82,2,k.jersey):'';
    case 'block':return band(-100,135,ink)+band(35,4,k.shorts)+band(84,116,k.shorts);
    case 'garden':{
      const flower=(x,y,r)=>'<g transform="translate('+x+' '+y+') rotate('+r+')">'+
        '<path d="M1 2Q7 1 7 6Q3 6 1 2M1 2Q-3 4 -1 8Q2 6 1 2" fill="'+k.shorts+'" opacity=".72"/>'+
        repeat(5,i=>'<ellipse cy="-2.1" rx="1.42" ry="2.15" fill="'+ink+'" transform="rotate('+i*72+')"/>')+
        '<circle r="1.22" fill="'+k.jersey+'"/></g>';
      return tile(24,22,flower(6,5,-22)+flower(18,16,149));
    }
    case 'sun':{
      if(!['front','back'].includes(zone))return '';
      const back=zone==='back';
      return '<g transform="translate('+(back?'50 49) scale(1 .86)':'69 32) scale(.37 .32)')+'" fill="'+ink+'">'+
        repeat(17,i=>'<path d="M-1 -16L0 -24L1 -16Z" transform="rotate('+(i*11.25-90)+')"/>')+
        '<path d="M-13 0a13 13 0 0 1 26 0Z"/>'+
        repeat(3,i=>'<path d="M-21 '+(4+5*i)+'q5 -4 10 0t11 0t11 0t10 0" fill="none" stroke="'+ink+'" stroke-width="2"/>')+'</g>';
    }
    default:return '';
  }
}
export function artwork(k,zone,w,h,id,margin=0){
  const {style,jersey:a,shorts:b,accent:c}=k;
  const ink=style===2||style===3?'#ffffff':b;
  const band=(y,t,fill)=>'<rect x="-100" width="300" y="'+y+'" height="'+t+'" fill="'+fill+'"/>';
  const motif=[
    '<g transform="rotate(-14 50 58)">'+band(51,19,b)+band(72,3,c)+band(48,1,b)+'</g>',
    '<linearGradient id="'+id+'sun" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset=".47" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'+band(0,100,'url(#'+id+'sun)')+repeat(9,i=>band(53+i*4,.35+i*.24,c)),
    '<g transform="rotate(29 50 60)">'+band(56,23,c)+band(61,3,a)+band(81,19,b)+'</g>',
    '<path d="M-30 28 50 61 130 28V46L50 79 -30 46Z" fill="'+c+'"/><path d="M-30 50 50 83 130 50V150H-30Z" fill="'+b+'"/>',
    '<pattern id="'+id+'check" width="20" height="16" patternUnits="userSpaceOnUse"><path d="M0 0H10V8H0ZM10 8H20V16H10Z" fill="'+c+'"/></pattern>'+band(48,60,'url(#'+id+'check)'),
    repeat(7,i=>band(51+i*4,i===0?3:1,i===0?c:b))+band(82,50,b)
  ];
  const base=zone==='shorts'||(zone==='collar'&&(!k.top||k.top==='jersey'))?b:a;
  const shoulder=style===1?'<linearGradient id="'+id+'cap" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset=".82" stop-color="'+a+'"/></linearGradient>'+band(0,100,'url(#'+id+'cap)'):'';
  let design=zone==='sleeve'?shoulder+band(80,70,b)+band(74,3,c):
    zone==='shorts'?band(90,4,a)+band(95,1.4,c):
    zone==='pocket'?band(0,12,b)+band(13,3,c):
    zone==='collar'?'':motif[style];
  if(zone==='shorts'&&k.bottom&&k.bottom!=='bib')design='';
  if(['front','back','sleeve','chestPocket'].includes(zone)){
    if(printableTop(k.top))design=fabric(k,zone,id,band);
    if(k.top==='gravel'){
      const scale=2400/w;
      design='<pattern id="'+id+'plaid" width="'+scale+'" height="'+2400/h+'" patternUnits="userSpaceOnUse" viewBox="0 0 40 40" preserveAspectRatio="none">'+
        '<path d="M9 0V40M0 9H40" stroke="'+b+'" stroke-width="12" opacity=".22"/>'+
        '<path d="M22 0V40M0 22H40" stroke="'+c+'" opacity=".63"/></pattern>'+
        '<rect x="-100" y="-100" width="300" height="300" fill="url(#'+id+'plaid)"/>';
    }
  }
  const mark=k.marks[zone];
  let symbol='';
  if(mark?.on){
    const width=w*mark.size/100;
    const height=k.logo?Math.min(width/k.ratio,h*.18):Math.min(width*.235,h*.12);
    const x=w*mark.x/100,y=h*mark.y/100;
    if(k.logo)symbol='<image x="'+(x-width/2)+'" y="'+(y-height/2)+'" width="'+width+'" height="'+height+'" preserveAspectRatio="xMidYMid meet" xlink:href="'+k.logo+'"/>';
    else if(k.team.trim())symbol='<text text-anchor="middle" x="'+x+'" y="'+(y+height*.35)+'" font-family="Arial, sans-serif" font-size="'+height+'" font-weight="900" font-style="italic" fill="'+ink+'" textLength="'+width+'" lengthAdjust="spacingAndGlyphs">'+esc(k.team.toUpperCase())+'</text>';
  }
  return '<rect x="'+(-margin)+'" y="'+(-margin)+'" width="'+(w+margin*2)+'" height="'+(h+margin*2)+'" fill="'+base+'"/><g transform="scale('+w/100+' '+h/100+')">'+design+'</g>'+symbol;
}
// Each item is a complete, editable loadout. The six original team palettes
// remain available independently of the garment cut.
// Everyday looks use existing editable garment blocks and independent
// upper/lower ease. Their accent color also inks the fabric design.
const everyday={
  lantern:{name:'Lantern club',top:'linen',print:'garden',bottom:'pants',jersey:'#171830',accent:'#ff6439',
    shorts:'#242337',helmet:'#ed5234',socks:'#ffbf78',headgear:'helmet',fit:68,bottomFit:60,sockHeight:14},
  asphalt:{name:'Asphalt',top:'crew',print:'raglan',bottom:'cargo',jersey:'#b5c1c0',accent:'#17292e',
    shorts:'#222a32',helmet:'#dfff51',socks:'#dfff51',shoes:'trail',headgear:'helmet',fit:80,bottomFit:63,sockHeight:18},
  boardwalk:{name:'Boardwalk',top:'tee',print:'stripe',bottom:'regular',jersey:'#fff1d7',accent:'#253856',
    shorts:'#c68340',helmet:'#f6efe1',socks:'#fff4e2',glasses:'round',fit:56,bottomFit:46,sockHeight:7},
  market:{name:'Market day',top:'linen',print:'garden',bottom:'chino',jersey:'#b63f37',accent:'#ffe2b4',
    shorts:'#2e4240',helmet:'#ede4d4',socks:'#ede4d4',fit:48,bottomFit:70},
  field:{name:'Field day',top:'crew',print:'raglan',bottom:'cargo',jersey:'#ebe5d7',accent:'#245c4a',
    shorts:'#4d5544',helmet:'#294539',socks:'#eedcba',fit:73,bottomFit:58,sockHeight:16},
  nightbus:{name:'Night bus',top:'crew',print:'block',bottom:'pants',jersey:'#8871b6',accent:'#6acbbc',
    shorts:'#25283e',helmet:'#343049',socks:'#6acbbc',shoes:'trail',headgear:'helmet',fit:89,bottomFit:80},
  workshop:{name:'Workshop',top:'linen',print:'oxford',bottom:'pants',jersey:'#5785b0',accent:'#f1ede2',
    shorts:'#bfac88',helmet:'#3d3834',socks:'#48556c',glasses:'square',fit:58,bottomFit:54},
  sunclub:{name:'Sun club',top:'tee',print:'sun',bottom:'cargo',jersey:'#f7c872',accent:'#a53724',
    shorts:'#63434a',helmet:'#f6e8cd',socks:'#f6e8cd',glasses:'square',fit:74,bottomFit:64,sockHeight:10}
};
export const collection=[
  ['city','City linen'],
  ...Object.entries(everyday).map(([id,k])=>[id,k.name]),
  ['race','Road team'],
  ['trail','Gravel club',2,'gravel','cargo'],['street','Off duty',5,'tee','pants'],
  ['sundown','Sundown',1],['alpine','Alpine',2,'jersey','bib',true],
  ['velocity','Velocity',3],['sorbet','Sorbet',4],['monument','Monument',5]
];
export function dress(id,previous){
  const choice=collection.find(row=>row[0]===id);
  if(!choice)return outfit(id,previous);
  if(choice.length===2)return {...outfit(id,previous),name:choice[1]};
  const [,name,style,top='jersey',bottom='bib',long=false]=choice;
  const k={...outfit('race',previous),...palette(style),name,top,bottom,long,outfit:id};
  if(top!=='jersey'){
    Object.assign(k,{gloves:'bare',glasses:top==='tee'?'round':'square',
      shoes:top==='tee'?'skate':'trail',headgear:top==='tee'?'hair':'helmet',sockHeight:10});
    if(top==='gravel'&&k.marks.front.x===50&&k.marks.front.size===46)
      Object.assign(k.marks.front,{x:68,y:32,size:19});
  }
  return k;
}
export function thumbnail(k,id){
  // Draw the two garments on one upright fashion plate. The sleeve,
  // shoulder and waist curves are mirrored about the same centerline.
  const pants=['pants','chino'].includes(k.bottom),bib=k.bottom==='bib';
  const full=k.long||['crew','long'].includes(k.top),rolled=k.top==='linen';
  const fitted=['jersey','long'].includes(k.top),open=rolled||k.top==='gravel';
  const sleeve=full?'L17 80L27 82L35 39':rolled?'L20 54L31 57L35 39':'L18 39L31 44L35 34';
  const seam=fitted?'Q41 61 36 83':'Q37 59 33 88';
  const half='M49 4Q44 8 32 12Q26 14 25 21'+sleeve+seam;
  const hem=fitted?83:88;
  const cut=half+'Q60 '+(hem+5)+' 60 '+(hem+2)+'V6Z';
  const leg=pants?'M35 79H61L60 107L56 185L34 184L33 119Z':
    bib?'M37 76H61L60 99L57 142L36 140L34 102Z':'M35 80H61L60 106L56 137L31 135L32 102Z';
  const shine=(key,edge,center)=>'<linearGradient id="'+id+key+'">'+
    '<stop stop-color="#11131f" stop-opacity=".62"/><stop offset=".13" stop-color="#fff" stop-opacity=".22"/>'+
    '<stop offset=".24" stop-color="#060619" stop-opacity="'+edge+'"/><stop offset=".44" stop-color="#fff" stop-opacity="'+center+'"/>'+
    '<stop offset=".67" stop-color="#fff" stop-opacity=".02"/><stop offset=".78" stop-color="#07091c" stop-opacity="'+edge+'"/>'+
    '<stop offset=".91" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#080b1a" stop-opacity=".46"/></linearGradient>';
  const legs='<path fill="'+k.shorts+'" d="'+leg+'"/><path fill="url(#'+id+'leg)" d="'+leg+'"/>'+
    (bib?'<path stroke="'+k.accent+'" stroke-width="3" d="M36 133L57 135"/>':'')+
    (['pants','cargo'].includes(k.bottom)?'<path d="M32 103L46 104V121L32 120Z" fill="#ffffff24" stroke="#ffffff55"/><path stroke="#ffffff66" d="M32 108L46 109"/>':'');
  const reflect=body=>body+'<g transform="translate(120 0) scale(-1 1)">'+body+'</g>';
  return svg(120,pants?189:146,'<defs>'+shine('cloth',.29,.14)+shine('leg',.08,.15)+
    '<clipPath id="'+id+'"><path d="'+cut+'"/><path transform="translate(120 0) scale(-1 1)" d="'+cut+'"/></clipPath></defs>'+
    reflect(legs)+'<g clip-path="url(#'+id+')">'+artwork({...k,marks:{}},'front',120,92,id)+
    (k.print==='raglan'&&printableTop(k.top)?reflect('<path fill="'+k.accent+'" d="M0 0H49L35 39L29 88H0Z"/>'):'')+
    '<path d="M48 3Q60 23 72 3Z" fill="#13131d" opacity=".74"/>'+
    (open?'<path fill="'+k.jersey+'" stroke="#191a2588" d="M48 4L42 21L53 17L60 27L67 17L78 21L72 4L60 21Z"/><path stroke="#191a2566" stroke-width="2" d="M60 24V92"/>':
      '<path d="M48 4Q60 23 72 4" stroke="'+(fitted?k.shorts:k.jersey)+'" stroke-width="4" fill="none"/>')+
    (fitted?'<path d="M60 14V90" stroke="#141423" stroke-opacity=".48" stroke-width="1.8"/>':'')+
    reflect('<path d="M48 5Q37 20 35 38L32 83" stroke="#151621" opacity=".28" stroke-width="1.8" fill="none"/>')+
    '<path fill="none" stroke="#181824" opacity=".32" stroke-width="2" d="M31 '+(hem-4)+'q29 5 58 0"/>'+
    '<rect width="120" height="92" fill="url(#'+id+'cloth)"/></g>');
}
export function texture(k,dimensions){
  const cells=['front','back','sleeve','shorts'];
  return svg(2048,2048,cells.map((zone,i)=>{
    const {w,h}=dimensions[zone];
    return '<svg x="'+(i%2*1024)+'" y="'+(i>1?1024:0)+'" width="1024" height="1024" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" overflow="hidden">'+artwork(k,zone,w,h,'uv'+i)+construction(zone,w,h,k)+'</svg>';
  }).join(''));
}

// Seam shadows, knitted binding and pocket depth are preview-only layers.
// Keep them off the transfer sheet.
function construction(zone,w,h,k){
  const id='drape'+zone;
  const seam=(d,weight=4)=>'<path d="'+d+'" fill="none" stroke="#090711" stroke-opacity=".16" stroke-width="'+(weight+5)+'"/>'+
    '<path d="'+d+'" fill="none" stroke="#080813" stroke-opacity=".44" stroke-width="'+weight+'"/>'+
    '<path d="'+d+'" fill="none" stroke="#fff6e6" stroke-linecap="round" stroke-opacity=".51" stroke-dasharray="5 3" stroke-width="1.7" transform="translate(2 2)"/>';
  let s='<linearGradient id="'+id+'"><stop stop-color="#070917" stop-opacity=".43"/><stop offset=".32" stop-color="#000" stop-opacity="0"/><stop offset=".66" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#070917" stop-opacity=".43"/></linearGradient>';
  // Soft ridges and their narrow shadow fall on the inside of a bent limb.
  // These live on the preview texture, independent of the printable artwork.
  const fold=(x,y,angle,length,depth,strength)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+length+' '+depth+')" opacity="'+strength+'">'+
    '<ellipse cx=".5" cy=".05" rx=".50" ry=".45" fill="url(#'+id+'fold)"/>'+
    '<ellipse cx=".45" cy="-.14" rx=".42" ry=".23" fill="url(#'+id+'lip)"/></g>';
  s+='<radialGradient id="'+id+'fold"><stop stop-color="#19141d" stop-opacity=".79"/><stop offset=".26" stop-color="#1e1522" stop-opacity=".4"/>'+
    '<stop offset="1" stop-color="#211627" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="'+id+'lip"><stop stop-color="#fff" stop-opacity=".56"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
  const snap=(x,y,r)=>'<circle cx="'+x+'" cy="'+(y+2)+'" r="'+(r+2)+'" fill="#10121d" opacity=".6"/>'+
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#ebe9d9"/><circle cx="'+x+'" cy="'+y+'" r="'+r*.42+'" fill="#555865"/>';
  if(zone==='shorts'&&k.bottom&&k.bottom!=='bib'){
    s+=fold(482,126,16,367,103,.32)+fold(392,171,7,263,63,.31)+fold(792,264,198,286,105,.22);
    if(['pants','chino'].includes(k.bottom)){
      s+=fold(176,570,-12,458,62,.5)+fold(187,584,5,540,71,.38)+fold(620,610,170,371,56,.32)+
        fold(340,932,-4,409,65,.48)+fold(631,949,197,320,74,.45)+fold(821,855,161,335,49,.42);
    }else s+=fold(677,523,165,329,101,.19)+fold(310,863,10,286,58,.32);
    const scale=1000/(k.bottom==='pants'?864:k.bottom==='chino'?889:k.bottom==='cargo'?470:412);
    s+=seam('M500 0V1000M0 980H1000M0 989H1000M290 30Q310 195 490 230');
    if(['cargo','pants'].includes(k.bottom)){
      s+='<g transform="scale(1 '+scale+')"><path fill="#060814" opacity=".42" d="M318 244H682V406L622 427H378L318 406Z"/>'+
        '<path fill="'+k.shorts+'" d="M324 250H676V400L616 417H384L324 400Z"/>'+
        '<path fill="white" opacity=".12" d="M324 250H676V299L500 316L324 299ZM476 310L500 316V415H476Z"/>'+
        seam('M332 258V398L386 413H614L668 398V258M324 299L500 316L676 299M524 314V416',2)+
        snap(368,283,6)+snap(632,283,6)+'</g>';
    }
  }else if(zone!=='shorts'&&k.top&&k.top!=='jersey'){
    s+=seam('M0 958H1000M0 970H1000',2.4);
    if(zone==='sleeve'){
      const pinch=k.top==='crew'?536:719;
      s+=fold(133,285,23,391,92,.35)+fold(501,336,-17,393,132,.31)+fold(196,pinch,-9,577,108,.44)+
        fold(647,pinch+18,175,361,79,.4)+fold(337,pinch+82,6,360,87,.5)+fold(714,pinch+128,205,270,63,.31);
    }else{
      s+=fold(39,310,37,348,136,.38)+fold(969,357,153,331,110,.4)+fold(92,434,28,287,67,.24)+
        fold(43,708,19,449,96,.38)+fold(868,731,164,303,71,.27)+fold(122,863,-9,349,105,.31)+
        fold(883,889,194,418,109,.36)+fold(572,941,181,317,46,.37);
    }
    if(zone==='sleeve'&&k.top==='linen'){
      s+='<path d="M0 802Q235 850 493 809T1000 812V1000H0Z" fill="#302719" opacity=".13"/>';
      s+=seam('M0 802Q235 850 493 809T1000 812M0 908Q606 862 1000 916',6);
    }
    if(k.top==='crew'){
      s+='<path d="M0 907H1000V1000H0Z" fill="#351c10" opacity=".18"/>'+
        repeat(110,i=>'<path d="M'+i*9.2+' 907v93" stroke="#140d07" opacity=".14" stroke-width="3"/>')+seam('M0 906H1000');
    }
    if(zone==='front'&&k.top==='linen'){
      s+='<path d="M472 200H528V1000H472Z" fill="#211f1d" opacity=".06"/>'+
        seam('M472 217V1000M529 217V1000',2)+repeat(5,i=>snap(500,293+147*i,8));
    }
    if(zone==='back'&&['linen','gravel'].includes(k.top))s+=seam('M0 213Q500 263 1000 213');
    if(zone==='front'&&k.top==='gravel'){
      s+='<rect x="471" y="170" width="58" height="830" fill="'+k.jersey+'"/>'+
        seam('M471 172V1000M529 172V1000M230 262V436L318 464L406 436V262ZM230 303L318 326L406 303')+
        '<path d="M230 262H406V303L318 326L230 303Z" fill="#101a25" opacity=".18"/>'+
        snap(318,299,7)+repeat(6,i=>snap(500,229+i*136,9));
    }
  }else if(zone==='front'||zone==='back'){
    s+='<path fill="#101323" fill-opacity=".55" d="M0 0H65Q183 540 92 1000H0ZM1000 0H935Q817 540 908 1000H1000Z"/>';
    s+=seam('M65 0Q183 540 92 1000M935 0Q817 540 908 1000M0 950H1000M0 987H1000');
    s+='<rect y="953" width="1000" height="47" fill="#0d0c16" fill-opacity=".17"/>';
    if(zone==='back'){
      s+='<path d="M117 655Q500 683 883 655V915H117Z" fill="#161526" fill-opacity=".15"/>';
      s+=seam('M117 655Q500 683 883 655M117 663Q500 691 883 663M375 666V917M625 666V917M117 915H883');
    }else {
      s+=seam('M500 0V215',3.2)+seam('M500 440V997',1.8);
      s+='<path d="M492 64H508L505 109H495Z" fill="#15161c"/><path d="M497 70V100" stroke="#f3efe6" stroke-width="1.5"/>';
    }
    for(let i=0;i<6;i++){
      const y=700+i*35+12*Math.sin(3*i);
      s+='<path d="M116 '+y+' q96 -14 252 51 Q217 '+y+' 116 '+(y+8)+' M884 '+y+' q-93 -10 -221 47 Q796 '+y+' 884 '+(y+9)+'" fill="#020315" fill-opacity=".065"/>';
    }
  }else if(zone==='shorts'){
    s+='<path d="M330 0 Q208 520 342 990H658Q792 520 670 0Z" fill="#080a11" fill-opacity=".32"/>';
    s+=seam('M330 0Q208 520 342 990M670 0Q792 520 658 990M0 885H1000M0 987H1000');
  }else s+=seam('M0 797H1000M0 985H1000');
  // A flat-felled join has a turned lip and a second row of thread.
  // Separate the highlight, stitch and compressed groove at zoom.
  const fell=path=>'<g fill="none" stroke-linejoin="round" stroke-linecap="round">'+
    '<path d="'+path+'" stroke="#120e1a" opacity=".19" stroke-width="10"/>'+
    '<path d="'+path+'" stroke="#fffbea" opacity=".32" stroke-width="4" transform="translate(-3 0)"/>'+
    '<path d="'+path+'" stroke="#170f18" opacity=".43" stroke-width="2.1"/>'+
    '<path d="'+path+'" stroke="#fffde9" opacity=".70" stroke-dasharray="4.2 3.4" stroke-width="1.95" transform="translate(4 0)"/></g>';
  const tack=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M-10 0H10" stroke="#1d1626" stroke-opacity=".62" stroke-width="7"/>'+
    '<path d="M-10 0H10" stroke="#fffbe4" stroke-opacity=".62" stroke-dasharray="1.2 1.6" stroke-width="5"/></g>';
  if(zone==='front'||zone==='back'){
    const cycling=k.top==='jersey';
    for(const mirror of [false,true]){
      const join=cycling?'M335 0Q184 114 94 352':'M293 0Q180 75 98 296Q78 335 52 345';
      s+='<g'+(mirror?' transform="translate(1000 0) scale(-1 1)"':'')+'>'+
        fell(join)+fell(cycling?'M97 351Q143 604 109 944':'M53 345Q86 590 62 954')+
        fold(94,364,67,177,36,.27)+fold(76,429,38,94,21,.20)+
        tack(cycling?109:62,cycling?946:953)+'</g>';
    }
    if(cycling&&zone==='back')s+=tack(375,666)+tack(625,666);
    if(cycling&&zone==='front')s+='<path d="M500 88V212M500 441V946" fill="none" stroke="#f4eddf" opacity=".6" stroke-width="6" stroke-dasharray="2 3"/>';
    if(!cycling&&zone==='back'&&k.top==='linen')s+=fell('M475 239Q466 400 437 612M525 239Q534 400 563 612');
  }else if(zone==='sleeve'){
    s+=fell('M57 0Q92 536 52 954')+seam('M0 936H1000',1.7);
    if(k.top==='crew')s+=seam('M0 892H1000',1.8);
  }else if(zone==='shorts'){
    if(k.bottom==='bib')s+=fell('M326 11Q197 519 330 873M674 11Q803 519 670 873');
    else{
      const scale=1000/(k.bottom==='pants'?864:k.bottom==='chino'?889:k.bottom==='cargo'?470:412);
      s+=fell('M486 40V974')+'<g transform="scale(1 '+scale+')">'+
        fell('M696 94Q565 214 503 229')+tack(510,228)+tack(695,94)+
        (['pants','cargo'].includes(k.bottom)?tack(335,302)+tack(665,302):'')+'</g>';
    }
  }
  // Narrow compression creases above the stitched hem and at the
  // sleeve join. Rasterized once along with the panel, never printed.
  const hem=zone==='shorts'?965:k.top==='crew'?899:944;
  for(let i=0;i<16;i++){
    const x=(53+137*i)%970;
    const length=39+23*Math.cos(i*9);
    s+=fold(x,hem-5-9*Math.sin(i*12),-75+23*Math.sin(i*3),length,12+8*Math.cos(i*4),.11);
  }
  if(zone==='front'||zone==='back'){
    for(const mirror of [false,true]){
      s+='<g'+(mirror?' transform="translate(1000 0) scale(-1 1)"':'')+'>'+
        fold(76,227,-34,195,23,.19)+
        fold(72,262,-12,117,19,.22)+fold(46,320,37,181,29,.20)+
        fold(74,331,54,138,19,.14)+'</g>';
    }
  }
  s+='<rect width="1000" height="1000" fill="url(#'+id+')"/>';
  return '<g transform="scale('+w/1000+' '+h/1000+')">'+s+'</g>';
}
