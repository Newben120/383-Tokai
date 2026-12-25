"""Editorial sheets; every image is a real browser capture unless explicitly credited as a train photograph.
No crop/annotation is written over the raw source; identifiable D comparisons retain their own directory.
"""
from PIL import Image,ImageDraw,ImageFont,ImageOps
from pathlib import Path
from datetime import datetime,timezone,timedelta
import json,statistics,hashlib
q=Path(__file__).resolve().parent;d=q/'d2';out=d/'plates';out.mkdir(exist_ok=True);J=timezone(timedelta(hours=9)); W=1600
def dt(p):return datetime.fromtimestamp(p.stat().st_mtime,J).strftime('%Y-%m-%d %H:%M:%S JST')
def f(s,b=False):return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-'+('Bold' if b else 'Regular')+'.ttc',s,index=0)
navy='#122735';mid='#315567';orange='#ef7415';paper='#f8f8f4';line='#ced5d0';gray='#576870'
def sheet(h,no,sl,title,caption):
 im=Image.new('RGB',(W,h),paper);g=ImageDraw.Draw(im);g.rectangle((0,0,W,11),fill=orange);g.text((41,32),'SERIES 383  /  A4',font=f(23,True),fill=navy);g.text((288,34),'車両を観察するための独立した展示線',font=f(17),fill=gray)
 g.text((W-44,33),f'PHASE 1   /   GRAPHICS   /   {no:02d}',font=f(19,True),fill=mid,anchor='ra');g.text((41,79),title,font=f(47,True),fill=navy);g.text((43,149),caption,font=f(21),fill=gray)
 return im,g
