// The same normalized panels drive the wardrobe, rider texture and print file.
export const wardrobe={top:'jersey',bottom:'bib',shoes:'road',glasses:'shield',sockHeight:20,fit:50};
export const styles={
  top:{jersey:'Cycling jersey',long:'Long sleeve jersey',tee:'Oversized T-shirt',gravel:'Gravel button-up'},
  bottom:{bib:'Cycling shorts',regular:'Regular shorts',cargo:'Cargo shorts',pants:'Cargo pants'},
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
  return {...wardrobe,...palette(0),skin:'#bc805d',long:false,team:'TANO',logo:'',ratio:1,
    marks:{front:{on:true,x:50,y:34,size:46},back:{on:true,x:50,y:33,size:47},
      sleeve:{on:false,x:50,y:60,size:28}}};
}
export const svg=(w,h,body,mm=false)=>'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+(mm?'mm':'')+'" height="'+h+(mm?'mm':'')+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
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
    if(k.top==='tee')design='';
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
export function thumbnail(k,id){
  const cut=k.long?'0 72 14 76':'2 38 18 43';
  return svg(120,120,'<defs><clipPath id="'+id+'"><polygon points="43,5 24,11 11,17 '+cut+' 26,31 25,73 95,73 94,31 '+(k.long?'106 76 120 72':'102 43 118 38')+' 109,17 96,11 77,5 71,11 49,11"/></clipPath></defs>'+
    '<path fill="'+k.shorts+'" d="M28 67H92L97 111 64 115 60 91 56 115 23 111Z"/><path stroke="'+k.accent+'" stroke-width="3" d="M24 104l32 4m8 0 32-4"/>'+
    '<g clip-path="url(#'+id+')">'+artwork({...k,marks:{}},'front',120,73,id)+
    '<path d="M44 4Q60 20 76 4M60 12V73M41 4 26 31V73M79 4 94 31V73" stroke="#161620" stroke-opacity=".32" stroke-width="1.6" fill="none"/></g>');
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
  const seam=(d,weight=4)=>'<path d="'+d+'" fill="none" stroke="#080813" stroke-opacity=".42" stroke-width="'+weight+'"/><path d="'+d+'" fill="none" stroke="white" stroke-opacity=".35" stroke-width="1.4" transform="translate(2 2)"/>';
  let s='<linearGradient id="'+id+'"><stop stop-color="#070917" stop-opacity=".43"/><stop offset=".32" stop-color="#000" stop-opacity="0"/><stop offset=".66" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#070917" stop-opacity=".43"/></linearGradient>';
  const snap=(x,y,r)=>'<circle cx="'+x+'" cy="'+(y+2)+'" r="'+(r+2)+'" fill="#10121d" opacity=".6"/>'+
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#ebe9d9"/><circle cx="'+x+'" cy="'+y+'" r="'+r*.42+'" fill="#555865"/>';
  if(zone==='shorts'&&k.bottom&&k.bottom!=='bib'){
    const scale=1000/(k.bottom==='pants'?864:k.bottom==='cargo'?470:412);
    s+=seam('M500 0V1000M0 980H1000M0 989H1000M290 30Q310 195 490 230');
    if(k.bottom!=='regular'){
      s+='<g transform="scale(1 '+scale+')"><path fill="#060814" opacity=".42" d="M318 244H682V406L622 427H378L318 406Z"/>'+
        '<path fill="'+k.shorts+'" d="M324 250H676V400L616 417H384L324 400Z"/>'+
        '<path fill="white" opacity=".12" d="M324 250H676V299L500 316L324 299ZM476 310L500 316V415H476Z"/>'+
        seam('M332 258V398L386 413H614L668 398V258M324 299L500 316L676 299M524 314V416',2)+
        snap(368,283,6)+snap(632,283,6)+'</g>';
    }
  }else if(zone!=='shorts'&&(k.top==='tee'||k.top==='gravel')){
    s+=seam('M0 958H1000M0 970H1000',2.4);
    if(zone==='back'&&k.top==='gravel')s+=seam('M0 213Q500 263 1000 213');
    if(zone==='front'&&k.top==='gravel'){
      s+='<rect x="471" y="40" width="58" height="960" fill="'+k.jersey+'"/>'+
        seam('M471 42V1000M529 42V1000M230 262V436L318 464L406 436V262ZM230 303L318 326L406 303')+
        '<path d="M230 262H406V303L318 326L230 303Z" fill="#101a25" opacity=".18"/>'+
        snap(318,299,7)+repeat(6,i=>snap(500,179+i*145,9))+
        '<path d="M500 132L390 193L328 54L384 0H616L672 54L610 193Z" fill="#131423" opacity=".37"/>'+
        '<path d="M500 124L392 176L331 43L382 0H618L669 43L608 176Z" fill="'+k.jersey+'"/>'+
        '<path d="M383 0H617L500 128Z" fill="#0e1123" opacity=".36"/>'+
        seam('M331 43L392 176L500 124L608 176L669 43M383 0L500 124L617 0');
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
  s+='<rect width="1000" height="1000" fill="url(#'+id+')"/>';
  return '<g transform="scale('+w/1000+' '+h/1000+')">'+s+'</g>';
}
