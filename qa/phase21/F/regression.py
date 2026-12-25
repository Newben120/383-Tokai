"""F independent regression: immutable baseline, middle-car content, train controls.
No screenshot hashes as a substitute for geometric or visual evidence.
Bench is the recovered local model QA harness (not hosted preview).
"""
from pathlib import Path
import os,sys,json
ROOT=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(ROOT/'qa/f'))
from rig import Bench, dump, now
mode=sys.argv[1];out=Path(__file__).resolve().parent
WEBGL=os.environ.get('NOGL')!='1'
SNAPSHOT=r"""async()=>{
 const u=unit,s=u.state;
 Object.assign(s,{direction:0,solo:false,exportAll:true,forceDetail:true,selected:1});
 u.lab.update(s,0);s.lodByCar.fill(0);
 const hex=a=>Array.from(new Uint8Array(a)).map(x=>x.toString(16).padStart(2,'0')).join('');
 const digest=async(a)=>hex(await crypto.subtle.digest('SHA-256',a));
 const enc=new TextEncoder(),cache=new Map();
 function geometry(g){if(cache.has(g))return cache.get(g);
  const promise=(async()=>{const rec={};
    for(const key of Object.keys(g.attributes).sort()){
      const a=g.attributes[key]; if(!a.array)continue;
      rec[key]=[a.count,a.itemSize,await digest(a.array)];
    }
    if(g.index)rec.index=[g.index.count,await digest(g.index.array)];
    return rec;
  })();cache.set(g,promise);return promise;
 }
 let cars=[];
 for(const c of u.cars){
   c.root.visible=true;c.a.update?.(s,0);c.b.update?.(s,0);c.c.update?.(s,0);c.root.updateMatrixWorld(true);
   let nodes=[],stats={meshes:0,triangles:0,instanced:0,badMatrices:0,badCoordinates:0};
   c.root.traverse(o=>{
    if(!o.isMesh&&!o.isLine)return;
    const mt=[o.material].flat().map(m=>m&&[m.name,m.color?.getHex(),m.emissive?.getHex(),m.metalness,m.roughness,m.opacity,m.transparent,m.visible]);
    const n={name:o.name,visible:o.visible,matrix:o.matrix.elements.map(x=>+x.toFixed(7)),mt,g:geometry(o.geometry)};
    if(o.isInstancedMesh){n.count=o.count;n.instance=digest(o.instanceMatrix.array);stats.instanced+=o.count}
    if(!o.matrixWorld.elements.every(Number.isFinite))stats.badMatrices++;
    if(o.geometry.getAttribute('position')?.array.some(x=>!Number.isFinite(x)))stats.badCoordinates++;
    stats.meshes++;stats.triangles+=(o.geometry.index?.count||o.geometry.getAttribute('position')?.count||0)/3*(o.count||1);
    nodes.push(n);
   });
   for(const n of nodes){n.g=await n.g;if(n.instance)n.instance=await n.instance}
   const components={};
   for(const key of ['A/','B/','C/']){const ns=nodes.filter(n=>n.name.startsWith(key)||n.name.includes('__'+key[0]+'__'));components[key]={count:ns.length,sha:await digest(enc.encode(JSON.stringify(ns)))}}
   cars.push({id:c.car.id,name:c.car.name,no:c.car.no,car:c.car,root:c.root.position.toArray(),stats,sha:await digest(enc.encode(JSON.stringify(nodes))),components,nodes});
 }
 s.exportAll=false;s.forceDetail=false;u.update(0);
 return {revision:(await import('three')).REVISION,cars};
}"""
with Bench('phase21-F-'+mode,640,360,webgl=WEBGL) as b:
 data=b.page.evaluate(SNAPSHOT)
 # Detailed per-mesh inventory survives even if ordering changes.
 dump(out/(mode+'-geometry.json'),data)
 for c in data['cars']:
  print(c['id'],c['stats'],c['sha'][:12],flush=True)
 b.check('6 A4 cars are present',len(data['cars'])==6 and all(c['id']=='A4-'+str(i+1) for i,c in enumerate(data['cars'])))
 b.check('finite geometry & matrices',all(not c['stats']['badMatrices'] and not c['stats']['badCoordinates'] for c in data['cars']))
 b.check('Three.js unchanged',data['revision']=='183')
 if mode!='baseline':
  ref=json.loads((out/'baseline-geometry.json').read_text())
  b.check('All working dimensions preserved',all(c['car']==r['car'] for c,r in zip(data['cars'],ref['cars'])))
  equality={x['id']:x['sha']==y['sha'] for x,y in zip(data['cars'],ref['cars'])}
  middle={x['id']:{'equal':x['sha']==y['sha'],'changedComponents':[k for k in x['components'] if x['components'][k]!=y['components'][k]],'countBefore':y['stats']['meshes'],'countAfter':x['stats']['meshes']} for x,y in zip(data['cars'][1:5],ref['cars'][1:5])}
  dump(out/'geometry-difference.json',{'jst':now(),'allCarEquality':equality,'middle':middle})
  b.check('Cars 2–5 remain geometrically identical',all(v['equal'] for v in middle.values()),required=False)
  print(middle,flush=True)
 b.check('No script exceptions',not b.meta['errors']);b.check('No missing local source/assets',not b.meta['missing'] and not b.meta['failed'])
