// Each mark is drawn once into the street atlas. The connected neon strokes
// and cut-corner letters have their own paths, independent of installed fonts.
const cuts={
  T:'M0 0H80V17H50V80H30V17H0Z',
  A:'M0 80V21L21 0H80V80H60V54H21V80ZM21 37H60V17H31L21 27Z',
  N:'M0 80V0H19L60 48V0H80V80H61L20 32V80Z',
  O:'M0 18L18 0H80V62L62 80H0ZM20 26V63H53L60 55V17H28Z',
  G:'M0 19L19 0H80V17H28L20 25V63H60V49H39V33H80V80H0Z',
  I:'M0 0H80V17H50V63H80V80H0V63H30V17H0Z',
  C:'M0 18L18 0H80V17H28L20 26V63H80V80H0Z',
  E:'M0 0H80V17H20V31H70V48H20V63H80V80H0Z'
};
const script={
  TANO:'M25 49C18 8 160 30 196 15 M123 24Q60 115 112 98Q131 92 150 67 M200 56C179 32 119 104 162 95Q182 91 207 53Q169 129 239 62L248 51L220 96C319 0 260 90 275 94Q288 101 317 62C338 35 371 57 343 86C316 114 286 89 323 59Q338 83 392 49 M120 114Q244 84 412 99',
  GNICE:'M122 38C165 -16 28 14 29 76C29 112 98 97 132 57L91 64M128 60L98 104L150 62L162 49L137 96C237 -5 161 118 209 89L245 52Q200 132 276 63C309 30 322 64 296 65M276 63C230 124 330 94 360 65C380 42 343 44 328 76C312 111 378 90 403 62M253 31L259 23 M124 114Q243 90 405 102'
};
const brands=['TANO','GNICE'];
const kana=['タノ','ジーナイス'];
const hot=['#ff305a','#00f5ec'];

export function drawMarks(c,tile,word,rect){
  function tech(name,ink){
    c.save();c.translate(40,22);c.transform(416/(name.length*90-10),0,-.18,1.04,12,0);
    c.fillStyle=ink;
    for(const letter of name){c.fill(new Path2D(cuts[letter]),'evenodd');c.translate(90,0)}
    c.restore();
  }
  for(let i=0;i<8;i++){
    const b=i%2,name=brands[b],style=i>>1;
    tile('barLogo'+i,16+(i>>2),i%4,4);
    c.save();c.translate(0,512);c.rotate(-Math.PI/2);
    c.beginPath();c.rect(0,0,512,128);c.clip();
    rect(0,0,512,128,'#110921');
    if(style===0){
      for(const y of [8,116])rect(7,y,498,4,hot[b]);
      c.shadowColor=hot[b];c.shadowBlur=13;
      tech(name,b?'#82fff5':'#ff5271');
    }else if(style===1){
      const path=new Path2D(script[name]);
      c.translate(1,0);c.scale(1.19,1);c.lineCap=c.lineJoin='round';
      c.strokeStyle=b?'#ff31a8':'#344aff';c.shadowColor=c.strokeStyle;c.shadowBlur=16;
      c.lineWidth=12;c.stroke(path);
      c.shadowBlur=0;c.strokeStyle=b?'#ffe3ff':'#84faff';c.lineWidth=6;c.stroke(path);
    }else if(style===2){
      rect(0,0,512,128,'#ffdca0');
      rect(12,11,119,106,'#b50e26');
      if(b){
        word('ジー',71,42,43,'#fff4d0',97);word('ナイス',71,88,43,'#fff4d0',99);
      }else word('タノ',71,68,57,'#fff4d0',102);
      word(name,317,70,100,'#240f1a',328,'Georgia');
    }else{
      c.transform(1,0,-.3,1,17,0);
      for(let j=0;j<3;j++)rect(38+j*22,19,14,88,b?'#ffd134':'#ff2e51');
      word(name,297,74,115,hot[b],348,'Arial Black');
      word(name,290,65,115,'#fff',348,'Arial Black');
    }
    c.restore();

    tile('blade'+i,18+(i>>2),i%4,4);
    c.save();c.beginPath();c.rect(0,0,128,512);c.clip();
    const bg=style===0?(b?'#062e39':'#b9142d'):style===2?'#ffe3a2':'#0a0720';
    rect(0,0,128,512,bg);
    c.strokeStyle=style===2?'#990f24':style===0?'#fff2c3':hot[b];
    c.lineWidth=5;c.strokeRect(8,8,112,496);
    if(style===0||style===2){
      const jp=style===0,letters=jp?kana[b]:name;
      for(const [j,ch] of [...letters].entries()){
        const y=26+390*(j+.5)/letters.length;
        word(ch,64,y,Math.min(142,411/letters.length),jp?'#fff6cb':'#2e101f',98,jp?'Hiragino Mincho ProN':'Georgia');
      }
      rect(15,420,98,72,jp?'#10071a':'#ba1729');
      word(jp?name:kana[b],64,460,40,'#fff2c4',90);
    }else if(style===1){
      c.shadowColor=hot[b];c.shadowBlur=14;c.fillStyle=b?'#4efff5':'#ff5576';
      for(const [j,ch] of [...name].entries()){
        c.save();c.translate(24,23+j*462/name.length);c.scale(1,5.48/name.length);
        c.fill(new Path2D(cuts[ch]),'evenodd');c.restore();
      }
    }else{
      c.translate(128,0);c.rotate(Math.PI/2);
      c.transform(1,0,-.25,1,17,0);
      word(name,255,68,108,b?'#fed956':'#ff5abc',448,'Arial Black');
    }
    c.restore();
  }
}

// Separate the brand placements on either side of the lane. Distribute
// variants by block rather than frame so a replay sees the same shop signs.
export function storefront(k,side){
  if(k<0)return {blade:null,fascia:null,marquee:null};
  const block=Math.floor(k/5),slot=k-5*block;
  const right=side===1;
  // Frame the opening straight with a pair of low, readable marquees.
  if(block===0){
    const blade=slot===(right?3:4)?Number(right):null;
    const marquee=slot===(right?2:1)?(right?1:2):null;
    return {blade,marquee,fascia:slot===0&&right?6:null};
  }
  const blade=slot===(right?2:1)?(block*3+Number(right))%8:null;
  const fascia=slot===(right?0:3)?(block*5+Number(!right)+2)%8:null;
  const marquee=slot===4&&right===(block%2===1)?(block*3+1)%8:null;
  return {blade,fascia,marquee};
}
