"""Rebuild the four-page, vector-type interior evidence appendix; runs entirely offline.
No restricted reference image is redistributed. The single reused cab photo is CC BY-SA 4.0."""
from pathlib import Path
from io import BytesIO
from collections import Counter
import json,math,statistics as st
import fitz
from fontTools.ttLib import TTFont
from fontTools import subset
from PIL import Image
here=Path(__file__).resolve().parent; project=here.parents[1]; photos=here.parent/'f/real-photos'
def read(p):return json.loads(p.read_text())
W,H=842,595
C={'bg':'#f7f6ef','card':'#ebeae1','ink':'#182723','muted':'#43594f','mint':'#176e66','dim':'#b4c5b8','accent':'#be5524','light':'#ffffff','rule':'#cfcec1','brown':'#8b6855'}
def c(col):
 s=C.get(col,col).lstrip('#'); return tuple(int(s[i:i+2],16)/255 for i in (0,2,4))
doc=fitz.open()
ops=[];pageN=0; chars=set()
def add(k,*args):ops.append((k,*args))
def rect(x,y,w,h,col,stroke=None):add('rect',(x,y,x+w,y+h),col,stroke)
def line(x,y,X,Y,col='rule',ww=.7):add('line',(x,y),(X,Y),col,ww)
def tx(x,y,s,sz=11,col='ink',weight=False):
 s=str(s);chars.update(s);add('text',(x,y),s,sz,col,weight)
def photo(p,x,y,w,h):
 add('image',p,(x,y,x+w,y+h));rect(x,y,w,h,None,'rule')
def link(x,y,w,h,url):add('link',(x,y,x+w,y+h),url)
def badge(x,y,n,med=True):
 add('round',(x,y),6.7,'mint' if med else 'accent');tx(x-4.6 if n>=10 else x-2.5,y+3.1,n,6.8,'light',True)
def title(pg,chap,sub):
 global pageN
 pageN=pg;add('page');rect(0,0,W,H,'bg')
 tx(29,29,'SERIES 383  /  A4',11,'mint',True);line(160,25,745,25,'rule')
 tx(757,29,'PHASE 1',10,'muted',True)
 tx(28,69,chap,28,'ink',True);tx(30,93,sub,11,'muted')
def footer(i,l):
 line(30,556,812,556);tx(30,571,l,8,'muted')
 tx(30,585,'C 内装検証補遺　／　2026.12.24　　車内設計・検証・編集：C（train383_c_ultra）',8,'muted');tx(769,584,f'{i:02} / 04',8,'mint',True)
rel=here/'releaseC24'; relinfo=read(rel/'results.json'); shots={s['name']:s for s in relinfo['tests']};frozen=read(here/'finalC24/results.json'); prior={s['name']:s for s in frozen['tests']}
def cap(ref,s,name):
 return f"収録 {s['captured'][11:19]}　原本 {s['saved'][11:19]} JST　／　{name}"
T=read(here/'fit-cab-results.json')['fit'];old=read(here/'fit-cab-v1.json')['fit'][0];cb=read(photos/'cab.json')
title(1,'運転台を写真と突き合わせる','クロ383形のパノラマ先頭車。実車写真にカメラを合わせて、中央計器・側卓・運転席の相対位置を照合した。')
x0,x1=30,426; y=124; iw,ih=386,289.5
tx(x0,115,'01  ／  実車　2023年7月11日',10,'accent',True);tx(x1,115,'02  ／  A4編成・クロ383-4　Three.js r183',10,'mint',True)
photo(photos/'cab.jpg',x0,y,iw,ih);photo(rel/'1_cabRegistered.png',x1,y,iw,ih)
for j,a in enumerate(T[0]['points']):
 if j+1 not in [1,3,6,9,12]:continue
 for isModel,xx,key in [(False,x0,'actualPixel'),(True,x1,'predictedPixel')]:
  p=a[key];badge(xx+p[0]*iw/960,y+p[1]*ih/720,j+1,isModel)
tx(30,435,'13点のRMS誤差',11,'muted',True);tx(30,471,'34.1 → 12.2 px',29,'ink',True)
tx(30,492,'画像サイズ 960 × 720　／　最終中央値 9.6 px',10,'muted')
tx(305,435,'この数値で言えること',11,'mint',True)
tx(305,455,'正面の白い丸計器と右の側卓が同じ画面に収まる位置へ改修。',11)
tx(305,474,'計算に使わず照合した点：運転席右端 26.3 px、画面部 12.1 px、側方計器 19.7 px。',10)
tx(305,493,'単眼の見かけの距離であり、実物の寸法精度・A4個体の配線や計器銘板を保証しない。',10)
tx(30,520,'写真：快速踊り子「Series 383 Cab」　／　CC BY-SA 4.0　　縮尺調整・番号を追記。この比較図も CC BY-SA 4.0。',9,'mint')
link(30,505,459,21,cb['source']);link(510,505,295,21,'https://creativecommons.org/licenses/by-sa/4.0/')
tx(30,540,cap(rel,shots['1_cabRegistered'],'照明・環境：D／外装：A／台車：B／比較撮影：C　　Chromium 158 ・ SwiftShader WebGL2 ・ 標準'),8.1,'muted')
footer(1,'図の番号は同じ特徴点を指す。全13点の座標・推定条件は qa/c/fit-cab-results.json に収録。')

