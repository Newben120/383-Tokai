/** Real D's CPU-only path in Node, no DOM/GPU; includes both sides of the terrain seam under banking. */
import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import fs from 'node:fs';
import * as T from 'three';import {build} from '../../site/d/index.js';import {FORMATION} from '../../site/spec.js';
const scene=new T.Scene(),camera=new T.PerspectiveCamera(),root=FORMATION.map(car=>({car}));
const d=build({scene,camera,renderer:{isSoftwareRenderer:true},cars:root,state:{time:'day',quality:'standard',motion:{k:0,bank:0}}});
const P=new T.Vector3(),Q=new T.Vector3();let count=0,max=0,cases=0,values=0;const joins=[];
for(let s=-3;s<3;s++){
 const bed=d.root.getObjectByName('D/CPU/道床 '+s),earth=d.root.getObjectByName('D/CPU/草地 '+s);
 const bp=bed.geometry.attributes.position,ep=earth.geometry.attributes.position,bank=new Map();
 for(let i=0;i<bp.count;i++)if(Math.abs(Math.abs(bp.getZ(i))-2.4)<.001)bank.set(bp.getX(i)+'|'+Math.sign(bp.getZ(i)),i);
 for(let j=0;j<ep.count;j++)if(Math.abs(Math.abs(ep.getZ(j))-2.4)<.001){
  const k=ep.getX(j)+'|'+Math.sign(ep.getZ(j)),i=bank.get(k);assert.notEqual(i,undefined,'missing matching edge '+k);joins.push([bp,i,ep,j]);}
}
const captures=[];for(const [r,b] of [[0,0],[300,105],[-300,-105],[800,-80],[-2000,15]]){
 for(const t of ['day','evening','night','overcast','morning']){
  const k=r?1/r:0,bank=Math.atan2(b,1067);d.update({time:t,state:'standard',motion:{k,bank},solo:true,selected:3},0);
  for(const [bp,i,ep,j] of joins){const e=P.fromBufferAttribute(bp,i).distanceTo(Q.fromBufferAttribute(ep,j));max=Math.max(max,e);assert.ok(e<.000001,'sky through berm '+e);count++}
  d.root.traverse(o=>{if(!o.isMesh)return;for(const a of [o.geometry.attributes.position,o.geometry.attributes.normal]){assert.ok(a.array.every(Number.isFinite));values+=a.count;}});
  assert.equal(d.stats().shadeForCar,3);assert.ok(d.stats().shadeReceivers>300);
  for(let no=1;no<=6;no++)assert.equal(d.root.getObjectByName('D/CPU/近接陰影 '+no),undefined,'no floating overlay');
  captures.push({r,b,time:t,sky:'#'+scene.background.getHexString()});cases++;
 }
}
const stats=d.stats(),ready=await d.ready;d.dispose();assert.equal(scene.children.length,0);
console.log(JSON.stringify({author:'/root/train383_d_ultra',checked:new Date().toISOString(),scene:'CPU D environment without browser, not a visual comparison or FPS',stats,ready,cases,seamMatches:count,maxSeamErrorM:max,finiteVertexOrNormal:values,captures,disposedSceneObjects:scene.children.length},null,2));
