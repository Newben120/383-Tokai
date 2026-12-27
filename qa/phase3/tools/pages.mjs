/** Opens the three text pages of the exhibit on a wide and a narrow screen: missing pictures, errors, sideways overflow.  node pages.mjs SITE OUT */
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');import http from 'node:http';import {readFileSync,existsSync,statSync} from 'node:fs';import {join,extname} from 'node:path';
const root=process.argv[2],out=process.argv[3],T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const s=http.createServer((q,r)=>{let p=join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';if(!existsSync(p)||!statSync(p).isFile()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[extname(p)]||'application/octet-stream'});r.end(readFileSync(p));}).listen(0);
const base='http://127.0.0.1:'+s.address().port,b=await chromium.launch();
for(const [name,w,h] of [['pc',1280,900],['phone',390,844]])for(const f of ['comparison','album','sources']){const pg=await b.newPage({viewport:{width:w,height:h}}),bad=[];pg.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))bad.push(r.url())});pg.on('pageerror',e=>bad.push(String(e)));
 await pg.goto(base+'/'+f+'.html');await pg.evaluate(async()=>{for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});
 const r=await pg.evaluate(()=>({broken:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),n:document.images.length,over:document.documentElement.scrollWidth-innerWidth}));console.log(name,f,JSON.stringify(r),bad.join(' '));
 if(name==='pc'||f==='comparison')await pg.screenshot({path:`${out}/${name}-${f}.png`,fullPage:true});await pg.close();}
await b.close();s.close();
