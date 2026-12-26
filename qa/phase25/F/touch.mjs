/** Touch operation on emulated phones and a tablet: one finger turns, two fingers zoom, buttons change car and view, the walking
 * stick moves the visitor, the page never scrolls sideways. An emulation: it says nothing about a real device.
 *   [ONLY=phone,tablet] [OUT=file.json] node qa/phase25/F/touch.mjs SITE_DIR OUT_DIR */
import {createServer} from 'node:http';import {readFile,mkdir,writeFile} from 'node:fs/promises';import {join,extname,resolve} from 'node:path';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch{pw=createRequire('/opt/node22/lib/node_modules/')('playwright')}
const site=resolve(process.argv[2]),out=resolve(process.argv[3]);await mkdir(out,{recursive:true});
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.m4a':'audio/mp4','.bin':'application/octet-stream'};
const sv=createServer(async(q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html');try{const b=await readFile(join(site,u));r.writeHead(200,{'content-type':mime[extname(u)]||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}});
await new Promise(k=>sv.listen(0,'127.0.0.1',k));const base='http://127.0.0.1:'+sv.address().port+'/';
const br=await pw.chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']}),D=pw.devices,only=process.env.ONLY?.split(',');
const cases={phone:[D['iPhone 13'],''],'phone-wide':[D['iPhone 13 landscape'],'?render=cpu'],small:[D['iPhone SE'],'?render=cpu'],tablet:[D['iPad Mini'],'']},log={};let bad=0;
for(const [tag,[dev,q]] of Object.entries(cases)){
 if(only&&!only.includes(tag))continue;
 const {defaultBrowserType,deviceScaleFactor,...opt}=dev,ctx=await br.newContext({locale:'ja-JP',...opt,deviceScaleFactor:1}),p=await ctx.newPage(),err=[],row={};
 p.on('pageerror',e=>err.push(e.message));await p.goto(base+q,{waitUntil:'load'});
 await p.evaluate(async()=>{globalThis.unit=await(await import(new URL('main.js',document.baseURI).href)).exhibition;unit.setQuality('low')});
 const cdp=await ctx.newCDPSession(p),{width:W,height:H}=p.viewportSize(),cx=W/2,cy=H*.42,far=Math.min(110,W*.28),near=far*.36;
 const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
 const gesture=async(from,to,n=8)=>{await touch('touchStart',from);for(let i=1;i<=n;i++)await touch('touchMove',from.map((a,k)=>a.map((v,j)=>v+(to[k][j]-v)*i/n)));await touch('touchEnd',[]);await p.waitForTimeout(500)};
 const cam=()=>p.evaluate(()=>{const r=unit.ui.rig;return{yaw:r.yaw,pitch:r.pitch,radius:r.radius,fov:r.fov,eye:r.eye.toArray(),id:r.id,no:unit.state.selected,wide:document.documentElement.scrollWidth-innerWidth}});
 const ok=(k,v,d)=>{row[k]=[!!v,d];if(!v)bad++};
 // The opening picture still lies over the train for a moment after start-up and takes the touch itself.
 await p.waitForFunction(([x,y])=>document.elementFromPoint(x,y)?.id==='viewport',[cx-60,cy],{timeout:80000,polling:200});
 let a=await cam();await gesture([[cx-60,cy]],[[cx+60,cy+20]]);let b=await cam();ok('1本指で回転',Math.abs(b.yaw-a.yaw)>.05&&Math.abs(b.pitch-a.pitch)>.005,[a.yaw,b.yaw].map(v=>+v.toFixed(3)));
 a=b;await gesture([[cx-near,cy],[cx+near,cy]],[[cx-far,cy],[cx+far,cy]]);b=await cam();ok('2本指で拡大',b.radius<a.radius*.8||b.fov<a.fov*.8,[a.radius,b.radius,a.fov,b.fov].map(v=>+v.toFixed(2)));
 a=b;await gesture([[cx-far,cy],[cx+far,cy]],[[cx-near,cy],[cx+near,cy]]);b=await cam();ok('2本指で縮小',b.radius>a.radius*1.2||b.fov>a.fov*1.2,[a.radius,b.radius].map(v=>+v.toFixed(2)));
 for(const no of [2,6,1]){await p.evaluate(no=>unit.ui.rig.select(no),no);await p.waitForTimeout(150);}
 const views=await p.evaluate(()=>['side','sideR','door','bogie','under','panto','roof','sideRoll','salon','seat','cab','hero'].map(v=>[v,unit.ui.rig.switchTo(v,2)!==false]));ok('視点の切替',views.every(v=>v[1]),views.filter(v=>!v[1]).map(v=>v[0]));
 // Tap the car buttons that are on the screen.
 const tap=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(n=>{const r=n.getBoundingClientRect();return r.width>8&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&getComputedStyle(n).visibility!=='hidden'}).map(n=>{const r=n.getBoundingClientRect();return[n.textContent.trim().slice(0,12)||n.getAttribute('aria-label'),r.left+r.width/2,r.top+r.height/2,Math.round(Math.min(r.width,r.height))]}));
 const four=tap.find(t=>/^(4|4号車)/.test(t[0]));if(four){await p.touchscreen.tap(four[1],four[2]);await p.waitForTimeout(400);ok('号車ボタンを押す',(await cam()).no===4,four[0]);}row.buttons=tap.map(t=>t[0]+':'+t[3]).slice(0,24);
 await p.evaluate(()=>unit.ui.rig.switchTo('walk',3));await p.waitForTimeout(400);a=await cam();
 const s=await p.evaluate(()=>{const r=document.getElementById('stick').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]});
 if(s[2]>10){await touch('touchStart',[[s[0],s[1]]]);await touch('touchMove',[[s[0],s[1]-s[2]*.3]]);await p.waitForTimeout(1500);await touch('touchEnd',[]);b=await cam();ok('スティックで歩く',Math.hypot(b.eye[0]-a.eye[0],b.eye[2]-a.eye[2])>.05,+Math.hypot(b.eye[0]-a.eye[0],b.eye[2]-a.eye[2]).toFixed(2));}else ok('スティックで歩く',false,'stick hidden');
 await p.evaluate(()=>unit.ui.rig.switchTo('hero',1));await p.waitForTimeout(500);b=await cam();ok('横にはみ出さない',b.wide<=0,b.wide);ok('エラーなし',!err.length,err.slice(0,3));
 await p.screenshot({path:join(out,tag+'.png')});log[tag]={size:[W,H],backend:await p.evaluate(()=>unit.state.backend),...row};
 console.log(tag,W+'x'+H,log[tag].backend,Object.entries(row).filter(([k,v])=>Array.isArray(v)&&typeof v[0]==='boolean').map(([k,v])=>(v[0]?'○':'×')+k+(v[0]?'':JSON.stringify(v[1]))).join(' '));await ctx.close();
}
if(process.env.OUT)await writeFile(process.env.OUT,JSON.stringify(log,null,1));await br.close();sv.close();process.exit(bad?1:0);
