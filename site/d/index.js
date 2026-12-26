/** D · Central valley studio. Three r183.2 WebGLRenderer. */
import * as T from 'three';
import {vehicleMaterials,fields,bindInterior} from './materials.js';
import {sharedUniforms,atmosphere} from './sky.js';
import {railway} from './track.js';
import {landscape} from './landscape.js';
import {buildSoftwareWorld} from './software.js';
export {buildSoftwareWorld};
export function build({scene,renderer,camera,state,cars=[]}){
  if(renderer?.isSoftwareRenderer===true)return buildSoftwareWorld({scene,camera,state,cars});
  const root=new T.Group();root.name='D / 在来線展示環境';scene.add(root);
  const data=fields(renderer),lights=sharedUniforms(),seen=new Set();
  const materials=vehicleMaterials(data.tex,lights);
  const sky=atmosphere(scene,renderer,data.tex,lights);
  const full=new T.Group();full.name='D / 詳細軌道・植生';root.add(full);
  let track=null,valley=null,lite=null,lowOptics=null;
  const coatings=['white','orange','steel','steelVertex','brushed','stepEdge','stepShade','doorSteel','warm','cabPaint','roof','dark','iron','wheel'].map(name=>{
    const m=materials[name];return {m,an:m.anisotropy||0,cc:m.clearcoat||0};
  });
  function tier(light){
    if(lowOptics===light)return;lowOptics=light;
    for(const {m,an,cc} of coatings){
      if(light)m.defines={...m.defines,D_FAST_SURFACE:''};
      else if(m.defines)delete m.defines.D_FAST_SURFACE;
      if(m.isMeshPhysicalMaterial){m.anisotropy=light?0:an;m.clearcoat=light?0:cc;}
      m.needsUpdate=true;
    }
  }
  function fullReady(){if(track)return;track=railway(full,data.tex,lights);valley=landscape(full,data.tex,lights);sky.setScenery(valley.reflectionObjects);}
  let attached=false,disposed=false;
  function bindCabins(){bindInterior(cars,lights,data.tex,seen);attached=true;renderer.shadowMap.needsUpdate=true;}
  const frames=cars.map(()=>null),bound=new Float32Array(5);
  function updateLocalFrames(){
    let dirty=false;
    for(let i=0;i<cars.length&&i<6;i++){
      const {body}=cars[i];if(!body)continue;
      body.updateWorldMatrix(true,false);const w=body.matrixWorld;
      if(!frames[i]||!frames[i].equals(w)){
        frames[i]=frames[i]||new T.Matrix4();frames[i].copy(w);
        lights.dCoachInv.value[i].copy(w).invert();dirty=true;
      }
    }
    if(dirty&&cars.length===6){
      for(let i=0;i<5;i++){
        const a=frames[i].elements,b=frames[i+1].elements;
        bound[i]=(a[12]-a[0]*cars[i].car.length*.5+b[12]+b[0]*cars[i+1].car.length*.5)*.5;
      }
      lights.dCoachEnds.value.set(bound[0],bound[1],bound[2],bound[3]);lights.dCoachLast.value=bound[4];
    }
  }
  const eye=new T.Vector3(),worldEye=new T.Vector3();
  function insideAmount(){
    let fit=0;
    camera.getWorldPosition(worldEye);
    for(let i=0;i<cars.length&&i<6;i++){
      if(!cars[i].root.visible||!frames[i])continue;
      eye.copy(worldEye).applyMatrix4(lights.dCoachInv.value[i]);
      const h=cars[i].car.length*.5;
      const boundary=Math.min(h-Math.abs(eye.x),1.385-Math.abs(eye.z),eye.y-1.02,3.25-eye.y);
      fit=Math.max(fit,T.MathUtils.smoothstep(boundary,-.09,.19));
    }
    return fit;
  }
  function update(s,dt){
    if(disposed)return;
    if(!attached&&cars.some(el=>el?.body?.children?.length))bindCabins();
    const first=cars[0]?.car,last=cars[5]?.car,car=s.solo?cars[(s.selected||1)-1]?.car:null;
    const left=first?first.x+first.length*.5:64.4325,right=last?last.x-last.length*.5:-64.4325;
    lights.dSpan.value.set(car?.x||0,car?car.length/2:(left-right)*.5,left,right);
    const low=s.quality==='low'&&!s.dFullProbeCapture;tier(low);
    if(low&&!lite){const store=new T.Scene();lite=buildSoftwareWorld({scene:store,state:s,cars,camera,sharedMaps:data.tex,geometryOnly:true});root.add(lite.root);}
    if(!low)fullReady();
    full.visible=!low;if(lite)lite.root.visible=low;
    updateLocalFrames();sky.update(s,dt,insideAmount());
    if(low)lite.update(s,dt);
    else {track.update(s,camera);valley.update(s,camera);}
  }
  update(state,0);
  const ready=data.ready.then(()=>{if(!disposed)sky.bindTextures();return sky.pending.then(()=>({missing:data.absent}));});
  function dispose(){
    if(disposed)return;
    disposed=true;lite?.dispose();
    const m=new Set(Object.values(materials)),g=new Set();
    root.traverse(o=>{if(o.isMesh){g.add(o.geometry);m.add(o.material);if(o.isInstancedMesh)o.dispose();}});
    root.removeFromParent();sky.dispose();data.dispose();
    for(const a of m)a.dispose();for(const a of g)a.dispose();
    seen.clear();
  }
  return {materials,root,ready,update,dispose,bindCabins,get pending(){return sky.pending},
     stats:()=>({...sky.stats(),interiorMaterials:seen.size,liteEnvironment:lite?.root.visible?lite.stats():null,missing:data.absent})};
}