title(2,'回転する座席が通路に入らないか','外板の位置だけでなく、車内側の座面・肘・背面・踏み板が回転するときの通路・壁・隣の列との余裕を確認した。')
before=read(here/'sweep24-before.json');after=read(here/'sweep24-results.json')
for n,(xx,g) in enumerate([(31,'グリーン車'),(427,'普通車')]):
 rect(xx,117,384,239,'light','rule')
 tx(xx+12,142,g,16,'ink',True);tx(xx+12,163,'中心通路から最も張り出した座席までの片側距離',9,'muted')
 gx,gy,gw,gh=xx+46,185,316,128
 for v in [.10,.15,.20,.25,.3]:
  yy=gy+gh-(v-.09)*gh/.23
  line(gx,yy,gx+gw,yy,'rule',.45);tx(gx-31,yy+3,f'{v:.2f}',8,'muted')
 for a in [0,.25,.50,.75,1]:
  ex=gx+gw*a;line(ex,gy,ex,gy+gh,'rule',.35);tx(ex-7,gy+gh+16,str(round(a*100))+'%',8,'muted')
 Y=gy+gh-(.19-.09)*gh/.23;line(gx,Y,gx+gw,Y,'ink',.8)
 for obj,col in [(before,'accent'),(after,'mint')]:
  case=obj['cars'][n]['cases'][:129]
  seq=[(gx+p['r']*gw,gy+gh-(p['aisleHalf']-.09)*gh/.23) for p in case]
  for p,q in zip(seq,seq[1:]):line(*p,*q,col,1.7)
 tx(xx+12,347,'橙：旧／緑：新／黒線：0.19 m　　横軸＝編成の回転指令の進捗',9,'muted')
for x,v,l,s in [(32,'294 姿勢','壁と通路の検査','2車種 × 147姿勢'),(293,'5 → 0 件','隣の列との干渉候補','664組合せ。38 mmの区画で検査'),(560,'0.192 m','改修後の最小通路半幅','グリーン車・片側。普通車は0.210 m')]:
 tx(x,404,v,27,'ink',True);tx(x,427,l,12,'mint',True);tx(x,447,s,9.4,'muted')
tx(31,475,'最初の修正は壁を貫いた。',13,'ink',True)
tx(31,495,'横移動量を一律に減らすと、グリーン車の仮想の内壁に最大3.3 mm入り込んだ。回転角に応じて移動量を変え、最小離隔を5.0 mmに戻した。',10)
tx(31,514,'2号車の固定1人席と次列が背中合わせになると、天板を両側で開くとぶつかる。競合する時だけ背面卓を収納し、肘内テーブルは残した。',10)
tx(31,536,'上図は模型内の実頂点と変換行列から取得。実車の座席の制御則、バリアフリー基準、連続全姿勢の認証を表すものではない。',9.3,'muted')
footer(2,'採用条件／検査値は qa/c/sweep24*.json、qa/c/pair-gap24*.json に収録。最小値は検査した姿勢だけの記録。')

title(3,'デッキ・個室の構造差','同じ形の通路を6両に複製せず、現地写真に写る固定設備と、乗客が移動できる範囲を分けて作った。')
ex=[(30,116,rel/'2_crewHall.png','2号車　旧販売準備室前','丸みのあるカウンター・二つの暖色灯。向かい側の旧電話部分には電話機を新造していない。',shots['2_crewHall']),
 (426,116,rel/'3_urinal_wc-1.png','3号車　独立した小用室','凹んだ陶器、洗浄管、小さな手洗いを別々に造形。洋式・和式の大便所とは別の戸。',shots['3_urinal_wc-1'])]
for x,yy,src,l,body,info in ex:
 photo(src,x,yy,386,238);tx(x,380,l,16,'ink',True)
 tx(x,402,body[:29],10);tx(x,418,body[29:],10);tx(x,442,cap(rel,info,'室内：C／外装：A／機器：B／光環境：D'),8,'muted')
line(30,462,812,462);tx(30,489,'個室の戸も、通れる幅ができるまで入れない。',16,'mint',True)
tx(30,514,'1・3・5号車の3室について、歩行者半径3種類と開度6種類を往復で確認。計54ケースで閉扉時の遮断と開扉時の通過を判定した。',10)
tx(30,535,'参照：抜け蔵「383系」2026年4月撮影とされる資料。取材編成はA4と特定していない。販売準備室の非公開部分や実寸・塗色は未確認。',9.3,'muted')
link(30,520,790,21,'https://nukezo.sakura.ne.jp/2026/05/15/383/')
footer(3,'元写真をテクスチャに使用していない。比較参照の写真番号：383_55 / 58 / 59 / 76。　CG：標準画質・ソフトウェアWebGL2。')

