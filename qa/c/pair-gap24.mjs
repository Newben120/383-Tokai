/** Conservative adjacent-row sweep: a YZ bin is filled by each triangle's
 * projected bounding box, not just its vertices. A POSITIVE clearance is a
 * separating interval (including bumpers and deployed arms); negatives are
 * potential collisions until resolved by a narrower test. Not as-built CAD. */
import * as T from 'three';import {build} from '../../site/c/index.js';import {FORMATION} from '../../site/spec.js';import {writeFileSync} from 'node:fs';
const res={method:'virtual YZ bins, triangle AABB; adjacent rows on both sides; centreline reference from model; not measured vehicle dimensions',cell:.038,yTestMin:.035,ranges:[],tested:0,potential:[]};const mat=new T.Matrix4();
for(const car of FORMATION.slice(0,2)){
 const s={quality:'standard',seatAdaptive:false,forceDetail:true,lodByCar:[0,0,0,0,0,0],motion:{}},f=build({car,body:new T.Group(),materials:{},state:s});
 const all=f.seats.rows,chairs=all.filter(r=>!r.single),spec=all.filter(r=>r.single),arms=[];
 for(const r of all){if(car.no===1){arms.push(r,r)}else if(r.row===2&&r.z>0)arms.push(r)}
 const models=f.seats.levels[0].node.children.filter(o=>o.isInstancedMesh&&!o.name.endsWith('.ao'));
 for(const pose of [...Array.from({length:65},(_,i)=>[i/64,0,0,(i%4)/3]),...[0,1].flatMap(r=>[0,.5,1].flatMap(t=>[0,.5,1].map(k=>[r,t,k,1])))]){
  const [r,table,recline,footrest]=pose;Object.assign(s.motion,{rotate:r,table,recline,footrest});f.update(s);
  let grids=new Map();const N=73,M=37,co=.038;
  for(const o of models){
   const set=o.name.includes('inarm')?arms:o.name.includes('accessible')?spec:chairs,p=o.geometry.attributes.position,idx=o.geometry.index.array;
   for(let j=0;j<Math.min(set.length,o.count);j++){
    const row=set[j];if(row.row>3)continue;const key=row.row+':'+Math.sign(row.z);let G=grids.get(key);
    if(!G){G={lo:new Float32Array(N*M).fill(1e6),hi:new Float32Array(N*M).fill(-1e6),li:[],hiId:[]};grids.set(key,G)}
    o.getMatrixAt(j,mat);const a=mat.elements,V=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=3*i;V[q]=a[0]*x+a[4]*y+a[8]*z+a[12];V[q+1]=a[1]*x+a[5]*y+a[9]*z+a[13];V[q+2]=a[2]*x+a[6]*y+a[10]*z+a[14]}
    for(let i=0;i<idx.length;i+=3){
     const A=idx[i]*3,B=idx[i+1]*3,C=idx[i+2]*3,h=Math.max(V[A+1],V[B+1],V[C+1]);if(h<.035)continue;
     let y1=Math.max(0,Math.floor(Math.max(.035,Math.min(V[A+1],V[B+1],V[C+1]))/co)),y2=Math.min(M-1,Math.floor(h/co));
     let z1=Math.max(0,Math.floor((1.385+Math.min(V[A+2],V[B+2],V[C+2]))/co)),z2=Math.min(N-1,Math.floor((1.385+Math.max(V[A+2],V[B+2],V[C+2]))/co));
     const x1=Math.min(V[A],V[B],V[C]),x2=Math.max(V[A],V[B],V[C]);
     for(let y=y1;y<=y2;y++)for(let z=z1;z<=z2;z++){const b=N*y+z;if(x1<G.lo[b]){G.lo[b]=x1;G.li[b]=o.name}if(x2>G.hi[b]){G.hi[b]=x2;G.hiId[b]=o.name}}
    }
   }
  }
  for(const d of [-1,1])for(const k of [1,2]){
   const A=grids.get(k+':'+d),B=grids.get((k+1)+':'+d);if(!A||!B)continue;
   let gap=1e3,ids,bin;for(let b=0;b<N*M;b++)if(A.lo[b]-B.hi[b]<gap){gap=A.lo[b]-B.hi[b];ids=[A.li[b],B.hiId[b]];bin=b}
   const out={r,table,recline,footrest,car:car.no,rows:[k,k+1],d,gap:+gap.toFixed(5),heightRange:[Math.floor(bin/N)*co,(1+Math.floor(bin/N))*co],zRange:[bin%N*co-1.385,(1+bin%N)*co-1.385],parts:ids};
   const rank=car.no*100+k*10+d;res.tested++;const el=res.ranges.find(q=>q.rank===rank);if(!el)res.ranges.push({rank,...out});else if(out.gap<el.gap)Object.assign(el,out);if(gap<0)res.potential.push(out)
  }
 }
}
console.log(res.tested,'sampled row pairs;',res.potential.length,'potential bin overlaps',res.ranges.map(q=>[q.car,q.rows,q.d,q.gap,q.parts]));writeFileSync(new URL('./pair-gap24-results.json',import.meta.url),JSON.stringify(res,null,2));
