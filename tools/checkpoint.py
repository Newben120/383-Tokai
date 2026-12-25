"""Create an independent, non-destructive, rights-limited stage checkpoint."""
from pathlib import Path as P
import datetime,zipfile,json,hashlib,sys,re,os
R=P(__file__).resolve().parents[1]
stamp=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9)))
name=stamp.strftime('%Y%m%d-%H%M%S')
root=R/'checkpoints'; root.mkdir(exist_ok=True)
dest=root/f'383-A4-{name}.zip'
flags={s:(R/'site'/s/'index.js').is_file() for s in 'abcde'}
meta={'at':stamp.isoformat(),'agent':'train383_f_ultra','sessionStartJST':'2026-12-24T15:47:26+09:00','sessionEndsJST':'2026-12-24T17:17:26+09:00','version':'383 Phase 1 (A4; 2026-08-20)','complete':False,
 'sites':'（非公開の旧プレビュー） (owner-only; source and published release may differ until final deployment)','latest':sys.argv[1:],'modules':flags,
 'dependencies':'Three.js 0.183.2; test runtime: preflight/383-Verification.zip + tools/rehydrate.py; test software only, no repackaged skills.',
 'owners':{'A':'外形・方向幕（幕面、光学、配置）','B':'床下・台車・屋根・幌・Blender','C':'客室・運転室・設備・座席・衝突領域','D':'環境・材質・照明・軌道','E':'運動・音声・幕送り','F':'UI・カメラ・全体統合・QA・Sites・保存'},
 'resume':'このZIPを新規専用フォルダへ展開。STATUS.jsonのmodulesとlatest、docs、各担当の記録、site/spec.js、site/rolls.jsを確認。既存サイトの版を確認。検証ZIPが別途必要な場合はpreflight以下に展開。ベンダーは署名照合済r183.2を使用。権限のない外部画像・実録音を入れない。未完了の制作と統合後、QA、GLB出力、Sites配信まで進める。','sha':{}}
if (R/'docs/RELEASE.json').is_file():
 meta['publication']=json.loads((R/'docs/RELEASE.json').read_text()); meta['sites']=meta['publication']['url']
if 'publication' in meta and '最終引継' in ' '.join(sys.argv[1:]):
 meta['session_artifact_status']='今回の制作・検証物は保存済み。Phase 1の厳密な完全再現には未解決事項あり。'
 meta['quality_score']=json.loads((R/'docs/quality-ratings.json').read_text())['quality']
 meta['open_issues']='docs/quality-ratings.json、docs/*HANDOFF*、担当別の実験記録を参照。点数は完成率ではありません。'
files=[R/'package.json',R/'README.md',R/'start-local.py']+sum([list((R/d).rglob('*')) for d in ['site','docs','tools','qa']],[])
with zipfile.ZipFile(dest,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for p in sorted(files):
  if not p.is_file() or p.is_symlink():continue
  k=str(p.relative_to(R))
  if any(x in k for x in ('__pycache__','qa/browser','qa/f/fixture-','node_modules/','.env','.git','credentials')):continue
  if k.startswith('qa/') and (p.suffix not in ['.html','.js','.mjs','.md','.json','.py','.txt'] or p.stat().st_size>1024000):continue
  if p.suffix not in ['.json','.html','.js','.mjs','.css','.txt','.md','.svg','.py','.webp','.csv','.ttf','.woff','.woff2','.yaml','.glsl','.frag','.vert','.bin','.jpg','.jpeg','.png','.pdf','.mp4','.m4a'] and p.name!='LICENSE':continue
  d=p.read_bytes()
  if any(t in d for t in [b'Bearer '+b'ey',b'ghp_'+b'a',b'-----BEGIN '+b'PRIVATE KEY']):raise ValueError(k)
  z.writestr(k,d);meta['sha'][k]=hashlib.sha256(d).hexdigest()
 z.writestr('STATUS.json',json.dumps(meta,ensure_ascii=False,indent=2))
with zipfile.ZipFile(dest) as z:assert z.testzip() is None
dest2=root/'383-Phase1-Recovery.zip';stage=dest2.with_suffix('.tmp');stage.write_bytes(dest.read_bytes());os.replace(stage,dest2)
status=R/'STATUS.json';tmp=status.with_suffix('.tmp');tmp.write_text(json.dumps(meta,ensure_ascii=False,indent=2));os.replace(tmp,status)
print(dest.name,dest.stat().st_size,len(meta['sha']))
