const titles={
  'bespoke-bags':'Bespoke Bags',
  'rider-preview':'Rider Preview',
  'paint-shop':'Paint Shop',
  workshop:'Frame Workshop'
};

export function connectWorkspaces(root,workspaces){
  const homeTitle='LOCKLUG Studio | Bicycle Frame Design & 3D-Printed Fixtures';
  const read=()=>{
    const name=location.pathname.slice(root.pathname.length).replace(/\/$/,'');
    return Object.hasOwn(workspaces,name)?name:'';
  };
  const current=()=>Object.keys(workspaces).find(name=>workspaces[name].isOpen())??'';
  const urlFor=name=>{
    const url=new URL(name?name+'/':'./',root);
    url.search=location.search;
    url.hash=location.hash;
    return url;
  };
  const updateTitle=name=>{
    document.title=name?titles[name]+' | LOCKLUG Studio':homeTitle;
  };
  const observer=new MutationObserver(()=>{
    const before=read(),after=current();
    if(before===after)return;
    if(!after&&history.state?.locklugWorkspace){
      history.back();
      return;
    }
    const state={...history.state,locklugWorkspace:!!after};
    history[after?'pushState':'replaceState'](state,'',urlFor(after));
    updateTitle(after);
  });
  function apply(name){
    for(const [key,workspace] of Object.entries(workspaces)){
      if(key!==name&&workspace.isOpen())workspace.close();
    }
    if(name&&!workspaces[name].isOpen())workspaces[name].open();
    observer.takeRecords();
    updateTitle(name);
  }
  const initial=read();
  if(!initial&&current()){
    history.replaceState(history.state,'',urlFor(current()));
    updateTitle(current());
  }else apply(initial);
  for(const {element,attribute} of Object.values(workspaces)){
    observer.observe(element,{attributes:true,attributeFilter:[attribute]});
  }
  addEventListener('popstate',()=>apply(read()));
}
