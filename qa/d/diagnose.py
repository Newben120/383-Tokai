import pathlib,os
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
h=pathlib.Path(__file__).resolve().parents[2];pw=sync_playwright().start();b=pw.chromium.launch(executable_path=str(h/'qa/browser/chromium'),headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':300,'height':180});p.on('pageerror',lambda e:print('ERROR',str(e),str(e.stack),flush=True));p.on('console',lambda m:print('LOG',m.type,m.text[:200],flush=True) if m.type in ['error','warning'] else None)
def route(r):
 u=urlparse(r.request.url);name=unquote(u.path).lstrip('/');f=(h/name).resolve()
 if u.hostname!='train383.invalid' or not f.is_file() or not(f.is_relative_to(h/'site') or f.is_relative_to(h/'qa/d')):return r.fulfill(status=404,body='none')
 if name=='qa/d/actual.html':
  b=f.read_text().replace("window.ccc=", "console.log('at',performance.now());window.ccc=").replace("window.ccc='boot';","window.ccc='boot';console.log('begin sample');").replace('pose(opts);sync();','console.log("pose");pose(opts);console.log("sync");sync();console.log("posted sync");').replace('lab.update(state,0);renderer.render(scene,camera);','console.log("world");lab.update(state,0);console.log("rendering");renderer.render(scene,camera);console.log("rendered");')
  return r.fulfill(body=b,content_type='text/html')
 if name.endswith('baked-ibl.js'):
  b=f.read_text().replace('if(disposed)return;const w=im.width','console.log("have atlas",im.width);if(disposed)return;const w=im.width').replace('n.ibl=tex','console.log("reconstructed",w,h);n.ibl=tex').replace('if(disposed)return;const tex=new T.Texture(im);','console.log("have background");if(disposed)return;const tex=new T.Texture(im);')
  return r.fulfill(body=b,content_type='text/javascript')
 return r.fulfill(path=f)
p.add_init_script("window.addEventListener('error', e=>console.log('toperror',e.message,e.reason)); window.addEventListener('unhandledrejection',e=>console.log('rejection',String(e.reason),e.reason?.stack))");p.on('console',lambda m:print('JS',m.text[:210],flush=True));p.on('request',lambda r:print('get',r.url,flush=True) if '/d/' in r.url and ('.png' in r.url or '.webp' in r.url) else None)
p.route('**/*',route);p.goto('https://train383.invalid/qa/d/actual.html?other=ab&q=low');print('go',flush=True)
for i in range(24):
 p.wait_for_timeout(2600);v=p.evaluate('()=>({checkpoint:window.ccc,peek:!!window.trial,ready:document.readyState,links:performance.getEntriesByType("resource").length,last:performance.getEntriesByType("resource").slice(-3).map(e=>e.name.split("/").pop())})');print('p',i,v,flush=True)
 if v['peek']:break
b.close();pw.stop()
