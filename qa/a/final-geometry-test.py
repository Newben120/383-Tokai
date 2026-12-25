"""Run immediately against real assembled car geometries; no render-time stubs."""
from section_audit import A,model,dump
with A('geometry-release',400,240) as b:
 model(b)
 d=b.page.evaluate("""async()=>{
 const T=await import('three'),f=await import('./a/film.js'),a=unit;
 const out={geometry:[],rolls:{},wheelOrFormationMeasurements:false};
 for(const k of ['front','side'])out.rolls[k]=f.catalog(k).slice(1).map(r=>({slot:r.no,label:r.label,status:f.status(k,r.no)}));
 for(const c of a.cars){
  let open=[],dirs=[],wrong=[];
  for(const [name,v] of Object.entries(c.a.views)){
    const from=new T.Vector3(...v.position),to=new T.Vector3(...v.target),vdir=to.clone().sub(from).normalize();
    let onExpectedSide=name==='frontRoll'?(c.car.no===1?from.x>to.x:from.x<to.x):name==='sideRoll'?from.z>to.z:from.z<to.z;
    dirs.push({name,distance:from.distanceTo(to),towardsTarget:vdir.toArray(),onExpectedSide});
  }
  c.a.outer.traverse(o=>{if(o.isMesh&&o.geometry){const m=o.matrixWorld.determinant();if(m<=0)wrong.push(o.name);if(!o.geometry.attributes.uv)open.push(o.name)}});
  out.geometry.push({car:c.car.no,mountedWindows:Object.keys(c.a.views),viewNormalDirections:dirs,negativeDeterminants:wrong,missingUV:open});
 }
 return out;
 }""")
 dump(b.out/'mirror-and-receivers.json',d)
 b.check('14 physical housings with rays looking inwards; no mirrored root matrices',sum(len(i['mountedWindows']) for i in d['geometry'])==14 and all(not i['negativeDeterminants'] and all(q['onExpectedSide'] for q in i['viewNormalDirections']) for i in d['geometry']))
