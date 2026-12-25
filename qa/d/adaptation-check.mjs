// State semantics check only. No graphics context and no assertion about pixel quality.
import * as T from 'three';import assert from 'node:assert/strict';
import {atmosphere,sharedUniforms} from '../../site/d/sky.js';
const scene=new T.Scene(),tex=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);
const renderer={extensions:{has(){return false}},capabilities:{maxTextureSize:2048},domElement:new EventTarget(),shadowMap:{}},u=sharedUniforms();
const sky=atmosphere(scene,renderer,{ballast:tex,clouds:tex,ridges:tex},u);
const base={time:'day',quality:'standard',motion:{cabin:1},lodByCar:[]};const phases=[];
const push=(label,inside,dt)=>{sky.update(base,dt,inside);phases.push({label,dt,geometricInside:inside,shadingSide:u.dPrism.value.y,exposureFraction:sky.stats().adaptedCabin,multiplier:renderer.toneMappingExposure});};
push('outside stable',0,0);push('enter cab / first simulated frame',1,1/60);assert.equal(u.dPrism.value.y,1);assert.ok(sky.stats().adaptedCabin<.1&&sky.stats().adaptedCabin>0);
for(let i=0;i<210;i++)sky.update(base,1/60,1);push('settled cab',1,1/60);assert.ok(sky.stats().adaptedCabin>.99);
push('leave cab / first simulated frame',0,1/60);assert.equal(u.dPrism.value.y,0);assert.ok(sky.stats().adaptedCabin>.75);
push('halfway across geometric fade',.5,1/60);assert.equal(u.dPrism.value.y,.5);
push('deterministic still',1,0);assert.equal(sky.stats().adaptedCabin,1);sky.dispose();tex.dispose();
assert.equal(scene.children.length,0);console.log(JSON.stringify({agent:'/root/train383_d_ultra',when:new Date().toISOString(),mode:'r183; state only; no browser or image; see C/F latest rendered comparison',phases},null,2));
