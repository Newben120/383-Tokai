// Whole-formation export: one GLB per car, own origin, gangways and jumpers included. DIR=nagano|nagoya
import {writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const out=resolve(process.argv[process.argv.indexOf('--out')+1]);const dirn=process.env.DIRN,E=process.env,RUN={radius:+(E.RADIUS||500),cant:+(E.CANT||80),speed:+(E.SPEED||115),time:E.TIME||'day'};
await page.evaluate(async([dirn,RUN])=>{const a=unit,s=a.state;a.setQuality('high');Object.assign(s,{solo:false,selected:dirn==='nagano'?1:6,exportAll:true,forceDetail:true,head:true,tail:true,panto:true,reverse:dirn!=='nagano',...RUN,tilt:true,direction:-1});
 for(let i=0;i<6;i++)Object.defineProperty(s.lodByCar,i,{get:()=>0,set(){},configurable:true,enumerable:true});
 a.lab.setBlind('side',dirn==='nagano'?8:7,0);
 a.ui.rig.switchTo('front',dirn==='nagano'?1:6);for(let i=0;i<900;i++)a.update(1/30);a.update(0);
 console.log('motion',JSON.stringify({k:s.motion.k,bank:s.motion.bank,speed:s.motion.speed,roll:s.motion.cars.map(p=>p.roll)}));console.log('blind',JSON.stringify(s.motion.blinds.side[0]));},[dirn,RUN]);
for(let NO=1;NO<=6;NO++){
 const r=await page.evaluate(async NO=>{
  const T=await import('three'),{GLTFExporter}=await import('/vendor/addons/exporters/GLTFExporter.js');
  const a=unit,s=a.state;a.update(0);
  const car=a.cars[NO-1],root=new T.Group();root.name='CAR'+NO;
  car.root.updateMatrixWorld(true);const inv=car.root.matrixWorld.clone().invert(),mats=new Map(),skip=/contact-proxy/;let meshes=0,tri=0,inst=0;const info={};
  const plain=m=>{if(mats.has(m))return mats.get(m);const c=m.clone();c.name=m.name;c.onBeforeCompile=()=>{};if(c.anisotropy)c.anisotropy=0;
   info[m.name]={type:m.type,color:m.color?.toArray(),em:m.emissive?.toArray(),ei:m.emissiveIntensity,op:m.opacity,tr:m.transparent,rough:m.roughness,metal:m.metalness,map:!!m.map,emap:!!m.emissiveMap,nmap:!!m.normalMap,rmap:!!m.roughnessMap,vc:m.vertexColors,blend:m.blending};
   if(m.isMeshBasicMaterial&&m.map&&/exit/.test(m.name)){const e=new T.MeshStandardMaterial({name:m.name,color:0,roughness:1,metalness:0,emissive:m.color.clone(),emissiveMap:m.map,emissiveIntensity:1.6,map:m.map,transparent:true,opacity:m.opacity,depthWrite:false});e.color.set(0xffffff);mats.set(m,e);return e;}
   mats.set(m,c);return c;};
  const geos=new Map();
  car.root.traverseVisible(o=>{
   if(!o.isMesh)return;const list=[o.material].flat();if(list.every(m=>skip.test(m.name)||m.visible===false||m.transparent&&m.opacity<.004))return;
   const material=Array.isArray(o.material)?o.material.map(plain):plain(o.material),base=inv.clone().multiply(o.matrixWorld),n=o.isInstancedMesh?o.count:1,im=new T.Matrix4();
   const g=o.geometry.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);g.morphAttributes={};
   if(!(material.vertexColors))g.deleteAttribute('color');
   for(let k=0;k<n;k++){const m=new T.Mesh(g,material);m.name=(o.name||o.parent?.name||'part')+(n>1?'#'+String(k+1).padStart(3,'0'):'');
    if(o.isInstancedMesh){o.getMatrixAt(k,im);im.premultiply(base)}else im.copy(base);
    im.decompose(m.position,m.quaternion,m.scale);root.add(m);tri+=(g.index?.count??g.attributes.position.count)/3;}
   meshes++;if(n>1)inst+=n;});
  const data=await new GLTFExporter().parseAsync(root,{binary:true,onlyVisible:true,maxTextureSize:2048,trs:true});
  const bytes=new Uint8Array(data);let b='';for(let i=0;i<bytes.length;i+=32768)b+=String.fromCharCode.apply(null,bytes.subarray(i,i+32768));
  return {b:btoa(b),info,sum:{NO,meshes,inst,tri,n:root.children.length}};
 },NO);
 writeFileSync(join(out,`${dirn}_${NO}.glb`),Buffer.from(r.b,'base64'));writeFileSync(join(out,`${dirn}_${NO}.json`),JSON.stringify(r.info,null,1));console.log(JSON.stringify(r.sum),r.b.length*.75/1e6|0,'MB');
}
