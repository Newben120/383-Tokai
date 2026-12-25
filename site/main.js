/** Series 383 · A4 | main entry. F: scene graph, integration and render budget.
 * No API credentials, tracking, remote scripts, contact forms or network
 * dependencies. All car modules and material maps ship alongside this file.
 */
import * as T from 'three';
import {FORMATION} from './spec.js';
const $=id=>document.getElementById(id);
const canvas=$('viewport'),load=$('loading'),meter=$('meter'),message=$('loadText');
$('retry').onclick=()=>location.reload();
const spinner=(pct,text)=>{meter.style.width=pct+'%';message.textContent=text};
const breathe=()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
const now=()=>performance.now();
{const a=document.getElementById('softStart');if(a){const u=new URL(location.href);if(u.searchParams.get('render')==='cpu'){a.hidden=true;if(a.nextElementSibling)a.nextElementSibling.hidden=true}else{u.searchParams.set('render','cpu');a.href=u.href}}}
const restoreSlot='383-render-recovery-v1';
function takeSnapshot(){
 try{const s=JSON.parse(sessionStorage.getItem(restoreSlot));sessionStorage.removeItem(restoreSlot);return s&&Date.now()-s.at<180000 ? s : null}catch{return null}
}
const inputFields=['head','tail','cabin','door','saloon','wc','panto','rotate','table','rollLight','rollSound','reverse','tilt','solo','sway'];
function rescueControls(s,n){
 if(!n)return;for(const k of inputFields)if(typeof n[k]==='boolean')s[k]=n[k];
 for(const [k,lo,hi] of [['speed',0,130],['radius',300,2000],['cant',0,105],['direction',-1,1],['volume',0,1],['recline',0,1],['footrest',0,1]])
   if(Number.isFinite(n[k]))s[k]=Math.max(lo,Math.min(hi,n[k]));
 if(['coast','brake','power'].includes(n.drive))s.drive=n.drive;
 s.muted=true;
}
async function failed(error){
 console.error('383 / exhibit startup:',error);
 $('hud').hidden=$('panel').hidden=true;
 load.hidden=false;load.style.opacity='1';$('retry').hidden=false;
 spinner(0,'3D表示を開始できませんでした。');
 try{const {openGallery}=await import('./gallery.js');openGallery(error?.message==='webgl2')}
 catch(e){console.warn('Gallery unavailable',e)}
 return null;
}
const budgets={
 low:[.78,760000,.67],standard:[1.16,1510000,.91],
 high:[1.65,3100000,1.15],ultra:[2.4,5700000,1.48]
};
async function launch(){
 const start=now();spinner(5,'描画環境を確認しています');
 const compact=matchMedia('(pointer: coarse)').matches;
 let restoredQuality='auto';
 try{const q=localStorage.getItem('383-quality-1');if(q&&q in budgets)restoredQuality=q}catch{}
 let q0=compact||navigator.deviceMemory&&navigator.deviceMemory<6?'standard':'high';
 let quality=restoredQuality==='auto'?q0:restoredQuality;
 const attrs={antialias:true,alpha:false,powerPreference:'high-performance',stencil:false,depth:true,preserveDrawingBuffer:false};
 const cpuRequested=new URLSearchParams(location.search).get('render')==='cpu';
 const context=cpuRequested?null:canvas.getContext('webgl2',attrs),cpu=!context;
 if(context){try{const ext=context.getExtension('WEBGL_debug_renderer_info'),gpu=ext&&context.getParameter(ext.UNMASKED_RENDERER_WEBGL);if(/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(gpu||''))$('slowGL').hidden=false}catch{}}
 const renderer=cpu?new (await import('./software-renderer.js')).SoftwareRenderer({canvas}):new T.WebGLRenderer({canvas,context,...attrs});
 if(cpu){q0='low';if(restoredQuality==='auto')quality=q0;document.body.dataset.renderer='cpu';$('backendTag').hidden=false}
 const contextLost=()=>!!context?.isContextLost();
 renderer.info.autoReset=true;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,innerWidth/innerHeight,.016,600);
 const timing={init:now()-start,models:[],checks:[],frames:[]};
 const [{build:shell},{build:running},{build:cabin},{build:world},{build:experiment,defaults},{makeUI}]=await Promise.all([
  import('./a/index.js'),import('./b/index.js'),import('./c/index.js'),import('./d/index.js'),import('./e/index.js'),import('./viewer.js')
 ]);
 const state={...defaults,qualityMode:restoredQuality,quality,time:'day',view:'hero',solo:false,
   sway:!matchMedia('(prefers-reduced-motion: reduce)').matches,lodByCar:[0,1,1,2,2,2],dest:0,reverse:false};
 const recovery=takeSnapshot();rescueControls(state,recovery);timing.imports=now()-start;
 const cars=FORMATION.map(car=>{
  const root=new T.Group(),pivot=new T.Group(),body=new T.Group();
  root.name='rail_'+car.id+'__chassis__C__C__01';pivot.name='rail_'+car.id+'__tilt__C__C__01';body.name='rail_'+car.id+'__body__C__C__01';
  root.position.x=car.x;pivot.position.y=car.pivotY;body.position.y=-car.pivotY;
  scene.add(root);root.add(pivot);pivot.add(body);
  return {car,root,pivot,body,motion:null};
 });
 state.backend=cpu?'Canvas2D CPU':'WebGL 2';
 if(cpu)renderer.state=state;
 const ctx={cars,scene,renderer,camera,state};
 let width=0,height=0,ratio=1,scale=1,ui=null,initial=true,dirty=0,scheduled=0;
 let stopped=false,hidden=document.hidden,frameNo=0,prev=0,resetClock=true,tickAt=0;
 let settle=0,invalidatedContext=false;
 const listener=new AbortController(),events={signal:listener.signal};
 function size(){
  width=Math.max(canvas.clientWidth,1);height=Math.max(canvas.clientHeight,1);
  const [cap,pixels]=budgets[state.quality];
  ratio=Math.min(window.devicePixelRatio||1,cap,Math.sqrt(pixels/(width*height)))*scale;
  renderer.setDrawingBufferSize(width,height,Math.max(.4,ratio));
  ui?.rig.resize(width,height);redraw();
 }
 function setQuality(k){
  if(k!=='auto'&&!Object.hasOwn(budgets,k))return;
  state.qualityMode=k;state.quality=k==='auto'?q0:k;
  scale=1;timing.frames.length=0;
  try{localStorage.setItem('383-quality-1',k)}catch{}
  renderer.shadowMap.needsUpdate=true;
  size();
 }
 size();
 spinner(14,'空と線路を整えています');await breathe();
 const lab=experiment(ctx);const worldModel=world(ctx);ctx.materials=worldModel.materials;
 for(const c of cars){
  spinner(16+c.car.no*10,c.car.no+'号車　'+c.car.name+' を組み立てています');
  await breathe();const t=now(),p={...ctx,...c};
  c.a=shell(p);c.b=running(p);c.c=cabin(p);
  timing.models.push(now()-t);
 }
 await Promise.all(cars.flatMap(c=>[c.a.ready,c.b.ready,c.c.ready]).filter(Boolean));
 worldModel.bindCabins?.();
 const r=await worldModel.ready;
 if(r?.missing?.length)console.warn('Maps unavailable:',r.missing);
 timing.data=now()-start;
 let v=new T.Vector3();
 const priority=new Set(['hero','rear','front','door','bogie','under','underR','panto','sideRoll','sideRollR','frontRoll','roof']);
 function assignDetail(){
  const fov=Math.tan(T.MathUtils.degToRad(ui.rig.fov/2))/.39;
  const unit=budgets[state.quality][2]/fov;
  for(const {root,car} of cars){
    const selected=car.no===state.selected;
    root.visible=!state.solo||selected;
    const i=car.no-1,old=state.lodByCar[i];
    const pt=root.worldToLocal(v.copy(camera.position));
    const distance=Math.hypot(Math.max(0,Math.abs(pt.x)-car.length*.5),Math.max(0,Math.abs(pt.y-2.34)-2.18),Math.max(0,Math.abs(pt.z)-1.45));
    let level=distance<(old===0?8.7:7.35)*unit?0:distance<(old<2?36:31)*unit?1:2;
    if(selected&&(state.inside||priority.has(state.view))&&distance<Math.max(unit*14,12))level=0;
    if(state.inside&&!selected&&level===0&&distance>2.2)level=1;
    if(cpu&&!state.forceDetail){
     if(!selected)level=2;else if(!state.inside&&!['bogie','under','underR','roof','panto','sideRoll','sideRollR','frontRoll'].includes(state.view))level=Math.max(1,level);
    }
    state.lodByCar[i]=root.visible?level:2;
  }
 }
 function update(dt=0){
  lab.update(state,dt);
  ui.rig.tick(dt);assignDetail();
  for(const c of cars)if(c.root.visible){
   c.a.update?.(state,dt);c.b.update?.(state,dt);c.c.update?.(state,dt);
  }
  worldModel.update(state,dt);
 }
 function render(){
  renderer.render(scene,camera);frameNo++;
 }
 async function capture(options={}){
  if(stopped||contextLost())throw new Error('context lost');
  const photo=options.native===true;
  try{
   if(photo){
    const cap=compact?2250000:4200000;
    const d=Math.max(.5,Math.min(2,window.devicePixelRatio||1,Math.sqrt(cap/(width*height))));
    if(cpu)renderer.setIdleDetail(true);
    renderer.setDrawingBufferSize(width,height,d);
   }
   update(0);render();return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Empty capture')),'image/png'));
  }finally{if(photo&&!stopped){if(cpu)renderer.setIdleDetail(false);renderer.setDrawingBufferSize(width,height,Math.max(.4,ratio));redraw()}}
 }
 function moving(){
  const m=state.motion;
  return !!(dirty||ui.rig.moving||m.demo||m.speed||m.actuating||m.trackTime<1||m.blinds.moving||m.blinds.lighting||m.cars.some(p=>Math.abs(p.rate)>.00004||Math.abs(p.roll-p.demand)>.00004));
 }
 function schedule(){
  if(!initial&&!scheduled&&!hidden&&!stopped)scheduled=requestAnimationFrame(frame);
 }
 function redraw(){
  if(settle){clearTimeout(settle);settle=0}
  if(cpu&&renderer.idleDetail){renderer.setIdleDetail(false);renderer.setDrawingBufferSize(width,height,Math.max(.4,ratio))}
  dirty=3;schedule()
 }
 let lastAdapt=0;
 function adapt(dt,t){
   if(dt<=0||state.qualityMode!=='auto')return;
   const a=timing.frames;
   a.push(dt);if(a.length>90)a.shift();
   if(a.length<36||t-lastAdapt<2200)return;
   const median=a.slice().sort((x,y)=>x-y)[a.length>>1];
   let next=scale;
   if(median>43)next=Math.max(.62,scale*.844);
   else if(median<21&&a.length>75)next=Math.min(1,scale*1.09);
   if(Math.abs(next-scale)>.012){
    scale=next;size();a.length=0;
    timing.checks.push({at:t,scale,median});if(timing.checks.length>50)timing.checks.shift();
   }
   lastAdapt=t;
 }
 function frame(t){
  scheduled=0;if(stopped||hidden)return;
  try{
    const delta=resetClock?1000/60:Math.max(.1,t-prev);
    resetClock=false;prev=t;
    if(dirty>0)dirty--;
    update(delta/1000);render();
    if(t-tickAt>70||!moving()){ui.tick();tickAt=t}
    if(moving()){adapt(delta,t);schedule()}else{
     resetClock=true;timing.frames.length=0;
     if(cpu&&!renderer.idleDetail&&!settle){
      settle=setTimeout(()=>{settle=0;if(stopped||hidden||moving())return;
       renderer.setIdleDetail(true);renderer.setDrawingBufferSize(width,height,Math.min(1.4,window.devicePixelRatio||1));render();
      },260);
     }
    }
  }catch(e){stopped=true;lab.dispose();failed(e)}
 }
 function dispose(){
  stopped=true;clearTimeout(settle);cancelAnimationFrame(scheduled);listener.abort();lab.dispose();ui?.dispose();
  // The former WebGL handles no longer belong to the restored context. Navigation
  // destroys it; deleting stale handles individually would generate INVALID_OPERATION.
  if(invalidatedContext)return;
  for(const c of cars){c.a?.dispose?.();c.b?.dispose?.();c.c?.dispose?.()}
  worldModel.dispose?.();
  const done=new Set(),drop=item=>{if(item?.dispose&&!done.has(item)){done.add(item);item.dispose()}};
  scene.traverse(o=>{
   if(o.isInstancedMesh)drop(o);
   drop(o.geometry);
   for(const m of [o.material].flat()){if(!m)continue;for(const a of Object.values(m))if(a?.isTexture)drop(a);drop(m)}
  });
  renderer.dispose();
 }
 spinner(85,'車内照明と反射を調整しています');await breathe();
 ui=makeUI({...ctx,lab,capture,setQuality,redraw,canvas});size();update(0);
 spinner(92,'最初の景色を描画しています');await breathe();render();
 timing.first=now()-start;
 if(contextLost())throw new Error('lost on startup');
 window.addEventListener('resize',size,events);
 document.addEventListener('visibilitychange',()=>{
   hidden=document.hidden;resetClock=true;
   if(hidden)ui.rig.stopMotion();else redraw();
 },events);
 canvas.addEventListener('d383:environment-ready',redraw,events);
 let samePageRecovery=0;
 function recoveryURL(forceCpu=false){
   const u=new URL(location.href);u.searchParams.set('car',String(state.selected));u.searchParams.set('view',ui.rig.id);u.searchParams.set('sky',state.time);
   u.searchParams.delete('reel');u.searchParams.delete('frame');if(forceCpu)u.searchParams.set('render','cpu');
   return u.href;
 }
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();invalidatedContext=true;hidden=true;load.hidden=false;load.style.opacity=1;
  const n=Object.fromEntries([...inputFields,'speed','drive','radius','direction','cant','volume','recline','footrest'].map(k=>[k,state[k]]));
  n.at=Date.now();n.frames=[state.motion.blinds.front.target,...state.motion.blinds.side.map(x=>x.target)];
  try{sessionStorage.setItem(restoreSlot,JSON.stringify(n))}catch{}
  state.muted=true;lab.update(state,0);$('retry').textContent='CPU互換描画で再開';$('retry').onclick=()=>location.replace(recoveryURL(true));$('retry').hidden=false;
  spinner(0,'3D表示が一時停止しました。描画環境を作り直します。');
 },events);
 canvas.addEventListener('webglcontextrestored',e=>{
  e.stopImmediatePropagation(); // Discard rather than restore abandoned context-local GPU handles.
  let repeated=!!samePageRecovery&&Date.now()-samePageRecovery<90000;try{const t=Number(sessionStorage.getItem('383-last-gl-loss')||0);repeated=repeated||Date.now()-t<90000;sessionStorage.setItem('383-last-gl-loss',String(Date.now()))}catch{}
  location.replace(recoveryURL(repeated));
 },{...events,capture:true});
 window.addEventListener('pagehide',e=>{if(!e.persisted)dispose()},events);
 spinner(100,'');$('hud').hidden=false;load.style.opacity=0;
 setTimeout(()=>{if(!contextLost()&&!stopped)load.hidden=true},380);
 if(recovery){
  samePageRecovery=Date.now();
  if(!renderer.isSoftwareRenderer)try{sessionStorage.setItem('383-last-gl-loss',String(Date.now()))}catch{}
  if(Array.isArray(recovery.frames)&&recovery.frames.length===7)recovery.frames.forEach((f,i)=>{if(Number.isInteger(f)&&f>=1&&f<=(i?30:19))lab.setBlind(i?'side':'front',f,i)});
  ui.notice('描画環境を再構築しました。視点・操作設定を復元し、音はオフにしました。',4400);
 }
 initial=false;redraw();
 if(r?.missing?.length)ui.notice('一部の素材が読み込めなかったため、簡易表示しています。');
 const stats=()=>({
  revision:T.REVISION,frame:frameNo,draw:renderer.info.render.calls,triangles:renderer.info.render.triangles,
  textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries,materials:renderer.info.programs?.length,
  backend:state.backend,quality:state.quality,scale,buffer:[canvas.width,canvas.height],lod:[...state.lodByCar],view:state.view,
  active:moving(),world:worldModel.stats()
 });
 return {...ctx,worldModel,ui,lab,update,capture,render,dispose,setQuality,timing,stats,redraw};
}
export const exhibition=launch().catch(failed);
