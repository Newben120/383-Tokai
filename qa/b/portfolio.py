"""Original B-only matched-camera comparisons and a short measurement index.
No third-party photograph is included here; see registered-release for the
separate, attribution-licensed physical truck comparisons."""
from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
import json,datetime,math
import numpy as np
here=Path(__file__).resolve().parent;out=here/'proof';out.mkdir(exist_ok=True)
font=next((p for p in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'] if Path(p).exists()))
def F(n):return ImageFont.truetype(font,n,index=0)
jp='CJK' in font;bg='#182321';iv='#e6eee6';mut='#a4b7ad';gold='#e4c779'
fields=[('02-east-LOD0','モハ383-4 右側床下','A4 RH equipment / car 2'),('02-trucks-LOD0','動力台車と柔剛支持部','Motor truck and journal'),('03-roof-LOD0','車上冷房装置の側面・上面','Cooling unit: side & crown'),('02-roofPlan-LOD0','屋根俯瞰・中央保守蓋と端の吸気口','Roof plan: access covers & grilles'),('02-motor-LOD0','台車内の主電動機・駆動装置','Traction motor inside powered bogie')]
panels=[];tests=[]
for stem,ja,en in fields:
 folder='visual-before' if (here/'visual-before'/(stem+'.png')).exists() else 'visual-before-supplement'
 end='visual-final-roof' if ('roof' in stem and (here/'visual-final-roof'/(stem+'.png')).exists()) else 'visual-final'
 fi=here/folder/(stem+'.png');fa=here/end/(stem+'.png'); 
 if not fi.exists() or not fa.exists():continue
 a,b=[Image.open(p).convert('RGB') for p in (fi,fa)]
 m=[]
 for sub in (folder,end):
  j=json.loads((here/sub/'render.json').read_text())
  m.append(next(v for v in j['captures'] if v['frame']==stem))
 panel=Image.new('RGB',(1320,430),bg);d=ImageDraw.Draw(panel)
 d.text((19,8),ja if jp else en,font=F(24),fill=iv)
 d.text((948,12),'383  /  A4  /  MECHANICAL STUDY',font=F(17),fill=gold)
 for i,(im,tag,v) in enumerate(zip([a,b],['復旧元 v3','今回の改修版'] if jp else ['RECOVERY v3','REVISED'],m)):
  x=14+i*654;thumb=im.resize((638,292),Image.Resampling.LANCZOS);panel.paste(thumb,(x,61))
  d.text((x,36),tag,font=F(17),fill=mut)
  t=f'{v["captured"]}  |  {v["calls"]} draws / {v["triangles"]:,} triangles'
  d.text((x,356),t,font=F(14),fill=mut)
 d.text((16,386),('Phase 1・旧版と同一視点／照明、B機械モジュールのみ。Sites全景や実車写真ではありません。' if jp else 'Same camera and light; mechanical fixture only, not the final environment or a real photograph.'),font=F(15),fill=iv)
 d.text((16,408),('制作・撮影・検証：B / train383_b_ultra（既存形状を継承）｜Chromium / WebGL2 / SwiftShader｜元のPNGを別途保存' if jp else 'Scene/revision/render & QA: B / train383_b_ultra, inherited B source. Chromium WebGL2 / SwiftShader. Raw PNGs preserved.'),font=F(13),fill=mut)
 panel.save(out/(stem+'-comparison.jpg'),quality=88);panels.append(panel)
 tests.append(dict(view=stem,before=fi.relative_to(here).as_posix(),after=fa.relative_to(here).as_posix(),proof=(stem+'-comparison.jpg'),capture=m))
if panels:
 board=Image.new('RGB',(924,len(panels)*301),bg)
 for i,im in enumerate(panels):board.paste(im.resize((924,301),Image.Resampling.LANCZOS),(0,301*i))
 board.save(out/'B-mechanical-changes.jpg',quality=87)
precision=[]
for a in (here/'precision-float').glob('*.png'):
 b=here/'precision-packed'/a.name
 if not b.exists():continue
 u,v=[np.array(Image.open(i).convert('RGB'),dtype=np.int16) for i in (a,b)];d=np.abs(u-v)
 precision.append(dict(view=a.name,meanRGBLevels=float(np.mean(d)),maxDifference=int(d.max()),fractionOfPixelsAnyChannelDifferenceOver3=float((d.max(axis=2)>3).mean())))
(out/'comparisons.json').write_text(json.dumps(dict(capturedComparisons=tests,packing=precision,metrics='Pixel differences quantify the combined bevel/cap/ORM optimization, not realism.',author='B / train383_b_ultra'),ensure_ascii=False,indent=2))
