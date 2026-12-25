// Offline source QA of C's buffer geometry. Equal triangles are witnesses of
// coincidence in one draw geometry, not automatic evidence of visible z-fighting.
// Hidden contact faces with opposing normals are reported separately.
import * as T from 'three';import {build} from '../../site/c/index.js';import {FORMATION} from '../../site/spec.js';import {writeFileSync} from 'node:fs';
const report={time:new Date().toISOString(),roundingMetres:.00001,scope:'C single-geometry index buffers / both LODs. No cross-mesh, texture, camera or raster inference.',cars:[],issues:[]};
for(const car of FORMATION){
 let body=new T.Group(),st={motion:{},quality:'standard',forceDetail:true,lodByCar:Array(6).fill(0)},f=build({body,car,materials:{},state:st});
 let stats={car:car.no,uniqueGeometries:0,triangles:0,zeroArea:0,nan:0,invalidIndices:0,coincidentSameWinding:0,coincidentSameWindingDifferentColor:0,coincidentOpposed:0,unlitOrOddNormals:0,examples:[]};const seen=new Set();
 body.traverse(o=>{
  if(!o.isMesh||!o.geometry||seen.has(o.geometry.uuid))return;seen.add(o.geometry.uuid);stats.uniqueGeometries++;const g=o.geometry,p=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,idx=g.index?.array;
  const keys=new Int32Array(p.count),ac=new Array(p.count),verts=new Map();let nID=1;let badNormals=0;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=N?.getX(i)??0,ny=N?.getY(i)??0,nz=N?.getZ(i)??0;
   if(![x,y,z,nx,ny,nz].every(Number.isFinite))stats.nan++;
   const l=Math.hypot(nx,ny,nz); if(l<.5||l>1.5)badNormals++;
   const k=Math.round(x*1e5)+','+Math.round(y*1e5)+','+Math.round(z*1e5);
   let id=verts.get(k);if(!id){id=nID++;verts.set(k,id)} keys[i]=id;
   const pack=j=>j===undefined?255:Math.max(0,Math.min(255,Math.round(j*255)));ac[i]=C?(pack(C.getX(i))<<16|pack(C.getY(i))<<8|pack(C.getZ(i))):0;
  }stats.unlitOrOddNormals+=badNormals;let same=0,diff=0,opp=0;const table=new Map(),examples=[];let n=idx?.length??p.count;
  for(let j=0;j<n;j+=3){
   const a=idx?idx[j]:j,b=idx?idx[j+1]:j+1,c=idx?idx[j+2]:j+2;
   stats.triangles++;
   if([a,b,c].some(v=>v<0||v>=p.count)){stats.invalidIndices++;continue}
   const v=[keys[a],keys[b],keys[c]];let x=p.getX(a),y=p.getY(a),z=p.getZ(a),x1=p.getX(b)-x,y1=p.getY(b)-y,z1=p.getZ(b)-z,x2=p.getX(c)-x,y2=p.getY(c)-y,z2=p.getZ(c)-z;
   if(Math.hypot(y1*z2-z1*y2,z1*x2-x1*z2,x1*y2-y1*x2)<1e-12||v[0]===v[1]||v[1]===v[2]||v[0]===v[2]){stats.zeroArea++;continue}
   let sign=1;if(v[0]>v[1])sign*=-1;if(v[1]>v[2])sign*=-1;if(v[0]>v[2])sign*=-1;
   let first=v.indexOf(Math.min(...v));const iarr=[a,b,c];const cs=[ac[iarr[first]],ac[iarr[(first+(sign===1?1:2))%3]],ac[iarr[(first+(sign===1?2:1))%3]]].join('/');
   v.sort((a,b)=>a-b);const k=v.join(','),previous=table.get(k);
   if(previous){
    if(previous.sign===sign){
     same++;if(cs!==previous.cs){diff++;if(examples.length<2)examples.push({triangle:j/3,match:previous.j,vertex:[x,y,z].map(x=>+x.toFixed(4))})}
    }else opp++;
   }else table.set(k,{sign,cs,j:j/3});
  }
  if(same||opp)stats.examples.push({mesh:o.name,same,diff,opp,examples});stats.coincidentSameWinding+=same;stats.coincidentSameWindingDifferentColor+=diff;stats.coincidentOpposed+=opp;
 });
 report.cars.push(stats);if(stats.nan||stats.invalidIndices)report.issues.push('Invalid #'+car.no);
 console.log({car:car.no,meshes:stats.uniqueGeometries,nan:stats.nan,tri:stats.triangles,same:stats.coincidentSameWinding,diff:stats.coincidentSameWindingDifferentColor,opp:stats.coincidentOpposed,zero:stats.zeroArea});
}
writeFileSync(new URL('./mesh-validity24.json',import.meta.url),JSON.stringify(report,null,2));
if(report.issues.length)process.exitCode=1;
