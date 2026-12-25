/** B — micron-quantized, exact triangle coincidence only. Does not establish that
 * dissimilar triangulations, partial polygon overlap or separate nodes can't flicker. */
import * as T from 'three';
import {writeFileSync} from 'node:fs';
import {FORMATION} from '../../site/spec.js';
import {build} from '../../site/b/index.js';
const S=new T.Scene(),state={selected:1,view:'qa',forceDetail:true,solo:false,lodByCar:Array(6).fill(0)};
const cars=FORMATION.map(car=>{const root=new T.Group(),pivot=new T.Group(),body=new T.Group();S.add(root);root.add(pivot);pivot.add(body);root.position.x=car.x;pivot.position.y=car.pivotY;body.position.y=-car.pivotY;return {car,root,pivot,body,state}});for(const c of cars)c.parts=build({...c,cars});
let results=[];
for(const lod of [0,1,2]){
 state.lodByCar.fill(lod);S.updateMatrixWorld(true);for(const c of cars)c.parts.update(state);const done=new Set(),items=[];
 S.traverseVisible(m=>{
  if(!m.isMesh||done.has(m.geometry))return;const g=m.geometry;done.add(g);
  const p=g.attributes.position,vi=g.index.array,idx={},has=new Map,seen=new Map;let ni=0,same=0,opposing=0;
  const examples=[];const id=new Uint32Array(p.count);
  for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e6)).join(',');if(!has.has(k))has.set(k,++ni);id[i]=has.get(k)}
  for(let i=0;i<vi.length;i+=3){
    const [a,b,c]=[id[vi[i]],id[vi[i+1]],id[vi[i+2]]],key=[a,b,c].sort((v,w)=>v-w).join(',');
    const orientation=((a>b)+(a>c)+(b>c))&1;
    if(seen.has(key)){
      const q=seen.get(key),dup=(q.ori===orientation);
      if(dup)same++;else opposing++;
      if(dup&&examples.length<3)examples.push({tri:i/3,earlier:q.i/3,at:[p.getX(vi[i]),p.getY(vi[i]),p.getZ(vi[i])].map(x=>+x.toFixed(5))});
    }else seen.set(key,{ori:orientation,i});
  }
  items.push({name:g.name,triangles:vi.length/3,same,opposing,examples});
 });
 results.push({lod,same:items.reduce((a,v)=>a+v.same,0),opposing:items.reduce((a,v)=>a+v.opposing,0),items});
}
writeFileSync(new URL('./surface-audit.json',import.meta.url),JSON.stringify({method:'Within individual uploaded BufferGeometries; micron-quantized. Opposite facing touching caps require inspection.',generated:new Date().toISOString(),results},null,2));
for(const z of results)console.log(z.lod,z.same,z.opposing,z.items.filter(q=>q.same).map(q=>[q.name,q.same,q.examples[0].at]));
