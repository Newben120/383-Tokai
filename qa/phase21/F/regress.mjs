/** Function and middle-car regression.
 * PART=geometry|rolls|controls|inside OUT=file.json node qa/phase21/F/shoot.mjs --site site --js qa/phase21/F/regress.mjs --out DIR [--cpu] */
import {writeFileSync} from 'node:fs';
const part=process.env.PART||'controls';
const r=await page.evaluate(async part=>{
 const a=unit,s=a.state,lab=a.lab,out={part,checks:{}},ok=(k,v,d)=>{out.checks[k]=[!!v,d]};
 const step=(t,dt=1/30)=>{for(let i=0;i<t/dt;i++)lab.update(s,dt)};
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16),dig=async v=>hex(await crypto.subtle.digest('SHA-256',v));
 if(part==='geometry'){
  Object.assign(s,{direction:0,solo:false,exportAll:true,forceDetail:true,selected:1});a.update(1/60);out.cars={};
  for(const c of a.cars){const rows={};let tri=0,bad=0;c.root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,p=g.attributes.position;if(!p)return;tri+=(g.index?.count??p.count)/3*(o.count||1);for(let i=0;i<p.array.length;i++)if(!Number.isFinite(p.array[i])){bad++;break}
    (rows[(o.name||'?')+'|'+[o.material].flat().map(m=>m.name).join('+')]??=[]).push([p.array.slice(),g.index?.array?.slice(),o.isInstancedMesh?o.instanceMatrix.array.slice(0,o.count*16):null])});
   const h={};for(const k in rows){let t='';for(const [x,y,z] of rows[k])t+=await dig(x)+(y?await dig(y):'')+(z?await dig(z):'');h[k]=t.length>80?await dig(new TextEncoder().encode(t)):t}
   out.cars[c.car.no]={tri,bad,parts:h,at:c.root.position.toArray().map(v=>+v.toFixed(6)),views:Object.keys({...c.a?.views,...c.b?.views,...c.c?.views}).sort()};}
  ok('6両',a.cars.length===6);ok('有限座標',Object.values(out.cars).every(c=>!c.bad));
 }
 if(part==='inside'){
  // Physical probes inside the cars: arm rests clear of the window ledge, floors that meet the wall.
  const T=await import('three'),L=await import(new URL('a/layout.js',document.baseURI).href),P=await import(new URL('c/layout.js',document.baseURI).href),{station}=await import(new URL('a/stations.js',document.baseURI).href);
  Object.assign(s,{direction:0,solo:false,exportAll:true,forceDetail:true});a.setQuality('standard');a.update(1/60);a.update(0);
  const ray=new T.Raycaster(),cast=(car,from,dir,far)=>{const o=new T.Vector3(...from).applyMatrix4(car.body.matrixWorld),d=new T.Vector3(...dir).transformDirection(car.body.matrixWorld);ray.set(o,d);ray.near=0;ray.far=far;
   for(const h of ray.intersectObject(car.body,true)){let q=h.object,vis=true;while(q){if(!q.visible)vis=false;q=q.parent}if(vis&&h.object.isMesh&&[h.object.material].flat()[0].name!=='ao'){hitName=h.object.name;return car.body.worldToLocal(h.point.clone());}}hitName='';return null;};let hitName='';
  const arms=[],gaps=[],bumps=[];
  for(const car of a.cars){car.root.updateMatrixWorld(true);const no=car.car.no,F=car.car.floor,q=P.positions(car.car);
   for(let k=0;k<q.rows;k++)for(const d of [-1,1]){if(no===2&&d===1&&k===0)continue;const x=station(no,q.row1-k*q.pitch+.035),h=cast(car,[x,F+.655,d*1.242],[0,-1,0],.3);
    // The first thing met from above must be the arm of the seat, at the height read from 383_41-43 and Commons 45, 73 (ordinary .57 m, Green .62 m).
    if(!h||!/seat/.test(hitName)||h.y-F<(no===1?.585:.555)||h.y-F>.625)arms.push([no,k+1,d,h&&+(h.y-F).toFixed(3),hitName]);}
   if(no===6)for(let x=-7.95;x>-9.75;x-=.1)for(const d of [-1,1]){const X=station(no,x),w=cast(car,[X,F+.05,d*.9],[0,0,d],.6);if(!w)continue;
    // Several points between 2 and 50 mm off the wall; a wall face met on the way down is not a floor.
    for(const t of [.002,.005,.010,.018,.028,.040,.050]){const h=cast(car,[X,F+.05,w.z-d*t],[0,-1,0],.4);if(!h||h.y<F-.012)gaps.push([+x.toFixed(2),d,t,h&&+(h.y-F).toFixed(3)]);}}
   // Nothing from under the car (coupler, backing, frames) may rise through the floor of either leading car.
   if(no===6||no===1)for(let x=no===6?-10.15:8.2;x<(no===6?-7.9:9.1);x+=.04)for(let z=-.85;z<=.851;z+=.17){const X=station(no,x),h=cast(car,[X,F+.045,z],[0,-1,0],.09);if(h&&h.y>F+.004){const q=ray.intersectObject(car.body,true)[0],n=[q?.object.material].flat()[0]?.name??'';if(!/^C\./.test(n))bumps.push([no,+x.toFixed(2),+z.toFixed(2),+(h.y-F).toFixed(3),n,q?.object.name]);}}
  }
  ok('窓側の肘掛けが窓台に埋まらない',!arms.length,arms.slice(0,8));ok('6号車 運転室側の床と壁に隙間がない',!gaps.length,gaps.slice(0,8));ok('床下・連結器の部品が床より上に出ない',!bumps.length,bumps.slice(0,8));
 }
 if(part==='rolls'){
  // Small captures of each print; a stopped frame must sit on its centre and look different from its neighbours.
  const T=await import('three'),W=192,H=96,cam=new T.PerspectiveCamera(9,W/H,.05,200),seen={front:[],side:[]};a.setQuality('standard');
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});
  const shot=async(no,id)=>{const c=a.cars[no-1],v=c.a.views[id];const p=v.getWorldPosition?v.getWorldPosition(new T.Vector3()):null;return p};
  out.kind=typeof a.cars[0].a.views.frontRoll;
  // The picture itself, not only the counter, must come back after winding away and back.
  const print=no=>{Object.assign(s,{time:'day',selected:no});a.ui.rig.switchTo('frontRoll',no);a.update(1/60);a.update(0);a.renderer.setDrawingBufferSize(W,H,1);a.camera.aspect=W/H;a.camera.updateProjectionMatrix();a.renderer.render(a.scene,a.camera);x.drawImage(a.renderer.domElement,0,0,W,H);return x.getImageData(0,0,W,H).data.slice()};
  const fresh=[1,6].map(print);
  for(const [kind,n] of [['front',19],['side',30]])for(let k=1;k<=n;k++){
   const okk=lab.setBlind(kind,k);let t=0;const b=()=>kind==='front'?s.motion.blinds.front:s.motion.blinds.side[0];step(.1);while(b().moving&&t<60){step(.5);t+=.5}
   const q=b();a.update(0);seen[kind].push([k,okk,+q.position.toFixed(5),q.current,q.moving]);}
  const go=k=>{lab.setBlind('front',k);step(.1);let t=0;while(s.motion.blinds.front.moving&&t++<90)step(.5)};
  const diff=(p,q)=>{let n=0;for(let i=0;i<p.length;i++)n+=Math.abs(p[i]-q[i]);return +(n/p.length).toFixed(2)};
  const pics=[1,6].map((no,i)=>{const p=fresh[i];go(9);const q=print(no);go(5);return [no,diff(p,print(no)),diff(p,q)]});ok('正面幕は巻いて戻すと起動直後と同じ絵になる',pics.every(([,same,other])=>same<.6&&other>2),pics);
  ok('正面19コマ停止',seen.front.every(([k,o,p,c,m])=>o&&Math.abs(p-k)<1e-4&&c===k&&!m));ok('側面30コマ停止',seen.side.every(([k,o,p,c,m])=>o&&Math.abs(p-k)<1e-4&&c===k&&!m));
  ok('範囲外を拒否',lab.setBlind('front',0)===false&&lab.setBlind('front',20)===false&&lab.setBlind('side',31)===false);
  lab.setBlind('front',1);step(30);lab.setBlind('front',19);step(4);lab.stopBlind('front');step(2);const mid=s.motion.blinds.front.position;ok('正面 途中停止',!s.motion.blinds.front.moving&&mid>1.2&&mid<18.8,mid);lab.setBlind('front',19);step(30);ok('途中停止から再開',s.motion.blinds.front.position===19||Math.abs(s.motion.blinds.front.position-19)<1e-4);
  lab.setBlind('side',1);step(40);lab.setBlind('side',30,3);step(5);const S=s.motion.blinds.side;ok('号車別の側面幕',S[2].position>2&&S.filter((_,i)=>i!==2).every(q=>Math.abs(q.position-1)<1e-4),S.map(q=>+q.position.toFixed(2)));lab.stopBlind('side',3);step(2);ok('側面 途中停止',!S[2].moving&&S[2].position<30,S[2].position);lab.resetBlinds();step(40);ok('初期位置へ巻き戻し',s.motion.blinds.front.position===5&&S.every(q=>q.position===8));
 }
 if(part==='controls'){
  const m=()=>s.motion;for(const k of ['head','tail','cabin','door','saloon','wc','panto','table'])if(k in s){s[k]=false;step(8);const lo=m()[k];s[k]=true;step(8);const hi=m()[k];ok('操作 '+k,lo<.01&&hi>.99,[lo,hi])}
  s.reverse=true;a.update(1/30);a.update(0);const f=(no,re)=>{let v=null;a.cars[no-1].root.traverse(o=>{if(o.isMesh&&re.test(o.material.name))v=Math.max(v??0,o.material.emissiveIntensity||0)});return v};
  const L=()=>({h1:f(1,/silver-reflector/),h6:f(6,/silver-reflector/),t1:f(1,/recessed-red/),t6:f(6,/tail-lamp-backing/)});for(let i=0;i<90;i++)a.update(1/30);const rev=L();s.reverse=false;for(let i=0;i<90;i++)a.update(1/30);const fwd=L();ok('進行方向で前照灯・尾灯が入替',fwd.h1>1&&fwd.t6>1&&!fwd.t1&&!fwd.h6&&rev.h6>1&&rev.t1>1&&!rev.h1&&!rev.t6,{fwd,rev});
  Object.assign(s,{door:false,panto:true,direction:1,radius:400,cant:105,tilt:true,speed:0,drive:'power'});s.speed=110;step(45);const roll=m().cars.map(c=>+(c.roll*57.2958).toFixed(2));ok('振子 右曲線',roll.every(v=>Math.abs(v)>1&&Math.abs(v)<=5.01),roll);
  s.direction=-1;step(45);const r2=m().cars.map(c=>+(c.roll*57.2958).toFixed(2));ok('振子 左曲線は逆向き',r2.every((v,i)=>v*roll[i]<0),r2);s.tilt=false;step(12);ok('振子OFF',m().cars.every(c=>Math.abs(c.roll)<.01));Object.assign(s,{direction:0,speed:0,tilt:true});step(60);ok('停止',m().speed<.05,m().speed);
  const views={};for(const no of [1,2,3,4,5,6])for(const v of ['hero','front','rear','door','bogie','under','underR','panto','sideRoll','sideRollR','frontRoll','roof','deck','seat','cab'])views[v+no]=a.ui.rig.switchTo(v,no)!==false;out.views=Object.entries(views).filter(([,v])=>!v).map(([k])=>k);
  for(const q of ['low','standard','high'])a.setQuality(q);const skies=[];for(const t of ['morning','day','evening','night','overcast']){s.time=t;a.update(1/30);a.update(0);await a.capture();skies.push([t,a.worldModel.stats().time??t]);}ok('5つの空が切り替わる',skies.every(([a,b])=>a===b),skies);
  const g=a.renderer.isSoftwareRenderer?0:a.renderer.getContext().getError();ok('5つの空の描画',g===0,g);
 }
 return out;
},part);
writeFileSync(process.env.OUT,JSON.stringify(r));for(const [k,v] of Object.entries(r.checks))console.log(v[0]?'OK  ':'FAIL',k,v[1]===undefined?'':JSON.stringify(v[1]));if(r.views)console.log('未提供の視点',r.views.join(' '));
if(Object.values(r.checks).some(v=>!v[0])){console.log('RESULT FAIL');process.exitCode=1}else console.log('RESULT OK');
