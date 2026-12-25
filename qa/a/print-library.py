"""The actual procedural artwork, sampled directly in Chromium at 2K, without light,
glass or wrapping. This is a reusable texture source; it does not replace the 49
in-simulator screenshots used for QA. No website/network/photo content."""
from physical import ROOT,dump,now
from playwright.sync_api import sync_playwright
from pathlib import Path as P
import base64,hashlib,mimetypes,json,zipfile
from urllib.parse import urlsplit,unquote
O=ROOT/'qa/a/print-library';O.mkdir(exist_ok=True)
def route(r):
 path=unquote(urlsplit(r.request.url).path);p=(ROOT/'site'/path.lstrip('/')).resolve()
 if path=='/study.html':
  return r.fulfill(content_type='text/html',body='<!doctype html><meta charset=utf-8><script type="importmap">{"imports":{"three":"./vendor/three.module.js"}}</script>')
 if urlsplit(r.request.url).hostname!='local383.test' or not p.is_relative_to(ROOT/'site') or not p.is_file():return r.fulfill(status=404)
 r.fulfill(path=p,content_type='text/javascript' if p.suffix=='.js' else 'application/octet-stream')
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(ROOT/'qa/browser/chromium'),headless=True,args=['--disable-gpu','--disable-dev-shm-usage']);page=b.new_page();page.route('**/*',route);page.goto('http://local383.test/study.html')
 for kind,n in [('front',19),('side',30)]:
  for frame in range(1,n+1):
   ret=page.evaluate("""async([kind,frame])=>{const f=await import('./a/film.js');const row=f.catalog(kind)[frame],a=f.renderFrame(kind,frame,2048);return {size:[a.width,a.height],status:f.status(kind,frame),name:row.label,im:a.toDataURL('image/png').split(',')[1]}}""",[kind,frame])
   blob=base64.b64decode(ret.pop('im'));key=f'{kind}-{frame:02d}';p=O/(key+'.png');p.write_bytes(blob);rows.append({'key':key,'file':p.name,'sha256':hashlib.sha256(blob).hexdigest(),**ret})
 b.close()
d={'work':'383系 A4展示用・正面19コマ／側面30コマ　原案の正規図案・幕製造データ配布ではありません。','author':'train383_a_ultra','phase':'Phase 1','renderEngine':'Chromium Canvas2D at 2048px; original procedural artwork from site/a/film.js, not a 3D or real-car capture.','dateJST':now(),'notes':'暫定表示は印刷原版・実装寸法・実車の使用時期を保証しません。空欄=未確認。実物画像や添付表の転用なし。個別根拠はA-roll-evidence.json、ライセンスは同梱資料。','frames':rows}
dump(O/'manifest.json',d)
zipPath=ROOT/'qa/a/383-A4-Rollsigns-2K.zip'
with zipfile.ZipFile(zipPath,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4)as z:
 for p in sorted(O.iterdir()):z.write(p,p.name)
 z.write(ROOT/'site/a/OFL.txt','licenses/OFL-NotoSansCJK.txt')
 for name in ['A-film.md','A-roll-evidence.json']:z.write(ROOT/'docs'/name,'docs/'+name)
 for name in ['OFL.txt','OFL-NotoSansCJK.txt','Noto-LICENSE.txt','OFL-NotoSans.txt']:
  p=ROOT/'docs'/name
  if p.is_file():z.write(p,'licenses/'+name)
 for p in (ROOT/'site'/'licenses').rglob('*') if (ROOT/'site'/'licenses').is_dir() else []:
  if p.is_file() and ('noto' in p.name.lower() or 'ofl' in p.name.lower()):z.write(p,'licenses/'+p.name)
 z.writestr('README.txt','383 A4 Phase 1 / 機械式方向幕・原画素材（正面19コマ+側面30コマ）\n独自に手で作図した展示用の復元です。実際の方向幕の複写・原版、現物の設計資料ではありません。無印はコマ表に記載なしを示し、白幕の現物確認ではありません。各図の確度はmanifest.jsonとdocs/A-roll-evidence.jsonに記載。2048px幅の平面プリント素地。ガラス、巻取り動作や実際のゲーム内撮影は含みません。そちらは制作ソース/検証アーカイブのqa/a/physical-release/をご覧ください。\nモデル制作：train383_a_ultra／字形元のライセンス：licenses/OFL-NotoSansCJK.txt。撮影者の写真はこのZIPに含めていません。\n')
print('saved',len(rows),zipPath.stat().st_size,hashlib.sha256(zipPath.read_bytes()).hexdigest())
