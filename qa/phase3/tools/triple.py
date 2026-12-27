"""「実車／変更前／変更後」を1枚に並べる。 python3 -I triple.py BEFORE_DIR AFTER_DIR OUT_DIR
写真は site/compare のCC BY-SAの縮小版だけを使い、作者とライセンスを図の中に書く。モデルの画像は gallery.mjs の compare-*.png。"""
import json,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[3];B,A,O=map(Path,sys.argv[1:4]);O.mkdir(parents=True,exist_ok=True)
F=lambda n:ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',n)
M={e['id']:e for e in json.loads((R/'site/compare/manifest.json').read_text())};W=800
for k in ('green','regular','back','cab','wc'):
    e=M[k];a=e['actual'];ims=[Image.open(R/f'site/compare/{k}-photo.webp'),Image.open(B/f'compare-{k}.png'),Image.open(A/f'compare-{k}.png')]
    ims=[i.convert('RGB').resize((W,round(W*i.height/i.width)),Image.LANCZOS) for i in ims];H=max(i.height for i in ims)
    S=Image.new('RGB',(W*3+16,H+96),'#f4f3ee');d=ImageDraw.Draw(S);d.text((6,8),f'{e["label"]}　{e["subjects"]}',fill='#222',font=F(22))
    for n,(i,t) in enumerate(zip(ims,('実車','変更前（Phase 2.5）','変更後（Phase 3）'))):x=n*(W+8);d.text((x+6,40),t,fill='#a4420f',font=F(18));S.paste(i,(x,64))
    d.text((6,H+70),f'写真：{a["author"]}、{a["photo_date"]}、{a["license"]}、{a["source"]}（縮小）。モデルは写真から求めた撮影位置と画角。',fill='#444',font=F(15))
    S.save(O/f'compare-{k}.webp',quality=84,method=5);print(k,S.size)
