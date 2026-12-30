// Printed and painted surfaces, packed into the existing facade atlas.
export function quayArt(c,tile,rect,word,grad,tiles){
  let seed=772;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const paper='#ffe6b8';
  function cut(name,source,x,y,w,h){
    const [a,b,u,v]=tiles[source];
    tiles[name]=[a+x*u,b+(1-y-h)*v,w*u,h*v];
  }
  tile('moon',6);
  rect(0,0,512,512,'#0a1823');
  rect(0,0,512,512,grad(246,252,245,'#c1354366','#10112a00'));
  c.save();c.beginPath();c.arc(255,236,188,0,Math.PI*2);c.clip();
  const sun=c.createLinearGradient(0,43,0,422);
  sun.addColorStop(0,'#ffbc64');sun.addColorStop(.51,'#ff664c');sun.addColorStop(1,'#e71265');
  rect(0,0,512,462,sun);
  for(let j=0;j<31;j++){
    const y=318+rand()*83;
    rect(j*17,y,17,123,'#151629');
    rect(j*17+5,y-9,4,14,'#151629');
  }
  for(let y=283;y<440;y+=11)rect(0,y,512,(y-267)*.05,'#17142c');
  word('夜 走',253,229,127,'#201524',333);
  c.restore();
  word('T A N O   •   東 京',256,466,32,paper,395);
  for(let y=0;y<512;y+=5)rect(0,y,512,1,'#0f172f69');
  tile('cedar',7,0,1,0,2);
  for(let j=0;j<16;j++){
    rect(j*32,0,32,256,['#915034','#a35f39','#83402c','#76432c'][j%4]);
    for(let n=0;n<42;n++)rect(j*32+rand()*31,rand()*251,rand()*1.5,rand()*123,rand()>.38?'#260d0628':'#ffc99029');
    rect(j*32,0,1.7,256,'#351b18');rect(j*32+2,0,1,256,'#ffc78199');
  }
  const light=c.createLinearGradient(0,0,0,256);
  light.addColorStop(0,'#3117109f');light.addColorStop(.28,'#ffbe750e');light.addColorStop(1,'#0c1017c4');
  rect(0,0,512,256,light);
  tile('noren',7,0,1,1,2);
  for(let i=0;i<8;i++){
    const x=64*i;
    const fold=c.createLinearGradient(x,0,x+64,0);
    fold.addColorStop(0,'#5b1613');fold.addColorStop(.32,'#c53d1a');fold.addColorStop(.69,'#a43118');fold.addColorStop(1,'#6b1a13');
    rect(x,0,64,128,fold);
    word('炭火焼鳥大衆酒場'[i],x+32,63,46,paper,49);
    for(const y of [6,11,117,121])rect(x,y,64,1,'#370c08');
    cut('flap'+i,'noren',i/8+.004,.008,.118,.485);
  }
  const labels=['生ビール','餃子','らーめん','やきとり'];
  labels.forEach((label,j)=>{
    const x=j*128;
    rect(x,128,128,128,j%2?'#172935':'#f9dfac');
    for(let k=0;k<4;k++){
      const y=145+26*k;
      rect(x+11,y-11,22,22,['#c35822','#a58745','#fdbe69','#b12819'][k]);
      for(let n=0;n<16;n++)rect(x+13+rand()*15,y-8+rand()*11,3,4,n%3?'#fff29695':'#64160899');
      word(labels[(k+j)%4],x+67,y,14,j%2?paper:'#29140f',55);
      word(['¥480','¥650','¥800','¥390'][k],x+110,y,11,'#f14729',28);
    }
    word(label,x+64,245,13,j%2?paper:'#261912',115);
    cut('menu'+j,'noren',j/4+.004,.506,.24,.485);
  });
}
