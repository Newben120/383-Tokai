"""F / 383. Restore immutable dependencies. SKILL documents are for manual review.
No lifecycle scripts, upstream scripts, global installers or shell downloads.
The original user-owned verification bundle must be in preflight/ before use.
"""
from pathlib import Path as P
from concurrent.futures import ThreadPoolExecutor
import hashlib,base64,json,tarfile,urllib.request,subprocess,io,zipfile,sys,datetime
BASE=P(__file__).resolve().parents[1]
pre=BASE/'preflight'; sk=pre/'.agents/skills'
def rd(p):return json.loads((pre/p).read_text())
def get(url):
 assert url.startswith(('https://registry.npmjs.org/','https://codeload.github.com/','https://raw.githubusercontent.com/'))
 with urllib.request.urlopen(url,timeout=110) as r:return r.read()
def store(where,data):
 assert not where.is_symlink() and where.resolve().is_relative_to(BASE)
 where.parent.mkdir(parents=True,exist_ok=True)
 if where.is_file() and where.read_bytes()==data:return
 where.write_bytes(data)
def hashd(data,func='sha256'):return hashlib.new(func,data).hexdigest()
def sri(url,sig):
 archive=get(url)
 assert 'sha512-'+base64.b64encode(hashlib.sha512(archive).digest()).decode()==sig
 return tarfile.open(fileobj=io.BytesIO(archive),mode='r:gz')
def browser():
 src=rd('qa/browser/runtime.json')
 dest=BASE/'qa/browser';dest.mkdir(parents=True,exist_ok=True)
 assert src['source']=='https://registry.npmjs.org/@sparticuz/chromium/-/chromium-158.0.1.tgz'
 if (dest/'chromium').is_file() and hashd((dest/'chromium').read_bytes())==src['executableSHA256'] and (dest/'libvulkan.so.1').is_file():return
 with sri(src['source'],src['SRI']) as tar:
  for name in ('swiftshader.tar','chromium'):
   packed=tar.extractfile('package/bin/'+name+'.br').read()
   data=subprocess.run(['node','-e',"process.stdin.pipe(require('node:zlib').createBrotliDecompress()).pipe(process.stdout)"],input=packed,capture_output=True,check=True).stdout
   if name=='chromium':
    assert hashd(data)==src['executableSHA256']
    store(dest/name,data);(dest/name).chmod(0o700)
   else:
    with tarfile.open(fileobj=io.BytesIO(data)) as libs:
     for info in libs:
      if info.isfile() and info.name.lstrip('./') in ['libGLESv2.so','libEGL.so','libvulkan.so.1','libvk_swiftshader.so','vk_swiftshader_icd.json']:
       store(dest/P(info.name).name,libs.extractfile(info).read())
 print('browser ready',flush=True)
def three():
 dest=BASE/'node_modules/three'; site=BASE/'site/vendor'
 with sri('https://registry.npmjs.org/three/-/three-0.183.2.tgz',rd('qa/three/runtime-signature.json')['integrity']) as tar:
  for info in tar:
   if not info.isfile() or not info.name.startswith('package/'):continue
   p=info.name[8:]
   if '..' in P(p).parts or not p.startswith(('examples/jsm/','build/','src/','package.json','LICENSE')):continue
   data=tar.extractfile(info).read()
   store(dest/p,data)
   if p in ['LICENSE','build/three.module.js','build/three.core.js']:store(site/P(p).name,data)
   if p.startswith('examples/jsm/') and P(p).name in ['GLTFExporter.js','GLTFLoader.js','BufferGeometryUtils.js','OrbitControls.js','RoomEnvironment.js']:store(site/'addons'/P(p).relative_to('examples/jsm'),data)
 print('three ready',flush=True)
locks=rd('reports/383-SHA256.json')
def skills():
 loc={}
 for key,sig in locks.items():
  assert key.startswith('.agents/skills/') and '..' not in P(key).parts
  if (pre/key).exists() and hashd((pre/key).read_bytes())==sig:continue
  loc.setdefault(sig,[]).append(key)
 def distribute(data):
  matched=loc.get(hashd(data),[])
  for key in matched:store(pre/key,data)
 def source(pair):
  repo,commit,prefix=pair
  if not any(not (pre/k).exists() and k.startswith('.agents/skills/'+prefix) for k in locks):return
  for suffix in [commit,'refs/heads/main']:
   try:
    packed=get('https://codeload.github.com/'+repo+'/zip/'+suffix)
    with zipfile.ZipFile(io.BytesIO(packed)) as z:
     for info in z.infolist():
      if info.is_dir() or info.file_size>18000000:continue
      if repo=='openai/plugins' and '/plugins/game-studio/' not in info.filename:continue
      distribute(z.read(info))
    print('Checked distribution',repo,suffix,flush=True)
    break
   except Exception as exc: print('retry',repo,str(exc),flush=True)
 with ThreadPoolExecutor(max_workers=5) as pool:
  list(pool.map(source,[('cesartevisual/threejs-skills',rd('qa/three/three-skills-lock.json')['commit'],'threejs'),('img2threejs/img2threejs',rd('qa/img/status.json')['commit'],'img2'),('scenario-labs/skills',rd('qa/blender/source.json')['commit'],'scenario'),('PlayableIntelligence/game-creator',rd('qa/audio/source.json')['revision'],'game-audio'),('openai/plugins',rd('qa/qa/playtest-audit.json')['revision'],'game-playtest')]))
 # Only read local copies of this same shared game-playtest skill if matching exact digest.
 old=BASE.parent/'kanayama-phase11/.agents/skills/game-playtest'
 if old.is_dir():
  for path in old.rglob('*.md'):
   if path.is_file() and not path.is_symlink(): distribute(path.read_bytes())
 audit=rd('qa/qa/playtest-audit.json')
 for f in audit['files']:
  if not f.get('dest') or (sk/'game-playtest'/f['dest']).is_file():continue
  try:distribute(get('https://raw.githubusercontent.com/openai/plugins/'+audit['revision']+'/plugins/game-studio/'+f['source']))
  except Exception as exc: print('aux',f['dest'],str(exc))
 missing=[k for k,v in locks.items() if not (pre/k).is_file() or hashd((pre/k).read_bytes())!=v]
 if '.agents/skills/game-playtest/SOURCE.md' in missing:store(sk/'game-playtest/SOURCE.md',('F: Restored metadata, not original bytes. Source: '+audit['source']+' @ '+audit['revision']+'; see qa/qa/playtest-audit.json.').encode())
 log={'checked':datetime.datetime.now().astimezone().isoformat(),'source':'383-Verification.zip + SHA-pinned sources from the package','total':len(locks),'matched':len(locks)-len(missing),'notes':'SOURCE.md is inventory metadata only. No upstream script executed.','differences':missing}
 store(BASE/'qa/f/skill-integrity.json',json.dumps(log,indent=2).encode());print(log['matched'],log['total'],missing[:8],flush=True)
with ThreadPoolExecutor(max_workers=3) as pool:
 runs=[pool.submit(fn) for fn in (three,browser,skills) if len(sys.argv)==1 or fn.__name__ in sys.argv[1:]]
 for run in runs:run.result()
