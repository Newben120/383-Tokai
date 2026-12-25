"""F. Preserve originals, credited gallery, cleared comparisons, independent module QA and inspection metadata."""
from capture_source import viewer_folder
from pathlib import Path as P
from PIL import Image,ImageDraw,ImageFont
from io import BytesIO
from capture_source import roll_folder
import zipfile,json,datetime,hashlib,glob,os
root=P(__file__).resolve().parents[1];out=root/'exports';qa=root/'qa';zout=out/'383-A4-Images-and-QA.zip';tmp=zout.with_suffix('.part');names=set();traces=[]
def rd(p):return json.loads(p.read_text())
def dumps(x):return json.dumps(x,ensure_ascii=False,indent=2).encode()
def fnt(n):return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',n,index=0)
def put(n,b):
 if n in names:return
 names.add(n);z.writestr(n,b)
def asset(p,n):
 if p.is_file():put(n,p.read_bytes())
def gallery(sub,folder,author):
 s=rd(folder/'session.json');rows=[]
 for f in s.get('captures',[]):
  p=folder/f['file']
  if not p.is_file() or 'failure' in p.name:continue
  raw=p.read_bytes();filehash=hashlib.sha256(raw).hexdigest();assert filehash==f.get('sha256',filehash)
  put(sub+'/original/'+p.name,raw)
  im=Image.open(BytesIO(raw)).convert('RGB');w,h=im.size;hh=max(37,round(w*.057));full=Image.new('RGB',(w,h+hh),'#13252d');full.paste(im);d=ImageDraw.Draw(full);font=fnt(max(9,int(hh*.265)))
  brand='JR東海383系 A4編成／Phase 1　　制作 A：外装・幕　B：足回り・屋根　C：車内　D：光　E：動作　F：統合'
  dt=str(f.get('jst','未確認')).replace('T',' ')[:19];st=str(f.get('saved','未確認')).replace('T',' ')[:19]
  info=f'撮影・描画／検査 {author}　 撮影 {dt}　原本保存 {st} JST　 Chromium / WebGL 2・SwiftShader'
  d.text((8,h+2),brand,font=font,fill='#edf2ee');d.text((8,h+int(hh*.49)),info,font=font,fill='#b8cacd')
  b=BytesIO();full.save(b,format='JPEG',quality=90,optimize=True,subsampling=0);put(sub+'/credited/'+p.stem+'.jpg',b.getvalue())
  rows.append({'file':p.name,'created_JST':f.get('jst'),'saved_JST':f.get('saved'),'render_QA':author,'original_sha256':filehash,'viewport':im.size,'status':f.get('stats',{}).get('backend')})
 put(sub+'/manifest.json',dumps(rows));asset(folder/'session.json',sub+'/browser-session.json');return rows
