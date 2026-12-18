export function bagModel(surfaces,image){
  const badge=document.createElement('canvas');
  badge.width=384;
  badge.height=128;
  const label=badge.getContext('2d');
  label.fillStyle='#242327';
  label.fillRect(0,0,badge.width,badge.height);
  label.strokeStyle='#504b51';
  label.lineWidth=5;
  label.strokeRect(3,3,badge.width-6,badge.height-6);
  label.fillStyle='#efe9df';
  label.textAlign='center';
  label.textBaseline='middle';
  label.font='italic 900 81px system-ui';
  label.fillText('TANO',192,65);
  const artwork=new Map([['badge',{canvas:badge}]]);
  if(image){
    const canvas=document.createElement('canvas');
    canvas.width=image.width;
    canvas.height=image.height;
    canvas.getContext('2d').drawImage(image,0,0);
    artwork.set('bag',{canvas});
  }
  if(!surfaces.length)throw Error('No bag geometry is available.');
  const floor=surfaces.reduce((low,surface)=>Math.min(low,...surface.points.map(([,y])=>y)),Infinity);
  return {product:'bag',surfaces,level:point=>point,floor,paintMaterials:new Set(),artwork};
}
