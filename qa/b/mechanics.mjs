/** B • numerical B/E regression; checks the display model, not a real vehicle. */
import * as T from 'three';
import {writeFileSync} from 'node:fs';
import {FORMATION} from '../../site/spec.js';
import {build} from '../../site/b/index.js';
import {inventory} from '../../site/b/under.js';
import {TRUCK_EYE,BODY_EYE,EYE_A,EYE_B} from '../../site/b/bogie.js';
import {poseCar,sampleTrack} from '../../site/e/track.js';
import {solveCollector,LOWER,UPPER,DELTA_X,DELTA_Y} from '../../site/b/collector.js';
const S=new T.Scene(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),M=Math, r=M.PI/180;
const state={selected:0,quality:'standard',view:'qa',forceDetail:true,lodByCar:Array(6).fill(1),solo:false};
const cars=FORMATION.map(car=>{const root=new T.Group(),pivot=new T.Group(),body=new T.Group();
  root.name='root'; root.position.x=car.x;pivot.position.y=car.pivotY;body.position.y=-car.pivotY;
  S.add(root);root.add(pivot);pivot.add(body);return {car,root,pivot,body,state};});
for(const c of cars)c.parts=build({...c,cars});
let tests=0;
const bugs=[],meas={},stats={};function measure(k,v,limit){
  if(!Number.isFinite(v))throw Error('non-finite '+k);
  const t=meas[k]??={maxAbs:0,limit,observations:0};t.observations++;t.maxAbs=M.max(t.maxAbs,M.abs(v));tests++;
  if(Math.abs(v)>limit&&!bugs.some(e=>e.name===k))bugs.push({name:k,value:v,limit});
}
function poses(k,bank,roll,panto,lod,n){
  const m=state.motion={k,bank,panto,wheel:n*.345,cars:[]}; state.lodByCar.fill(lod);
  for(const c of cars){
    const p=poseCar(c.car,k,bank,{bogies:[{},{}]});
    p.roll=(c.car.no%2?1:.875)*roll;m.cars.push(p);
    c.root.position.set(p.x,p.y,p.z);c.root.rotation.set(bank,p.yaw,0,'YXZ');c.pivot.rotation.x=p.roll;
  }
  S.updateMatrixWorld(true);
  for(const c of cars)c.parts.update(state);S.updateMatrixWorld(true);return m;
}
function verify(m){
 for(const c of cars){
  const {car,body}=c,pose=m.cars[car.no-1],{trucks,pan}=c.parts;
  for(let i=0;i<2;i++)for(const {s,ax,soft,damperNode,piston,rotating} of trucks[i].bogiePairs){
    const truck=trucks[i].truck,b=pose.bogies[i],loc=(u,node=damperNode)=>node.localToWorld(V(u,0,0)), towardEnd=i===0?1:-1;
    measure('damper_body_eye_m',loc(EYE_B,piston?.visible?piston:damperNode).distanceTo(body.localToWorld(V(car.bogies[i]-BODY_EYE.x*towardEnd,BODY_EYE.y,s*BODY_EYE.z))),1e-8);
    measure('damper_truck_eye_m',loc(EYE_A).distanceTo(truck.localToWorld(V(TRUCK_EYE.x*towardEnd,TRUCK_EYE.y,TRUCK_EYE.z*s))),1e-8);
    measure('wheel_rotation_rad',rotating.rotation.z-m.wheel,1e-12);
    for(const side of [-1,1]){
      // z=.574 m is on the constant-R running band, between .550 and .608,
      // and on the demonstration railhead; gauge 1067 is between inner faces.
      const actual=ax.localToWorld(V(0,-.405,.574*side));
      const km=m.k,arc=km?Math.atan2(km*actual.x,1-km*actual.z)/km:actual.x;
      const q=sampleTrack(arc,km,m.bank,0,.574*side);
      measure('running_band_to_nearest_rail_station_m',actual.distanceTo(V(q.x,q.y,q.z)),.000008);
      if(soft){
        const q=sampleTrack(b.s+s*1.125,m.k,m.bank,0,.574*side);
        measure('soft_wheel_radial_contact_m',actual.distanceTo(V(q.x,q.y,q.z)),1e-7);
      }else measure('stiff_axle_yaw_rad',ax.quaternion.angleTo(new T.Quaternion()),1e-8);
    }
  }
  for(let i=0;i<2;i++){
    const tk=trucks[i],leads=tk.leads,mesh=leads.mesh;
    if(!mesh?.visible)continue;
    const lod=state.lodByCar[car.no-1],{src,g,weight}=leads.geometry(lod),p=src.attributes.position,dst=g.attributes.position;
    const range=g.userData.qaEnds??=([0,1].map(t=>weight.findIndex(y=>y===t)));
    for(let m=0;m<range.length;m++){
      const j=range[m];if(j<0)throw Error('Jumper anchor group missing');const srcv=V().fromBufferAttribute(p,j);
      const t=m?(srcv.x+=car.bogies[i],body.localToWorld(srcv)):tk.truck.localToWorld(srcv);
      const actual=mesh.localToWorld(V().fromBufferAttribute(dst,j));
      measure(m?'jumper_body_anchor_m':'jumper_journal_port_m',actual.distanceTo(t),5e-7);
    }
  }
  if(pan){
    const a=solveCollector(car,m,pose,m.panto),parts=pan.nodes,
      inBase=(node,x,y,z)=>body.worldToLocal(node.localToWorld(V(x,y,z)));
    measure('lower_arm_to_elbow_m',inBase(parts.lower,LOWER,0,0).distanceTo(V(a.ex,a.ey,0)),1e-8);
    measure('upper_arm_to_head_m',inBase(parts.upper,UPPER,0,0).distanceTo(V(a.hx,a.hy,0)),1e-8);
    measure('parallelogram_tie_to_crank_m',inBase(parts.tie,LOWER,0,0).distanceTo(V(a.ex+DELTA_X,a.ey+DELTA_Y,-.218)),1e-8);
    measure('crank_end_m',inBase(parts.crank,M.hypot(DELTA_X,DELTA_Y),0,0).distanceTo(V(a.ex+DELTA_X,a.ey+DELTA_Y,-.217)),1e-8);
    if(m.panto===1){
      for(const w of [a.wireA,a.wireB]){
        const y=a.hy+(w.x-a.hx)*M.tan(a.pitch)+.111/M.cos(a.pitch);
        measure('raised_strip_to_wire_vertical_m',w.y-y,1e-5);
        measure('wire_lateral_outside_flat_strip_m',M.max(0,M.abs(w.z)-.654),0);
      }
    }
  }
 }
}
const samples=[0,1/300,-1/300,1/800,-1/800,1/2000,-1/2000];let n=0;
for(const k of samples)for(const bank of [-5.64*r,0,5.64*r])for(const roll of [-5*r,0,5*r])for(const p of [0,.18,.58,1]){
 verify(poses(k,bank,roll,p,n%3,n++));
}
for(const car of FORMATION){
 const left=inventory(car.no)[0],right=inventory(car.no)[1];
 for(const [side,row] of [['L',left],['R',right]]){
  const sort=row.slice().sort((a,b)=>a[1]-b[1]);let gap=Infinity;
  sort.forEach(([key,x,w],i)=>{if(i)gap=M.min(gap,x-w/2-sort[i-1][1]-sort[i-1][2]/2);});
  (stats.inventory??=[]).push({no:car.no,side,count:sort.length,minSilhouetteGapM:gap});
 }
}
for(const lod of [0,1,2]){
 poses(0,0,0,1,lod,n++);const seen=new Set();let draw=0,tris=0,stableUnique=0,inverted=0,deg=0,bytes=0;
 const byGeo=[];
 S.traverseVisible(m=>{
  if(!m.isMesh)return;const g=m.geometry;draw++;tris+=g.index.count/3;if(seen.has(g))return;seen.add(g);
  let bad=0,zero=0;const p=g.attributes.position,norm=g.attributes.normal,vi=g.index.array;
  bytes+=Object.values(g.attributes).reduce((a,v)=>a+v.array.byteLength,0)+vi.byteLength;
  const a=V(),b=V(),c=V(),fa=V(),ns=V(),tmp=V();
  for(let j=0;j<vi.length;j+=3){
    const [A,B,C]=[vi[j],vi[j+1],vi[j+2]];a.fromBufferAttribute(p,A);b.fromBufferAttribute(p,B);c.fromBufferAttribute(p,C);
    fa.subVectors(b,a).cross(c.sub(a));const l=fa.length();
    if(!Number.isFinite(l))throw Error('nonfinite vertex '+g.name);
    if(l<1e-12){zero++;continue;}
    ns.fromBufferAttribute(norm,A).add(tmp.fromBufferAttribute(norm,B)).add(tmp.fromBufferAttribute(norm,C)).normalize();
    if(ns.dot(fa)/l < -.02)bad++;
  }
  stableUnique+=vi.length/3;inverted+=bad;deg+=zero;
  if(bad||zero)byGeo.push({name:g.name,bad,zero});
 });
 (stats.lod??=[]).push({lod,draw,triangles:tris,uniqueMeshGeometries:seen.size,uniqueTriangles:stableUnique,geometryBytes:bytes,
 invertedNormalTriangles:inverted,degenerateTriangles:deg,byGeo});
}
for(const x of stats.lod)if(x.invertedNormalTriangles||x.degenerateTriangles)bugs.push({name:'mesh_topology_lod'+x.lod});
if(cars.filter(e=>e.parts.pan).length!==3)bugs.push({name:'collector_count'});
const result={test:'B analytic + mesh audit',author:'B / train383_b_ultra',date:new Date().toISOString(),poseCombinations:n-3,
 comparisons:tests,meas,stats,bugs,note:'Stress combinations include non-service bank/roll signs. Spatial rig, not a real vehicle test. Mesh orientation counts use summed vertex normals, not all-model scene visual approval.'};
// OUT=path keeps the Phase 2.1 record next to this script untouched.
writeFileSync(process.env.OUT||new URL('./mechanical-qa.json',import.meta.url),JSON.stringify(result,null,2));
console.log(JSON.stringify({poseCombinations:n-3,measurements:tests,bugs,meas,lod:stats.lod.map(x=>({...x,byGeo:undefined}))},null,2));
if(bugs.length)process.exitCode=1;
