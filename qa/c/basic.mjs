import {build} from '../../site/c/index.js';import {FORMATION} from '../../site/spec.js';import * as T from 'three';import assert from 'node:assert/strict';
const A=[],state={motion:{wc:1,saloon:1,rotate:0,recline:0,table:0,cabin:1,speed:0},lodByCar:[0,0,0,0,0,0]},materials={};
const t0=performance.now();let total=0;
for(const car of FORMATION){
 const body=new T.Group(),u=build({car,body,state,materials}),{walk:w}=u;
 let points=0;for(let dir of [1,-1]){
  let q={x:dir===1?w.xMin:w.xMax,z:0},limit=dir===1?w.xMax:w.xMin;
  for(let x=q.x;dir*(x-limit)<0;x+=dir*.039){
   q=w.clamp(x,0,q.x,q.z,.14);assert(Math.abs(q.x-x)<1e-5,'passage car'+car.no+' blocked '+q.x+'→'+x);points++
  }
 }
 total+=u.seats.count;
 const row={no:car.no,quantity:u.seats.count,walk:points,views:Object.keys(u.views),geometry:[]};
 for(let lod=0;lod<=2;lod++){
  state.lodByCar[car.no-1]=lod;u.update(state);let tris=0,calls=0;
  body.traverseVisible(o=>{if(o.isMesh){
    tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);calls++;
    for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),'nonfinite '+o.name);
    if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite));
  }});
  row.geometry.push({lod,calls,tris})
 }
 console.log(row);A.push(row);
}
assert.equal(total,355);console.log('Total',total,Math.round(performance.now()-t0),'ms');
