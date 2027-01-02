import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {defaults,draft,sheet,offset,markWarnings} from '../studio/kit-pattern.mjs';
import {collection,dress,thumbnail,styles,outfit,startingKit,palette,looks,texture} from '../studio/kit-art.mjs';

import {skinAt,shapeOf,initialKit} from '../studio/character.mjs';
// Older Rider Preview modules still request this file from their shadow root.
const fallback=readFileSync(new URL('../studio/outfit-strip.css',import.meta.url),'utf8').trim();
const characterSource=readFileSync(new URL('../studio/character.mjs',import.meta.url),'utf8');
assert.ok(fallback.includes('.look svg')&&characterSource.includes(fallback),'Keep legacy and inline outfit layouts in sync');

// Opening defaults apply once, without rewriting outfit presets or saved riders.
const prior={kit:{...dress('boardwalk'),bodyType:'female',hairStyle:'bun',shape:{hips:8}},measures:defaults()};
const original=structuredClone(prior);
for(const query of ['','?look=boardwalk','?look=race','?body=male']){
  const {kit}=initialKit([prior],query);
  assert.equal(kit.bodyType,'male');
  assert.equal(kit.hairStyle,'crop');
  assert.equal(kit.glasses,'none');
}
assert.equal(initialKit([prior],'').kit.shape.hips,8);
assert.equal(initialKit([],'?body=female').kit.bodyType,'female');
assert.deepEqual(prior,original);
assert.equal(dress('boardwalk').glasses,'round');
for(const [id] of collection){
  assert.equal(dress(id).skin,startingKit().skin);
  for(const skin of ['#7a3a16',skinAt(0),skinAt(51),skinAt(100)]){
    assert.equal(dress(id,{skin}).skin,skin);
  }
}
assert.equal(skinAt(40),startingKit().skin);
for(let i=0;i<=100;i++)assert.match(skinAt(i),/^#[a-f0-9]{6}$/);
const m=defaults(),k=startingKit();
const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y);
const size=s=>s.match(/width="(\d+)mm" height="(\d+)mm"/)[0];
const area=p=>Math.abs(p.reduce((sum,[a,b],i)=>sum+a*p[(i+1)%p.length][1]-b*p[(i+1)%p.length][0],0))/2;
assert.deepEqual(offset([[0,0],[100,0],[100,100],[0,100]],7),[[-7,-7],[107,-7],[107,107],[-7,107]]);
assert.throws(()=>draft({...m,chest:NaN},false));
assert.throws(()=>draft({...m,leg:59},true));
for(const long of [false,true]){
  for(const config of [m,{...m,chest:110,hip:108,thigh:63,arm:36,waist:96,seam:10,bleed:20}]){
    const pieces=draft(config,long);
    assert.equal(pieces.length,10);
    for(const {line,cut,bleed} of pieces){
      assert.ok(area(bleed)>area(cut)&&area(cut)>area(line));
      assert.ok(bleed.flat().every(Number.isFinite));
    }
    for(const torso of pieces.slice(0,2)){
      for(const arm of pieces.slice(2,4)){
        near(length(torso.line[24],torso.line[25]),length(arm.line[1],arm.line[2]));
        near(length(arm.line[2],arm.line[3]),length(arm.line[4],arm.line[5]));
      }
    }
    for(const p of pieces.slice(6)){
      const l=p.line;
      near(length(l.at(-4),l.at(-3)),config.inseam*10);
      near(length(l.at(-2),l.at(-1))+length(l.at(-1),l[0]),config.inseam*10+config.rise*10);
    }
    for(const garment of ['jersey','shorts']){
      const kit={...k,long};
      const sew=sheet(kit,config,'sew',false,garment),print=sheet(kit,config,'print',false,garment);
      assert.equal(size(sew),size(print));
      assert.deepEqual(sew.match(/<g transform="translate\([^)]+\)">/g),print.match(/<g transform="translate\([^)]+\)">/g));
      assert.match(sew,/100 × 100 mm/);
      assert.match(sew,/stroke-dasharray/);
      assert.doesNotMatch(print,/stroke-dasharray|cut 1|NaN|undefined/);
      assert.match(sheet(kit,config,'print',true,garment),/scale\(-1 1\)/);
      assert.equal(print.match(/<clipPath/g).length,garment==='jersey'?6:4);
    }
  }
}
const dims=Object.fromEntries(draft(m,false).map(p=>[p.zone,p]));
for(const i in looks){
  const kit={...k,...palette(+i),team:'A<&B'};
  for(const art of [sheet(kit,m,'print'),texture(kit,dims)]){
    assert.match(art,/A&lt;&amp;B/);
    assert.doesNotMatch(art,/NaN|undefined/);
  }
}
assert.equal(markWarnings(k,draft(m,false)),'');
k.marks.front.x=25;k.marks.front.size=65;
assert.match(markWarnings(k,draft(m,false)),/front/);
k.logo='data:image/png;base64,iVBORw0KGgo=';
k.marks.back.on=false;
k.marks.sleeve.on=true;
assert.equal(sheet(k,m,'print').match(/<image /g).length,3);
assert.equal(texture(k,dims).match(/<image /g).length,2);
console.log('Rider Studio drafts, matching seams, registration, mirror, logo zones and artwork passed.');

