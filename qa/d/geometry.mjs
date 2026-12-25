/** Agent D: exact vertex measurements on unmodified site/d and site/e. SI units. */
import { strict as ok } from 'node:assert';
import * as T from 'three';
import { railway } from '../../site/d/track.js';
import { landscape } from '../../site/d/landscape.js';
import { station,tangent,point } from '../../site/d/mesh.js';
import { sharedUniforms } from '../../site/d/sky.js';
import { sampleTrack } from '../../site/e/track.js';
const root=new T.Group(),tex=Object.fromEntries(['verge','trees','ballast','ballast-n','grain','soil'].map(k=>[k,new T.Texture()]));
const cam=new T.PerspectiveCamera(51,16/9,.016,600);cam.position.set(58,3,-6);
const track=railway(root,tex,sharedUniforms()),valley=landscape(root,tex),state={motion:{},quality:'high'};
const checks={author:'Agent D / train383_phase1_d',phase:'383/1',saved:new Date().toISOString(),
 scope:'Geometric assertions, Node '+process.versions.node+' Three '+T.REVISION+', no rendering. Measurements check implementation, not surveyed accuracy.',
 axes:0,rails:0,rails_max_abs_error_m:0,transform_max_error_m:0,wirePoints:0,wire_max_abs_error_m:0,checkedVertices:0,checkedInstances:0,checkedTieConfigurations:0,triangles:{},axleCenter:false};
const v=(p)=>new T.Vector3(p.x,p.y,p.z);
const xyz=(attr,n)=>new T.Vector3().fromBufferAttribute(attr,n);
function apply(k,bank){
  state.motion.k=k;state.motion.bank=bank;track.update(state,cam);valley.update(state,cam);
}
for(const [r,c] of [[0,0],[300,105],[-300,-105],[400,80],[-2000,-50],[2000,14]]){
  const k=r?1/r:0,bank=Math.atan2(c,1067);
  apply(k,bank);
  for(let i=-130;i<=130;i++){
    const s=i*.5,pose=station(s,k,bank),mat=tangent(pose);
    ok(Math.abs(mat.determinant()-1.)<1e-9);
    for(const [y,z] of [[0,-.5335],[0,.5335],[5,-.125],[5,.125],[.405,.566],[.405,-.566]]){
      const a=point(pose,y,z),b=v(sampleTrack(s,k,bank,y,z)),d=new T.Vector3(0,y,z).applyMatrix4(mat);
      const error=Math.max(a.distanceTo(b),d.distanceTo(a));
      checks.transform_max_error_m=Math.max(checks.transform_max_error_m,error);ok(error<1e-6);
      checks.axes++;
    }
  }
  const top=track.ribbons[0].obj.geometry.attributes.position,web=track.ribbons[1].obj.geometry.attributes.position;
  for(let i=0;i<top.count/12;i++){
    const dg=Math.abs(xyz(top,i*6+5).distanceTo(xyz(top,i*6+top.count/2))-1.067);
    ok(dg<1e-4,'gauge');checks.rails++;checks.rails_max_abs_error_m=Math.max(dg,checks.rails_max_abs_error_m);
  }
  if(!k){
    let base=0,head=-1;
    for(let i=0;i<top.count;i++)head=Math.max(head,top.getY(i));
    for(let i=0;i<web.count;i++)base=Math.min(base,web.getY(i));
    checks.railHeightM=head-base;ok(Math.abs(head-base-.174)<1e-5,'rail height');
    checks.axleCenter=Math.abs(xyz(top,1).z+xyz(top,3).z+2*.566)<1e-6;
    ok(checks.axleCenter);
  }
  const w=track.wire.w.geometry.attributes.position;
  for(let j=0;j<20;j++)for(let i=0;i<=24;i++){
    const expected=v(sampleTrack((j-10+i/24)*40,k,bank,5,(j%2?-1:1)*.125*(1.-2.*i/24)));
    expected.y+=.008;
    const center=new T.Vector3();
    for(let a=0;a<5;a++)center.addScaledVector(xyz(w,j*556+56+i*5+a),.2);
    const err=center.distanceTo(expected);
    ok(err<1e-4,'wire center');checks.wirePoints++;checks.wire_max_abs_error_m=Math.max(checks.wire_max_abs_error_m,err);
  }
  root.traverseVisible(o=>{
    if(!o.isMesh)return;
    for(const key of ['position','normal']){
      const a=o.geometry.attributes[key];
      ok(a.array.every(Number.isFinite),'non-finite '+key+o.name);
      if(key==='position')checks.checkedVertices+=a.count;
    }
    if(o.isInstancedMesh){
      ok(o.count<=o.instanceMatrix.count,'instanced overflow '+o.name);
      ok(o.instanceMatrix.array.every(Number.isFinite),'bad transform '+o.name);checks.checkedInstances+=o.count;
    }
  });
  const ma=new T.Matrix4(),l=new T.Vector3();
  for(const q of ['low','standard','high','ultra']){
    state.quality=q;
    for(const [x,y,z,inside] of [[58,3,-6,false],[-65,5,7,false],[0,2,0,true],[0,35,-38,false],[402,2,0,false]]){
      cam.position.set(x,y,z);state.inside=inside;apply(k,bank);
      ok(track.tie.count+track.away.count===1281,'lost sleeper');
      const unique=new Set();
      for(const o of [track.tie,track.away]){
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,ma);l.setFromMatrixPosition(ma);
          const s=k?Math.atan2(l.x*k,1.-k*l.z)/k:l.x;
          unique.add(Math.round(s/.625));
        }
      }
      ok(unique.size===1281,'duplicate sleeper or missed index');
      checks.checkedTieConfigurations++;
      if(!k&&x===58){
        let triangles=0,calls=0;
        root.traverseVisible(o=>{if(!o.isMesh)return;calls++;triangles+=(o.isInstancedMesh?o.count:1)*o.geometry.index.count/3;});
        checks.triangles[q]={allVisible:triangles,batches:calls};
      }
    }
    cam.position.set(58,3,-6);state.inside=false;
  }
}
function bench(f,n){
  const weights=[];
  for(let i=0;i<n;i++){const a=performance.now();f(i);weights.push(performance.now()-a);}
  const w=weights.slice(4).sort((a,b)=>a-b);
  return {n:w.length,medianMs:w[(w.length-1)>>1],p95Ms:w[Math.floor((w.length-1)*.95)]};
}
checks.shapeChange=bench(i=>apply((i-30)/9700,.09*Math.sin(i*.102)),64);
checks.rest=bench(()=>apply(0,0),260);
console.log(JSON.stringify(checks,null,2));