title(4,'何を確認し、何を残したか','試験を通ったことと、実車と一致したことは別として記録する。')
note=[('01','車内座席','1号車から 44・59・64・68・60・60席、計355席。2号車には固定扱いの単独席。','2026年12月のA4の全座席を実地計数したわけではない。席幅・形・モケットの色や織りは近似。'),
 ('02','乗客の操作','独立した2種類の足受け。グリーン車は両面の半回転、普通車は板を踏み下げる機構。','模型の普通車43.5°、グリーン車180°は展示パラメータ。実車の角速度、ばね定数、全席の改修状況は未実測。'),
 ('03','歩行・接続','6両の両方向の通路、客室扉・貫通戸、洋式・和式、小用室の出入りをモデル内で検査。','乗客・車椅子の人体計測、球面鏡や蛇口の水の動きは未検証。車端運用・運転取扱を教える構成ではない。'),
 ('04','形状と表示','1号車の運転台は実写照合。6号車では先頭車外板からはみ出した卓の角を修正し、Aが独立再検査。','6号車には同一画角の資料が少ない。スイッチの正しい銘板、卓の内部、配線の細部は未確認。'),
 ('05','描画負荷','1号車・同視点の席行LODで469,797→379,217三角形（約19.3%減）。118→126描画命令。','Chromium・SwiftShaderの読み戻し試験であり、実機GPUやiPhoneの安定60fps・正確な高速化率を保証しない。'),
 ('06','眺望','6号車ではデッキを介して前方を見る。座席の向きを名古屋側へ変えると、足元や頭カバーの見え方も変わる。','展示線の景観は現地駅構内ではない。複層ガラス反射、窓の色・運転台裏や各置き場の寸法は未測定。')]
for j,(num,l,p,q) in enumerate(note):
 y=115+j*65
 if j%2==0:rect(30,y,782,60,'card')
 tx(40,y+23,num,10,'accent',True);tx(68,y+22,l,12,'ink',True)
 tx(192,y+23,p,9.6,'ink');tx(192,y+43,q,8.6,'muted')
tx(30,529,'技術台帳、実行コマンド、部位別自己評価と全不足事項は docs/C-20261224.md。車両全体の責任者はF、ここでの評価は内装担当Cの技術記録。',9,'muted')
footer(4,'車内：C ／ 相互検証：A（外板干渉）・D（前窓）・E（足受け）・F（全体サイトとPC／タッチ相当）。　　　　以上')

# Embedded vector type, JP font index (not a PDF viewer substitute); preserve CFF glyph IDs.
faces={}
for bold,k in [(False,'Regular'),(True,'Bold')]:
 fp=Path('/usr/share/fonts/opentype/noto')/f'NotoSansCJK-{k}.ttc';fnt=TTFont(str(fp),fontNumber=0)
 opt=subset.Options(retain_gids=True);opt.layout_features=[];sub=subset.Subsetter(options=opt);sub.populate(text=''.join(chars));sub.subset(fnt)
 buf=BytesIO();fnt.save(buf);faces[bold]=buf.getvalue()
images={}
# Raster originals retain their aspect ratio and are not used as simulator textures.
for op in ops:
 k,*a=op
 if k=='page':
  pg=doc.new_page(width=W,height=H)
  for b in [False,True]:pg.insert_font(fontname='JB' if b else 'JR',fontbuffer=faces[b])
 elif k=='rect':
  r,fill,st=a;pg.draw_rect(r,color=c(st) if st else None,fill=c(fill) if fill else None,width=.55 if st else 0)
 elif k=='line':
  p,q,col,w=a;pg.draw_line(p,q,color=c(col),width=w)
 elif k=='text':
  o,s,sz,col,b=a;pg.insert_text(o,s,fontname='JB' if b else 'JR',fontsize=sz,color=c(col))
 elif k=='round':
  xy,rad,col=a;pg.draw_circle(xy,rad,color=c('light'),fill=c(col),width=.65)
 elif k=='link':
  r,url=a;pg.insert_link({'kind':fitz.LINK_URI,'uri':url,'from':fitz.Rect(r)})
 elif k=='image':
  f,r=a;R=fitz.Rect(r);pg.draw_rect(R,color=None,fill=c('card'),width=0)
  if f not in images:
   im=Image.open(f).convert('RGB');b=BytesIO();im.save(b,format='JPEG',quality=91,subsampling=0);images[f]=b.getvalue()
  pg.insert_image(R,stream=images[f],keep_proportion=True)
doc.set_metadata({'title':'383系 A4編成 Phase 1｜内装検証補遺','author':'C / train383_c_ultra','subject':'写真照合・形状・歩行・描画負荷の検証と限界'})
out=project/'docs/C-Interior-QA.pdf';doc.save(out,garbage=4,deflate=True);doc.close()
print(out,out.stat().st_size)
