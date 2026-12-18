import {createBagOrbit} from '../../bag-shop/orbit.mjs?v=direct-parts';
import {makePattern,styles,packStyles} from '../../bag-shop/pattern.mjs?v=wide-pocket-fit';

const designs=[
  {id:'ultraviolet',name:'Ultraviolet',material:'ECOPAK-style laminate',
    description:'A low-profile frame bag with an angled nose, four top mounts, and a wide zip pocket.',
    bag:{style:'frame',width:445,height:180,depth:65,material:'ecopak',color:'#7656b3',
      mountCount:4,mountRear:18,mountFront:78,zipShield:'flap',stabilizers:2,pocketWidth:135,
      customCorners:[[0,0],[100,0],[80,70],[56,100],[14,86]],cornerCurves:[9,12,14,17,10]}},
  {id:'deep-current',name:'Deep Current',material:'Ballistic nylon',
    description:'A teal roll-top with a lined main compartment, a laptop sleeve, and bottle pockets on both sides.',
    bag:{style:'backpack',packStyle:'rolltop',width:310,height:415,depth:155,color:'#227373',
      material:'ballistic',packLining:'lined',packSleeve:'sleeve',packSidePockets:2,packCollar:140,packBase:'reinforced',pockets:1,pocketClosure:'zip'}},
  {id:'night-shift',name:'Night Shift',material:'Cordura nylon',
    description:'A slate messenger bag with a full front flap, two clips, and a padded shoulder strap.',
    bag:{style:'backpack',packStyle:'messenger',width:390,height:275,depth:135,color:'#4c5365',
      material:'cordura',packFlap:225,packLining:'lined',connector:'Side-release buckle',padding:6,pockets:2,pocketClosure:'zip'}},
  {id:'saffron-dash',name:'Saffron Dash',material:'Waxed canvas',
    description:'A mustard handlebar bag with a top zipper and a front pocket for things you reach for at every stop.',
    bag:{style:'bar',width:265,height:155,depth:135,color:'#b88737',material:'canvas',
      access:'top',zipShield:'garage',pocketClosure:'zip',pocketDepth:24}},
  {id:'lichen-pair',name:'Lichen Pair',material:'Cordura nylon',
    description:'An olive pannier pair with clipped lower corners and zip pockets for smaller items.',
    bag:{style:'pannier',width:295,height:325,depth:140,color:'#6c7949',material:'cordura',
      zipShield:'flap',straps:3,pocketClosure:'zip',pocketDepth:25}},
  {id:'ember-roll',name:'Ember Roll',material:'Ripstop nylon',
    description:'A burnt-orange barrel bag with a long zipper for quick access from the bars.',
    bag:{style:'burrito',width:240,height:110,depth:110,color:'#b65236',material:'ripstop',pockets:0,straps:2}}
];
const gallery=document.querySelector('#gallery');
function append(parent,tag,value,className){
  const node=document.createElement(tag);
  if(value)node.textContent=value;
  if(className)node.className=className;
  parent.append(node);
  return node;
}
for(const {id,name,designer='TANO Studio',material,description,bag} of designs){
  const options={seam:10,pockets:1,pocketClosure:'open',pocketWidth:100,pocketHeight:100,
    pocketPosition:54,pocketDepth:18,padding:0,webbing:20,strapLength:180,fillLevel:70,
    closure:'zip',zipShield:'garage',connector:'Hook-and-loop',...bag};
  const card=append(gallery,'article',null,'bag-card');
  card.id=id;
  const preview=document.createElementNS('http://www.w3.org/2000/svg','svg');
  preview.setAttribute('class','bag-preview');
  preview.setAttribute('viewBox','20 6 660 365');
  preview.setAttribute('aria-hidden','true');
  card.append(preview);
  const copy=append(card,'div',null,'bag-copy');
  const kind=(packStyles[bag.packStyle]??styles[bag.style]).name;
  append(copy,'small',kind+' · '+material);
  append(copy,'h2',name);
  append(copy,'small','By '+designer);
  append(copy,'p',description);
  const edit=append(copy,'a','Remix in Bag Studio','cta');
  edit.setAttribute('aria-label','Remix '+name+' in Bag Studio');
  const query=new URLSearchParams({...options,catalog:'1',design:id});
  if(bag.customCorners){
    query.set('customCorners',JSON.stringify(bag.customCorners));
    query.set('cornerCurves',JSON.stringify(bag.cornerCurves));
  }
  edit.href='../../bag-shop/?'+query.toString();
  const modelOptions={...options};
  if(bag.customCorners){
    const maxY=Math.max(...bag.customCorners.map(([,y])=>y));
    modelOptions.fittedOutline=bag.customCorners.map(([x,y])=>[x*bag.width/100,y*bag.height/maxY]);
  }
  createBagOrbit(preview,{thumbnail:true,id:'gallery-'+id}).update(makePattern(modelOptions),modelOptions,bag.color);
}

const submission=document.querySelector('#bag-submission');
const status=document.querySelector('#submission-status');
const publicStudio=new URL('https://gnice.github.io/locklug/bag-shop/');
const localStudio=new URL('../../bag-shop/',location.href);
const incoming=new URLSearchParams(location.hash.slice(1)).get('design');
if(incoming){
  submission.elements.design.value=publicStudio.href+'?'+incoming;
  submission.scrollIntoView({block:'center'});
}
submission.addEventListener('submit',event=>{
  event.preventDefault();
  const values=new FormData(submission);
  const link=URL.canParse(values.get('design'))?new URL(values.get('design')):null;
  if(!link||![publicStudio,localStudio].some(studio=>link.origin===studio.origin&&link.pathname===studio.pathname)||
    !Object.hasOwn(styles,link.searchParams.get('style'))){
    status.textContent='Use an Advanced Bag Studio design link with a bag style selected.';
    status.hidden=false;
    return;
  }
  const draft=new URL('https://github.com/gnice/locklug/issues/new');
  draft.searchParams.set('title','Bag gallery submission: '+values.get('name').trim());
  draft.searchParams.set('body',[
    'Bag: '+values.get('name').trim(),
    'Designer: '+values.get('designer').trim(),
    'Design: '+publicStudio.href+link.search,
    'About the bag: '+values.get('notes').trim()
  ].join('\n\n'));
  location.assign(draft);
});
