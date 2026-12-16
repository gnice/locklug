import {pieceGrainline} from './pattern.mjs?v=pattern-guide';
const papers={letter:[215.9,279.4],a4:[210,297]};
const margin=10,header=29,overlap=12;
const ns='http://www.w3.org/2000/svg';

export function planTiles(pieces,paper){
  const [pageWidth,pageHeight]=papers[paper];
  const width=pageWidth-2*margin,height=pageHeight-2*margin-header;
  const columns=extent=>Math.max(1,Math.ceil((extent+4-overlap)/(width-overlap)));
  const rows=extent=>Math.max(1,Math.ceil((extent+4-overlap)/(height-overlap)));
  return pieces.flatMap(piece=>{
    const cols=columns(piece.width),rowCount=rows(piece.height);
    return Array.from({length:cols*rowCount},(_,i)=>{
      const col=i%cols,row=Math.floor(i/cols);
      return {piece,col,row,cols,rows:rowCount,width,height,pageWidth,pageHeight,
        x:piece.minX-2+col*(width-overlap),y:piece.minY-2+row*(height-overlap)};
    });
  });
}

export function homePrintPage(tile){
  const {piece,col,row,cols,rows,width,height,pageWidth,pageHeight,x,y}=tile;
  const page=document.createElement('section');
  page.className='home-pattern-page';
  const draw=(tag,attrs,parent=page)=>{
    const node=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    parent.append(node);
    return node;
  };
  const svg=draw('svg',{width:pageWidth+'mm',height:pageHeight+'mm',viewBox:`0 0 ${pageWidth} ${pageHeight}`});
  const label=(text,x,y,size)=>{draw('text',{x,y,'font-size':size,'font-family':'sans-serif'},svg).textContent=text;};
  label('LOCKLUG · '+piece.id+' · '+piece.label,margin,12,4);
  label(piece.material+' · Row '+(row+1)+' of '+rows+' · Column '+(col+1)+' of '+cols,margin,19,3.3);
  label('Actual size / 100% · Crosses align paper · Lettered notches align fabric',margin,26,3.1);
  draw('path',{d:'M 10 33 v -3 m 0 1.5 h 50 m 0 -1.5 v 3',fill:'none',stroke:'#222','stroke-width':.25},svg);
  label('50 mm scale check',64,33,3);
  const viewport=draw('svg',{x:margin,y:margin+header,width,height,viewBox:`${x} ${y} ${width} ${height}`,overflow:'hidden'},svg);
  const line=(points,{closed=false,dash,stroke='#222'}={})=>draw('path',{
    d:'M'+points.map(p=>p.join(',')).join('L')+(closed?'Z':''),
    fill:'none',stroke,'stroke-width':.3,...(dash?{'stroke-dasharray':dash}:{})
  },viewport);
  line(piece.cut,{closed:true});
  line(piece.outline,{closed:true,dash:'2 1',stroke:'#426b88'});
  for(const mark of piece.marks)line(mark,{stroke:'#426b88'});
  for(const mark of piece.registration??[]){
    line(mark.line,{stroke:'#143e70'});
    draw('text',{x:mark.label[0],y:mark.label[1],fill:'#143e70','font-size':3.5,
      'font-family':'sans-serif','text-anchor':'middle','dominant-baseline':'central'},viewport).textContent=mark.id;
  }
  const grain=pieceGrainline(piece);
  if(grain){
    for(const arrow of grain.lines)line(arrow,{stroke:'#426b88'});
    draw('text',{x:grain.label[0],y:grain.label[1],fill:'#143e70','font-size':3.5,
      'font-family':'sans-serif','text-anchor':'middle'},viewport).textContent='Grainline';
  }
  const cross=(a,b)=>{
    line([[a-2,b],[a+2,b]],{stroke:'#777'});
    line([[a,b-2],[a,b+2]],{stroke:'#777'});
  };
  for(const a of [...(col?[x+overlap/2]:[]),...(col+1<cols?[x+width-overlap/2]:[])]){
    for(const b of [y+16,y+height/2,y+height-16])cross(a,b);
  }
  for(const b of [...(row?[y+overlap/2]:[]),...(row+1<rows?[y+height-overlap/2]:[])]){
    for(const a of [x+16,x+width/2,x+width-16])cross(a,b);
  }
  return page;
}
