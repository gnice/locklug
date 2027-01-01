// Track each thumb independently. Capturing a button keeps a hold active
// outside its bounds, while a horizontal drag can change steering direction.
export function touchControls(root,onPress){
  // These surfaces use pointer events exclusively. Cancel the native tap
  // fallback here so a burst of taps cannot turn into a Safari smart zoom.
  // Never intercept clicks on the camera, pause menu, links or form fields.
  const world=root.ownerDocument.getElementById('world');
  const blockTap=e=>{if(e.cancelable)e.preventDefault()};
  root.addEventListener('touchstart',blockTap,{passive:false});
  root.addEventListener('touchend',blockTap,{passive:false});
  let single=false;
  world.addEventListener('touchstart',e=>{single=e.touches.length===1},{passive:true});
  world.addEventListener('touchend',e=>{
    if(single&&!e.touches.length&&e.changedTouches.length===1)blockTap(e);
    single=false;
  },{passive:false});
  const buttons=[...root.querySelectorAll('[data-key]')];
  const steering=buttons.filter(b=>['ArrowLeft','ArrowRight'].includes(b.dataset.key));
  const active=new Map(),held=new Set();
  function sync(){
    held.clear();
    for(const {button} of active.values())held.add(button.dataset.key);
    for(const button of buttons)button.classList.toggle('held',held.has(button.dataset.key));
  }
  function release(e){if(active.delete(e.pointerId))sync()}
  for(const button of buttons){
    button.oncontextmenu=e=>e.preventDefault();
    button.onpointerdown=e=>{
      if(e.button!==0)return;
      button.setPointerCapture(e.pointerId);
      const split=steering.includes(button)?(steering[0].getBoundingClientRect().right+steering[1].getBoundingClientRect().left)*.5:null;
      active.set(e.pointerId,{button,split});sync();onPress?.(button.dataset.key);
    };
    button.onpointermove=e=>{
      const state=active.get(e.pointerId);
      if(state?.split==null||Math.abs(e.clientX-state.split)<3)return;
      const next=steering[Number(e.clientX>state.split)];
      if(next!==state.button){state.button=next;sync()}
    };
    button.onlostpointercapture=button.onpointerup=button.onpointercancel=release;
  }
  return {has:key=>held.has(key),clear(){active.clear();sync()}};
}
export function label(el,value){
  const text=String(value);
  if(el.textContent!==text)el.textContent=text;
}
