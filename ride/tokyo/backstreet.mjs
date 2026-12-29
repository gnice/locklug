// Lighting follows the road in metres so the rider enters and leaves each
// pool of light at the same place in both camera modes.
export const passages=[[23,91],[149,211],[316,366],[402,477],[562,636],[704,760],[797,858]];
export function shadeAt(d){
  for(const [start,end] of passages){
    if(d<start)break;
    if(d>end)continue;
    const t=Math.min(1,(d-start)/11,(end-d)/11);
    return t*t*(3-2*t);
  }
  return 0;
}
export const fixtures=[0xff361b,0xffa052,0x44c8ff];
export function fixtureAt(k){
  if(k%3!==0||shadeAt(k*6)<.65)return null;
  const i=k/3;
  return {side:i%2===0?-1:1,color:fixtures[(i+Math.floor(i/4))%3]};
}

// Reuse the atlas space below the skyline and utility artwork.
export function paintBackstreet(c,tile,rect,word,grad){
  let seed=1029;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const dark='#100f1c',cream='#f3d6a1';
  function path(d,ink,size){
    c.strokeStyle=ink;c.lineWidth=size;c.stroke(new Path2D(d));
  }
  function start(name,n,part=0,across=1,row=1){
    tile(name,n,part,across,row,2);
    c.save();c.beginPath();c.rect(0,0,512/across,256);c.clip();
  }
  const tags=[
    'M43 93L182 45L79 159L211 89L107 204M198 167L292 42L227 180L347 65L275 207M310 178L426 47L352 177L457 102M43 207L450 154',
    'M89 58L184 193L347 52L218 191L397 121M126 203L276 41M86 104L312 70M48 170Q297 -10 429 74L379 44M83 217L403 171',
    'M77 135L133 51L196 170L270 56L338 152L386 63M55 165L423 114M89 198L356 175L336 212L439 148',
    'M33 112L149 60L84 175L230 58L159 193L306 68L237 192L398 32L350 143L488 62M41 218L466 128L411 181'
  ];
  for(let i=0;i<4;i++){
    start('shutter'+i,i<2?9:11,0,1,i%2);
    rect(0,0,512,256,['#464e60','#633738','#586064','#353244'][i]);
    if(i===2){
      for(let y=0;y<256;y+=30)for(let x=-45*(y/30%2);x<512;x+=90){
        rect(x,y,88,28,rand()<.5?'#38383d':'#444349');
        rect(x,y+25,88,2,'#272935');
      }
    }else for(let y=3;y<256;y+=9){
      rect(0,y,512,2,'#0a0b18ac');rect(0,y+2,512,1,'#e0e9ff77');
    }
    for(let j=0;j<170;j++){
      const x=rand()*512;
      rect(x,0,rand()*9,rand()*185,rand()<.4?'#3d100c33':'#10122629');
      rect(x,255-rand()*50,rand()*4,40,'#14142855');
    }
    for(let j=0;j<8;j++){
      c.save();c.translate(rand()*490,35+rand()*158);c.rotate(rand()*.5-.25);
      rect(0,0,51,64,j%2?'#c0b3a6':'#811525');
      word(j%2?'夜':'X',25,23,34,j%2?dark:cream,39);
      for(let u=0;u<4;u++)rect(5,43+u*5,rand()*16+24,2,dark);
      c.restore();
    }
    const dye=['#ffb826','#ed333e','#33aec8','#d6cfb6'][i];
    c.lineJoin='bevel';
    path(tags[i],dark,27);path(tags[i],dye,14);
    path(tags[i],'#ffffff70',2);
    for(let j=0;j<35;j++)rect(100+rand()*290,158+rand()*36,rand()*2,rand()*42,dye+'99');
    for(let j=0;j<3700;j++)rect(rand()*512,rand()*256,rand()*4,rand()*3,rand()<.5?'#120f1c44':'#ffd2a229');
    const light=i%2?'#ff5e1a58':'#8adfff44';
    rect(0,0,512,256,grad(275,-8,288,light,'#07091fc4'));
    rect(0,0,512,14,dark);rect(0,242,512,14,dark);
    c.restore();
  }

  for(const [i,label] of ['tea','fish'].entries()){
    start(label,12,i,2);
    rect(0,0,256,256,i?'#085891':'#df7628');
    for(let u=0;u<90;u++)rect(0,rand()*256,256,2,rand()>.5?'#01031721':'#ffdfb127');
    for(let x of [6,228])rect(x,0,20,256,'#180e2855');
    rect(27,35,202,185,i?'#e1ffff':'#ffdf92');
    word(i?'鮮魚':'銘茶',128,113,97,i?'#084270':'#203715',193);
    word(i?'TSUKIJI':'UJI  TEA',128,188,35,dark,160);
    for(let y of [10,230])rect(0,y,256,13,cream);
    c.restore();
  }
  start('riceStraw',13);
  rect(0,0,512,256,'#f6c886');
  for(let x=0;x<512;x+=2)rect(x,0,1,256,rand()>.6?'#ffeebb':'#935423');
  for(let x of [86,256,426]){
    rect(x-63,33,126,190,'#fae4b8');
    rect(x-55,43,110,166,'#b52423');
    word('酒',x,105,91,cream,103);word('東京',x,174,41,cream,102);
  }
  for(let y of [8,21,221,234])rect(0,y,512,7,'#8c5228');
  c.restore();
}
