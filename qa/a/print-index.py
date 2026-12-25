"""Actual exported procedural art contact sheets. Keep raw prints untouched."""
from physical import ROOT,fonts
from PIL import Image, ImageDraw, ImageOps
from pathlib import Path as P
import math,json
a=ROOT/'qa/a';O=a/'comparison-final';doc=json.loads((a/'print-library/manifest.json').read_text());Q={'実物資料確認済み':('実物図案','#2d7456'),'複数資料による推定':('参考推定','#866f35'),'資料不足':('資料不足','#a25831'),'収録内容未確認':('記載なし','#617078')}
for kind,heading in [('front','正面種別幕 ｜ 19コマ'),('side','側面行先幕 ｜ 30コマ')]:
 rows=[q for q in doc['frames'] if q['key'].startswith(kind)];ncols=4 if kind=='front' else 5
 width=1640;margin=40;gap=12;cell=(width-margin*2-(ncols-1)*gap)//ncols;hcell=math.ceil(cell/(2.5 if kind=='front' else 20/7))+52;top=156;bottom=134;H=top+math.ceil(len(rows)/ncols)*(hcell+gap)+bottom;im=Image.new('RGB',(width,H),'#132029');d=ImageDraw.Draw(im)
 d.text((margin,18),'383  /  方向幕資料',font=fonts(19),fill='#edaa6b');d.text((margin,47),heading,font=fonts(39),fill='#f3f3ed');d.text((margin,110),'車両実験用に描き起こした印刷原画。記載なしは白幕・未使用の証明ではありません。実物図案も、A4編成のコマ番号とは別に確認しています。',font=fonts(18),fill='#a5b9bd')
 for i,q in enumerate(rows):
  cx=margin+(i%ncols)*(cell+gap);cy=top+(i//ncols)*(hcell+gap);img=Image.open(a/'print-library'/q['file']).convert('RGB');img.thumbnail((cell-12,hcell-50),Image.Resampling.LANCZOS)
  d.rounded_rectangle((cx,cy,cx+cell,cy+hcell),radius=8,fill='#22313a');im.paste(img,(cx+(cell-img.width)//2,cy+5));label,color=Q[q['status']]
  d.text((cx+8,cy+hcell-35),f"{i+1:02}   {q['name']}",fill='#f2efe9',font=fonts(17))
  if len(q['name'])<13:
   ww=d.textlength(label,font=fonts(12));xx=cx+cell-ww-18
   d.rounded_rectangle((xx-5,cy+hcell-33,cx+cell-6,cy+hcell-7),5,fill=color);d.text((xx,cy+hcell-29),label,fill='white',font=fonts(12))
 y=H-109;d.line((margin,y-8,width-margin,y-8),fill='#43545c');d.text((margin,y+2),'383系 Phase 1 ｜ 原画・確認：A（train383_a_ultra） ｜ 2K原画からの縮小 ｜ Canvas2D / Chromium 158 ｜ 2026-12-24 16:54 JST',font=fonts(17),fill='#d3dede')
 d.text((margin,y+47),'これは車内の実写でもシミュレーター画面でもありません。照明・ガラスを含む3Dの表示写真は physical-release/ に49コマすべて保存。',font=fonts(17),fill='#9cabb1')
 im.save(O/f'roll-index-{kind}.jpg',quality=92,subsampling=0)
 print(kind,im.size)
