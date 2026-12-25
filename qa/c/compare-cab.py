"""Produce a credited side-by-side sheet from the separately provided CC BY-SA photograph.
No original photograph or aerial material is loaded in the simulator."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
from datetime import datetime
import json,sys
here=Path(__file__).resolve().parent
batch=here/(sys.argv[1] if len(sys.argv)>1 else 'photoFit24')
lic=json.loads((here.parent/'f/real-photos/cab.json').read_text());rec=next(r for r in json.loads((batch/'results.json').read_text())['tests'] if r['id']=='cabRegistered')
photo=Image.open(here.parent/'f/real-photos/cab.jpg').convert('RGB');model=Image.open(batch/(rec['name']+'.png')).convert('RGB')
a=json.loads((here/'fit-cab-results.json').read_text())['fit'][0]
old=json.loads((here/'fit-cab-v1.json').read_text())['fit'][0]
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc';strong='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
def f(size,bold=False):return ImageFont.truetype(strong if bold else font,size,index=0)
for annotated in (False,True):
 art=Image.new('RGB',(1952,974),'#171d24');d=ImageDraw.Draw(art)
 d.text((18,6),'383系｜パノラマ先頭車・運転台の写真照合',font=f(31,True),fill='#f4f4ed')
 d.text((18,63),'① 実車写真　2023年7月11日／編成番号未確認',font=f(20),fill='#f2c873')
 d.text((990,63),'② Phase 1・A4編成モデル　照合用カメラ／昼',font=f(20),fill='#79dad3')
 for i,img in enumerate((photo,model)):
  if img.size!=(960,720):img=img.resize((960,720),Image.Resampling.LANCZOS)
  x=12 if i==0 else 980;y=102;art.paste(img,(x,y))
  if annotated:
   for j,pt in enumerate(a['points']):
    px,py=pt['predictedPixel' if i else 'actualPixel'];X,Y=round(x+px),round(y+py);col='#82f5ed' if i else '#ffdc77'
    d.ellipse((X-4,Y-4,X+4,Y+4),fill='#172838',outline=col,width=2)
    d.text((X+6,Y-13),str(j+1),font=f(12,True),fill=col,stroke_width=2,stroke_fill='#18212b')
 d.text((18,830),'写真：快速踊り子「Series 383 Cab」／CC BY-SA 4.0　　https://commons.wikimedia.org/wiki/File:Series_383_Cab.jpg　　https://creativecommons.org/licenses/by-sa/4.0/',font=f(16),fill='#dad8c9')
 d.text((18,862),'写真の変更：掲載寸法の調整'+('・照合点と番号を追加' if annotated else 'のみ')+'。右画像は実写ではありません。室内：C／外装：A／足回り：B／光環境：D／撮影・照合：C（train383_c_ultra）／統合：F。',font=f(16),fill='#cecfd1')
 d.text((18,892),f"CG収録 {rec['captured']}　原本保存 {rec['saved']}　Three.js r183・Chromium 158 WebGL2 SwiftShader・960×720・標準画質",font=f(16),fill='#a9b8c2')
 d.text((18,925),f"13点の二次元位置合わせ　RMS {old['rmsPx']:.1f} → {a['rmsPx']:.1f} px／中央値 {a['medianPx']:.1f} px。単眼・仮想カメラの当てはめであり、実測寸法の保証ではありません。",font=f(17),fill='#90d5cf')
 art.save(batch/('real-model-landmarks.jpg' if annotated else 'real-model-comparison.jpg'),quality=93,subsampling=0)
