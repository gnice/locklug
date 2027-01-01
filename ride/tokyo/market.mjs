import {stores} from './district.mjs?v=year2';

export function market(c,tile,rect,word,grad,tiles){
  const ink='#100b1c',cream='#fff0bc';
  function path(d,fill,x=0,y=0,r=1){
    c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=fill;c.fill(new Path2D(d),'evenodd');c.restore();
  }
  function disc(x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function line(d,col,w=2){
    c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d));
  }
  function wide(name,i){
    tile(name,26+(i>>2),i%4,4);c.save();c.translate(0,512);c.rotate(-Math.PI/2);
    c.beginPath();c.rect(0,0,512,128);c.clip();
  }
  stores.forEach(([name,jp,lit,shade,logo],i)=>{
    wide('barShop'+i,i);
    const paper=i===2||i===7||i===10;
    rect(0,0,512,128,paper?lit:ink);
    const emblem=paper?ink:lit;
    disc(64,64,53,emblem);disc(64,64,49,paper?lit:ink);
    path(logo,emblem,64,64,1.02);
    if(i%2===0){
      rect(130,13,358,3,emblem);rect(130,112,358,3,emblem);
    }
    c.shadowBlur=paper?0:10;c.shadowColor=lit;
    word(name,309,68,83,emblem,346,[0,7,10,11].includes(i)?'Georgia':'Arial Black');
    c.restore();
    // The left end of a fascia doubles as an illuminated hanging crest.
    const [a,b,u,v]=tiles['barShop'+i];tiles['crest'+i]=[a,b,u,v*.25];
    tile('display'+i,20+(i>>1),0,1,i%2,2);
    c.save();c.beginPath();c.rect(0,0,512,256);c.clip();
    rect(0,0,512,256,grad(220,75,318,shade,ink));
    for(let x=64;x<512;x+=132){
      rect(x-18,12,36,4,lit);rect(x-81,14,162,206,grad(x,63,110,lit+'70',lit+'00'));
    }
    // Backlit display cases, drawn at the actual aspect of the windows.
    if(i===0){
      for(let x=14;x<512;x+=9)rect(x,0,3,256,'#21111955');
      for(let j=0;j<3;j++){
        const y=49+55*j;
        rect(26,y+21,335,7,ink);
        for(let x of [54,237])rect(x,y-8,5,38,'#df9f49');
        path('M0 0H220V21H57Q10 20 0 0',cream,34,y,1-.07*j);
        rect(253-15*j,y+1,87,14,ink);rect(250-15*j,y,8,17,lit);
        rect(266-15*j,y+6,42,2,'#c37936');
      }
    }else if(i===1||i===4){
      for(let x=0;x<512;x+=22)rect(x,0,6,256,'#11072288');
      for(let x of [74,188,302]){
        disc(x,119,51,ink);disc(x,119,49,shade);disc(x,119,46,ink);
        path(logo,x===188?cream:lit,x,120,.99);
        rect(x-1,0,2,70,ink);
      }
    }else if(i===2){
      for(let j=0;j<2;j++){
        for(let x=26;x<185;x+=31){
          rect(x,42+j*51,23,34,ink);rect(x+5,50+j*51,13,12,lit);
        }
        rect(17,76+j*51,175,5,'#361727');
      }
      rect(203,102,139,61,'#210f23');rect(200,98,146,26,cream);
      for(let x of [227,279]){
        rect(x,122,9,14,ink);rect(x-6,138,23,18,lit);
        rect(x-9,82,28,14,cream);
      }
      rect(15,160,345,12,lit);rect(27,172,325,84,'#351623');
      for(let x=32;x<351;x+=14)rect(x,172,5,84,'#63312a');
      for(let x of [65,185,289]){rect(x-24,179,48,10,ink);rect(x-5,186,10,70,ink)}
    }else if(i===3||i===5||i===11){
      for(let j=0;j<2;j++)for(let x=66;x<=315;x+=115){
        const y=68+j*99;
        rect(x-45,y-41,90,86,ink);disc(x,y,34,shade);
        disc(x,y,30,ink);disc(x,y,13,j===0?lit:cream);
        if(i===5)line('M'+x+' '+(y-23)+'v23l17 6',cream,4);
        if(i===11){disc(x,y,10,ink);disc(x-8,y-10,4,cream)}
        rect(x-48,y+44,96,3,lit);
      }
    }else if(i===6){
      for(let x of [90,275]){disc(x,146,66,ink);disc(x,146,57,lit);disc(x,146,54,shade)}
      line('M90 146L155 70L185 146H90M185 146L249 80L155 70M249 80L275 146M155 70L145 45M125 44H168M249 80L240 47H278',ink,11);
      line('M90 146L155 70L185 146H90M185 146L249 80L155 70M249 80L275 146',cream,4);
    }else if(i===7){
      for(let x of [83,191,295]){
        disc(x,55,19,ink);path('M-44 11L-14 0H14L44 11L47 111H-47Z',ink,x,77);
        path(logo,lit,x,102,.64);rect(x-4,182,8,52,ink);
      }
    }else if(i===8){
      for(let x=44;x<345;x+=68){
        rect(x-24,168,48,55,ink);
        for(let q=0;q<12;q++){
          const bx=x+Math.sin(q*7+x)*29,by=67+Math.sin(x+q*3)*42+q*6;
          line('M'+x+' 169L'+bx+' '+by,'#356d46',3);
          path(logo,[lit,cream,'#f34e62'][q%3],bx,by,.4);
        }
      }
    }else if(i===9){
      for(let x=20;x<332;x+=114){
        rect(x,39,102,185,ink);rect(x+3,41,96,15,lit);
        rect(x+10,65,82,69,shade);path(logo,lit,x+51,96,.86);
        rect(x+3,143,96,5,lit);rect(x+13,140,9,5,cream);
      }
    }else{
      for(let j=0;j<4;j++){
        for(let x=20;x<350;x+=13)rect(x,74+45*j,11,-24-(j+x*3)%17,[lit,ink,'#822629',cream,'#652943'][x%5]);
        rect(12,74+j*45,345,7,ink);
      }
    }
    rect(366,0,146,256,ink);rect(376,19,121,190,shade);
    rect(383,25,108,171,'#100923b0');
    word(jp,436,108,50,lit,106);rect(472,146,5,32,lit);
    for(const x of [56,209,406])path('M0 0H24L-41 256H-65Z','#fffcec0c',x);
    rect(0,238,512,18,ink);rect(0,236,512,2,lit);
    c.restore();
  });

  for(let i=0;i<4;i++){
    wide('barEspinosa'+i,12+i);
    const col=['#ffd68c','#ff4369','#8dfffb','#f2e4c2'][i];
    rect(0,0,512,128,[ink,'#290927','#071724','#912637'][i]);
    if(i===0||i===3){
      rect(13,12,486,3,col);rect(13,112,486,3,col);
      word(i?'Espinosa':'ESPINOSA',256,68,91,col,450,i?'Georgia':'Times New Roman');
      for(const x of [24,488])path('M0 -10L6 0L0 10L-6 0Z',col,x,62);
    }else{
      c.transform(1,0,-.22,1,14,0);c.shadowBlur=11;c.shadowColor=col;
      word('ESPINOSA',256,69,91,col,445,'Arial Black');
      for(let x=0;x<3;x++)rect(322+x*44,112,38,6,cream);
    }
    c.restore();
  }
  for(let i=0;i<16;i++){
    tile('lamp'+i,30+(i>>3),i%2,2,(i>>1)%4,4);
    c.save();c.beginPath();c.rect(0,0,256,128);c.clip();
    const color=['#f72812','#ffa837','#ec295d','#00aba6','#ff6334','#b5298c','#ffc766','#f6391c',
      '#008bea','#ff9849','#e82d29','#7844ce','#ff9734','#ef5c74','#29c5b8','#df3114'][i];
    const g=c.createLinearGradient(0,0,0,128);
    g.addColorStop(0,'#4d0e27');g.addColorStop(.21,color);g.addColorStop(.52,i%3===0?'#ffbe62':i%4===2?'#fff1ca':color);
    g.addColorStop(.78,color);g.addColorStop(1,'#49132d');rect(0,0,256,128,g);
    for(let y=0;y<128;y+=4)rect(0,y,256,1,'#44121c55');
    for(let y of [17,21,106,110])rect(0,y,256,2,ink);
    for(let x=32;x<256;x+=64){
      const tint=i%4===1?cream:'#370e22';
      if(i%4===0)word(['祭','酒','夢','福'][i>>2],x,65,47,tint,50);
      if(i%4===1)path(stores[[4,8,1,0][i>>2]][4],tint,x,65,.62);
      if(i%4===2)for(let y=33;y<105;y+=17)for(let n=0;n<3;n++)line('M'+(x-32)+' '+(y+4*n)+'q16 -17 32 0t32 0','#671228aa',1.6);
      if(i%4===3)for(let j=0;j<4;j++)rect(x-32+j*16,26,8,76,'#1c113377');
    }
    c.restore();
  }
}
