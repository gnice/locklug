import * as T from 'https://esm.sh/three@0.181.1';

// Batch only rigid siblings with matching attributes and materials.
// The wheels, crank, shoes and interpolated cyclist keep their own transforms.
function batch(group){
  const sets=new Map();
  for(const o of group.children){
    if(!o.isMesh||Array.isArray(o.material)||!o.geometry.index||o.material.enamelMode)continue;
    if(!sets.has(o.material))sets.set(o.material,[]);
    sets.get(o.material).push(o);
  }
  for(const [material,parts] of sets){
    if(parts.length<2)continue;
    const geo=new T.BufferGeometry();
    const count=parts.reduce((n,m)=>n+m.geometry.attributes.position.count,0);
    for(const [key,n] of [['position',3],['normal',3],['uv',2]])
      geo.setAttribute(key,new T.BufferAttribute(new Float32Array(count*n),n));
    const indices=[];
    let offset=0;
    for(const o of parts){
      o.updateMatrix();
      const g=o.geometry.clone().applyMatrix4(o.matrix);
      for(const [key,a] of Object.entries(geo.attributes))
        a.array.set(g.attributes[key].array,offset*a.itemSize);
      for(const k of g.index.array)indices.push(k+offset);
      offset+=g.attributes.position.count;
      group.remove(o);
    }
    geo.setIndex(indices);group.add(new T.Mesh(geo,material));
  }
}

export function gravelBike(player){
  const alloy=new T.MeshStandardMaterial({color:0xabb5b9,metalness:.67,roughness:.28});
  const rubber=new T.MeshStandardMaterial({color:0x242426,roughness:.79,metalness:0});
  for(let i=0;i<2;i++){
    const wheel=player.getObjectByName('wheel'+i);
    const tyre=wheel.children[0];
    tyre.material=rubber;
    const radius=tyre.geometry.parameters.radius+tyre.geometry.parameters.tube;
    const ring=(r,width,z)=>{
      const m=new T.Mesh(new T.TorusGeometry(r,width,6,48),alloy);
      m.position.z=z;wheel.add(m);
    };
    ring(76,3,-39);ring(70,2,-39);
    if(i)for(let k=0;k<10;k++)ring(85-6*k,2.35,14+k*4.1);
    // Stagger the centre tread and shoulder blocks around the tyre.
    const block=new T.BoxGeometry(9,12,9);
    for(let j=0;j<96;j++){
      const a=j*Math.PI/48;
      const lug=new T.Mesh(block,rubber);
      const shoulder=j%3-1;
      const r=radius-2.5-4.4*Math.abs(shoulder);
      lug.position.set(Math.cos(a)*r,Math.sin(a)*r,shoulder*14);
      lug.rotation.set(0,-.55*shoulder,a,'ZYX');
      wheel.add(lug);
    }
    batch(wheel);
  }
  batch(player.getObjectByName('wheel0').parent);
  batch(player.getObjectByName('crank'));
}
