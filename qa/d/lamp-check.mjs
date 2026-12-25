// Unit: actual rail/sleeper/ballast colour attributes, not render estimates.
import assert from 'node:assert/strict';import * as T from 'three';
import {buildSoftwareWorld} from '../../site/d/software.js';import {FORMATION} from '../../site/spec.js';
const arr=FORMATION.map(car=>({car})),root=new T.Scene(),rgb=(c,i)=>.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i);
const result={author:'/root/train383_d_ultra',tested:new Date().toISOString(),scope:'World-space prelighting for GPU low geometry and CPU, not luminous intensity or real headlamp measurements.',backends:[]};
for(const kind of ['cpu','webgl geometryOnly']){
 const base={time:'night',quality:'low',reverse:false,solo:false,selected:1,head:false,tail:false,motion:{k:0,bank:0,head:0,tail:0}};
 const scene=new T.Scene(),world=buildSoftwareWorld({scene,cars:arr,state:base,geometryOnly:kind!=='cpu'}),pts=[],axes=[[],[]],middle=arr.map(x=>[]);
 world.root.traverse(o=>{if(!o.isMesh||!/道床|軌道・架線|草地/.test(o.name))return;
  const a=o.geometry.attributes.position,c=o.geometry.attributes.color;
  for(let i=0;i<a.count;i++){const x=a.getX(i),z=Math.abs(a.getZ(i)),y=a.getY(i);if(y>.023||z>1.24)continue;
   for(let j=0;j<6;j++)if(Math.abs(FORMATION[j].x-x)<1.85)middle[j].push([c,i]);
   if(Math.abs(x)>67&&Math.abs(x)<82)axes[x>0?0:1].push([c,i]);
  }});
 const read=pts=>pts.reduce((n,[c,i])=>n+rgb(c,i),0)/pts.length;
 const curves=[];for(let no=1;no<=6;no++){
  world.update({...base,solo:true,selected:no});curves.push(middle.map(read));}
 for(let no=1;no<=6;no++)for(let i=0;i<6;i++)if(i!==no-1)assert.ok(curves[no-1][no-1]<.85*curves[i][no-1]);
 const emissions=[];for(const rev of [false,true])for(const on of [false,true]){world.update({...base,reverse:rev,motion:{...base.motion,head:Number(on)}});emissions.push({rev,on,luma:axes.map(read)});}
 for(const k of [0,1]){const rest=emissions[k*2].luma,active=emissions[k*2+1].luma;assert.ok(active[k]>rest[k]*2);assert.ok(Math.abs(active[1-k]-rest[1-k])<1e-8);}
 const n=world.stats();world.dispose();assert.equal(scene.children.length,0);
 result.backends.push({kind,fullStateSamples:n.lampReceivers,occlusionSamples:n.shadeReceivers,underSixCars:curves,rigStates:emissions,sceneClean:scene.children.length===0});
}
console.log(JSON.stringify(result,null,2));
