/** Phase 2.1 capture rig (Node + Playwright, no Python dependency).
 *   node qa/phase21/F/shoot.mjs --site site --out DIR [--cams qa/phase21/E/cameras.json] [--only 1-front,6-front] [--size 896x640] [--dpr 1] [--cpu] [--js file.mjs]
 * Reads only local files; every other request is refused and reported.
 */
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join,extname} from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
let pw;try{pw=require('playwright')}catch{pw=createRequire('/opt/node22/lib/node_modules/')('playwright')}
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:(process.argv[i+1]?.startsWith('--')||process.argv[i+1]===undefined?true:process.argv[i+1])};
const site=resolve(arg('site','site')),out=resolve(arg('out','qa/phase21/F/captures')),[W,H]=arg('size','896x640').split('x').map(Number);
const mime={'.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.m4a':'audio/mp4','.bin':'application/octet-stream'};
const server=createServer(async(q,r)=>{
 const p=join(site,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
 try{const b=await readFile(p);r.writeHead(200,{'content-type':mime[extname(p)]||'application/octet-stream','cache-control':'no-store'});r.end(b)}
 catch{r.writeHead(404);r.end()}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await pw.chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
const page=await (await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:Number(arg('dpr','1')),locale:'ja-JP'})).newPage();
page.setDefaultTimeout(240000);
const log={site,size:[W,H],errors:[],missing:[],shots:[]};
page.on('pageerror',e=>{log.errors.push(String(e.stack||e));console.log('ERROR',e.message)});
page.on('console',m=>{if(m.type()==='error')console.log('console:',m.text().slice(0,300))});
page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico')){log.missing.push(r.url());console.log('missing',r.url())}});
await page.addInitScript(()=>{const rq=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==='frame'?8888:rq(cb)});
await page.goto(base+(arg('cpu',false)?'?render=cpu':''));
await page.evaluate(async()=>{window.unit=await(await import('/main.js')).exhibition;if(!window.unit)throw Error('3D startup failed')});
await mkdir(out,{recursive:true});
globalThis.page=page;
const shoot=globalThis.shoot=async(q)=>{
 const a=await page.evaluate(async q=>{
  const a=unit,s=a.state,rig=a.ui.rig,c=a.camera;
  if(q.quality)a.setQuality(q.quality);if(q.time)s.time=q.time;Object.assign(s,q.opt||{});
  if(!rig.switchTo(q.view||'front',q.no||1))throw Error('view '+q.view);
  if(q.eye){rig.eye.fromArray(q.eye);rig.center.fromArray(q.target);rig.dir.subVectors(rig.center,rig.eye);
   rig.radius=rig.dir.length();rig.yaw=Math.atan2(rig.dir.z,rig.dir.x);rig.pitch=Math.atan2(rig.dir.y,Math.hypot(rig.dir.x,rig.dir.z));rig.isPreset=false}
  if(q.fov)rig.angle(q.fov);
  for(let i=0;i<(q.ticks??1);i++)a.update(q.dt||1/60);
  a.update(0);a.ui.refresh();a.ui.tick(true);
  const t=performance.now(),b=await a.capture(),d=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(b)});
  const gl=a.renderer.isSoftwareRenderer?null:a.renderer.getContext().getError();
  return {d,ms:performance.now()-t,gl,tri:a.stats().triangles,draw:a.stats().draw,fov:c.fov,pos:c.position.toArray(),quat:c.quaternion.toArray()};
 },q);
 await writeFile(join(out,q.tag+'.png'),Buffer.from(a.d,'base64'));delete a.d;
 log.shots.push({tag:q.tag,...a});console.log(q.tag,Math.round(a.ms)+'ms','tri',a.tri,'draw',a.draw,'GL',a.gl);return a;
};
const only=arg('only','');
if(arg('js',false))await import(resolve(arg('js')));
else for(const q of JSON.parse(await readFile(arg('cams','qa/phase21/E/cameras.json'))).filter(q=>!only||only.split(',').includes(q.tag)))await shoot(q);
await writeFile(join(out,'session.json'),JSON.stringify(log,null,1));
await browser.close();server.close();
