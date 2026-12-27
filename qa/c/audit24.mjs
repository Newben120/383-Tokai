/** C independently rerunnable structural / walking / mechanism tests. No network. */
import * as T from 'three';
import {build} from '../../site/c/index.js';
import {FORMATION} from '../../site/spec.js';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const report={date:new Date().toISOString(),designer:'train383_c_ultra',viewport:null,environment:'Node, Three r183 CPU math; not a WebGL render or a hardware fps measurement',convention:'metres, railhead Y=0; interior in car local floor coordinates',cars:[],checks:0,failures:[]};
const chk=(b,why)=>{report.checks++;if(!b)report.failures.push(why);return b};
const eq=(a,b,e=.000013)=>Math.abs(a-b)<e,cam=new T.PerspectiveCamera(54,1.66,.035,500),materials={},targetRows=[11,15,16,17,15,15],targetSeats=[44,59,64,68,60,60];
function positions(m,index=0){
 const mat=new T.Matrix4();m.getMatrixAt(index,mat);return mat;
}
for(const car of FORMATION){
 let state={quality:'standard',seatAdaptive:true,forceDetail:true,time:'day',lodByCar:[0,0,0,0,0,0],motion:{saloon:1,wc:1,rotate:0,recline:0,table:0,footrest:0}};
 const body=new T.Group();const f=build({car,body,state,camera:cam,materials}),w=f.walk,s=f.s;
 const data={car:car.no,seats:f.seats.count,rows:s.rows,portals:[],wc:[],radii:[.14,.19],coupling:[],poses:[],adaptiveMasks:[],minFootboardFloorClearance:100};
 const id='#'+car.no+' ';
 report.cars.push(data);
 chk(s.rows===targetRows[car.no-1],id+'row-count');chk(f.seats.count===targetSeats[car.no-1],id+'seat-count');
 const uniquePairs=new Set(f.seats.rows.map(row=>row.row+':'+Math.sign(row.z)));
 chk(uniquePairs.size===s.rows*2,id+'seat-pair anchors distinct');chk(f.seats.rows.filter(r=>r.single).length===(car.no===2?1:0),id+'single-seat count');
 const change=(o={})=>{Object.assign(state.motion,o);f.update(state)};
 for(const radius of data.radii){
  for(const d of [1,-1]){
   change({wc:1,saloon:1});
   const start=d>0?w.xMin:w.xMax,end=d<0?w.xMin:w.xMax;
   let q={x:start,z:0},tested=0;
   const N=Math.ceil(Math.abs(end-start)/.044);
   for(let i=0;i<=N;i++){const x=start+(end-start)*i/N;q=w.clamp(x,0,q.x,q.z,radius);tested++;if(!chk(eq(q.x,x),id+'open centreline ('+radius+','+d+','+i+')'))break;}
   data.coupling.push({radius,dir:d,steps:tested,endReached:eq(q.x,end)});
  }
  for(const p of s.portals)for(const d of [1,-1]){
   const from=Math.max(w.xMin,Math.min(w.xMax,p.x-d*.31)),to=Math.max(w.xMin,Math.min(w.xMax,p.x+d*.31));
   change({saloon:0});const a=w.clamp(to,0,from,0,radius);
   const blocked=d>0?a.x<p.x:a.x>p.x;
   chk(blocked,id+'closed sliding door ('+p.x+','+radius+','+d+')');
   change({saloon:1});const end=w.clamp(to,0,from,0,radius);chk(eq(end.x,to),id+'open sliding door ('+p.x+','+radius+','+d+')');
   change({saloon:0});const eject=w.clamp(p.x,0,p.x,0,radius);
   const ejected=Math.abs(eject.x-p.x)>=radius+.032;
   chk(ejected,id+'close-on-player eject ('+p.x+','+radius+','+d+')');
   data.portals.push({at:p.x,radius,d,blocked,open:eq(end.x,to),ejected});
  }
  if(s.wc){
   change({saloon:1});
   const x=s.wc.door+.025,fromZ=.07,toZ=.897;
   const rr={radius};for(const d of [-1,1]){
    change({wc:d===1?1:0});const to=w.clamp(x,toZ,x,fromZ,radius),back=w.clamp(x,fromZ,x,toZ,radius);
    if(d<0){rr.closedBlocked=to.z<s.wc.side;rr.closedBackBlocked=back.z>s.wc.side;chk(rr.closedBlocked&&rr.closedBackBlocked,id+'wc closed both ways '+radius)}
    else{rr.enter=eq(to.z,toZ);rr.exit=eq(back.z,fromZ);chk(rr.enter&&rr.exit,id+'wc open both ways '+radius)}
   }
   data.wc.push(rr);
  }
 }
 for(const d of [-1,1]){
  const x=s.row1-Math.min(3,s.rows-1)*s.pitch,p=w.clamp(x,d*.9,x,0,.14);
  chk(Math.abs(p.z)<.15,id+'no walking through seats, '+d);
 }
 let sample;
 for(const t of [0,.125,.25,.375,.5,.625,.75,.875,1]){
  for(const v of [0,.5,1]){
   change({saloon:1,wc:v,rotate:v,table:v===.5?0:v,recline:v===.5?0:v,footrest:t});
   let detMin=Infinity,detMax=-Infinity,meshes=0,low=Infinity;
   body.traverseVisible(o=>{
    if(!o.isInstancedMesh)return;
    const foot=o.name.includes('footrest-footboard'),mat=new T.Matrix4(),vert=new T.Vector3();
    for(let j=0;j<o.count;j++){
     o.getMatrixAt(j,mat);
     const det=mat.determinant();
     if(det<detMin)detMin=det;if(det>detMax)detMax=det;
     if(foot&&j===0){
      const a=o.geometry.attributes.position;
      for(let k=0;k<a.count;k++){vert.fromBufferAttribute(a,k).applyMatrix4(mat);low=Math.min(low,vert.y)}
     }
    }
    meshes++;
   });
   chk(detMin>.99999&&detMax<1.00001,id+'reflected/nonrigid seat transform '+v+':'+t);
   chk(low>.006,id+'footboard intersects floor '+low+' at '+t);
   data.minFootboardFloorClearance=Math.min(data.minFootboardFloorClearance,low);
   if(v===0&&[0,.5,1].includes(t))data.poses.push({footrest:t,minY:low,detMin,detMax,meshes});
  }
 }
 // Static footprint/collision does not change with rotation: verify the central
 // aisle but do not claim interior movement through occupied seats is modelled.
 change({rotate:0,table:0,footrest:0,recline:0});
 body.updateMatrixWorld(true);const sep=f.seats.levels[0].node.children.find(o=>o.name.includes('pair')&&o.name.includes('recliner'));
 const first=positions(sep);
 change({rotate:1});const second=positions(sep);
 chk(Math.abs(first.elements[8]-second.elements[8])+Math.abs(first.elements[0]-second.elements[0])>1.9,id+'pair reverses');
 if(car.no===2){
  const z=f.seats.levels[0].node.children.find(o=>o.name.includes('accessible')&&o.name.includes('seat-base'));
  // Phase 3: the accessible seat turns too (383_41, 42 and 43 show it with its back to the bulkhead and a pedal on its pedestal).
  const turned=positions(z).clone();change({rotate:0});const q=positions(z);chk(Math.abs(turned.elements[0]-q.elements[0])>1.9,id+'accessible seat reverses');
 }
 state.forceDetail=false;
 for(const x of [s.aft+.55,s.row1-s.pitch*5.2,s.fore-.32]){
  cam.position.set(x,car.floor+1.28,.04);f.update(state);
  const n=f.seats.detail.near,e=f.seats.detail.far;
  chk(n>0&&e>=0&&n+e===s.rows,id+'row LOD coverage '+x);data.adaptiveMasks.push({cameraX:x,near:n,far:e});
 }
}
report.totalSeats=report.cars.reduce((s,c)=>s+c.seats,0);
chk(report.totalSeats===355,'all seats');
writeFileSync(new URL('./audit24-results.json',import.meta.url),JSON.stringify(report,null,2));
console.log(report.cars.map(c=>({no:c.car,seats:c.seats,doorCases:c.portals.length,wc:c.wc,minimumFootboardY:c.minFootboardFloorClearance})));console.log({checks:report.checks,fail:report.failures});
assert.equal(report.failures.length,0,'See audit24-results.json for failed cases');