for(const top of ['jersey','tee','gravel','linen','crew'])for(const bottom of ['bib','regular','cargo','pants','chino']){
  const outfit={...startingKit(),top,bottom,fit:72};
  const parts=draft(m,false,outfit);
  const dims=Object.fromEntries(parts.map(p=>[p.zone,p]));
  const art=texture(outfit,dims);
  assert.equal(art.includes('plaid'),top==='gravel');
  assert.doesNotMatch(art,/NaN|undefined|Infinity/);
  assert.equal(parts.filter(p=>p.zone==='shorts').length,['cargo','pants'].includes(bottom)?8:4);
  if(top!=='jersey')assert.ok(parts[0].w>draft(m,false)[0].w);
  if(['pants','chino'].includes(bottom))assert.ok(parts.find(p=>p.zone==='shorts').h>1000);
  if(['linen','gravel'].includes(top))assert.match(markWarnings(outfit,parts),/front/);
  for(const type of ['jersey','shorts']){
    const sew=sheet(outfit,m,'sew',false,type),print=sheet(outfit,m,'print',false,type);
    assert.equal(size(sew),size(print));
    assert.doesNotMatch(sew+print,/NaN|undefined|Infinity/);
    assert.doesNotMatch(print,/stroke-dasharray|cut 1|drape/);
    assert.equal(print.match(/<clipPath/g).length,sew.match(/cut 1/g).length);
    assert.deepEqual(sew.match(/<g transform="translate\([^)]+\)">/g),print.match(/<g transform="translate\([^)]+\)">/g));
  }
}
console.log('Wardrobe cut, print alignment and artwork passed.');

const city=outfit('city'),market=dress('market');
assert.equal(city.top,'linen');
assert.equal(market.bottom,'chino');
assert.equal(outfit('race').headgear,'helmet');
assert.deepEqual(styles.headgear,{helmet:'Helmet',hair:'None'});
for(const id of ['field','workshop','street'])assert.equal(dress(id).headgear,'hair');
const legacy={kit:{...dress('field'),headgear:'cap',name:'Custom field',team:'Club',fit:42},measures:defaults()};
const saved=JSON.stringify([legacy]);
const oldStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>key==='locklug.character.v1'?saved:null
  }});
  const restored=initialKit(undefined,'');
  assert.equal(restored.kit.headgear,'hair');
  assert.equal(restored.kit.name,'Custom field');
  assert.equal(restored.kit.fit,42);
  assert.equal(restored.kit.team,'Club');
  assert.deepEqual(restored.measures,legacy.measures);
  assert.deepEqual(initialKit([legacy],''),restored);
  assert.equal(legacy.kit.headgear,'cap');
}finally{
  if(oldStorage)Object.defineProperty(globalThis,'localStorage',oldStorage);
  else delete globalThis.localStorage;
}
assert.equal(dress('market',{...city,team:'Test',customSkin:true}).skin,city.skin);
assert.equal(outfit('city',{...market,team:'Test'}).team,'Test');
for(const look of [city,market]){
  const art=texture(look,Object.fromEntries(draft(m,false,look).map(p=>[p.zone,p])));
  assert.match(art,/drapesleevefold/);
  assert.doesNotMatch(sheet(look,m,'print'),/drapesleevefold/);
}

