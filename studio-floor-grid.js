// Screen-space fade used by the frame and bag studio floor grids.
globalThis.locklugFloorGrid={
  studioTint:'162,184,154',
  fade(x,y,width,height){
    return {x,y,radius:Math.hypot(width,height)/2,stops:[[0,.12],[.28,.12],[.54,.05],[.76,0]]};
  }
};
