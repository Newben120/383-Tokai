/** Phase 2.5 copy of qa/phase21/F/export.mjs that names all six cars. Static GLB of one car at its own origin (rail top, coupler-face midpoint), plus the
 * parametric face as a clean quad grid for the Blender master.
 * NO=1..6 node qa/phase21/F/shoot.mjs --js qa/phase25/F/export.mjs --out exports/phase25
 * Dynamic shaders (glass, dust, roll motion) become plain PBR values; the web module is authoritative. */
import {writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const out=resolve(process.argv[process.argv.indexOf('--out')+1]);
for(const NO of (process.env.NO||'1,6').split(',').map(Number)){
 const r=await page.evaluate(async NO=>{
  const T=await import('three'),{GLTFExporter}=await import('/vendor/addons/exporters/GLTFExporter.js'),{GLTFLoader}=await import('/vendor/addons/loaders/GLTFLoader.js');
  const a=unit,s=a.state;a.setQuality('high');Object.assign(s,{solo:true,selected:NO,exportAll:true,forceDetail:true,time:'day',head:true,tail:false,reverse:NO>3});
  Object.defineProperty(s.lodByCar,NO-1,{get:()=>0,set(){},configurable:true,enumerable:true});a.ui.rig.switchTo(NO===1||NO===6?'front':'side',NO);for(let i=0;i<60;i++)a.update(1/15);a.update(0);
  const car=a.cars[NO-1],root=new T.Group();root.name=['383-4_Kuro_Nagano','383-4_Moha','383-4_Saha','383-104_Moha','383-104_Saha','383-4_Kumoha_Nagoya'][NO-1];
  car.root.updateMatrixWorld(true);const inv=car.root.matrixWorld.clone().invert(),mats=new Map(),skip=/contact-proxy/;let meshes=0,tri=0,inst=0;
  // Values that the live shaders compute per pixel, as fixed PBR numbers.
  const fixed={'D/glass':.42,'D/rollGlass':.07,'D/lens':.14};
  const plain=m=>{if(mats.has(m))return mats.get(m);const c=m.clone();c.name=m.name;c.onBeforeCompile=()=>{};
   // Brushed steel: the grain direction needs tangents, which these parts do not carry. Plain viewers then show solid white or black.
   if(c.anisotropy)c.anisotropy=0;
   if(/windscreen-(side|gangway)/.test(m.name))c.color.set(0x1a2a2c); // a plain viewer has no cab darkness behind the tint
   if(fixed[m.name]!==undefined){c.transparent=true;c.opacity=fixed[m.name];c.depthWrite=false;}
   if(/apron-soiled/.test(m.name))c.color.multiplyScalar(.70);if(/apron-lip/.test(m.name))c.color.multiplyScalar(.93);
   if(m.isMeshBasicMaterial&&m.map&&/exit/.test(m.name)){const e=new T.MeshStandardMaterial({name:m.name,color:0,roughness:1,metalness:0,emissive:m.color.clone(),emissiveMap:m.map,emissiveIntensity:1.6,map:m.map,transparent:true,opacity:m.opacity,depthWrite:false});e.color.set(0xffffff);mats.set(m,e);return e;}
   mats.set(m,c);return c;};
  car.root.traverseVisible(o=>{
   if(!o.isMesh)return;const list=[o.material].flat();if(list.every(m=>skip.test(m.name)||m.visible===false||m.transparent&&m.opacity<.004))return;
   const material=Array.isArray(o.material)?o.material.map(plain):plain(o.material),base=inv.clone().multiply(o.matrixWorld),n=o.isInstancedMesh?o.count:1,im=new T.Matrix4();
   const g=o.geometry.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);g.morphAttributes={};
   if(!material.map&&!material.emissiveMap&&!material.normalMap&&!material.roughnessMap&&!Array.isArray(material))g.deleteAttribute('uv');
   if(!(material.vertexColors))g.deleteAttribute('color');
   for(let k=0;k<n;k++){const m=new T.Mesh(g,material);m.name=(o.name||o.parent?.name||'part')+(n>1?'#'+String(k+1).padStart(3,'0'):'');
    if(o.isInstancedMesh){o.getMatrixAt(k,im);im.premultiply(base)}else im.copy(base);
    im.decompose(m.position,m.quaternion,m.scale);root.add(m);tri+=(g.index?.count??g.attributes.position.count)/3;}
   meshes++;if(n>1)inst+=n;
  });
  const data=await new GLTFExporter().parseAsync(root,{binary:true,onlyVisible:true,maxTextureSize:2048,trs:true}),back=await new GLTFLoader().parseAsync(data.slice(0),'');
  let t2=0,bad=0;back.scene.updateMatrixWorld(true);back.scene.traverse(o=>{if(o.isMesh){t2+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;if(!o.matrixWorld.elements.every(Number.isFinite))bad++}});
  const box=new T.Box3().setFromObject(back.scene,true);
  // Clean control grid of the face: s across, q up the paint station. The cars between have none.
  const grid=[];let L=0;if(NO===1||NO===6){const S=await import(NO===1?'/a/nose-panorama.js':'/a/nose-gangway.js'),F=await import('/a/profile.js'),{station}=await import('/a/stations.js'),nu=64,nq=48;L=NO===1?(S.L??2):S.L;
  const q0=.842,q1=NO===1?3.44:3.44;
  for(let j=0;j<=nq;j++){const row=[];for(let i=0;i<=nu;i++){const u=-L+2*L*i/nu,p=S.point(Math.abs(u)<1e-6?1e-6:u,q0+(q1-q0)*j/nq);p[0]=station(NO,p[0]);row.push(p.map(v=>+v.toFixed(5)))}grid.push(row)}}
  const bytes=new Uint8Array(data);let b='';for(let i=0;i<bytes.length;i+=32768)b+=String.fromCharCode.apply(null,bytes.subarray(i,i+32768));
  return {b:btoa(b),info:{no:NO,meshes,instances:inst,triangles:tri,reloadTriangles:t2,badMatrices:bad,min:box.min.toArray(),max:box.max.toArray(),materials:mats.size,L},grid};
 },NO);
 const tag=['383-4_kuro_nagano','383-4_moha','383-4_saha','383-104_moha','383-104_saha','383-4_kumoha_nagoya'][NO-1],buf=Buffer.from(r.b,'base64');
 writeFileSync(join(out,tag+'_high.glb'),buf);if(r.grid.length)writeFileSync(join(out,tag+'_face-grid.json'),JSON.stringify(r.grid));
 r.info.bytes=buf.length;r.info.gridBad=r.grid.flat(2).filter(v=>!Number.isFinite(v)).length;console.log(JSON.stringify(r.info));
}
