const r=await page.evaluate(()=>{const T=window.THREE_,out={};const a=unit;Object.assign(a.state,{direction:0,solo:false,exportAll:true,forceDetail:true});a.update(1/60);
 for(const no of [1,6]){const c=a.cars[no-1],rows={},inv=c.root.matrixWorld.clone().invert(),v=c.root.position.clone();c.root.updateWorldMatrix(true,true);
  c.root.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;if(!p)return;const n=o.isInstancedMesh?o.count:1,m=o.matrixWorld.clone(),im=o.matrixWorld.clone(),key=(o.name||o.parent?.name||'?')+'|'+[o.material].flat().map(q=>q.name).join('+');const b=rows[key]??={lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9]};
   for(let k=0;k<n;k++){if(o.isInstancedMesh){o.getMatrixAt(k,im);m.multiplyMatrices(o.matrixWorld,im)}for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m).applyMatrix4(inv);['x','y','z'].forEach((q,j)=>{b.lo[j]=Math.min(b.lo[j],v[q]);b.hi[j]=Math.max(b.hi[j],v[q])})}}});
  out[no]=Object.entries(rows).map(([k,b])=>[k,b.lo.map(q=>+q.toFixed(3)),b.hi.map(q=>+q.toFixed(3))])}
 return out});
const s=n=>n==1?1:-1;for(const no of [1,6]){console.log('== car',no);const R=r[no];for(const [lab,f] of [['front',q=>no==1?-q[2][0]:q[1][0]],['rear',q=>no==1?q[1][0]:-q[2][0]],['top',q=>-q[2][1]],['wide',q=>-(q[2][2])]])console.log(lab,[...R].sort((a,b)=>f(a)-f(b)).slice(0,9).map(q=>q[0].slice(0,46)+' '+-f(q).toFixed(3)).join('\n   '))}
