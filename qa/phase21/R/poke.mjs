/** List every part of car 1 / car 6 that sticks out through the new front skin.
 * NO=1|6 node qa/phase21/F/shoot.mjs --js qa/phase21/R/poke.mjs --out DIR */
const rows=await page.evaluate(async NO=>{
 const a=unit,s=a.state;Object.assign(s,{solo:true,forceDetail:true});a.ui.rig.switchTo('front',NO);a.update(1/60);
 const T=await import('three'),P=await import('/a/nose-panorama.js').catch(()=>import('./a/nose-panorama.js'));
 const G=await import('/a/nose-gangway.js').catch(()=>import('./a/nose-gangway.js')),F=await import('/a/profile.js').catch(()=>import('./a/profile.js'));
 const H=await import('/a/head-loft.js').catch(()=>import('./a/head-loft.js'));
 const K=await import('/a/kuro-section.js').catch(()=>import('./a/kuro-section.js'));
 const {unstation}=await import('/a/stations.js').catch(()=>import('./a/stations.js'));
 const out=[],v=new T.Vector3();
 const skinAt=(G,x,z)=>{let lo=3.0451,hi=3.44;for(let i=0;i<24;i++){const q=(lo+hi)/2;if(-G.point(Math.min(1.68,G.faceU(z,3.045)),q)[0]>x)lo=q;else hi=q;}return [Math.min(1.68,G.faceU(z,3.045)),lo];};
 for(const no of [NO]){
  const car=a.cars[no-1],body=car.body;body.updateWorldMatrix(true,true);const inv=body.matrixWorld.clone().invert();
  body.traverse(o=>{
   if(!o.isMesh||!o.geometry.attributes.position)return;let up=o,vis=true;while(up){if(!up.visible)vis=false;up=up.parent}
   const pos=o.geometry.attributes.position,m=inv.clone().multiply(o.matrixWorld);let n=0,worst=0,where=null;
   const count=o.isInstancedMesh?o.count:1,im=new T.Matrix4();
   for(let k=0;k<count;k++){const mm=m.clone();if(o.isInstancedMesh){o.getMatrixAt(k,im);mm.multiply(im)}
    for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(mm);v.x=unstation(no,v.x);
     if(no===6){
      const x=-v.x;if(x<8.05||v.y>3.42||v.y<.86)continue;
      const e=v.y>3.045?v.y-(x>8.97&&Math.abs(v.z)<1.35?G.point(...skinAt(G,x,v.z))[1]:F.crown(v.x,v.z,6)):x>9.6?(x>G.planX(0,v.y)?.05:x>9.8?Math.min(Math.abs(v.z)-G.planS(x,v.y),x-G.planX(Math.min(Math.abs(v.z),G.planS(9.8,v.y)),v.y)):Math.abs(v.z)-G.planS(x,v.y)):Math.abs(v.z)-F.SHAPE(v.y)+F.cabNarrow(x,v.y);
      if(e>-.004){n++;if(e>worst){worst=e;where=[v.x,v.y,v.z].map(q=>+q.toFixed(3))}}continue;
     }
     // One family of sections from sole to roof: compare half widths, or heights on the flat of the roof.
     if(v.x<7.35||v.y<.86||v.y>3.45)continue;
     const e=v.y>3.05?v.y-K.roofAt(v.x,Math.abs(v.z)):v.x>P.planX(0,v.y)?.05:Math.abs(v.z)-K.sideAt(v.x,v.y);
     if(e>-.004){n++;if(e>worst){worst=e;where=[v.x,v.y,v.z].map(q=>+q.toFixed(3))}}}}
   if(n)out.push([o.name||o.parent?.name||'?',o.material?.name,vis,n,+worst.toFixed(3),where]);
  });
 }
 return out;
},+(process.env.NO||1));
for(const r of rows.sort((a,b)=>b[4]-a[4]))console.log(JSON.stringify(r));
