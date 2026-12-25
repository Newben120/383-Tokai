/** List every part of car 1 / car 6 that sticks out through the new front skin.
 * node qa/phase21/F/shoot.mjs --js qa/phase21/R/poke.mjs --out DIR */
const rows=await page.evaluate(async()=>{
 const a=unit,s=a.state;Object.assign(s,{solo:true,forceDetail:true});a.ui.rig.switchTo('front',1);a.update(1/60);
 const T=await import('three'),P=await import('/a/nose-panorama.js').catch(()=>import('./a/nose-panorama.js'));
 const H=await import('/a/head-loft.js').catch(()=>import('./a/head-loft.js'));
 const out=[],v=new T.Vector3();
 for(const no of [1]){
  const car=a.cars[no-1],body=car.body;body.updateWorldMatrix(true,true);const inv=body.matrixWorld.clone().invert();
  body.traverse(o=>{
   if(!o.isMesh||!o.geometry.attributes.position)return;let up=o,vis=true;while(up){if(!up.visible)vis=false;up=up.parent}
   const pos=o.geometry.attributes.position,m=inv.clone().multiply(o.matrixWorld);let n=0,worst=0,where=null;
   const count=o.isInstancedMesh?o.count:1,im=new T.Matrix4();
   for(let k=0;k<count;k++){const mm=m.clone();if(o.isInstancedMesh){o.getMatrixAt(k,im);mm.multiply(im)}
    for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(mm);
     if(v.x<9.18||v.y>3.0||v.y<.70)continue;
     const lim=P.planS(v.x,v.y),e=v.x>P.planX(0,v.y)?.05:Math.abs(v.z)-lim;
     if(e>-.004){n++;if(e>worst){worst=e;where=[v.x,v.y,v.z].map(q=>+q.toFixed(3))}}}}
   if(n)out.push([o.name||o.parent?.name||'?',o.material?.name,vis,n,+worst.toFixed(3),where]);
  });
 }
 return out;
});
for(const r of rows.sort((a,b)=>b[4]-a[4]))console.log(JSON.stringify(r));
