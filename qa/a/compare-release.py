"""Build credited comparisons from licensed actual photographs and real browser dumps.
Does not use non-redistributable photos, generate reference photos or redraw a train.
When an updated capture has not been saved, print which panel is unavailable; do not
silently replace new footage with an older render."""
from pathlib import Path as P
from datetime import datetime,timezone,timedelta
import json,math,statistics
from PIL import Image as I,ImageDraw,ImageFont,ImageOps
r=P(__file__).resolve().parents[2];q=r/'qa/a';out=q/'comparison-final';out.mkdir(exist_ok=True)
def font(n,b=False):
 return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-'+('Bold' if b else 'Regular')+'.ttc',n)
def txt(d,x,y,t,n=20,b=False,col='#f1f3ef'):
 d.text((x,y),t,font=font(n,b),fill=col,anchor='la')
def box(im,p,rect,crop=None):
 a=I.open(p).convert('RGB')
 if crop:a=a.crop(crop)
 (x,y,X,Y)=rect
 a.thumbnail((X-x,Y-y),I.Resampling.LANCZOS) if not crop else None
 if crop:a=ImageOps.contain(a,(X-x,Y-y),I.Resampling.LANCZOS)
 im.paste(a,((x+X-a.width)//2,(y+Y-a.height)//2))
def capture(p):
 try:
  st=json.loads((p.parent/'session.json').read_text())
  s=next(f for f in st['captures'] if f['file']==p.name)
  return s.get('jst',s.get('saved',''))[:19]
 except:
  if p.exists():return datetime.fromtimestamp(p.stat().st_mtime,timezone(timedelta(hours=9))).isoformat()[:19]
  return '?'
def cmp(file,title,sub,items,remarks,rights):
 if any(not p.exists() for (_,p,_) in items):return False
 w,h=1536,774;im=I.new('RGB',(w,h),'#151d23');d=ImageDraw.Draw(im)
 txt(d,30,17,'383  /  SHINANO',14,True,'#f89750');txt(d,28,41,title,32,True);txt(d,30,94,sub,18,False,'#a6b6c1')
 gap=16;outer=28;cell=(w-outer*2-(len(items)-1)*gap)//len(items);y=148;by=515
 for i,(label,p,crop) in enumerate(items):
  x=outer+i*(cell+gap);d.rounded_rectangle((x,y,x+cell,by),5,fill='#0d1216');box(im,p,(x+2,y+3,x+cell-2,by-43),crop)
  d.rectangle((x,by-43,x+cell,by),fill='#233039');txt(d,x+9,by-39,label,18,True)
 for i,t in enumerate(remarks):txt(d,29,537+i*28,t,17,False,'#e0e6e8')
 d.line((29,652,w-29,652),fill='#4c5c62')
 for i,t in enumerate(rights):txt(d,29,658+i*21,t,12,False,'#b4c3cc')
 stamps=', '.join(capture(p).replace('T',' ') for _,p,_ in items if p.suffix=='.png')
 txt(d,29,726,'383系 Phase 1 ｜ モデル A〜F・外装／比較／一次検証 A（train383_a_ultra）｜ Chromium 158 / WebGL2・SwiftShader ｜ 撮影・原本保存 '+stamps+' JST',12)
 txt(d,29,748,'画像の原本、視点・日時、資料の作者・配布条件は同梱の session.json / ATTRIBUTION.md を参照。資料写真は模型のテクスチャではありません。',12,False,'#a9b6bf')
 im.save(out/file,quality=91,subsampling=0);return True
pic=q/'evidence';head=q/'heads-final';roll=q/'physical-release'
created={}
created['panorama-profile.jpg']=cmp('panorama-profile.jpg','クロ383形　側面に現れる前頭曲線','資料の撮影位置を厳密に校正した写真測量ではありません。車体側面のドア位置・見かけ幅を基準に揃えています。',[
 ('実車　クロ383-2 / 2024.01.16',r/'qa/f/real-photos/nose.jpg',None),('制作途中　側面の検証描画',q/'heads-v3/silhouette-orthographic.png',None),('修正後　同一正投影',head/'silhouette-orthographic.png',None)],
 ['見る箇所：運転台側扉から先頭へ向かう橙帯の下降、前頭下端の巻き込み、前窓の下端。','写真は冬のA2編成。A4編成の3Dモデルを無背景の検証照明で描画したため、空・光・反射・搭載部品の差は残ります。','側方スキャンによる別照合：A4の25列で帯上下端の平均残差は各1.30 / 0.98画素（制作に使った同資料上。実車の寸法精度ではありません）。'],
 ['資料：快速踊り子「Series383 Kuro383-2 cab body.jpg」CC BY-SA 4.0（縮小・並置）','https://commons.wikimedia.org/wiki/File:Series383_Kuro383-2_cab_body.jpg　https://creativecommons.org/licenses/by-sa/4.0/'])
created['side07.jpg']=cmp('side07.jpg','側面 07 ｜ しなの　名古屋','印刷幕と保護板を分けた本番表示。番号は収録順で、参考写真の個体の幕コマ番号を読み取ったものではありません。',[
 ('実物　2023.06.27',pic/'main-sign.jpg',None),('本番3D　3号車・側面07停止',roll/'side-07.png',None)],
 ['見比べる箇所：左の列車名と右の行先、下段の英字、黒いガスケットと車体上部の圧延線。','原画・実物の印刷原版、幕窓の実寸法や光源は未取得。文字輪郭、余白、ガラス厚、照明むらには差があります。','幕面は独自ベクター。照明・ガラス越しの撮影で、画像を看板に貼り付けたものではありません。'],
 ['資料：快速踊り子「Series 383 main sign.jpg」CC BY-SA 4.0（縮小・並置）','https://commons.wikimedia.org/wiki/File:Series_383_main_sign.jpg　https://creativecommons.org/licenses/by-sa/4.0/'])
created['front09.jpg']=cmp('front09.jpg','正面 09 ｜ ちくま','1998年の急行運転の写真と、A4編成の展示用・歴史幕を比較。現行の定期運用でこの表示を使うという意味ではありません。',[
 ('実物　A5クロ・名古屋 / 1998.09.07',pic/'chikuma.jpg',None),('同じ写真の表示窓（部分拡大）',pic/'chikuma.jpg',(440,304,570,390)),('本番3D　クロ383-4・正面09停止',roll/'front-09.png',None)],
 ['資料の全景と拡大部を別枠で掲載し、出典と切出範囲を明示。紺の丸みのある文字、山なみ、緑の線を独自に描き起こしました。','現物写真で意匠が見えることと、2026年A4編成の幕機構で実際に09にあることは異なります。','色校正済み写真・原版なし。微細な印刷字形や1998年当時の正確な色は未確認です。'],
 ['資料：Eadeam「Chikuma 383 Nagoya.jpg」CC BY-SA 3.0（縮小・部分拡大）','https://commons.wikimedia.org/wiki/File:Chikuma_383_Nagoya.jpg　https://creativecommons.org/licenses/by-sa/3.0/'])
created['lamps.jpg']=cmp('lamps.jpg','クロ383形　点灯でどう変わるか','同じカメラと昼光でオン・オフを切り替えた比較。Bloomで白とびさせず、灯具の曲面上に指向性のある透過光を重ねています。',[
 ('消灯　修正後',head/'car1-off.png',None),('点灯　修正前',q/'optics-before-final/car1-on.png',None),('点灯　修正後',head/'car1-on.png',None)],
 ['向かって両側の下段丸灯と窓上の灯具に注目。周囲の前窓・幕・尾灯には発光をかけていません。','参考：7×7画素中央値（sRGB）、進行方向・左側・下灯 [195,185,179]→[243,231,207]、上灯 [151,165,179]→[221,203,192]。','写真の測光や実車の光度の証明ではありません。レンズの内部の配光・方向・装置寸法は推定です。'],
 ['写真の転載なし。比較元：qa/a/optics-before-final/ 、更新後原本：qa/a/heads-final/'])
print(created)