guide='''383系A4｜Phase 1 写真と検証資料
01-viewer と 02-rolls：実3Dビューアーを起動して撮影した原本PNGと下余白だけに撮影情報を入れたJPEGです。画像本体にクレジット文字は重ねていません。WebGL 2のSwiftShader互換描画で、実機GPUやiPhone実機ではありません。カメラ、時間、保存日時、ハッシュは各manifest/sessionを参照してください。
03-references：ライセンス表示を確認した実車写真は比較のみ。原作者、日付、出典、ライセンスを各JSONに収録。模型側の画像に撮影者名を転用していません。A4そのものの写真と同形式他編成の写真は区別しています。
04-owner-studies：A–Eの個別の再現・独立照合結果。文書類の時刻からも実装の履歴と未確認事項を追えます。実写を使うクレジット入り比較画像は各画像の出典・ライセンスに従ってください。
05-tests：全組合せ等の自動検証、PC／モバイル相当の実ブラウザ試験、速度・負荷を含む測定記録。「不具合が絶対にない」との保証ではありません。中間版と最新版は別に記録。環境、対象範囲、例外はレビューレポートと担当記録を併読してください。
06-docs：担当記録、参照、評価、推定、再開手順。転載許諾を確認できない写真・動画・録音は同梱していません。'''
with zipfile.ZipFile(tmp,'w',zipfile.ZIP_DEFLATED,compresslevel=4) as z:
 put('はじめに.txt',guide.encode())
 v=gallery('01-viewer',viewer_folder(qa),'F');r=gallery('02-rolls',roll_folder(qa),'A')
 assert len(v)>=20 and len(r)>=49,(len(v),len(r))
 for p in (roll_folder(qa)).glob('sheet-*.jpg'):asset(p,'02-rolls/contact-sheets/'+p.name)
 asset(roll_folder(qa)/'catalog.json','02-rolls/catalog.json')
 for p in (qa/'f/real-photos').glob('*.json'):
  if p.stem=='records':continue
  rec=rd(p)
  if not rec.get('license_url'):continue
  asset(p,'03-references/licenses/'+p.name);asset(p.with_suffix('.jpg'),'03-references/photos/'+p.with_suffix('.jpg').name)
  asset(qa/'f/refviews-registered'/(p.stem+'.png'),'03-references/registered-model/'+p.stem+'.png')
 for p in (root/'site/compare').glob('*'):asset(p,'03-references/site-comparisons/'+p.name)
 for pat in ['a/comparison-final/*.jpg','a/heads-final/*.png','a/heads-before/front-*.png','a/heads-v3/front-*.png','b/registered-final*/TG-*-comparison.jpg','b/registered-release/TG-*-comparison.jpg','b/registered-release/*-model.png','a/383-A4-Rollsigns-2K.zip','b/glb-seat-shadow-final.json','a/glb-release/*.json','a/glb-release/*.png','b/proof/*.jpg','b/proof/B-underframe-side-atlas.png','b/proof/*atlas*.json','c/shadow-bounds24.json','e/resume-20261224/sequence-hd/media-verification.json','e/resume-20261224/sequence-hd/decoded.json','b/proof/comparisons.json','c/releaseC24/*.jpg','c/releaseC24/*.png','c/C-Interior-QA.pdf','c/photoFit24/real-model-*.jpg','b/motion/B-motion-probe.jpg','b/glb-independent.json','d/d2/final-audit.json','c/photoFitFinal24/real-model-*.jpg','d/d2/plates/*.jpg','e/resume-20261224/soundlab/383-A4-Sound-Spectrum*.png','e/resume-20261224/soundlab/383-A4-Traction-Cycle.m4a','d/d2/matched24/*comparison*jpg','d/d2/*/A7*comparison*jpg','e/resume-20261224/rendered/roll-compare.jpg','e/resume-20261224/tilt-comparison.png','e/resume-20261224/sequence-hd/*mp4','e/resume-20261224/sequence-hd/session.json','e/resume-20261224/controls-ui/*comparison*.jpg','e/resume-20261224/controls-ui/*sheet*.jpg']:
  for p in qa.glob(pat):asset(p,'04-owner-studies/'+str(p.relative_to(qa)))
 alltests=['f/gallery-final','f/refviews-registered','f/desktop-first','f/mobile-fixed','f/extended-ops24','f/entry-links','f/journey24','f/context-restore-validation','f/lifecycle-gl','f/lifecycle-cpu','f/perf-stage-gl','f/perf-stage-cpu','f/perf-release-gl','f/perf-release-cpu','f/cpu-opt24','f/final-smoke','d/d2/light-env-new','d/d2/light-env-original','e/resume-20261224']
 for sub in alltests:
  for p in (qa/sub).glob('*.json'):asset(p,'05-tests/'+str(p.relative_to(qa)))
 for sub in 'a b c'.split():
  for p in (qa/sub).rglob('*.json'):
   if p.stat().st_size<=2000000 and any(w in p.name.lower() for w in ['audit','results','session','validation','geometry','metric','match','check','summary','measurement','catalog']):asset(p,'05-tests/'+str(p.relative_to(qa)))
 if (qa/'f/extras-release/session.json').exists() and len(rd(qa/'f/extras-release/session.json').get('captures',[]))>=6:
  gallery('01-viewer/equipment-open',qa/'f/extras-release','F')
 for p in (root/'docs').glob('*'):
  if p.is_file() and p.suffix in ['.md','.json','.pdf','.csv']:asset(p,'06-docs/'+p.name)
 asset(qa/'f/source-links.json','05-tests/f/source-links.json');asset(qa/'f/final-files.json','05-tests/f/final-files.json');asset(qa/'f/hosted-release/session.json','05-tests/f/hosted-release/session.json');asset(qa/'f/hosted-media/session.json','05-tests/f/hosted-media/session.json');asset(qa/'f/hosted-final/session.json','05-tests/f/hosted-final/session.json');asset(qa/'f/skill-integrity.json','05-tests/f/skill-integrity.json');asset(qa/'f/source-audit.json','05-tests/f/source-audit.json');asset(qa/'f/final-backup.json','05-tests/f/final-backup.json')
 put('index.json',dumps({'created':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat(),'gallery':len(v),'physical_rolls':len(r),'members':sorted(names),'renderer':'Three.js r183.2 WebGL2 / Chromium 158 / SwiftShader, separate Canvas2D-CPU tests'}))
assert zipfile.ZipFile(tmp).testzip() is None;tmp.replace(zout)
print(zout,zout.stat().st_size,len(names))
# A quick public-facing montage comprised only of original 3D output.
tags=[('00-','長野方　クロ383-4'),('01-','名古屋方　クモハ383-4'),('09-','グリーン車'),('07-','台車'),('15-','車いす対応トイレ'),('16-','側面行先幕')]
canvas=Image.new('RGB',(1056,1083),'#f6f4ee');d=ImageDraw.Draw(canvas);d.text((25,12),'383系 しなの｜A4編成',font=fnt(34),fill='#22353c');d.text((26,63),'実際の3D展示から撮影。どちらの先頭車からも車内・機器を観察できます。',font=fnt(19),fill='#405a61')
for i,(tag,label) in enumerate(tags):
 p=next((viewer_folder(qa)).glob(tag+'*.png'));p=qa/'f/extras-release/accessible-open.png' if tag=='15-' and (qa/'f/extras-release/accessible-open.png').is_file() else p;im=Image.open(p).convert('RGB');im.thumbnail((500,280));x=25+i%2*515;y=108+i//2*311;canvas.paste(im,(x+(500-im.width)//2,y));d.text((x,y+277),label,font=fnt(19),fill='#213a45')
d.line((25,1040,1028,1040),fill='#96a49d');d.text((25,1048),'Phase 1 ｜ 制作 A–E／統合・撮影・検証 F ｜ 2026-12-24 JST ｜ Chromium 158・WebGL2 / SwiftShader',font=fnt(16),fill='#47616a')
stamp=rd(viewer_folder(qa)/'session.json')['captures'];d.text((25,1065),f'原本撮影・保存：{stamp[0]["jst"][11:19]}〜{stamp[-1]["saved"][11:19]} JST ／ 画角ごとの原本保存日時は画像ZIPのmanifest参照。',font=fnt(11),fill='#47616a')
canvas.save(out/'383-A4-Preview.jpg',quality=89,optimize=True,subsampling=0)
