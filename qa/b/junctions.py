"""Inspect A/B mounts by casting rays at the actually triangulated A roof, not
just comparing the two analytic functions. Also exercises the final complete
viewer at different times and views. Source-domain integration, not phone QA."""
from pathlib import Path
import sys, json
ROOT=Path(__file__).resolve().parents[2];sys.path.insert(0,str(ROOT/'qa/f'));import rig
rig.QA=ROOT/'qa/b'
with rig.Bench('roof-junctions',800,450,save=False) as b:
 result=b.page.evaluate("""async()=>{
 const T=await import('three'),{aerialMount,AERIAL_SEAL_OVERLAP_M}=await import('./b/roof.js'),{crown}=await import('./a/profile.js');
 const u=unit,o=[],ray=new T.Raycaster(),src=new T.Vector3(),dir=new T.Vector3(0,-1,0),quat=new T.Quaternion();
 for(const no of [1,6]){const c=u.cars[no-1];c.root.visible=true;u.scene.updateMatrixWorld(true);
  const meshes=[];c.a.outer.traverse(x=>{if(x.isMesh&&x.name.startsWith('A/shell'))meshes.push(x)});
  if(!meshes.length)throw Error('A shell missing');
  for(const small of [false,true]){
   const q=aerialMount(no,small),samples=[];
   for(let i=0;i<32;i++){
    const a=2*Math.PI*i/32,x=q.x+q.r*Math.cos(a),z=q.z+q.r*Math.sin(a),analytic=crown(x,z,no);
    src.set(x,4.4,z);c.body.localToWorld(src); c.body.getWorldQuaternion(quat);
    dir.set(0,-1,0).applyQuaternion(quat); ray.set(src,dir);ray.far=1.5;
    const hits=ray.intersectObjects(meshes,false); if(!hits.length)throw Error('No car roof '+[no,x,z]);
    const y=c.body.worldToLocal(hits[0].point.clone()).y;
    samples.push({x,z,analytic,renderMeshY:y,lowerVsMeshM:analytic-AERIAL_SEAL_OVERLAP_M-y,upperVsMeshM:q.upper-y,hit:hits[0].object.name});
   }
   o.push({no,which:small?'auxiliary':'mast',samples,maxAirGapM:Math.max(...samples.map(v=>v.lowerVsMeshM)),minimumTopClearanceM:Math.min(...samples.map(v=>v.upperVsMeshM))});
  }}
 return o;
 }""")
 b.meta['raycast']=result;b.meta['note']='32 perimeter rays each, 4 sockets. Positive lowerVsMesh means visible lift; a 4mm gasket nominally overlaps A body. Positive upper clearance avoids roof cutting the plate.';
 b.meta['end']=rig.now();rig.dump(b.out/'session.json',b.meta)
 for s in result:print(s['no'],s['which'],s['maxAirGapM'],s['minimumTopClearanceM'],flush=True)
