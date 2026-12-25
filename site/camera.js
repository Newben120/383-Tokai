/** A4 | Camera and passage controller – F.
 * Local camera rigs inherit each car's cant and the carbody suspension.
 * Hand control of real optics is independent of the distance-to-target zoom.
 */
import {Vector3,MathUtils} from 'three';
import {layout} from './a/layout.js';
import {TOTAL} from './spec.js';
const {clamp,degToRad,radToDeg}=MathUtils;
const right=new Vector3(),up=new Vector3(),dir=new Vector3(),to=new Vector3(),temporary=new Vector3();
const inside=new Set(['cab','panorama','salon','aisles','seat','deck','toilet','washroom','table','moquette','rack','saloonDoor','footrestView','panorama1D','frontpartition','nagoyaPartition','nagoyaObservation','wash','urinal','cabRegistered','serviceCounter','crewHall','walk']);
const irises=['frontRoll','sideRoll','sideRollR'];
const r=Math.PI/2;
const el=id=>document.getElementById(id);
export function permitted(id,no){
 if(['hero','panorama','panorama1D','frontpartition','cabRegistered'].includes(id))return 1;
 if(['rear','nagoyaPartition','nagoyaObservation'].includes(id))return 6;
 if(id==='serviceCounter'||id==='crewHall')return 2;
 if(id==='cab'||id==='front'||id==='frontRoll')return no>3?6:1;
 if(id==='panto')return no+(no%2);
 if(id==='toilet'||id==='washroom'||id==='wash'||id==='urinal')return no-(1-no%2);
 return no;
}
export class SurveyCamera{
 constructor(opts){
  Object.assign(this,opts);
  this.eye=new Vector3(); this.center=new Vector3(); this.dir=new Vector3();
  this.keys=new Set(); this.gesture=new Map(); this.stick={x:0,y:0,v:0}; this.signal=new AbortController();
  this.mode='orbit'; this.sway=0; this.stride=0; this.moving=false; this.isPreset=true;
  this.w=innerWidth; this.h=innerHeight;
  this.connect();
 }
 get size(){
  let w=this.w,h=this.h,ox=0,oy=0;
  if(document.body.dataset.panel==='lab'){
    const rect=el('panel').getBoundingClientRect();
    if(rect.width>this.w*.72||this.w<=820&&this.h>540) {h=rect.top;oy=(this.h-h)/2;}
    else {w=rect.left;ox=(this.w-w)/2;}
  }else if(this.mode==='orbit'&&this.w<820&&this.h>540&&document.body.dataset.mode!=='photo')oy=Math.max(0,Math.min(58,this.h*.075));
  w=Math.max(80,w); h=Math.max(80,h);
  return {w,h,ox,oy,aspect:w/h,p:clamp((1.18-w/h)/.72,0,1)};
 }
 preset(id,no){
  const {car,a,b,c}=this.cars[no-1],n=car.length/2,sign=no===6?-1:1;
  const {aspect,p}=this.size;
  let fov,dist;
  switch(id){
   case 'all':{
    // Stand above the near tree line. A low, long-lens broadside puts trees
    // between the eye and every car; this is a vehicle overview, not a forest view.
    // Fit the actual envelope to the free part of the viewport (lab, phone).
    const yaw=degToRad(24+46*p),elev=degToRad(32+6*p);
    const sx=Math.sin(yaw),cz=Math.cos(yaw),ce=Math.cos(elev),se=Math.sin(elev);
    const aimX=TOTAL*(.055+.055*p), ty=1.95;
    fov=36+12*p;const tan=Math.tan(degToRad(fov/2));
    let min=0;
    for(const x0 of [-TOTAL/2,TOTAL/2])for(const y0 of [-.15,5.35])for(const z of [-1.55,1.55]){
     const x=x0-aimX,y=y0-ty;
     const along=x*sx*ce+y*se-z*cz*ce;
     const horizontal=x*cz+z*sx,vertical=-x*sx*se+y*ce+z*cz*se;
     min=Math.max(min,along+Math.abs(horizontal)/(tan*aspect*.91),along+Math.abs(vertical)/(tan*.80));
    }
    dist=min+2;
    return {anchor:'world',position:[aimX+dist*sx*ce,ty+dist*se,-dist*cz*ce],target:[aimX,ty,0],fov};
   }
   case 'rear':case 'hero':
     return {anchor:'root',position:[sign*(n+7.45+p*3.2),2.44+p*.31,-(6.85-p*2.65)],target:[sign*(n-(4.25-p*1.83)),1.77,0],fov:30.5+p*13};
   case 'front':
     fov=30+p*12;dist=Math.max(5.14,4.2/aspect)/(2*Math.tan(degToRad(fov/2)));
     return {anchor:'root',position:[sign*(n+dist),2.2,0],target:[sign*(n-1),2.02,0],fov};
   case 'side':case 'sideR':{
     // The photograph point is inside the clear observation strip on BOTH flanks.
     // Fit the near side, not the car centre: a distant narrow lens was behind the trees.
     dist=9.0;
     fov=radToDeg(2*Math.atan(Math.max(car.length*1.125/aspect,5.0)/(2*(dist-1.48))));
     return {anchor:'root',position:[0,2.14,id==='side'?-dist:dist],target:[0,2.07,0],fov};
   }
   case 'roof':return {anchor:'body',position:[9.6+p*5,8.8+p*2.6,-2.75],target:[2.8,3.49,0],fov:48+p*7};
   case 'door':{
    const x=layout(no,-1).doors[0].x;
    return {anchor:'body',position:[x+1.45,2.38,-5.45],target:[x,2.06,-1.39],fov:41+p*10};
   }
   case 'walk':return {anchor:'body',position:[0,(c.walk?.floorY??1.12)+1.525,0],target:[6,(c.walk?.floorY??1.12)+1.3,0],fov:65+15*p};
   case 'free':{
    if(this.id){
      this.camera.getWorldDirection(dir);
      return {anchor:'world',position:this.camera.position.toArray(),target:this.camera.position.clone().add(dir).toArray(),fov:Math.max(44,this.fov)};
    }
    return {anchor:'world',position:[68,2.1,-4],target:[54,1.8,0],fov:50};
   }
   default:{
    const q=c?.views?.[id]??a?.views?.[id]??b?.views?.[id];
    if(!q)return null;
    const interior=inside.has(id),m=irises.includes(id)?Math.max(1,1.28/aspect):1;
    let adjusted=radToDeg(2*Math.atan(Math.tan(degToRad(q.fov/2))*m))+(m===1?p*(interior?12:20):0);
    let position=q.position;
    if(!interior&&adjusted>74){
      const k=Math.tan(degToRad(adjusted/2))/Math.tan(degToRad(74/2));
      position=q.position.map((v,i)=>q.target[i]+(v-q.target[i])*k);adjusted=74;
    }
    return {...q,anchor:q.anchor||(['under','underR','bogie'].includes(id)?'root':'body'),position,fov:adjusted};
   }
  }
 }
 switchTo(id,no=this.state.selected,quiet=false){
  no=permitted(id,clamp(no,1,6));
  const q=this.preset(id,no);
  if(!q){if(!quiet)this.notice('この号車では選択できません');return false}
  this.stopMotion();this.sway=0;this.presetRoll=degToRad(q.rollDeg||0);
  if(!quiet&&['toilet','washroom','wash','urinal'].includes(id))this.state.wc=true;
  if(id==='walk')this.state.saloon=true;
  if(id==='all')this.state.solo=false;
  this.mode=id==='walk'||id==='free'?id:inside.has(id)?'inspect':'orbit';
  this.state.selected=no;this.id=this.state.view=id;this.state.inside=inside.has(id);
  this.anchor=this.cars[no-1][q.anchor]??null;this.eye.fromArray(q.position);this.center.fromArray(q.target);
  this.dir.subVectors(this.center,this.eye);this.radius=this.dir.length();
  this.yaw=Math.atan2(this.dir.z,this.dir.x);this.pitch=Math.atan2(this.dir.y,Math.hypot(this.dir.x,this.dir.z));
  this.fov=clamp(q.fov,8,['side','sideR'].includes(id)?157:106);this.isPreset=true;
  this.sync();this.interact();if(!quiet)this.onChange();
  return true;
 }
 reset(){this.switchTo(this.mode==='free'?'hero':this.id)}
 select(no){
  let id=this.id;
  if(['hero','rear','all','free'].includes(id))id=no===1?'hero':no===6?'rear':'side';
  if(permitted(id,no)!==no)id=inside.has(id)?'salon':['frontRoll'].includes(id)?'sideRoll':'side';
  this.switchTo(id,no);
 }
 resize(w=innerWidth,h=innerHeight){
  this.w=w;this.h=h; const {ox,oy}=this.size; this.ox=ox; this.oy=oy;
  if(this.isPreset&&this.id&&!['walk','free'].includes(this.mode))this.switchTo(this.id,this.state.selected,true);
  else this.sync();
 }
 sync(){
  const v=this.pitch,c=this.camera;
  this.dir.set(Math.cos(v)*Math.cos(this.yaw),Math.sin(v),Math.cos(v)*Math.sin(this.yaw));
  if(this.mode==='orbit')this.eye.copy(this.center).addScaledVector(this.dir,-this.radius);
  c.position.copy(this.eye);
  c.position.y+=this.sway;c.up.set(0,1,0);dir.copy(this.dir);
  if(this.anchor){
    this.anchor.updateWorldMatrix(true,false);
    c.position.applyMatrix4(this.anchor.matrixWorld);dir.transformDirection(this.anchor.matrixWorld);
    c.up.transformDirection(this.anchor.matrixWorld);
  }
  c.lookAt(to.copy(c.position).add(dir));if(this.presetRoll&&this.isPreset)c.rotateZ(this.presetRoll);c.updateMatrixWorld();
  const H=this.h-2*(document.body.dataset.panel==='lab'?this.oy||0:0);
  const fov=Math.min(161,radToDeg(2*Math.atan(Math.tan(degToRad(this.fov/2))*this.h/Math.max(H,80))));
  if(fov!==c.fov||c.view?.offsetX!==this.ox||c.view?.offsetY!==this.oy||c.view?.width!==this.w||c.view?.height!==this.h){
    c.fov=fov;c.setViewOffset(this.w,this.h,this.ox||0,this.oy||0,this.w,this.h);
  }
 }
 angle(fov){
  this.fov=clamp(fov,8,['side','sideR'].includes(this.id)?157:106); this.isPreset=false; this.sync();this.interact();
 }
 zoom(factor){
  this.isPreset=false;
  if(this.mode==='orbit') this.radius=clamp(this.radius*factor,.16,445);
  else this.angle(this.fov*factor);
  this.sync();this.interact();
 }
 pan(x,y){
  if(this.mode!=='orbit')return;
  right.crossVectors(this.dir,up.set(0,1,0)).normalize();up.crossVectors(right,this.dir).normalize();
  const m=2*this.radius*Math.tan(degToRad(this.fov/2))/this.size.h;
  this.center.addScaledVector(right,-m*x).addScaledVector(up,m*y);this.isPreset=false;
 }
 look(x,y){
  const m=this.mode==='orbit'?-1:1,scale=(this.mode==='orbit'?3.2:degToRad(this.fov)*1.3)/this.size.h;
  this.yaw+=x*m*scale;
  this.pitch=clamp(this.pitch-y*m*scale,-r+.008,r-.008);
  this.isPreset=false;
 }
 walkMove(dx,dz){
  let k=this.state.selected-1,c=this.cars[k],walk=c.c.walk;
  let x=this.eye.x,z=this.eye.z,span=walk.clamp(x+dx,z+dz,x,z,.14);
  let side=x+dx>walk.xMax?1:x+dx<walk.xMin?-1:0;
  const next=this.cars[k-side];
  if(side&&next&&!this.state.solo&&Math.abs(span.z)<.29&&Math.abs(span.x-(side>0?walk.xMax:walk.xMin))<.035){
    const q=next.c.walk;
    temporary.set(span.x,this.eye.y,span.z);c.body.localToWorld(temporary);next.body.worldToLocal(temporary);
    const tx=side>0?q.xMin+.025:q.xMax-.025, tz=clamp(temporary.z,-.2,.2);
    span=q.clamp(tx,tz,tx,tz,.14);
    this.state.selected=next.car.no;this.anchor=next.body;this.onChange();
    this.notice(next.car.no+'号車　'+next.car.name);
    walk=q;
  }
  const dist=side?0:Math.hypot(span.x-x,span.z-z);
  this.eye.set(span.x,walk.floorY+1.525,span.z);
  this.stride+=dist*9;this.sway=this.state.sway&&dist>.0001?Math.sin(this.stride)*.013:0;
 }
 tick(dt){
  let k=this.keys,active=key=>Number(k.has(key));
  if(this.mode==='walk'||this.mode==='free'){
    const free=this.mode==='free';
    let x=active('KeyW')+active('ArrowUp')-active('KeyS')-active('ArrowDown')-this.stick.y,
    y=active('KeyE')-active('KeyQ')+this.stick.v,
    z=active('KeyD')+active('ArrowRight')-active('KeyA')-active('ArrowLeft')+this.stick.x;
    const speed=(free?5.2:1.52)*(k.has('ShiftLeft')||k.has('ShiftRight')?(free?3.85:1.7):1)*Math.min(.12,dt)/Math.max(1,Math.hypot(x,z));
    this.moving=!!(x||z||(free&&y));
    if(this.moving){
     const dx=(Math.cos(this.yaw)*x*(free?Math.cos(this.pitch):1)-Math.sin(this.yaw)*z)*speed;
     const dz=(Math.sin(this.yaw)*x*(free?Math.cos(this.pitch):1)+Math.cos(this.yaw)*z)*speed;
     if(free){
       this.eye.x=clamp(this.eye.x+dx,-230,230);this.eye.y=clamp(this.eye.y+(y+Math.sin(this.pitch)*x)*speed,-.2,150);
       this.eye.z=clamp(this.eye.z+dz,-230,230);
       const current=this.state.selected;
       const next=this.cars.find(({root,car})=>Math.abs(root.position.x-this.eye.x)<car.length*.5&&Math.abs(root.position.z-this.eye.z)<4.3);
       if(next&&current!==next.car.no&&!this.state.solo){this.state.selected=next.car.no;this.onChange()}
     }else{
        const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.045));
        for(let i=0;i<steps;i++)this.walkMove(dx/steps,dz/steps);
     }
    }else this.sway=0;
  }else this.moving=false;
  this.sync();
 }
 stopMotion(){this.keys.clear();this.stick.x=this.stick.y=this.stick.v=0;this.moving=false;el('stick').firstElementChild.style.transform=''}
 connect(){
  const s=this.signal.signal,listen=(q,n,h,o={})=>q.addEventListener(n,h,{...o,signal:s});
  const {canvas,gesture:g}=this;
  listen(canvas,'contextmenu',e=>e.preventDefault());
  listen(canvas,'pointerdown',e=>{
   if(document.body.dataset.panel!=='lab')this.closePanel();
   g.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button===2||e.button===1||e.shiftKey});
   canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
  });
  listen(canvas,'pointermove',e=>{
   const p=g.get(e.pointerId);if(!p)return;
   const x=e.clientX,y=e.clientY;
   if(g.size===2){
    const other=[...g.values()].find(q=>q!==p);
    const d=Math.hypot(other.x-x,other.y-y),o=Math.hypot(other.x-p.x,other.y-p.y);
    if(o>5&&d>5)this.zoom(o/d);
    this.pan((x-p.x)*.5,(y-p.y)*.5);
   }else if(p.pan)this.pan(x-p.x,y-p.y);
   else this.look(x-p.x,y-p.y);
   p.x=x;p.y=y;this.interact();
  });
  for(const n of ['lostpointercapture','pointerup','pointercancel']) listen(canvas,n,e=>g.delete(e.pointerId));
  listen(canvas,'wheel',e=>{e.preventDefault();this.zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.035:.0012),-.58,.58)))},{passive:false});
  listen(window,'keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
   const key=e.code;
   if(/^(?:ShiftLeft|ShiftRight|Key[WASDQE]|Arrow.+)$/.test(key)&&['walk','free'].includes(this.mode)){
     e.preventDefault();this.keys.add(key);this.interact();return;
   }
   if(key.startsWith('Arrow')){
     e.preventDefault();this.look(({ArrowLeft:-26,ArrowRight:26})[key]||0,({ArrowUp:-26,ArrowDown:26})[key]||0);this.interact();
   }else if(/^Digit[1-6]$/.test(key)&&document.body.dataset.panel!=='lab')this.select(+key.slice(-1));
   else if(key==='KeyR')this.reset();
   else if(key==='Equal'||key==='Minus')this.zoom(key==='Equal'?.84:1.185);
  });
  listen(window,'keyup',e=>{this.keys.delete(e.code);this.interact()});
  listen(window,'blur',()=>{this.stopMotion();g.clear()});
  const stick=el('stick');
  const position=e=>{
   const rect=stick.getBoundingClientRect(),dx=e.clientX-(rect.left+rect.width/2),dy=e.clientY-(rect.top+rect.height/2);
   const range=rect.width*.28,scale=Math.max(Math.hypot(dx,dy),range);
   this.stick.x=dx/scale;this.stick.y=dy/scale;
   stick.firstElementChild.style.transform='translate('+this.stick.x*range+'px,'+this.stick.y*range+'px)';
   this.interact();
  };
  listen(stick,'pointerdown',e=>{stick.setPointerCapture(e.pointerId);position(e)});
  listen(stick,'pointermove',e=>{if(stick.hasPointerCapture(e.pointerId))position(e)});
  listen(stick,'lostpointercapture',()=>{this.stick.x=this.stick.y=0;stick.firstElementChild.style.transform='';this.interact()});
  for (const id of ['ascend','descend']){
   const n=el(id);
   listen(n,'pointerdown',e=>{n.setPointerCapture(e.pointerId);this.stick.v=id==='ascend'?1:-1;this.interact()});
   listen(n,'lostpointercapture',()=>{this.stick.v=0;this.interact()});
  }
 }
 dispose(){this.signal.abort()}
}
