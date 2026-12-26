/** Parts below the floor that hang on nothing: every connected piece of the underframe and car-end meshes has to reach the
 * floor (y .885), the end wall, or another piece that does, within TOUCH.
 *   [SITE=/other/site] node --import ./qa/phase25/F/three.mjs qa/phase25/F/floats.mjs */
import * as T from 'three';
const at=f=>import(new URL(f,process.env.SITE?'file://'+process.env.SITE+'/':new URL('../../../site/',import.meta.url)).href);
const {FORMATION}=await at('spec.js'),{build}=await at('b/index.js');
const TOUCH=+(process.env.TOUCH||.012),STEP=.02,FLOOR=.885;
const S=new T.Scene(),state={selected:0,quality:'standard',view:'qa',forceDetail:true,lodByCar:Array(6).fill(0),solo:false,motion:{k:0,bank:0,panto:0,wheel:0,cars:[]}};
let bad=0;
for(const car of FORMATION){
 const root=new T.Group(),pivot=new T.Group(),body=new T.Group();pivot.position.y=car.pivotY;body.position.y=-car.pivotY;S.add(root);root.add(pivot);pivot.add(body);
 const parts=build({car,root,pivot,body,state,cars:[]});parts.update(state);root.updateMatrixWorld(true);
 const comps=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 body.traverse(o=>{if(!o.isMesh||!/underframe|car-end-fittings|solebar|terminals/.test(o.name)||/roof/.test(o.name))return;
  const p=o.geometry.attributes.position,I=o.geometry.index.array,id=new Int32Array(p.count),keys=new Map(),up=[];
  const find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;};
  for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join();if(!keys.has(k)){keys.set(k,up.length);up.push(up.length);}id[i]=keys.get(k);}
  for(let i=0;i<I.length;i+=3){const r=find(id[I[i]]);up[find(id[I[i+1]])]=r;up[find(id[I[i+2]])]=r;}
  const own=new Map();for(let i=0;i<I.length;i+=3){const r=find(id[I[i]]);let q=own.get(r);if(!q)own.set(r,q={name:o.name.replace(/rail_[^_]*__/,''),pts:[],box:new T.Box3()});
   a.fromBufferAttribute(p,I[i]).applyMatrix4(o.matrix);b.fromBufferAttribute(p,I[i+1]).applyMatrix4(o.matrix);c.fromBufferAttribute(p,I[i+2]).applyMatrix4(o.matrix);
   const n=Math.min(60,Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/STEP)));
   for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){const w=n-u-v,x=(a.x*u+b.x*v+c.x*w)/n,y=(a.y*u+b.y*v+c.y*w)/n,z=(a.z*u+b.z*v+c.z*w)/n;q.pts.push(x,y,z);q.box.expandByPoint(new T.Vector3(x,y,z));}}
  comps.push(...own.values());});
 // Pieces that touch are joined: grid of cells as large as the reach plus the sampling step.
 const cell=.02,grid=new Map(),up=comps.map((_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;},K=(x,y,z)=>x*73856093^y*19349663^z*83492791;
 comps.forEach((q,i)=>{for(let k=0;k<q.pts.length;k+=3){const key=K(Math.floor(q.pts[k]/cell),Math.floor(q.pts[k+1]/cell),Math.floor(q.pts[k+2]/cell));let l=grid.get(key);if(!l)grid.set(key,l=[]);if(l.length<400)l.push(i,k);}});
 const reach=(TOUCH+.004)**2;
 comps.forEach((q,i)=>{for(let k=0;k<q.pts.length;k+=3){const X=Math.floor(q.pts[k]/cell),Y=Math.floor(q.pts[k+1]/cell),Z=Math.floor(q.pts[k+2]/cell);
  for(let x=X-1;x<=X+1;x++)for(let y=Y-1;y<=Y+1;y++)for(let z=Z-1;z<=Z+1;z++){const l=grid.get(K(x,y,z));if(!l)continue;for(let m=0;m<l.length;m+=2){const j=l[m];if(j<=i||find(i)===find(j))continue;const r=comps[j].pts,n=l[m+1];
   if((q.pts[k]-r[n])**2+(q.pts[k+1]-r[n+1])**2+(q.pts[k+2]-r[n+2])**2<reach)up[find(i)]=find(j);}}}});
 const held=new Set();comps.forEach((q,i)=>{if(q.box.max.y>FLOOR||Math.abs(q.box.max.x)>car.length/2-.27&&q.box.max.y>.86)held.add(find(i));});
 const loose=new Map();comps.forEach((q,i)=>{const r=find(i);if(held.has(r))return;const e=loose.get(r)??{n:0,box:new T.Box3(),name:q.name};e.n++;e.box.union(q.box);loose.set(r,e);});
 for(const e of loose.values()){bad++;const f=v=>v.toFixed(3);console.log('car',car.no,e.box.min.z+e.box.max.z>0?'right':'left ',`x ${f(e.box.min.x)}..${f(e.box.max.x)} y ${f(e.box.min.y)}..${f(e.box.max.y)} z ${f(e.box.min.z)}..${f(e.box.max.z)}`,e.n+' pieces',e.name);}
}
console.log(bad,'loose groups');
