"""Draw an original analytical plate from equipment coordinates (no third-party pixels)."""
from pathlib import Path
import sys,json,subprocess,datetime
from PIL import Image,ImageFont,ImageDraw
r=Path(__file__).resolve().parents[2];o=r/'qa/b/proof';fpath='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc';fb='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
font=lambda size,b=False:ImageFont.truetype(fb if b else fpath,size,index=0)
ink='#152429'; muted='#425e65'; line='#cdd5d4'; warm='#f7f5ef'; accents={'B':'#a6b5b1','V':'#287b80','S':'#518f91','H':'#4585aa','H2':'#4585aa','F':'#57859b','L':'#677caa','W':'#978763','W2':'#978763','P':'#a87a53','P2':'#a87a53','T':'#8f7760','T2':'#8f7760','D':'#c7c6bb'}
dat=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {FORMATION} from './site/spec.js';import {inventory} from './site/b/under.js';console.log(JSON.stringify(FORMATION.map(c=>({no:c.no,name:c.name,bogies:c.bogies,length:c.length,sides:inventory(c.no)}))))"""],cwd=r))
W,H=1500,1035;img=Image.new('RGB',(W,H),warm);d=ImageDraw.Draw(img)
def txt(x,y,s,n=18,c=ink,b=False):d.text((x,y),s,font=font(n,b),fill=c,stroke_width=0)
def coord(x):return round(790+x*52)
x0,x1=coord(-11.2),coord(11.2)
d.rectangle((0,0,W,123),fill=ink);txt(45,14,'383    |    MECHANICAL FIELD NOTES',18,'#bdd4cb',True);txt(44,40,'A4編成　床下機器配置の比較',43,'#f8faf4',True);txt(977,68,'PHASE 1　 /　 SERIES 383  —  A4',19,'#e9eee4',True)
txt(44,140,'左は名古屋方、右は長野方。両側の写真を同じ車体座標に合わせた比較図。色は見えている面の形による分類で、機器銘板の同定ではありません。',16)
for x in range(-10,12,2):
 xx=coord(x);d.line((xx,185,xx,848),fill='#e3e7dd',width=1);txt(xx-15,163,('%+d'%x if x else '0')+' m',14,muted)
txt(31,167,'車両中心=0',14,muted)
rows=[203+106*j for j in range(6)]
for car,y in zip(dat,rows):
 txt(41,y+6,f"{car['no']:02}",32,muted,True);txt(40,y+51,car['name'],18,ink,True)
 for fi,items in enumerate(car['sides']):
  yy=y+fi*39
  ls=-car['length']/2;le=-ls
  d.line((coord(ls),yy+20,coord(le),yy+20),fill='#c4c9c3',width=2)
  txt(143,yy+7,['西 −Z','東 +Z'][fi],13,muted,True)
  for bog in car['bogies']:
   for dx in [-1.125,1.125]:
    xx=coord(bog+dx);rad=8;d.ellipse((xx-rad,yy+13-rad,xx+rad,yy+13+rad),outline='#6f827f',width=1)
   d.line((coord(bog-1.15),yy+8,coord(bog+1.15),yy+8),fill='#89968f',width=1)
  for label,x,w in items:
   l,rr=coord(x-w*.5),coord(x+w*.5);cl=accents[label]
   if fi==0 and car['no'] in (2,4,6) and abs(x)<1.5 and label in ['V','B']:cl=accents['V']
   d.rounded_rectangle((l,yy+5,max(l+1,rr-1),yy+26),radius=2,fill=cl,outline='#546167',width=1)
   if rr-l>35:txt(l+4,yy+7,label,12,'#fff',True)
  if fi==1:txt(1398,yy+6,str(len(items))+' 区画',13,muted)
 d.line((40,y+88,1454,y+88),fill=line,width=1)
txt(44,852,'見方',19,ink,True)
spec=[('B','箱／点検蓋'),('V','連続する制御箱の蓋'),('H','熱交換器状の格子'),('F','フィン／小開口'),('L','多段の格子'),('W','傾斜・タンク状'),('P','配管付きユニット'),('D','小開口・空隙')]
for i,(k,n) in enumerate(spec):
 xx=125+(i%4)*330;yy=850+(i//4)*32;d.rectangle((xx,yy+7,xx+19,yy+21),fill=accents[k]);txt(xx+27,yy+2,f'{k}   {n}',15)
txt(42,926,'東側63区画の端点は2025-09-13のA4長編成写真から採寸。西側は2025-05-10資料を基礎に整理。幅・端形・奥行は営業車の実測値ではありません。',15)
txt(42,951,'資料：mikanmike「383系 A4編成 長編成サイドビュー」/12588・/13074。モハ383-4制御箱は2014年の「でんたく」写真でも確認。元写真は使用していません。',14,muted)
d.rectangle((0,H-50,W,H),fill=ink);txt(42,H-39,'図面制作・機器モデル・照合：B / train383_b_ultra　　2026-12-24 JST　　Three.js r183・車体ローカル座標（m）',15,'#f2f4ef')
img.save(o/'B-underframe-side-atlas.png',optimize=True)
(o/'B-underframe-side-atlas.json').write_text(json.dumps({'author':'B / train383_b_ultra','method':'Original chart from B source state; not a service or measured vehicle drawing. Both sides displayed in +X orientation. Rows mean face groups, not machine count.','data':dat},ensure_ascii=False,indent=2))
