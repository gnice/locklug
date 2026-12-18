const root=new URL('./',import.meta.url);
const base=document.createElement('base');
base.href=root.href;
document.head.prepend(base);

try{
  const response=await fetch(new URL('index.html',root));
  if(!response.ok)throw Error('Studio unavailable');
  const shell=new DOMParser().parseFromString(await response.text(),'text/html');
  const scripts=[...shell.body.querySelectorAll('script[src]')];
  for(const script of scripts)script.remove();
  for(const asset of shell.head.querySelectorAll('style,link[rel=stylesheet],meta[name="locklug-real-view-ai-endpoint"],meta[name="theme-color"]')){
    document.head.append(asset);
  }
  document.body.replaceChildren(...shell.body.childNodes);
  // Fetch dependencies together. Ordered classic scripts still execute in DOM order.
  await Promise.all(scripts.map(asset=>new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.async=false;
      script.src=asset.getAttribute('src');
      script.onload=resolve;
      script.onerror=reject;
      document.body.append(script);
    })));
}catch(error){
  console.error(error);
  const status=document.createElement('p');
  status.setAttribute('role','alert');
  status.textContent='Studio could not load. Refresh to try again.';
  document.body.append(status);
}
