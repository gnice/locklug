import {quayArt} from './quay-art.mjs?v=quay1';
import {paintBackstreet} from './backstreet.mjs?v=13';
import {market} from './market.mjs?v=year2';
import {drawMarks} from './signage.mjs?v=13';
import * as T from 'https://esm.sh/three@0.181.1';

// All of the alley's printed surfaces share one texture.
export function paint(){
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=4096;
  const c=canvas.getContext('2d'),tiles={};
  let seed=54;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function tile(name,i,part=0,n=1,row=0,rows=1){
    const x=i%4*512+part*512/n,y=(i>>2)*512+row*512/rows;
    c.setTransform(1,0,0,1,x,y);
    tiles[name]=[(x+2)/canvas.width,1-(y+512/rows-2)/canvas.height,(512/n-4)/canvas.width,(512/rows-4)/canvas.height];
  }
  function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function word(t,x,y,sz,col,max=500,font='Arial'){
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
    c.font='900 '+sz+'px "'+font+'","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif';
    c.fillText(t,x,y,max);
  }
  function grad(x,y,r,a,b){
    let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  const shop=['焼き鳥','ラーメン','深夜食堂','たこ焼','居酒屋','珈琲','酒場','すし','餃子','電気街','カラオケ','焼肉','古着','夜明け','喫茶店','立ち呑み'];
  const colors=['#ff2247','#00efec','#fe9f18','#ff419a','#ff5123','#33caff','#fd2876','#e377ff'];
  for(let i=0;i<16;i++){
    tile('sign'+i,i>>2,i%4,4);
    const col=colors[i%8],dark=i%3===0||i%4===1;
    rect(0,0,128,512,dark?'#100921':col);
    c.lineWidth=5;c.strokeStyle=dark?col:'#ffdcae';c.strokeRect(8,9,112,494);
    c.fillStyle=col;c.shadowBlur=13;c.shadowColor=col;
    [...shop[i]].forEach((t,j)=>word(t,64,30+(j+.5)*405/shop[i].length,89,dark?col:'#fff9da',95));
    c.shadowBlur=0;word(['YOKO','24H','OPEN','B1'][i%4],64,466,30,'#fffceb',92);
  }
  for(let i=0;i<4;i++){
    tile('window'+i,4+(i>>1),0,1,i%2,2);c.save();c.scale(1,.5);c.beginPath();c.rect(0,0,512,512);c.clip();
    rect(0,0,512,512,'#100c1c');
    rect(10,12,492,445,grad(290,100,449,['#fff3ba','#ff8531','#d14183','#72eeff'][i],['#78312a','#4d1820','#271538','#081230'][i]));
    for(let j=0;j<4;j++){
      let y=119+j*96;
      rect(8,y,496,10,'#22121a');
      for(let x=19;x<480;x+=16+rand()*14){
        if(rand()<.3)continue;
        let h=rand()*34+17;
        rect(x,y-h,14,h,'#261321bb');rect(x+4,y-h-18,6,18,'#180a19c0');
        rect(x+2,y-h*.75,10,h*.55,rand()>.5?'#ffb46591':'#100c1f80');
      }
    }
    for(let x=0;x<=512;x+=i===0?32:128)rect(x-5,0,10,512,'#180c17');
    rect(0,388,512,17,'#180c17');rect(0,405,512,107,'#371725');
    for(let x=12;x<512;x+=95){
      rect(x,440,60,12,'#100819');rect(x+9,449,6,63,'#130c19');rect(x+46,449,6,63,'#130c19');
    }
    for(let x=0;x<512;x+=128){
      rect(x+1,0,125,135,['#58122af5','#1a193ef7','#970c2cef','#1a2551f3'][i]);
      word(['やきとり','酒とおでん','赤提灯屋','深夜喫茶'][i][x/128],x+64,72,75,'#ffdfb8',112);
      rect(x+2,128,123,3,'#dba17b');
    }
    c.restore();
  }
  quayArt(c,tile,rect,word,grad,tiles);
  for(let i=0;i<2;i++){
    tile('tower'+i,8,0,1,i,2);c.save();c.scale(1,.5);
    rect(0,0,512,512,i?'#1b152d':'#101128');
    for(let y=12;y<512;y+=48)for(let x=7;x<512;x+=32){
      rect(x,y,26,29,rand()<.69?'#262342':['#6672b6','#a47879','#f0ae70','#60bdcc'][Math.floor(rand()*4)]);
      rect(x,y+6,26,2,'#1a112861');
    }
    c.restore();
  }
  tile('vending',10);
  rect(0,0,512,512,'#cc113e');rect(16,20,480,267,'#edffff');
  for(let y=81;y<270;y+=65){
    rect(22,y,468,9,'#365880');
    for(let x=30;x<479;x+=39){
      let col=colors[Math.floor(rand()*8)];
      rect(x,y-39,27,37,col);rect(x+3,y-44,21,5,'#425365');rect(x+2,y-28,22,10,'#fff');
      rect(x+4,y-41,3,37,'#ffffff91');rect(x+5,y+2,16,3,'#4ffaff');
    }
  }
  word('SODA',154,355,80,'#fff',262);rect(314,311,159,48,'#1a1727');rect(338,323,63,12,'#42fec4');
  rect(69,423,368,48,'#1a1727');rect(72,425,362,7,'#611b38');
  tile('ac',12,0,1,0,2);c.save();c.scale(1,.5);
  rect(0,0,512,512,'#9292ab');rect(18,26,467,457,'#50526f');
  for(let y=36;y<477;y+=12)rect(21,y,460,6,'#1f2142');
  for(let i=1;i<12;i++){c.beginPath();c.arc(242,256,i*16,0,7);c.strokeStyle='#9996b1';c.lineWidth=4;c.stroke()}
  rect(398,32,86,448,'#777793');
  c.restore();
  tile('paper',13,0,1,0,2);c.save();c.scale(1,.5);
  rect(0,0,512,512,'#211627');rect(13,13,486,486,'#ffd89f');
  word('本日のおすすめ',255,68,62,'#ac0226',450);
  ['刺身  盛り合せ','串焼き  五本','生ビール','ハイボール','冷やしトマト'].forEach((t,j)=>word(t,255,155+j*67,53,'#281626',445));
  c.restore();
  paintBackstreet(c,tile,rect,word,grad);
  for(let i=0;i<4;i++){
    tile('bar'+i,14,i,4);
    // Rotated art for wide fascias.
    c.translate(0,512);c.rotate(-Math.PI/2);
    rect(0,0,512,128,['#ffba6b','#200e23','#d60a43','#0d1336'][i]);
    c.shadowColor=colors[i];c.shadowBlur=12;
    word(['大衆酒場   夜市','BAR  ✧  LUNA','らーめん   龍','NIGHT  OWL'][i],256,68,71,['#341923','#43ffff','#fff9cf','#ff68dc'][i],470);
    c.shadowBlur=0;
  }
  for(let i=0;i<3;i++){
    tile('gate'+i,15,i,4);
    c.translate(0,512);c.rotate(-Math.PI/2);
    rect(0,0,512,128,'#101225');
    word(['02    MINI VELO','03    AERO','FINISH   終点'][i],256,70,78,['#49ffff','#ffc748','#fff'][i],478);
  }
  // Repurpose the flat-white swatch in the existing atlas. No additional
  // textures or material changes are needed for the two new districts.
  tile('barTrain',15,3,4,0,2);
  c.save();c.translate(0,256);c.rotate(-Math.PI/2);
  rect(0,0,256,128,'#92a4af');
  rect(0,0,256,14,'#273042');rect(0,102,256,26,'#344155');
  rect(0,72,256,9,'#00cbf1');rect(0,84,256,3,'#005284');
  for(const x of [6,66,144,204]){
    const door=x===66||x===144;
    if(door){
      rect(x-4,17,54,87,'#485668');rect(x-2,19,50,83,'#9aaeb5');
      rect(x+22,19,2,83,'#263245');
    }
    rect(x,28,46,37,'#102035');
    rect(x+3,31,40,30,'#ffe5b0');rect(x+3,32,40,4,'#ffffef');
    for(let i=0;i<2;i++){
      const h=40+((x+i*5)%11);
      rect(x+8+20*i,h,8,11,'#635352');
      rect(x+5+20*i,h+9,15,61-h-9,'#394457');
    }
    if(door)rect(x+21,28,4,40,'#283149');
  }
  rect(126,0,5,128,'#121d28');c.restore();
  tile('barStation',15,3,4,2,4);
  c.save();c.translate(0,128);c.rotate(-Math.PI/2);
  c.scale(.25,1);rect(0,0,512,128,'#081529');rect(8,113,496,7,'#31ebff');
  word('02   地下鉄   METRO  →',256,60,59,'#fff9dc',475);c.restore();
  tile('barExpress',15,3,4,6,8);
  c.save();c.translate(0,64);c.rotate(-Math.PI/2);c.scale(.125,1);
  rect(0,0,512,128,'#062925');rect(8,114,496,7,'#ffa62a');
  word('03   首都高速   EXPRESS  ↑',256,60,60,'#fff9dc',475);c.restore();
  for(let i=0;i<2;i++){
    tile(i?'right':'left',15,9+i,12,7,8);
    rect(0,0,43,64,'#081026');c.beginPath();
    c.moveTo(i?8:35,9);c.lineTo(i?34:9,32);c.lineTo(i?8:35,55);
    c.strokeStyle='#ff9720';c.lineWidth=9;c.stroke();
  }
  tile('solid',15,11,12,7,8);rect(0,0,43,64,'white');
  drawMarks(c,tile,word,rect);
  market(c,tile,rect,word,grad,tiles);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return {map,tiles};
}
