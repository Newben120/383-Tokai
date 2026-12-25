// Read-only source check: instanced floor-contact geometry in the car's real metre frame.
// Run: node --no-warnings --experimental-loader ./qa/c/resolve.mjs qa/c/shadow-bounds24.mjs
import * as T from 'three';
import {build} from '../../site/c/index.js';
import {FORMATION} from '../../site/spec.js';
import {writeFileSync} from 'node:fs';
const details=[],mt=new T.Matrix4(),v=new T.Vector3(),half=1.426;
for(const car of FORMATION){
 const st={forceDetail:true,quality:'standard',motion:{},lodByCar:Array(6).fill(0)},f=build({body:new T.Group(),car,state:st,materials:{}});
 for(const b of f.seats.levels[0].node.children.filter(x=>x.isInstancedMesh&&x.name.endsWith('.ao'))){
  const p=b.geometry.attributes.position;let mn=Infinity,mx=-Infinity;
  for(let i=0;i<b.count;i++){b.getMatrixAt(i,mt);for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k).applyMatrix4(mt);mn=Math.min(mn,v.z);mx=Math.max(mx,v.z)}}
  details.push({car:car.no,name:b.name,instances:b.count,minZ:+mn.toFixed(4),maxZ:+mx.toFixed(4)});
 }
}
const acc=details.find(x=>x.name.includes('accessible'));
if(!acc||Math.abs(acc.maxZ-1.307)>.0001||details.some(x=>Math.abs(x.minZ)>half||Math.abs(x.maxZ)>half)) throw Error('Interior shadow patch exceeds body or has wrong accessible width');
const r={verified:new Date().toISOString(),previousCar2AccessibleMaxZ:1.572,result:'PASS',unit:'metres in car-local coordinates',shellHalfWidth:half,singleSeatLocalHalf:.285,details};
writeFileSync(new URL('./shadow-bounds24.json',import.meta.url),JSON.stringify(r,null,2));
console.log('PASS',acc,details.length,'batches');
