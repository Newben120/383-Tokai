/** Agent D · Same track coordinate contract, cheaper geometry for a true CPU rasterizer.
 * No WebGL API, render targets, custom GLSL, PMREM or window/document dependency
 * in the constructor. Optional local images are copied to ordinary canvases;
 * node/offline-no-image paths retain their small original procedural textures.
 */
import * as T from 'three';
import {station,point,rng,geometry} from './mesh.js';
import {SUN} from './sky.js';
import {attachSoftwareGlass,softwareSky} from './soft-optics.js';
import {woodlandInventory} from './landscape.js';
import {staticFinishes} from './soft-finish.js';

const SW={
 morning:{sky:0xe5cdb2,ground:0xb5a287,hemi:0xf0dbc9,far:0xb5aa9c,wood:0x79816c,shade:.28},
 day:{sky:0xa9cee7,ground:0xbaa98c,hemi:0xd9e5ee,far:0x9faeb1,wood:0x617663,shade:.35},
 evening:{sky:0xe0a47b,ground:0xa88772,hemi:0xe9c5b5,far:0xac9086,wood:0x645d59,shade:.38},
 night:{sky:0x192b42,ground:0x405068,hemi:0x9db1d4,far:0x293b4c,wood:0x20363b,shade:.22},
 overcast:{sky:0xc8d2d6,ground:0xb0ac9d,hemi:0xd9e3e6,far:0xa9b0aa,wood:0x647267,shade:.15}
};
const spectral=[
 ['steel',0x7b7873,.67,.34],['steelVertex',0x7b7873,.67,.34],['brushed',0xa9aba9,.72,.32],['doorSteel',0x7b7873,.67,.34],['stepEdge',0xa9aba9,.72,.32],['stepShade',0x40423e,.021,.81],['warm',0x625c56,.40,.36],['cabPaint',0x6e6660,.05,.36],['bandBlack',0x14181b,.02,.22],
 ['white',0xf4f2eb,.059,.29],['orange',0xf36c19,.08,.34],['rubber',0x292c30,.016,.82],
 ['black',0x202224,.09,.30],['chrome',0xd5dadc,.82,.19],['iron',0x5e6161,.36,.59],
 ['dark',0x414649,.25,.71],['roof',0x7f7f80,.30,.64],['roofGroove',0x5f5d59,.30,.64],['gasket',0x40423e,.021,.81],
 ['ceramic',0xe2dfd3,.04,.29],['copper',0xa97048,.5,.55],['wheel',0x989e9e,.67,.32],
 ['glass',0x44504f,.03,.11,.50],['windshield',0x3f5d71,.04,.09,.56],['lens',0xcdd9dc,.02,.13,.14],
 ['rollGlass',0x7b909b,.02,.14,.065]
];
function palette(){
 const out={};for(const [name,color,metalness,roughness,alpha] of spectral)
  out[name]=new T.MeshStandardMaterial({name:'D/CPU/'+name,color,metalness,roughness,vertexColors:name==='steelVertex',
      ...(alpha!==undefined?{side:T.DoubleSide,transparent:true,opacity:alpha,depthWrite:false}:null)});
 return out;
}
const rgb=k=>new T.Color(k);
function maps(){
 const ready=[],textures=[],missing=[],rnd=rng(83738);
 function load(name,size,base,ratio=1,transparent=false){
  // A fully usable local fallback prevents a white rectangle while loading.
  const data=new Uint8Array(32*32*4);
  for(let i=0;i<32*32;i++){
    const v=.72+rnd()*.52;for(let j=0;j<3;j++)data[i*4+j]=Math.round(base[j]*v);data[i*4+3]=transparent?0:255;
  }
  const tex=new T.DataTexture(data,32,32,T.RGBAFormat);tex.name='D/CPU/'+name;
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=transparent?T.ClampToEdgeWrapping:T.RepeatWrapping;tex.flipY=transparent;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  textures.push(tex);
  if(typeof document!=='undefined'&&typeof Image!=='undefined'){
   const img=new Image();
   ready.push(new Promise(resolve=>{
    img.onload=()=>{
      try{const c=document.createElement('canvas');c.width=size;c.height=Math.round(size/ratio);
        const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);
        const pix=ctx.getImageData(0,0,c.width,c.height);
        tex.image={data:pix.data,width:c.width,height:c.height};tex.needsUpdate=true;
      }catch{missing.push(name);} resolve();
    };img.onerror=()=>{missing.push(name);resolve()};
    img.src=new URL('./'+name+'.webp',import.meta.url).href;
   }));
  }
  return tex;
 }
 return {ballast:load('ballast',256,[108,100,84]),verge:load('verge',128,[119,119,75]),trees:load('trees',1024,[65,85,53],2,true),ready,missing,textures};
}
// A complete batch, including track coordinates retained for banking without reconstructing geometry.
class Quilt{
 constructor(){this.p=[];this.c=[];this.u=[];this.i=[];this.bank=[];}
 quad(a,b,c,d,color,bank=1,uv=null,variation=1){
  const j=this.p.length/3,col=color?.isColor?color:rgb(color);
  const us=uv||[[0,0],[1,0],[1,1],[0,1]];
  for(const [i,v] of [a,b,c,d].entries()){
   this.p.push(...v);this.bank.push(Array.isArray(bank)?bank[i]:bank);
   this.c.push(col.r*variation,col.g*variation,col.b*variation);this.u.push(...us[i]);
  }
  this.i.push(j,j+1,j+2,j,j+2,j+3);
 }
 bake(root,mat,id){
  if(!this.i.length)return null;
  const g=geometry(this.p,this.i,this.u,this.c),o=new T.Mesh(g,mat);o.name='D/CPU/'+id;
  root.add(o);const pos=g.attributes.position,src=Float32Array.from(this.p),bank=Float32Array.from(this.bank);
  return {o,geom:g,count:this.i.length/3,deform(k,b){
   const roll=Math.sin(b),cc=Math.cos(b);let old=Infinity,pose;
   for(let j=0,i=0;j<src.length;j+=3,i++){
    const s=src[j];if(s!==old){pose=station(s,k);old=s;}
    const a=bank[i],sa=a*roll,ca=1-a*(1-cc),y=src[j+1],z=src[j+2],w=y*sa+z*ca;
    pos.setXYZ(i,pose.x-pose.t*w,ca*y-sa*z,pose.z+pose.c*w);
   }
   pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  }};
 }
}
const clamp=T.MathUtils.clamp;
function height(s,z){
 const a=Math.abs(z);
 if(a<2.36)return -.59;
 if(a<4.8)return -.74;
 if(a<13)return -.74-.10*(a-4.8);
 const f=Math.min(1,(a-13)/68);
 return -1.56+f*(4.3+3.3*Math.sin(s*.031+z*.013)+Math.max(0,a-18)*.03+1.73*Math.sin(s*.09+z*.023));
}
export function buildSoftwareWorld({scene,state={},cars=[],camera,geometryOnly=false,sharedMaps=null}){
 const root=new T.Group();root.name='D / CPU 展示線';scene.add(root);
 const mats=geometryOnly?{}:palette(),maps0=sharedMaps?{...sharedMaps,ready:[],missing:[],textures:[]}:maps();
 const solid=o=>geometryOnly?new T.MeshLambertMaterial({map:o.map||null,vertexColors:true,side:T.DoubleSide,alphaTest:o.alphaTest||0}):new T.MeshStandardMaterial(o);
 const terrain=solid({map:maps0.verge,vertexColors:true,roughness:1,side:T.DoubleSide}),
    rock=solid({map:maps0.ballast,vertexColors:true,roughness:.95,side:T.DoubleSide}),
    metal=solid({vertexColors:true,roughness:.79,metalness:.18,side:T.DoubleSide});
 const foliage=solid({map:maps0.trees,vertexColors:true,roughness:1,alphaTest:.37,side:T.DoubleSide});
 const batches=[],skyGeos=[],owned=[terrain,rock,metal,foliage],rand=rng(83831);
 // Reuse actual authored forest anchors rather than invent a second layout.
 // Retain all understory close to the six cars and 2/3 of further crowns.
 const trees=woodlandInventory().filter((t,i)=>Math.abs(t.s)<167&&Math.abs(t.z)<93&&(Math.abs(t.z)<22||i%3!==0));
 for(let seg=-3;seg<3;seg++){
  const lo=seg*56,hi=(seg+1)*56,bed=new Quilt(),line=new Quilt(),land=new Quilt();
  for(let s=lo;s<hi-.01;s+=4){
   const f=s+4,j=s/4;
   function band(Mat,y,z,Y,Z,col,uvScale){
    Mat.quad([s,y,z],[s,Y,Z],[f,Y,Z],[f,y,z],col,Mat===bed?[Math.abs(z)>2.39?0:1,Math.abs(Z)>2.39?0:1,Math.abs(Z)>2.39?0:1,Math.abs(z)>2.39?0:1]:1,[[s/uvScale,0],[s/uvScale,Math.hypot(Y-y,Z-z)/uvScale],[f/uvScale,Math.hypot(Y-y,Z-z)/uvScale],[f/uvScale,0]]);
   }
   band(bed,-.74,-2.40,-.28,-1.25,0xc1bcb0,1.53);
   band(bed,-.28,-1.25,-.28,1.25,0xc8c0b5,1.53);band(bed,-.28,1.25,-.74,2.40,0xc1bcb0,1.53);
   for(const z of [-.566,.566]){
    band(line,-.002,z-.0325,0,z+.0325,0xbec3c4,1);
    band(line,-.174,z-.039,-.002,z-.0325,0x775c4a,1);band(line,0,z+.0325,-.174,z+.040,0x815f4a,1);
   }
   for(const zz of [-1,1]){
    for(const [z0,z1] of [[2.4,4.8],[4.8,9],[9,23],[23,55],[55,98]]){
     const z=zz*z0,Z=zz*z1,uv=v=>[v[0]/3.1,v[2]/3.1];
     const aa=[s,height(s,z),z],b=[s,height(s,Z),Z],c=[f,height(f,Z),Z],d=[f,height(f,z),z];
     land.quad(aa,b,c,d,z0<4?0xb8b5a4:z0<15?0xc0c0ab:0xa4ac92,0,[aa,b,c,d].map(uv),.93+.035*Math.sin(.27*j+zz));
    }
   }
   // Polygon contact wire (not GL_LINES); sampled in the same frame as the pantographs.
   const st=s=>-.125*(1-2*Math.abs(((s/40)%2+2)%2-1));
   for(let h of [5,6.1]){
    const z=st(s),Z=st(f),r=h===5?.011:.014;
    line.quad([s,h-r,z],[s,h+r,z],[f,h+r,Z],[f,h-r,Z],h===5?0x805e47:0x68655f,1);
    line.quad([s,h,z-r],[s,h,z+r],[f,h,Z+r],[f,h,Z-r],0x77716b,1);
   }
  }
  for(let i=Math.ceil(lo/.625);i<Math.ceil(hi/.625);i++){
   const s=i*.625,x=s-.112,X=s+.112,y=-.192,t=.83+.22*rand();
   line.quad([x,y,-1.035],[x,y,1.035],[X,y,1.035],[X,y,-1.035],0xa9a39b,1,null,t);
   line.quad([x,-.293,-1.035],[x,-.293,1.035],[x,y,1.035],[x,y,-1.035],0x827c75,1,null,t);
  }
  // Faceted simplified masts, at original 40m spacing; outside active railway envelope.
  for(let g=Math.ceil(lo/40);g<Math.ceil(hi/40);g++){
   const s=g*40,z=3.93,H=7.6,N=6,r=.145;
   for(let k=0;k<N;k++){
    let p=k*2*Math.PI/N,q=(k+1)*2*Math.PI/N;
    line.quad([s+r*Math.cos(p),-.74,z+r*Math.sin(p)],[s+r*Math.cos(q),-.74,z+r*Math.sin(q)],[s+r*.66*Math.cos(q),H,z+r*.66*Math.sin(q)],[s+r*.66*Math.cos(p),H,z+r*.66*Math.sin(p)],0x8d918f,0);
   }
   line.quad([s,6.24,-.55],[s,6.31,-.55],[s,6.31,z],[s,6.24,z],0x717574,0);
   line.quad([s,5.13,z],[s,5.25,z],[s,6.3,.16],[s,6.22,.16],0x696e69,0);
  }
  // Two crossed cutouts per tree. Their root altitude is fitted to the CPU
  // terrain, not the more detailed GPU slope, so relief reduction cannot make a tree float.
  const grove=new Quilt();for(const tree of trees){
   const {s,z,h,span,angle,sprite}=tree;if(s<lo||s>=hi)continue;
   const y=height(s,z)-.105*h,ct=new T.Color().setRGB(...tree.color);
   const u0=(sprite%4+.012)/4,u1=(sprite%4+.988)/4,v0=(1-Math.floor(sprite/4)+.007)/2,v1=(1-Math.floor(sprite/4)+.993)/2;
   for(let j=0;j<2;j++){
    let t=angle+j*Math.PI*.5,X=.5*span*Math.cos(t),Z=.5*span*Math.sin(t);
    grove.quad([s-X,y,z-Z],[s+X,y,z+Z],[s+X,y+h,z+Z],[s-X,y+h,z-Z],ct,0,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);
   }
  }
  for(const q of [bed.bake(root,rock,'道床 '+seg),line.bake(root,metal,'軌道・架線 '+seg),land.bake(root,terrain,'草地 '+seg),grove.bake(root,foliage,'木立 '+seg)])if(q)batches.push(q);
 }
 // Fixed photometric footprints mapped to the existing track vertices. No added
 // triangles, spots or per-frame per-pixel work. Car lamp controls adjust only
 // these bounded vertices; the same coordinates are banked/bent by Quilt.
 const leadEnd=cars[0]?.car,tailEnd=cars.at(-1)?.car;
 const endS=[leadEnd?leadEnd.x+leadEnd.length*.5:64.4325,tailEnd?tailEnd.x-tailEnd.length*.5:-64.4325];
 const lampBatches=[];let litPoints=0;
 const softstep=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
 // Bake underframe and bogie occlusion into the original ballast/steel/sleeper
 // vertices. No geometrically floating 10cm-high rectangles or alpha sorting.
 const footprint=[],poses=cars.map(v=>v.car);let groundPoints=0,shadeFor=0,lastFoot='';
 for(const {o,geom} of batches){
  if(!/道床|軌道・架線|草地/.test(o.name))continue;
  const a=geom.attributes.position,c=geom.attributes.color,store=[],shadows=[];
  for(let i=0;i<a.count;i++){
   const s=a.getX(i),y=a.getY(i),z=Math.abs(a.getZ(i));
   if(y>.04||z>7)continue;const end=s>0?0:1,f=(s-endS[end])*(end===0?1:-1);
   if(f<-.36 && poses.length && z<2.88 && y<.02){
    let broad=0;const carShade=poses.map(car=>{
      const x=s-car.x;
      if(Math.abs(x)>car.length*.5+.90)return 0;
      const dB=Math.min(...car.bogies.map(ax=>Math.abs(x-ax))),shoulder=1-softstep(.79,2.88,z);
      const under=(1-softstep(car.length*.5-.53,car.length*.5+.9,Math.abs(x)));
      const oc=(.77+.22*(1-softstep(.42,2.06,dB)))*under*shoulder;
      broad=Math.max(broad,oc);return oc;
    });
    if(broad>.002){shadows.push(i,c.getX(i),c.getY(i),c.getZ(i),broad,...carShade);groundPoints++;}
   }
   if(f<-.36||f>28)continue;
   const w=.74+Math.max(0,f)*.11;
   const main=softstep(-.15,3.5,f)*(1-softstep(5,27,f))*Math.pow(2,-2*((z-.6)/w)**2);
   const tail=softstep(-.35,.63,f)*(1-softstep(.8,3,f))*Math.pow(2,-2*Math.abs(z-.7));
   if(main+tail<.001)continue;
   store.push(i,end,main,tail,c.getX(i),c.getY(i),c.getZ(i));litPoints++;
  }
  if(store.length)lampBatches.push({c,store});if(shadows.length)footprint.push({c,fields:Float32Array.from(shadows),stride:5+poses.length});
 }
 let lastLamp='';
 function updateLamps(s,l){
  const rev=s.reverse===true,headNo=rev?6:1,tailNo=rev?1:6;
  const h=s.solo&&s.selected!==headNo?0:Math.round(24*(s.motion?.head??Number(s.head!==false)))/24;
  const r=s.solo&&s.selected!==tailNo?0:Math.round(24*(s.motion?.tail??Number(s.tail!==false)))/24;
  const stamp=[s.time,rev,h,r].join('/');if(stamp===lastLamp)return;lastLamp=stamp;
  const contrast=Math.min(8,.57/(.02+l.skyLight*l.skyLight*1.15));
  for(const {c,store} of lampBatches){for(let j=0;j<store.length;j+=7){
   const i=store[j],front=store[j+1]===Number(rev),beam=front?h*store[j+2]*contrast:0,red=front?0:r*store[j+3]*contrast;
   c.setXYZ(i,store[j+4]*(1+beam*1.44+.22*red),store[j+5]*(1+beam*.89+.002*red),store[j+6]*(1+beam*.42+.001*red));
  }c.needsUpdate=true;}
 }
 function updateFoot(s,l){
  const no=s.solo?(s.selected||1):0,stamp=[s.time,no].join('/');
  if(stamp===lastFoot)return;lastFoot=stamp;shadeFor=no;const loss=.30+.20*l.skyLight;
  for(const {c,fields:f,stride:w} of footprint){for(let j=0;j<f.length;j+=w){
   const v=1-loss*(f[j+4+no]??0);c.setXYZ(f[j],f[j+1]*v,f[j+2]*v,f[j+3]*v);
  }c.needsUpdate=true;}
 }
 const ridgeMats=[];
 for(let layer=0;layer<2;layer++){
  const n=72,p=[],idx=[],col=[],radius=layer===0?248:194;
  for(let i=0;i<n;i++){
   let a=i*Math.PI*2/n,shape=(.105+.045*Math.cos(2*a+.3)+.025*Math.sin(5*a+layer)+.012*Math.cos(13*a+.7));
   let y=layer===0?radius*shape:radius*(shape*.68+.02*Math.sin(7*a-.6));let st=.81+.105*Math.sin(a*8+layer);
   p.push(Math.cos(a)*radius,-12,Math.sin(a)*radius,Math.cos(a)*radius,y,Math.sin(a)*radius);
   col.push(st*.82,st*.87,st*.78,st*1.09,st*1.10,st*1.08);
   let kk=(i+1)%n;idx.push(2*i,2*i+1,2*kk+1,2*i,2*kk+1,2*kk);
  }
  const geom=geometry(p,idx,[],col),m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),o=new T.Mesh(geom,m);
  o.name='D/CPU/山稜 '+layer;root.add(o);ridgeMats.push(m);skyGeos.push(geom);owned.push(m);
 }
 const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight();if(!geometryOnly)scene.add(sun,sun.target,hemi);
 const noop={ready:Promise.resolve(),active:false,missing:[],setInside(){},update(){},bind(){},stats(){return null},dispose(){},count:0,mesh:{visible:true},geo:{index:{count:0}}};
 const optics=geometryOnly?noop:attachSoftwareGlass(mats),finishes=geometryOnly?noop:staticFinishes(cars,mats,optics),skyMap=geometryOnly?noop:softwareSky(root),eye=new T.Vector3(),inverse=new T.Matrix4();
 function inside(s){if(!camera)return s.inside?1:0;let weight=0;for(const entry of cars){const body=entry.body;if(!body||entry.root?.visible===false)continue;
   body.updateWorldMatrix(true,false);inverse.copy(body.matrixWorld).invert();eye.copy(camera.position).applyMatrix4(inverse);
   const d=Math.min(entry.car.length*.5-Math.abs(eye.x),1.385-Math.abs(eye.z),eye.y-1.02,3.25-eye.y);
   weight=Math.max(weight,T.MathUtils.smoothstep(d,-.09,.19));
 }return weight;}
 let lastTime='',lastK=NaN,lastB=NaN,disposed=false;
 function update(s){
  if(disposed)return;const now=Object.hasOwn(SUN,s.time)?s.time:'day',l=SUN[now],c=SW[now];
  if(lastTime!==now){
   lastTime=now;if(!geometryOnly){scene.background=new T.Color(c.sky);scene.fog=new T.FogExp2(c.sky,l.fogD*.79);}
   sun.color.set(l.color);sun.intensity=l.power;sun.position.fromArray(l.dir).normalize().multiplyScalar(100);
   hemi.color.set(c.hemi);hemi.groundColor.set(c.ground);hemi.intensity=l.hemi+l.skyLight*1.04;
   ridgeMats[0].color.set(c.far);ridgeMats[1].color.set(c.wood);
  }
  if(!geometryOnly){optics.setInside(inside(s));finishes.update(now);skyMap.update(camera,now);}
  for(const m of ridgeMats)m.visible=!skyMap.mesh.visible;
  const k=s.motion?.k||0,b=s.motion?.bank||0;
  if(k!==lastK||b!==lastB){for(const q of batches)q.deform(k,b);lastK=k;lastB=b;}
  updateLamps(s,l);
  updateFoot(s,l);
 }
 function dispose(){
  if(disposed)return;disposed=true;root.removeFromParent();scene.remove(sun,sun.target,hemi);
  batches.forEach(q=>q.geom.dispose());skyGeos.forEach(g=>g.dispose());
  finishes.dispose();optics.dispose();skyMap.dispose();owned.forEach(m=>m.dispose());Object.values(mats).forEach(m=>m.dispose());maps0.textures.forEach(t=>t.dispose());
 }
 update(state);
 const stats=()=>({time:lastTime,quality:'software',pmrem:false,probes:0,interiorMaterials:0,missing:[...maps0.missing,...optics.missing,...skyMap.missing],software:true,skyModes:skyMap.count,hdrGlassProbe:optics.active,prelitMetal:finishes.stats(),lampReceivers:litPoints,shadeReceivers:groundPoints,shadeForCar:shadeFor,drawables:batches.length+skyGeos.length+1,triangles:batches.reduce((n,q)=>n+q.count,skyGeos.reduce((n,g)=>n+g.index.count/3,skyMap.geo.index.count/3)),trackGaugeM:1.067});
 root.userData.lite=stats();
 return {root,materials:mats,update,ready:Promise.all([...maps0.ready,optics.ready,skyMap.ready]).then(()=>{update(state);return {missing:[...maps0.missing,...optics.missing,...skyMap.missing]}}),bindCabins(){finishes.bind();},stats,dispose};
}
