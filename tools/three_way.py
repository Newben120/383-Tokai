"""Photo / hand-over model / current model, all through the same recovered camera.
three_way.py PHOTO_DIR OLD1 NEW1 OLD6 NEW6 OUT   (renders come from qa/phase21/R/overlay.mjs)
Photos keep their own licence; the credit line is burnt into every sheet."""
import json,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
D,O1,N1,O6,N6,OUT=map(Path,sys.argv[1:7]);OUT.mkdir(parents=True,exist_ok=True)
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',s)
J=[  # sheet, car, camera, photo number, crop in the 1920-wide frame, what to look at
 ('nagano-quarter',1,'a5',34,(860,330,1860,1110),'長野方 斜め（写真はA5編成）'),
 ('nagano-near',1,'a9',30,(0,60,1700,1440),'長野方 近接（写真はA9編成）'),
 ('nagano-front',1,'h9',16,(800,420,1420,1050),'長野方 ほぼ正面・望遠（写真はA9編成）'),
 ('nagano-side',1,'s2',74,(190,150,1500,1280),'長野方 真横（写真はA2編成）'),
 ('nagano-long',1,'s7',47,(80,470,900,1110),'長野方 側面から（写真はA7編成）'),
 ('nagoya-quarter',6,'a6',39,(90,320,890,1120),'名古屋方 斜め（写真はA6編成）'),
 ('nagoya-front',6,'a101',17,(1080,500,1520,1060),'名古屋方 正面・望遠（写真はA101編成）'),
 ('nagoya-near',6,'a205',44,(40,150,1100,1120),'名古屋方 近接（写真はA205編成）'),
 ('nagoya-tele',6,'a7',26,(1050,400,1890,1440),'名古屋方 望遠（写真はA7編成）')]
cat=json.loads((D/'catalog.json').read_text());cat=cat if isinstance(cat,list) else list(cat.values());rows=[]
for name,no,cam,n,box,title in J:
    r=cat[n];flat=D.parent/f'u1-{cam}.png'     # lens distortion already removed for car 1
    photo=Image.open(flat if no==1 and flat.exists() else D/'img'/f'{n:02d}.jpg').convert('RGB').crop(box);w,h=photo.size
    W=720;H=round(W*h/w);ims=[photo.resize((W,H),Image.LANCZOS)]
    for q in ((O1,N1) if no==1 else (O6,N6)):
        q=Image.open(q/f'{cam}.png').convert('RGB')
        ims.append((q.crop(box) if no==1 else q).resize((W,H),Image.LANCZOS))   # car 6 renders are already cropped
    s=Image.new('RGB',(W*3+16,H+92),(18,24,31));d=ImageDraw.Draw(s)
    for i,(im,t) in enumerate(zip(ims,('実車写真','改善前（引き継ぎ時のモデル）','Phase 2.1（現在）'))):
        s.paste(im,(i*(W+8),46));d.text((i*(W+8)+10,11),t,font=F(24),fill='white')
    lic=r['license'];credit=f"{title}　写真：{r['author']}「{r['title'][5:]}」{lic}／切り抜き・縮小　比較図は同じ条件（{lic}）"if lic!='CC0' else f"{title}　写真：{r['author']}「{r['title'][5:]}」CC0／切り抜き・縮小"
    d.text((10,H+58),credit[:150],font=F(19),fill=(190,205,215));f=OUT/f'{name}.webp';s.save(f,quality=88,method=5)
    rows.append({'file':f.name,'car':no,'title':title,'photo':r['title'],'author':r['author'],'date':r['date'],'license':lic,'page':r['page']});print(f.name,s.size,[i.size for i in ims][0])
(OUT/'credits.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1))
