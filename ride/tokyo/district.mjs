import {storefront} from './signage.mjs?v=13';

// Each themed window has its own hanging emblem, palette and display case.
export const stores=[
  ['KIBA','刃物','#ffe5af','#883216','M-35 22L6 -19L11 -14L-9 14Q-20 24 -35 22ZM10 -23L26 -39L32 -33L16 -17ZM-33 -21L-20 -34L-4 -15L-15 -5ZM-9 1L3 -9L32 26L22 35Z'],
  ['NINJA STOP','忍','#ff3755','#71142f','M0 -40L10 -11L40 0L11 11L0 40L-11 11L-40 0L-10 -11ZM0 -7L-7 0L0 7L7 0Z'],
  ['KIRI COFFEE','珈琲','#ffc884','#71311e','M-32 -9H31Q45 6 21 12Q17 24 -4 24Q-32 24 -32 -9ZM24 -3V6Q36 4 29 -3ZM-33 29H31V33H-33ZM-14 -15Q-28 -27 -11 -35Q-18 -25 -14 -15ZM5 -16Q-11 -30 7 -39Q-1 -26 5 -16Z'],
  ['SIDE B','音盤','#ff63cb','#522654','M0 -37A37 37 0 1 0 .01 -37ZM0 -15A15 15 0 1 0 .01 -15ZM0 -4A4 4 0 1 0 .01 -4Z'],
  ['KITSUNE','狐面','#ff6b39','#843020','M-32 -36L-10 -20H10L32 -36L25 9L0 36L-25 9ZM-23 -7L-8 9H-3L-8 -3ZM23 -7L8 9H3L8 -3Z'],
  ['BLUE HOUR','時計','#87dbff','#14396b','M-13 -40H13L17 -25A30 30 0 0 1 17 25L13 40H-13L-17 25A30 30 0 0 1 -17 -25ZM0 -24A24 24 0 1 0 .01 -24ZM-2 -20H2V0L15 7L11 11L-2 2Z'],
  ['VELO 9','輪業','#73ffbc','#164a4a','M-36 -25H-22L-7 4L17 -25H35L-10 32ZM-6 -25H8L-3 -10L-11 -10Z'],
  ['NOCTURNE','仕立','#f2d6a0','#452a45','M-23 -33L-35 -15L-20 -11L-23 2L0 36L-8 -19ZM23 -33L35 -15L20 -11L23 2L0 36L8 -19ZM0 -25L-7 -14L0 5L7 -14Z'],
  ['BLOOM','花屋','#ff9bc2','#38554e','M0 -6C-43 -39 -47 19 -6 4C-46 40 16 53 0 8C26 55 53 0 7 2C55 -7 14 -53 3 -8C5 -60 -38 -32 0 -6Z'],
  ['PIXEL CLUB','遊戯','#5aecff','#66269c','M-32 3H-23V-11H-13V-21H13V-11H23V3H32V20H20V10H9V19H-9V10H-20V20H-32ZM-15 -5V3H-8V-5ZM15 -5V3H8V-5Z'],
  ['RŌNIN','古書','#ffcc54','#82422a','M-34 -26L-3 -19V32L-34 24ZM34 -26L3 -19V32L34 24Z'],
  ['MIDNIGHT','写真','#c49bff','#34359a','M-36 -22H-15L-10 -30H10L15 -22H36V27H-36ZM0 -16A19 19 0 1 0 .01 -16ZM0 -9A12 12 0 1 0 .01 -9Z']
];

// A seeded shuffle bag avoids repeating neighboring shops across chunk edges.
function hash(n){
  n=Math.imul(n^n>>>16,0x7feb352d);
  n=Math.imul(n^n>>>15,0x846ca68b);
  return (n^n>>>16)>>>0;
}
const order=[2,7,0,4,1,3,5,6,8,9,10,11,12,13,14,15];
while(order.length<336){
  const i=order.length;
  const bag=Array.from({length:16},(_,j)=>j);
  for(let j=15;j>0;j--){
    const q=hash(i*999+j)%(j+1);
    [bag[j],bag[q]]=[bag[q],bag[j]];
  }
  for(let j=0;j<8;j++)if(order.slice(-8).includes(bag[j])){
    const q=bag.findIndex((n,k)=>k>j&&!order.slice(-8).includes(n));
    [bag[j],bag[q]]=[bag[q],bag[j]];
  }
  order.push(...bag);
}

export function shopAt(k,side){
  const i=k*2+Number(side===1),seed=hash(i+379);
  const kind=order[i]??seed%16;
  const {blade,fascia,marquee}=storefront(k,side);
  let wall=fascia!==null?'barLogo'+fascia:kind<12?'barShop'+kind:'bar'+(kind-12);
  let sign=marquee!==null?'barLogo'+marquee:blade!==null?'blade'+blade:
    kind<12&&seed%4!==0?'crest'+kind:'sign'+((kind+seed%3*5)%16);
  // One of each five addresses carries a signature, on one of its two signs.
  const block=Math.floor(i/5);
  if(i>=0&&i<300&&i%5===(block===0?0:block===1?1:block===2?2:1+hash(block+38)%3)){
    const label='barEspinosa'+((block*3+1)%4);
    if(fascia!==null||(block%2===1&&blade===null&&marquee===null))sign=label;
    else wall=label;
  }
  return {wall,sign,kind,seed};
}

export function festoon(k){
  const block=Math.floor(k/3),seed=hash(725+block);
  if(k!==3*block+(block===0?2:seed%2+1))return null;
  const count=block===0?8:5+(seed>>>4)%5,pattern=(seed>>>7)%5;
  const family=[0,4,8,12,6,1,11,3,14,9,5,15,7,2,10,13][(block+16)%16];
  const lamps=Array.from({length:count},(_,j)=>{
    const pair=Math.min(j,count-1-j);
    const style=(family+[j%2,pair%3,j===(count>>1)?5:0,Math.floor(j/2)%2,hash(k+j)%4][pattern])%16;
    return {style,scale:(8/(count+1))**.5*(.72+.12*((pair+pattern)%3)),drop:pattern===1?.16*(j%2):pattern===4?.11*pair:0};
  });
  return {lamps,sag:.34+seed%74*.01,skew:((seed>>>11)%9-4)*.38};
}