const ids=collection.map(([id])=>id);
assert.equal(new Set(ids).size,collection.length);
assert.ok(!ids.includes('weekend'));
assert.notEqual(dress('weekend').name,'Weekend ochre');
const wardrobe=ids.map(id=>dress(id));
for(const [i,look] of wardrobe.entries()){
  assert.equal(look.name,collection[i][1]);
  assert.equal(look.outfit,ids[i]);
  const tile=thumbnail(look,'tile'+i);
  assert.match(tile,/^<svg /);
  assert.doesNotMatch(tile,/NaN|undefined/);
  assert.ok(draft(m,look.long,look).length);
}
for(const type of Object.keys(styles.top))assert.ok(wardrobe.some(k=>(k.long?'long':k.top)===type));
for(const type of Object.keys(styles.bottom))assert.ok(wardrobe.some(k=>k.bottom===type));
const club={...market,logo:'data:image/png;base64,AAAA',team:'Team West',customSkin:true};
const trail=dress('trail',club);
assert.equal(trail.logo,club.logo);
assert.equal(trail.team,club.team);
assert.equal(trail.skin,club.skin);
assert.notEqual(trail.marks,club.marks);
assert.equal(dress('city',dress('race')).team,'');
assert.equal(dress('race',{...city,customTeam:true}).team,'');

// The old single fit value is still the default for both pieces.
// Independent ease changes only the selected garment's printable pattern.
const casualLook=city;
const sew=(options,part)=>sheet({...casualLook,...options},m,'sew',false,part);
assert.equal(sew({},'shorts'),sew({bottomFit:casualLook.fit},'shorts'));
assert.equal(sew({},'jersey'),sew({bottomFit:87},'jersey'));
assert.notEqual(sew({},'shorts'),sew({bottomFit:87},'shorts'));
assert.equal(sew({bottomFit:84},'shorts'),sew({fit:5,bottomFit:84},'shorts'));
assert.equal(sew({},'jersey'),sew({shape:{shoulders:20,waist:-10}},'jersey'));


// Everyday clothes and saved rider proportions must remain independent.
const rider={...city,bodyType:'female',hairStyle:'swept',shape:{calves:38,hips:9},skin:'#924e38'};
for(const id of ['boardwalk','market','field','nightbus','workshop','sunclub']){
  const look=dress(id,rider);
  assert.equal(look.bodyType,rider.bodyType);
  assert.equal(look.skin,rider.skin);
  assert.equal(look.hairStyle,rider.hairStyle);
  assert.deepEqual(look.shape,rider.shape);
  assert.notEqual(look.shape,rider.shape);
  assert.notEqual(look.top,'jersey');
  assert.notEqual(look.bottom,'bib');
  const plain={...look,print:'solid'};
  assert.notEqual(sheet(look,m,'print'),sheet(plain,m,'print'));
  assert.equal(sheet(look,m,'sew'),sheet({...look,bodyType:'male',shape:{}},m,'sew'));
  assert.doesNotMatch(sheet(look,m,'print'),/undefined|NaN|drapefront/);
}
assert.equal(shapeOf(rider).calves,38);
assert.equal(shapeOf({shape:{calves:70}}).calves,40);
assert.equal(shapeOf({shape:{calves:-70}}).calves,-40);
assert.equal(shapeOf({}).calves,0);
console.log('Everyday prints, rider preferences and slider bounds passed.');

for(const [id] of collection){
  const look=dress(id),surface=texture(look,dims);
  assert.match(surface,/stroke-dasharray="4.2 3.4"/);
  assert.doesNotMatch(surface,/undefined|NaN/);
  for(const mode of ['sew','print'])assert.doesNotMatch(sheet(look,m,mode),/stroke-dasharray="4.2 3.4"/);
}
console.log('Preview stitches stay off the cutting and transfer sheets.');
