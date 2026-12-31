// Links contain only the course and the time to beat, in centiseconds.
export function challengeTime(params,event){
  const raw=params.get('beat');
  if(!/^[1-9]\d{1,6}$/.test(raw))return 0;
  if(event!==undefined&&String(event)!==params.get('event'))return 0;
  return Number(raw)/100;
}
export function challengeLink(href,elapsed,event){
  const url=new URL(href);
  url.search=url.hash='';
  url.searchParams.set('beat',Math.round(elapsed*100));
  if(event!==undefined)url.searchParams.set('event',event);
  return url.href;
}
export function result(target,time,goal,event){
  if(goal){
    const delta=Math.round(time*100)-Math.round(goal*100);
    const msg=document.createElement('div');
    msg.textContent=delta===0?'Challenge tied':(delta<0?'Faster by ':'Slower by ')+(Math.abs(delta)/100).toFixed(2)+' s';
    target.append(msg);
  }
  const btn=document.createElement('button');
  btn.className='challenge';btn.textContent='Copy challenge link';
  btn.onclick=async()=>{
    const link=challengeLink(location.href,time,event);
    try{await navigator.clipboard.writeText(link);btn.textContent='Challenge link copied'}
    catch{
      const box=document.createElement('input');box.readOnly=true;box.value=link;
      box.setAttribute('aria-label','Challenge link');btn.replaceWith(box);box.select();
    }
  };
  target.append(btn);
}
