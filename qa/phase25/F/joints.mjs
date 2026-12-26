/** Room between the bogies and what hangs on the body near them, and between the fittings of neighbouring car ends.
 *   [SITE=/other/site] [FROM=4.3] node --import ./qa/phase25/F/three.mjs qa/phase25/F/joints.mjs [OUT.json]
 * FROM: only fittings farther than this from the middle of the car are looked at (8.7 m; 4.3 adds the boxes on the inner side of the bogies).
 * Surfaces are sampled every 2 cm; a distance below about 1 cm cannot be told from contact. The curve of 300 m with
 * bank and body roll of either sign is harder than service. Hoses across a joint are fixed to both ends; of them only the height over the rail is taken. */
import * as T from 'three';
import {writeFileSync} from 'node:fs';
const at=f=>import(new URL(f,process.env.SITE?'file://'+process.env.SITE+'/':new URL('../../../site/',import.meta.url)).href);
const {FORMATION}=await at('spec.js'),{build}=await at('b/index.js'),{poseCar}=await at('e/track.js');
const S=new T.Scene(),r=Math.PI/180,state={selected:0,quality:'standard',view:'qa',forceDetail:true,lodByCar:Array(6).fill(1),solo:false};
const cars=FORMATION.map(car=>{const root=new T.Group(),pivot=new T.Group(),body=new T.Group();pivot.position.y=car.pivotY;body.position.y=-car.pivotY;S.add(root);root.add(pivot);pivot.add(body);return {car,root,pivot,body,state};});
for(const c of cars)c.parts=build({...c,cars});
const STEP=.02,CELL=.06,FROM=+(process.env.FROM??8.7);
/** Points on the surface of a mesh in its own frame, kept for all poses. */
function points(mesh,keep){
 const g=mesh.geometry,p=g.attributes.position,I=g.index.array,out=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 for(let i=0;i<I.length;i+=3){
  a.fromBufferAttribute(p,I[i]);b.fromBufferAttribute(p,I[i+1]);c.fromBufferAttribute(p,I[i+2]);
  const n=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/STEP));if(n>400)continue;
  for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){const w=n-u-v,q=[(a.x*u+b.x*v+c.x*w)/n,(a.y*u+b.y*v+c.y*w)/n,(a.z*u+b.z*v+c.z*w)/n];if(!keep||keep(q))out.push(q);}
 }
 const seen=new Set();return out.filter(q=>{const k=q.map(v=>Math.round(v/.008)).join();return !seen.has(k)&&seen.add(k);});
}
const cache=new Map(),of=(m,tag,keep)=>{const k=m.uuid+tag;if(!cache.has(k))cache.set(k,points(m,keep));return cache.get(k);};
const world=(list)=>{const o=[],v=new T.Vector3();for(const [m,pts] of list)for(const q of pts){v.set(...q).applyMatrix4(m.matrixWorld);o.push(v.x,v.y,v.z);}return o;};
function nearest(A,B){
 const H=new Map(),key=(x,y,z)=>x*73856093^y*19349663^z*83492791;for(let i=0;i<A.length;i+=3){const k=key(Math.floor(A[i]/CELL),Math.floor(A[i+1]/CELL),Math.floor(A[i+2]/CELL));(H.get(k)??H.set(k,[]).get(k)).push(i);}
 let d=1e9,at=null;for(let j=0;j<B.length;j+=3){const [X,Y,Z]=[0,1,2].map(n=>Math.floor(B[j+n]/CELL));for(let x=X-1;x<=X+1;x++)for(let y=Y-1;y<=Y+1;y++)for(let z=Z-1;z<=Z+1;z++)for(const i of H.get(key(x,y,z))??[]){const e=(A[i]-B[j])**2+(A[i+1]-B[j+1])**2+(A[i+2]-B[j+2])**2;if(e<d){d=e;at=[B[j],B[j+1],B[j+2]];}}}
 return [Math.sqrt(d),at];
}
const low={},worst={},calm={},note=(k,[d,at],pose,frame)=>{if(pose==='straight')calm[k]=at?d:CELL;if(!at)d=CELL;if(!(k in worst)||d<worst[k].gap){const v=at?frame.worldToLocal(new T.Vector3(...at)).toArray().map(x=>+x.toFixed(3)):null;worst[k]={gap:+d.toFixed(4),at:v,pose};}};
const end=b=>b.children.find(o=>/car-end-fittings/.test(o.name)),under=b=>b.children.filter(o=>/__underframe__/.test(o.name));
const poses=[['straight',0,0,0]];for(const k of [1/300,-1/300])for(const bank of [0,5.64*r*Math.sign(k)])for(const roll of [-5*r,5*r])poses.push([`k=${k>0?'+':'-'}1/300 bank=${(bank/r).toFixed(1)} roll=${(roll/r).toFixed(0)}`,k,bank,roll]);
for(const [tag,k,bank,roll] of poses){
 const m=state.motion={k,bank,panto:0,wheel:0,cars:[]};
 for(const c of cars){const p=poseCar(c.car,k,bank,{bogies:[{},{}]});p.roll=roll;m.cars.push(p);c.root.position.set(p.x,p.y,p.z);c.root.rotation.set(bank,p.yaw,0,'YXZ');c.pivot.rotation.x=roll;}
 S.updateMatrixWorld(true);for(const c of cars)c.parts.update(state);S.updateMatrixWorld(true);
 const ends=cars.map(c=>{const o=end(c.body);return o?[+1,-1].map(s=>world([[o,of(o,'e'+s,q=>q[1]<1.15&&q[0]*s>0)]])):[[],[]];}),sides=cars.map(c=>[+1,-1].map(s=>world(under(c.body).map(o=>[o,of(o,'u'+s,q=>q[0]*s>FROM)]))));
 cars.forEach((c,i)=>{
  c.parts.trucks.forEach((t,j)=>{
   const list=[],hose=t.leads?.mesh;t.truck.traverse(o=>{if(o.isMesh&&o.visible&&o!==hose)list.push([o,of(o,'t')]);});const wheels=world(list),s=j===0?0:1;
   note(`car ${c.car.no} ${s?'Nagoya':'Nagano'} bogie | end fittings`,nearest(wheels,ends[i][s]),tag,c.body);
   // The hose up to the body follows both; its end is meant to touch, so it is looked at below the floor frame only.
   if(hose?.visible){cache.delete(hose.uuid+'h');note(`car ${c.car.no} ${s?'Nagoya':'Nagano'} hose  | boxes and tank`,nearest(world([[hose,of(hose,'h')]]),sides[i][s]),tag,c.body);}
   // Below the frame top the hose hangs free of its own bogie, whatever the body does (its first part lies on the axlebox).
   if(hose?.visible){cache.delete(hose.uuid+'b');note(`car ${c.car.no} ${s?'Nagoya':'Nagano'} hose  | own bogie`,nearest(wheels,world([[hose,points(hose,q=>Math.abs(q[0])-1.125>.24)]])),tag,c.body);}
   note(`car ${c.car.no} ${s?'Nagoya':'Nagano'} bogie | boxes and tank`,nearest(wheels,sides[i][s]),tag,c.body);
  });
  if(i<5){const A=[...ends[i][1],...sides[i][1]],B=[...ends[i+1][0],...sides[i+1][0]];note(`joint ${i+1}-${i+2} | fittings of either car`,nearest(A,B),tag,cars[i+1].body);}
 });
 // Lowest point of the cables across each joint, over the rail plane of the car they hang on.
 S.traverse(o=>{if(!o.isMesh||!o.visible||!/bellows/.test(o.geometry.name+o.name))return;const p=o.geometry.attributes.position,v=new T.Vector3();let m=1e9;const c=cars.reduce((a,b)=>Math.abs(b.root.position.x-o.getWorldPosition(v).x)<Math.abs(a.root.position.x-v.x)?b:a);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);c.root.worldToLocal(v);if(v.y<m)m=v.y;}low[tag]=Math.min(low[tag]??9,m);});
}
console.log('lowest point of the joint cables over the rail plane: straight',(low.straight*1000).toFixed(0)+' mm, worst',(Math.min(...Object.values(low))*1000).toFixed(0)+' mm');
for(const [k,v] of Object.entries(worst))console.log(k.padEnd(46),v.gap>=CELL?'> 60 mm':(v.gap*1000).toFixed(0)+' mm',calm[k]>=CELL?'(straight > 60)':`(straight ${(calm[k]*1000).toFixed(0)})`,v.at?.join(', ')??'','|',v.pose);
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({straight:calm,worst,lowestJointCable:low},null,1));
