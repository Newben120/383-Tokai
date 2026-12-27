// which mesh paints the dark dashes: count dark pixels in a box with every material hidden in turn
const V='3|8.7360,2.5230,0.0431|7.2,2.25,1.2|22'.split('|');
const r=await page.evaluate(async([no,e,t,fov])=>{const T=await import('three'),a=unit,s=a.state,W=900,H=600,n=v=>v.split(',').map(Number);a.setQuality('standard');s.time='day';Object.assign(s,{forceDetail:true});
 Object.defineProperty(s.lodByCar,no-1,{get:()=>0,set(){},configurable:true,enumerable:true});a.ui.rig.switchTo('salon',+no);s.solo=true;s.selected=+no;a.update(.01);a.update(0);
 const car=a.cars[no-1],cam=a.camera,m=car.root.matrixWorld;cam.matrixAutoUpdate=true;cam.position.set(...n(e)).applyMatrix4(m);cam.up.set(0,1,0);cam.lookAt(new T.Vector3(...n(t)).applyMatrix4(m));cam.clearViewOffset();cam.aspect=W/H;cam.fov=+fov;cam.near=.05;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const R=a.renderer,g=R.getContext();R.setDrawingBufferSize(W,H,1);R.shadowMap.needsUpdate=true;
 const shot=()=>{R.render(a.scene,cam);const p=new Uint8Array(12*300*4);g.readPixels(682,H-450,12,300,g.RGBA,g.UNSIGNED_BYTE,p);let c=0;for(let y=0;y<300;y++)for(let x=1;x<7;x++){const i=(y*12+x)*4;if(p[i]<215&&p[i-4]>220&&p[i+4]>220)c++;}return c;};
 const out=[['base',shot()]],by={};car.body.traverse(o=>{if(o.isMesh&&o.visible)for(const q of [].concat(o.material))(by[q.name||q.type]??=new Set()).add(o)});
 for(const k in by){const l=[...by[k]];l.forEach(o=>o.visible=false);out.push([k,shot()]);l.forEach(o=>o.visible=true);}
 return out;},V);
const base=r[0][1];console.log('base',base);for(const [k,c] of r.slice(1))if(c!==base)console.log(k,c);console.log('materials',r.length-1);
