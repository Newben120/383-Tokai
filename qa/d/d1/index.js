/** D · Central valley studio. Three r183.2 WebGLRenderer. */
import * as T from 'three';
import {vehicleMaterials,fields,bindInterior} from './materials.js';
import {sharedUniforms,atmosphere} from './sky.js';
import {railway} from './track.js';
import {landscape} from './landscape.js';
export function build({scene,renderer,camera,state,cars=[]}){
  const root=new T.Group();root.name='D / 在来線展示環境';scene.add(root);
  const data=fields(renderer),lights=sharedUniforms(),seen=new Set();
  const materials=vehicleMaterials(data.tex,lights);
  const sky=atmosphere(scene,renderer,data.tex,lights);
  const track=railway(root,data.tex,lights);
  const valley=landscape(root,data.tex,lights);
  let attached=false,disposed=false;
  function bindCabins(){bindInterior(cars,lights,seen);attached=true;renderer.shadowMap.needsUpdate=true;}
  function update(s,dt){
    if(disposed)return;
    if(!attached&&cars.some(el=>el?.body?.children?.length))bindCabins();
    const first=cars[0]?.car,last=cars[5]?.car,car=s.solo?cars[(s.selected||1)-1]?.car:null;
    const left=first?first.x+first.length*.5:64.4325,right=last?last.x-last.length*.5:-64.4325;
    lights.dSpan.value.set(car?.x||0,car?car.length/2:(left-right)*.5,left,right);
    sky.update(s);track.update(s,camera);valley.update(s,camera);
  }
  update(state,0);
  const ready=data.ready.then(()=>{if(!disposed)sky.bindTextures();return {missing:data.absent};});
  function dispose(){
    if(disposed)return;
    disposed=true;
    const m=new Set(Object.values(materials)),g=new Set();
    root.traverse(o=>{if(o.isMesh){g.add(o.geometry);m.add(o.material);if(o.isInstancedMesh)o.dispose();}});
    root.removeFromParent();sky.dispose();data.dispose();
    for(const a of m)a.dispose();for(const a of g)a.dispose();
    seen.clear();
  }
  return {materials,root,ready,update,dispose,bindCabins,
     stats:()=>({...sky.stats(),interiorMaterials:seen.size,missing:data.absent})};
}
