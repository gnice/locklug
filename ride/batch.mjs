import * as T from 'https://esm.sh/three@0.181.1';

// Batch only rigid siblings with matching attributes and materials.
// The wheels, crank, shoes and interpolated cyclist keep their own transforms.
export function batch(group){
  const sets=new Map();
  for(const o of group.children){
    if(!o.isMesh||o.geometry.attributes.color||o.material.transparent||o.children.length||Array.isArray(o.material)||!o.geometry.index||o.material.enamelMode)continue;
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
