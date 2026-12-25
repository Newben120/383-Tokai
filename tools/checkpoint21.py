"""Phase 2.1 checkpoint, never edits the preserved Phase 1 input."""
from pathlib import Path as P
import datetime,zipfile,json,hashlib,sys,os
R=P(__file__).resolve().parents[1]; now=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))); out=R/'checkpoints';out.mkdir(exist_ok=True)
stamp=now.strftime('%Y%m%d-%H%M%S-%f'); target=out/f'383-Phase21-{stamp}.zip'
meta={'version':'Phase 2.1','sessionStartJST':'2026-12-24T17:29:01+09:00','fixedDeadline':None,'timestamp':now.isoformat(),'author':'train383_f_ultra','phase1':{'zip':'383-Phase1-Recovery.zip','version':12,'sha256':'b430147314e86a46a851da3b4e31133f1e8200c63b1c108227fc7f4d74c5254d','site_version':5},'notes':sys.argv[1:],'completion':'not a completion claim; see notes & final independent review','resume':'新しい作業フォルダーへ展開し、docs/phase21/CONTRACT.md、STATUS.json、各担当の進捗、最新E/F検証を照合。元Phase1との差分は別版。tools/rehydrate.py と元383-Verification.zipで検証用依存を補完。site/ を start-local.py で起動。','sha':{}}
files=[R/'README.md',R/'package.json',R/'start-local.py']
for d in ('site','docs','tools','qa'):
 files.extend((R/d).rglob('*'))
source_suffix={'.js','.mjs','.ts','.css','.html','.json','.md','.txt','.py','.csv','.svg','.glsl','.frag','.vert','.webp','.bin','.png','.jpg','.jpeg','.ttf','.woff','.woff2','.pdf','.mp4','.m4a','.yaml','.yml'}
qa_suffix={'.js','.mjs','.ts','.css','.html','.json','.md','.txt','.py','.csv','.svg','.glsl','.frag','.vert','.yaml','.yml'}
with zipfile.ZipFile(target,'x',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for p in sorted(files):
  if not p.is_file() or p.is_symlink():continue
  rel=p.relative_to(R); key=rel.as_posix()
  if p.suffix not in source_suffix and p.name!='LICENSE':continue
  if any(k in rel.parts for k in ('__pycache__','node_modules','.git','.env','browser','private','credentials')):continue
  if key.startswith('qa/') and (p.suffix not in qa_suffix or p.stat().st_size>5000000):continue
  if key.startswith('docs/phase21/') and p.suffix in {'.png','.jpg','.jpeg','.mp4','.m4a'}:continue
  data=p.read_bytes()
  if b'-----BEGIN '+b'PRIVATE KEY-----' in data:raise RuntimeError(key)
  z.writestr(key,data);meta['sha'][key]=hashlib.sha256(data).hexdigest()
 z.writestr('STATUS.json',json.dumps(meta,indent=2,ensure_ascii=False))
with zipfile.ZipFile(target) as z:assert z.testzip() is None
latest=out/'383-Phase21-Recovery.zip'; temp=out/(stamp+'.part');temp.write_bytes(target.read_bytes());os.replace(temp,latest)
status=R/'STATUS.json';tmp=status.with_suffix('.partial');tmp.write_text(json.dumps(meta,indent=2,ensure_ascii=False));os.replace(tmp,status)
print(target.name,len(meta['sha']),target.stat().st_size,hashlib.sha256(target.read_bytes()).hexdigest())