def panel(im,g,p,box,label,sub,fit=False):
 x,y,w,h=box;src=Image.open(p).convert('RGB');can=ImageOps.fit(src,(w,h)) if fit else ImageOps.contain(src,(w,h));g.rectangle((x,y,x+w-1,y+h-1),fill=navy);im.paste(can,(x+(w-can.width)//2,y+(h-can.height)//2));g.text((x,y+h+8),label,font=f(26,True),fill=navy);g.text((x,y+h+52),sub,font=f(17),fill=gray)
def footer(g,h,ln1,ln2):
 g.line((42,h-104,W-42,h-104),fill=line,width=2);g.text((42,h-90),ln1,font=f(17),fill=mid);g.text((42,h-55),ln2,font=f(16),fill=gray)
def save(im,name):im.save(out/name,quality=91,optimize=True,subsampling=0)
def enc(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def p1():
 p=d/'glass-pair';data=json.loads((p/'record.json').read_text());src=d/'license/maeda-A7-20260205.jpg';snap=p/'a7-day-new.png';prev=p/'a7-day-previous.png'
 if not snap.is_file() or not prev.is_file():return
 h=1110;im,g=sheet(h,1,'','展望窓の反射を実車写真と比べる','同じ383系でも、季節・編成・線形・照明は違う。形を合わせたうえで、昼の前面ガラスを検証した。')
 panel(im,g,src,(42,207,747,498),'01　実車：A7編成','2026年2月5日 09:53、篠ノ井線。撮影：MaedaAkihiko（CC0 1.0）')
 panel(im,g,snap,(810,207,747,498),'02　シミュレーター：A4編成','A4・夏の展示線／昼。ガラス単独比較のため車体は灯具改良前で固定。')
 pos=[src,prev,snap];names=['実車写真','修正前','修正後'];med=[data['referenceRGB']]+[r['rgbMedian'] for r in data['tests'] if r['view']=='a7' and r['time']=='day'];y=823
 for i,(k,n,pix) in enumerate(zip(pos,names,med)):
  x=42+i*320;rr=Image.open(k).convert('RGB').crop((668,260,778,322)).resize((160,90),Image.Resampling.LANCZOS);im.paste(rr,(x,y));g.text((x+171,y+3),n,font=f(19,True),fill=navy);g.text((x+171,y+42),' / '.join(str(int(v)) for v in pix),font=f(14),fill=gray)
 g.text((1010,y-2),'前面ガラス内の同一画像領域',font=f(23,True),fill=navy);g.text((1010,y+35),'下の数値は画素中央値（sRGB、8 bit）。',font=f(17),fill=gray);g.text((1010,y+66),'実車の反射率・透過率の測定値ではない。',font=f(17),fill=gray)
 g.text((42,947),'カメラは灯具と連結部等10点で合わせた。展示線の架線柱は消していない。撮影条件が異なるため、一致率を品質点に換算しない。',font=f(19),fill=mid)
 t=next(r['capturedJST'] for r in data['tests'] if r.get('filename')==snap.name)
 footer(g,h,'モデル制作：A（車体）/ B（機器）/ C（室内）/ D（材質・環境）/ E（状態）　　撮影・版面・部品検証：Agent D / train383_d_ultra　　全体検証：Agent F',f'対象：383 Phase 1　｜　描画：Three.js r183・Chromium / SwiftShader WebGL2、960×640　｜　撮影：{t}　原本保存：{dt(snap)}')
 save(im,'01-real-reference-and-glass.jpg')
def p2():
 h=1045;im,g=sheet(h,2,'','同じ展示線を、少ない三角形で描く','車両なし・同一カメラで景観側の負荷だけを分離。各条件は1回のウォームアップ後に4枚を同期描画した。')
 times=['day','morning','evening','night','overcast'];titles=['昼','朝','夕方','夜','曇天'];pdirs=[d/'light-env-original',d/'light-env-new'];sets=[json.loads((r/'record.json').read_text()) for r in pdirs]
 for lineNo,(r,data) in enumerate(zip(pdirs,sets)):
  y=270+lineNo*287;g.text((42,y-60),['復旧版｜軽量','今回版｜軽量'][lineNo],font=f(29,True),fill=navy)
  for i,(t,ja,rec) in enumerate(zip(times,titles,data['conditions'][:5])):
   box=(42+i*307,y);p=r/f'{i}-{t}-low.png';im.paste(Image.open(p).convert('RGB').resize((291,164),Image.Resampling.LANCZOS),box);g.text((box[0],y+174),f'{ja}   /   {statistics.median(rec["frames"][1:]):.0f} ms',font=f(19,True),fill=mid)
 po=sets[0]['conditions'];pn=sets[1]['conditions'];a=statistics.median(i for x in po[:5] for i in x['frames'][1:]);b=statistics.median(i for x in pn[:5] for i in x['frames'][1:]);g.text((42,804),f'描画した三角形　{po[0]["tri"]:,} → {pn[0]["tri"]:,}　　｜　　計20枚の中央値　{a:.1f} → {b:.1f} ms',font=f(29,True),fill=navy)
 g.text((42,860),'320×180 / DPR1。車両込みのFPS・実機GPU・iPhoneの性能を表さない。並列作業中で実行時間は変動する。',font=f(19),fill=gray)
 footer(g,h,'対象：383 Phase 1　｜　制作・撮影・比較：Agent D / train383_d_ultra　｜　全体検証：Agent F',f'環境：Chromium・SwiftShader WebGL2の景観単体。原本：qa/d/d2/light-env-*/　｜　開始：{sets[1]["dateJST"]}　最終原本保存：{dt(pdirs[-1]/"6-day-low.png")}')
 save(im,'02-five-skies-lightweight-comparison.jpg')
def p3():
 r=d/'contact24';c=d/'CPUCurve3';a=r/'01-head-night-low-1.png';b=r/'02-head-night-low-0.png';u=r/'00-rail-day-low-1.png';v=c/'00-aerial-day-low-1.png';h=1160
 im,g=sheet(h,3,'','CPU互換でも、光は線路に届く','前照灯の操作結果を、白い点灯面だけでなくレール・まくらぎ・バラストの既存頂点へ反映。')
 panel(im,g,a,(42,198,747,292),'01　前照灯：点灯','長野方を見る。点灯中の地面から反射する暖色の近似。')
 panel(im,g,b,(810,198,747,292),'02　前照灯：消灯','同じ位置・画角・夜。近傍の線路は環境光だけを受ける。')
 panel(im,g,u,(42,614,747,293),'03　軌道の近接視点','影を浮いた半透明面にせず、道床・枕木自体の色へ記録。')
 panel(im,g,v,(810,614,747,293),'04　A4編成・曲線試験','R300m／カント105mmの実験設定。実在の地点を示したものではない。')
 footer(g,h,'モデル制作：A・B・C　｜　軌道・影・照明：D　｜　車両状態：E　｜　CPU描画実装・全体検証：F　｜　撮影・比較：Agent D / train383_d_ultra',f'対象：383 Phase 1　｜　Chromium＋Canvas2DによるCPU三角形描画、実機GPUではない　｜　撮影・原本保存：{dt(a)} ～ {dt(b)}。各原本時刻はrender.json。')
 save(im,'03-headlights-and-cant-cpu.jpg')
if __name__=='__main__':
 for k in (p1,p2,p3):
  try:k()
  except (FileNotFoundError,StopIteration,IndexError):pass
 index={p.name:{'sha256':enc(p),'bytes':p.stat().st_size,'writtenJST':dt(p)} for p in sorted(out.glob('*.jpg'))};(out/'index.json').write_text(json.dumps(index,indent=2,ensure_ascii=False))
