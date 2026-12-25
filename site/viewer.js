/** F | DOM controls for the A4 vehicle study.
 * Form actions are delegated from one persistent surface. Loading a different
 * preset never resets the experiment, and the camera overlay is not exported.
 */
import {icon,icons,silhouette} from './icons.js';
import {views,skies,flag,carTypes,qualityNames,panelBody,n2} from './panels.js';
import {SurveyCamera} from './camera.js';
import {FRONT,SIDE} from './rolls.js';
import {status} from './a/film.js';
const $=id=>document.getElementById(id), all=s=>document.querySelectorAll(s);
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const toggle=(sel,v)=>{for(const el of all(sel)){const on=String(v)===el.dataset.value;el.classList.toggle('sel',on);el.setAttribute('aria-pressed',on)}};
function range(el){
 el.style.setProperty('--range',Math.round((el.value-el.min)/(el.max-el.min)*100)+'%');
 const out=$('val-'+el.dataset.range);
 if(out)out.textContent=Math.round(el.value*el.dataset.f)+' '+el.dataset.unit;
}
const degrees=rad=>(Math.abs(rad)<.0006?'0.0':(rad*180/Math.PI).toFixed(1))+'°';
const set=(id,str)=>{const el=$(id);if(el&&el.textContent!==str)el.textContent=str};
export function makeUI({state:s,camera,cars,canvas,renderer,lab,capture,setQuality,redraw}){
 icons();const body=document.body,panel=$('panel'),hidden=$('hud'),signal=new AbortController();
 const listen=(e,k,h)=>e.addEventListener(k,h,{signal:signal.signal});
 const fullScreenSupported=!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen);
 $('fullscreen').hidden=!fullScreenSupported;
 const f=$('formation');
 f.innerHTML=cars.map(({car:{no,name}})=>'<button data-car="'+no+'" aria-label="'+no+'号車 '+name+'" title="'+name+'">'+silhouette(no)+'<span>'+no+'</span></button>').join('');
 let current='',tab='run',mode='view',roll='side',zoomSide='sideRollR',applyAll=true,frameNo=8,toast=0,lastAudio=0;
 let lastSpeed='',lastFrame='',lastDetail='',lastPlaying=0,grid=false,fetching=false,photoURL='',recorded,marker=0,soundState=-1;
 const notice=(txt,time=2600)=>{
  clearTimeout(toast);
  const t=$('toast');t.textContent=txt;t.classList.toggle('show',!!txt);
  if(txt)toast=setTimeout(()=>t.classList.remove('show'),time);
 };
 const which=()=>roll==='front'?s.motion.blinds.front:s.motion.blinds.side[s.selected-1];
 const scope=()=>roll==='front'||applyAll?0:s.selected;
 const records=()=>roll==='front'?FRONT:SIDE;
 const rig=new SurveyCamera({camera,canvas,cars,state:s,onChange:refresh,notice,closePanel:()=>{if(current&&current!=='lab')close()},interact:redraw});
 const typeName=()=>roll==='front'?'frontRoll':zoomSide;
 function draw(reset=true){
  lastDetail=lastFrame=lastSpeed='';lastPlaying=-1;
  panel.innerHTML=panelBody(current,{state:s,cars,tab,roll,all:applyAll,frameNo,zoomSide,fullScreenSupported,lab});
  if(reset)panel.scrollTop=0;
  for(const el of all('#panel input[type=range]'))range(el);
  for(const el of all('#panel [data-preset]'))if(el.dataset.preset===rig.id)el.classList.add('sel');
  if($('reelList'))selectFrame(frameNo);
  refresh();tick(true);
 }
 function flags(){
  body.dataset.panel=current;panel.hidden=!current;panel.dataset.name=current;
  body.dataset.mode=mode;$('photoTools').hidden=mode!=='photo';
  for(const b of all('#modes [data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode);
  for(const b of all('[data-open]'))b.setAttribute('aria-expanded',b.dataset.open===current);
  rig.resize();redraw();syncLens();
 }
 function close(){
  if(!current)return;
  current='';if(mode==='lab')mode='view';
  panel.innerHTML='';flags();refresh();
 }
 function open(name){
  if(name===current){close();return}
  current=name;mode=name==='lab'?'lab':name==='capture'?'photo':'view';
  rig.stopMotion();flags();draw();
 }
 function toMode(v){
  if(v==='lab'){
   if(['frontRoll','sideRoll','sideRollR'].includes(rig.id)){
    tab='blind';roll=rig.id==='frontRoll'?'front':'side';
    if(roll==='side')zoomSide=rig.id;frameNo=which().target;
   }
   if(current!=='lab')open('lab');
   if(tab==='blind')focusFilm();
  }else{
   close();mode=v;hidden.hidden=false;
   $('guides').hidden=!grid||mode!=='photo';
   if(mode==='photo')notice('');
   flags();refresh();
  }
 }
 function refresh(){
  const {car}=cars[s.selected-1];
  set('carNumber',car.no+'号車');set('carName',car.name);set('seatTag',carTypes[car.no-1]+(s.solo?' ・ 単独':''));
  set('viewName',rig.id==='hero'?'視点を選ぶ':views[rig.id]||'視点を選ぶ');
  for(const b of all('[data-car]')){const yes=+b.dataset.car===car.no;b.setAttribute('aria-pressed',yes);b.classList.toggle('sel',yes)}
  for(const b of all('#panel [data-preset]'))b.classList.toggle('sel',b.dataset.preset===rig.id);
  for(const b of all('#panel [data-toggle]'))b.setAttribute('aria-checked',b.dataset.toggle==='audio'?!s.muted:!!s[b.dataset.toggle]);
  const sky=skies[s.time];
  if($('skyIcon').dataset.i!==sky[1]){$('skyIcon').innerHTML=icon(sky[1]);$('skyIcon').dataset.i=sky[1]}
  set('skyName',sky[0]);
  body.dataset.camera=rig.mode;
  $('walkTools').hidden=!['walk','free'].includes(rig.mode);$('flight').hidden=rig.mode!=='free';
  $('leaveWalk').lastElementChild.textContent=rig.mode==='free'?'自由視点を終了':'歩行終了';
  if(soundState!==s.muted){
   const b=$('audio');soundState=s.muted;
   b.innerHTML=icon(s.muted?'muted':'audio');b.title=s.muted?'音をオン':'音をオフ';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',!s.muted);
  }
  const horn=panel.querySelector('[data-act=horn]');
  if(horn){const unavailable=s.solo&&s.selected!==1&&s.selected!==6;
   horn.disabled=unavailable;const label=horn.querySelector('span');
   if(label)label.textContent=unavailable?'警笛は先頭車で操作できます':'警笛を鳴らす';
  }
  if(current==='settings')toggle('[data-choose=quality]',s.qualityMode);
  if(mode==='photo')syncLens();
  redraw();
 }
 function syncLens(){
  $('lens').max=['side','sideR'].includes(rig.id)?157:106;$('lens').value=Math.round(rig.fov);set('lensNum',Math.round(rig.fov)+'°');range($('lens'));
 }
 function tick(force=false){
  if(mode==='photo'&&Math.round(rig.fov)!==+$('lens').value)syncLens();
  if(current==='settings'){
   set('resNote','描画中：'+qualityNames[s.quality]+'　'+canvas.width+' × '+canvas.height+' px');
  }
  if(current!=='lab')return;
  const m=s.motion;
  if(tab==='run'){
   const p=m.cars[s.selected-1];
   const ag=v=>Number.isFinite(v)?(Math.abs(v)<.005?'0.00':(v>0?'+':'')+v.toFixed(2)):'…';
   set('lateralV','客室の横加速度［右＋］ '+ag(p.lateralRightMS2)+' ／ 振子なし '+ag(p.cantOnlyRightMS2)+' m/s²（推定）');
   set('angle',degrees(p.roll));set('total',degrees(p.total));set('km',String(Math.round(m.speed)));
   if(lastPlaying!==m.demo||force){
    $('demo').innerHTML=icon(m.demo?'stop':'play')+(m.demo?'走行デモを止める':'発車から停車まで試す　80秒');
    $('demo').classList.toggle('active',m.demo);lastPlaying=m.demo;
   }
   const v=(m.demo?Math.round(m.speed):s.speed)+'_'+m.drive;
   if(lastSpeed!==v||force){
    const el=$('r-speed');el.value=m.demo?Math.round(m.speed):s.speed;range(el);
    toggle('[data-choose=drive]',m.demo?m.drive:s.drive);lastSpeed=v;
   }
  }else if(tab==='blind'){
   const q=which(),reel=records(),now=q.current;
   const same=roll==='front'||!applyAll||m.blinds.side.every(b=>b.current===now&&b.target===q.target);
   const key=now+'_'+q.phase+'_'+q.target+'_'+same+'_'+q.paused+'_'+frameNo;
   if(lastFrame!==key||force){
    set('reelNow',n2(now));set('reelTo',n2(q.target));
    set('reelFlag',flag[q.phase]+(same?'':'・個別'));
    set('frameName',reel[now].label);set('certainty',status(roll,now)+(roll==='front'?'　両先頭車共通':'　'+s.selected+'号車を表示'));
    const inMotion=roll==='front'||!applyAll?q.moving:m.blinds.side.some(x=>x.moving);
    $('reelStop').disabled=!inMotion;
    $('prev').disabled=q.target<=1;$('next').disabled=q.target>=reel.length-1;
    set('reelGo',q.paused&&q.target===frameNo?'再開':'巻き取る');
    lastFrame=key;
   }
  }
 }
 async function sound(on){
  const id=++lastAudio;
  if(!on){s.muted=true;refresh();return false}
  if(s.volume<=0){s.volume=.35;const r=$('r-volume');if(r){r.value=s.volume;range(r)}}
  const ok=await lab.unlock();
  if(id!==lastAudio)return false;
  s.muted=!ok;
  if(!ok)notice('音を開始できません。ブラウザの再生設定をご確認ください。',4500);
  refresh();return ok;
 }
 function chooseCar(no){
  if(tab==='blind'&&current==='lab'){
   rig.switchTo(typeName(),no);
   frameNo=which().target;draw(false);
  }else{
   rig.select(no);if(current!=='lab')close();
   else draw(false);
  }
 }
 function go(id,no=s.selected){
  if(current!=='lab')close();
  if(mode==='photo')toMode('view');
  rig.switchTo(id,no);
  rig.resize();refresh();
  if(id==='walk')notice('左のスティックか W A S D で歩けます');
  else if(id==='free')notice('自由視点です。上下移動は矢印ボタンか E・Q');
 }
 function selectFrame(no,preserve=false){
  frameNo=clamp(Math.round(no)||1,1,records().length-1);
  $('reelList').value=frameNo;if(!preserve)$('reelNo').value=frameNo;
  $('reelGo').disabled=false;tick(true);
 }
 function motion(no){
  if(!Number.isInteger(no)||no<1||no>=records().length){notice('1〜'+(records().length-1)+'の番号を指定してください');return}
  selectFrame(no);lab.setBlind(roll,no,scope());redraw();tick(true);
 }
 function focusFilm(){
  if(roll==='front'&&s.selected!==1&&s.selected!==6)s.selected=s.selected>3?6:1;
  go(typeName());frameNo=which().target;draw(false);
 }
 function choose(key,val){
  switch(key){
   case 'tab':
    tab=val;draw();if(tab==='blind')focusFilm();return;
   case 'quality':setQuality(val);refresh();return;
   case 'drive':lab.stopDemo();s.drive=val;break;
   case 'direction':case 'dest':s[key]=+val;break;
   case 'scope':applyAll=val==='1';break;
   case 'nose':go('frontRoll',+val);break;
   case 'roll':roll=val;focusFilm();return;
   case 'zoomSide':zoomSide=val;focusFilm();return;
  }
  toggle('[data-choose='+key+']',val);tick(true);refresh();
 }
 function toggleState(key){
  if(key==='audio'){sound(s.muted);return}
  s[key]=!s[key];
  if(key==='rollSound'&&s.rollSound&&s.muted)sound(true);
  if(key==='solo'&&s.solo&&s.view==='all')rig.select(s.selected);
  if(key==='saloon'&&rig.mode==='walk'&&!s.saloon)notice('客室扉を閉じると通り抜けできません');
  refresh();
 }
 const fullScreen=async()=>{
  if(!fullScreenSupported)return;
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{notice('ここでは全画面表示を利用できません')}
 };
 function hideUI(){
  $('guides').hidden=true;hidden.hidden=true;marker=performance.now();notice('画面をタップすると操作表示に戻ります',1450)
 }
 function restoreUI(){hidden.hidden=false;$('guides').hidden=!grid;notice('');syncLens()}
 let pressed=null;
 listen(canvas,'pointerdown',e=>{pressed=[e.clientX,e.clientY]});
 listen(canvas,'pointerup',e=>{
  if(!pressed||mode!=='photo'||!hidden.hidden||performance.now()-marker<160)return;
  if(Math.hypot(e.clientX-pressed[0],e.clientY-pressed[1])<6)restoreUI();
 });
 async function snapshot(){
  if(fetching)return;fetching=true;
  notice('撮影中…',1200);
  try{
   // Let the touch event finish before allocating the full-resolution buffer.
   await new Promise(done=>setTimeout(done,0));
   const photo=await capture({native:true});if(!photo)throw Error('empty');
   if(photoURL)URL.revokeObjectURL(photoURL);
   photoURL=URL.createObjectURL(photo);
   const file='383_A4_'+s.selected+'_'+s.view+'_'+new Date().toISOString().slice(0,19).replace(/\D/g,'')+'.png';
   const link=document.createElement('a');link.href=photoURL;link.download=file;link.textContent='PNGを保存';
   $('flash').animate?.([{opacity:.75},{opacity:0}],{duration:250});
   if(matchMedia('(pointer:coarse)').matches){
    current='capture';flags();panel.innerHTML='<div class="panelTitle"><h2>撮影した写真</h2><button data-close class="icon" aria-label="閉じる">'+icon('close')+'</button></div><p>端末によっては画像の長押しでも保存できます。</p>';
    const img=new Image();img.src=photoURL;img.alt=s.selected+'号車の撮影画像';
    img.style.cssText='width:100%;max-height:40vh;object-fit:contain;display:block;margin:0 auto 16px;-webkit-touch-callout:default;user-select:auto';
    panel.append(img,link);
   }else{link.click();notice('PNG画像を書き出しました')}
  }catch(e){console.warn('Capture',e);notice('写真を保存できませんでした')}
  finally{fetching=false}
 }
 function action(id){
  switch(id){
   case 'reset':rig.reset();break;
   case 'zin':rig.zoom(.8);break;
   case 'backend':{const link=new URL(location.href);link.searchParams.set('car',String(s.selected));link.searchParams.set('view',rig.id);link.searchParams.set('sky',s.time);if(s.backend==='WebGL 2')link.searchParams.set('render','cpu');else link.searchParams.delete('render');location.assign(link.href);break;}
   case 'zout':rig.zoom(1.25);break;
   case 'brand':open('info');break;
   case 'full':case 'fullscreen':fullScreen();break;
   case 'audio':sound(s.muted);break;
   case 'grid':grid=!grid;$('guides').hidden=!grid;$('grid').setAttribute('aria-pressed',grid);break;
   case 'hide':hideUI();break;
   case 'shutter':snapshot();break;
   case 'leavePhoto':toMode('view');break;
   case 'leaveWalk':go('side');break;
   case 'horn':if(s.muted)sound(true).then(ok=>{if(ok)lab.horn()});else lab.horn();break;
   case 'demo':
    if(s.motion.demo)lab.stopDemo();else {if(s.muted)sound(true);lab.startDemo()}
    tick(true);redraw();break;
   case 'rollLab':tab='blind';roll=rig.id==='frontRoll'?'front':'side';toMode('lab');break;
   case 'prev':motion(which().target-1);break;
   case 'next':motion(which().target+1);break;
   case 'reelGo':motion(+$('reelNo').value);break;
   case 'reelStop':lab.stopBlind(roll,scope());redraw();break;
   case 'rewind':lab.resetBlinds();selectFrame(which().target);redraw();break;
   case 'reelFocus':focusFilm();break;
   case 'reelWide':go(roll==='front'?'front':zoomSide==='sideRoll'?'sideR':'side');break;
  }
 }
 listen(document,'click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.close!==undefined)close();
  else if(d.open)open(d.open);
  else if(d.go)open(d.go);
  else if(d.mode)toMode(d.mode);
  else if(d.car)chooseCar(+d.car);
  else if(d.toggle)toggleState(d.toggle);
  else if(d.choose)choose(d.choose,d.value);
  else if(d.preset)go(d.preset);
  else if(d.weather){s.time=d.weather;close();refresh()}
  else action(d.act||b.id);
 });
 listen(document,'input',e=>{
  const el=e.target,k=el.dataset.range;
  if(k){
   if(k==='speed')lab.stopDemo();
   s[k]=+el.value;range(el);
   if(k==='volume'&&s[k]>0&&s.muted)sound(true);
   redraw();
  }else if(el.id==='lens'){rig.angle(+el.value);syncLens()}
  else if(el.id==='reelList')selectFrame(+el.value);
  else if(el.id==='reelNo'){
   if(el.value!==''&&el.validity.valid)selectFrame(+el.value,true);else $('reelGo').disabled=true;
  }
 });
 listen(document,'change',e=>{if(e.target.id==='reelList')selectFrame(+e.target.value)});
 listen(document,'fullscreenchange',()=>{
  const b=$('fullscreen');b.innerHTML=icon(document.fullscreenElement?'shrink':'expand');
  b.title=document.fullscreenElement?'全画面を終了':'全画面';b.setAttribute('aria-label',b.title);
  if(current==='settings')draw(false);
 });
 listen(window,'keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){
   if(current)close();
   else if(hidden.hidden)restoreUI();
   else if(mode==='photo')toMode('view');
   else if(['free','walk'].includes(rig.mode))go('side');
  }else if(e.key==='Enter'&&e.target.id==='reelNo'){e.preventDefault();motion(+e.target.value)}
  else if(e.key==='Enter'&&mode==='photo'&&!current&&!/BUTTON|INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();snapshot()}
 });
 const entry=new URL(location.href).searchParams, car=Number(entry.get('car')||1),v=entry.get('view')||'hero',weather=entry.get('sky');
 if(weather && Object.hasOwn(skies,weather))s.time=weather;
 if(!Number.isInteger(car)||car<1||car>6||!Object.hasOwn(views,v)||!rig.switchTo(v,car,true))rig.switchTo('hero',1,true);
 flags();refresh();
 const reel=entry.get('reel'),frame=Number(entry.get('frame'));
 if(['front','side'].includes(reel)&&Number.isInteger(frame)&&frame>0&&frame<(reel==='front'?FRONT.length:SIDE.length)){
   lab.setBlind(reel,frame,reel==='front'?0:s.selected);redraw();
 }
 return {rig,open,close,tick,go,refresh,notice,snapshot,dispose(){
   clearTimeout(toast);signal.abort();rig.dispose();if(photoURL)URL.revokeObjectURL(photoURL)
 }};
}
