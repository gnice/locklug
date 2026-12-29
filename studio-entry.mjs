const root=new URL('./',import.meta.url);
const base=document.createElement('base');
base.href=root.href;
document.head.prepend(base);

try{
  // Keep versioned preview links on the intended shell even when a
  // previous visit left the unversioned index in the browser cache.
  const index=new URL('index.html',root);
  const version=new URLSearchParams(location.search).get('v');
  if(version&&/^[a-f0-9]{7,40}$/i.test(version))index.searchParams.set('v',version);
  // A local named preview can otherwise pick up a cached pre-release
  // shell. Tie its cache key to the versioned rider entry module.
  else if(location.pathname.endsWith('/rider-preview/')){
    const shellVersion=new URL(import.meta.url).searchParams.get('v');
    if(shellVersion)index.searchParams.set('v',shellVersion);
  }
  const response=await fetch(index);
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
