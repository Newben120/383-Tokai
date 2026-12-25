"""Analyze the *submitted AAC output* of the app. Not measured VVVF spectra."""
from pathlib import Path as P
from datetime import datetime,timezone,timedelta
from PIL import Image, ImageDraw, ImageFont
import numpy as np,json,subprocess,hashlib
r=P(__file__).resolve().parent;d=r/'soundlab';fn=d/'383-A4-Traction-Cycle.m4a'
meta=json.loads((d/'soundlab.json').read_text())
data=subprocess.check_output(['ffmpeg','-v','error','-i',str(fn),'-map','0:a','-f','f32le','-ac','2','-ar','48000','-'])
st=np.frombuffer(data,dtype='<f4').reshape(-1,2);rate=48000
trace=json.loads(subprocess.check_output(['node',str(r/'cycle_trace.mjs')]))
speed=np.array([z[:2] for z in trace]);assert max(speed[:,1])>=89.99
N=4096;hop=1200;freq=np.fft.rfftfreq(N,1/rate);win=np.hanning(N)
# Calculate in bounded batches: no multi-hundred MB spectrogram scratch stack.
power=[]
for off in range(0,len(st)-N+1,hop):
 y=np.fft.rfft(st[off:off+N].astype(float)*win[...,None],axis=0)
 power.append(np.mean(y.real*y.real+y.imag*y.imag,axis=1))
power=np.array(power,dtype=np.float32)
W,H=1416,858;ix,rx,sy,ey=115,1330,374,706
targetF=np.geomspace(8000,65,ey-sy);jj=np.searchsorted(freq,targetF).clip(1,len(freq)-1)
frac=(targetF-freq[jj-1])/(freq[jj]-freq[jj-1]);p=((1-frac)*power[:,jj-1]+frac*power[:,jj]).T
db=10*np.log10(np.maximum(p,1e-20)/p.max());lo=-53
val=np.clip((db-lo)/(-lo),0,1)
# Perceptually ordered low-luminance indigo → teal → pale saffron.
lut=np.array([[8,17,35],[32,35,69],[62,70,116],[45,132,149],[83,181,171],[182,219,155],[255,218,118],[255,251,218]])
level=val*(len(lut)-1);base=np.minimum(level.astype(int),len(lut)-2)
rgb=lut[base]*(1-(level-base))[...,None]+lut[base+1]*(level-base)[...,None]
heat=Image.fromarray(np.uint8(rgb)).resize((rx-ix,ey-sy),Image.Resampling.BILINEAR)
bg='#0d1b27';paper='#f2eee2';grey='#97aeb8';orange='#f5a65a';line='#31464e'
im=Image.new('RGB',(W,H),bg);g=ImageDraw.Draw(im)
path='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
def ft(n):return ImageFont.truetype(path,n)
def txt(x,y,s,n=20,c=paper,anchor='la'):g.text((x,y),s,font=ft(n),fill=c,anchor=anchor)
def X(t):return ix+(rx-ix)*t/82
def Y(f):return sy+(ey-sy)*np.log(8000/f)/np.log(8000/65)
g.rounded_rectangle((42,31,50,134),radius=4,fill=orange)
txt(70,26,'383  /  SOUND LAB',19,orange);txt(69,51,'走行実験の音を、見る。',43);txt(71,112,'A4編成  2号車の車外 ｜ 80 秒の展示デモを前後の停車を含めて収録',22,grey)
txt(rx,55,'PHASE 1',21,orange,'ra');txt(rx,91,'Web Audio・合成音',18,grey,'ra')
for t0,t1,lab,col in [(0,4.5,'停車','#657887'),(4.5,47.5,'力行','#e69c5a'),(47.5,51.75,'惰行','#94bfb7'),(51.75,79.5,'制動','#79a6d7'),(79.5,82,'','#657887')]:
 g.rounded_rectangle((X(t0)+1,171,X(t1)-1,202),4,fill=col)
 if lab:txt((X(t0)+X(t1))/2,187,lab,18,'#12232d','mm')
ay,by=226,315
for sp in [0,45,90]:
 y=by-(by-ay)*sp/95;g.line((ix,y,rx,y),fill=line);txt(ix-15,y,f'{sp}',15,grey,'rm')
txt(ix-14,214,'km/h',14,grey,'rm')
g.line([(X(t),by-(by-ay)*v/95) for t,v in speed.tolist()],fill=orange,width=3)
txt(ix,329,'周波数の分布',20);txt(rx,333,'明るい帯：この録音内で強い周波数 ｜ 対数目盛',16,grey,'ra')
im.paste(heat,(ix,sy))
for hz in [80,160,315,630,1250,2500,5000,8000]:
 y=Y(hz);g.line((ix-6,y,ix,y),fill=grey);txt(ix-14,y,('%gk'%(hz/1000) if hz>=1000 else str(hz)),15,grey,'rm')
for t in [0,10,20,30,40,50,60,70,80]:
 x=X(t);g.line((x,ey,x,ey+6),fill=grey);txt(x,ey+11,str(t),17,grey,'ma')
txt(rx+10,ey+12,'秒',17,grey)
txt(45,ey+46,'Hz',17,grey);txt(ix,ey+54,'聴きどころ',18,orange);txt(ix+119,ey+52,'同じ機器で、速度が上がると成分が移り、惰行にすると帯が薄くなります。',20)
txt(ix,ey+92,'左右チャンネルの平均パワー。48 kHz／4096点Hann窓を25 ms間隔で解析。色は最大値基準の0〜−53 dB。',16,grey)
txt(ix,ey+118,'実車の録音・音圧・GTOの実測スペクトルではありません。速度線は音を生成した実験モデルから取得しています。',16,grey)
im.save(d/'383-A4-Sound-Spectrum-Original.png',optimize=True)
stamp=datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
cap=Image.new('RGB',(W,H+78),bg);cap.paste(im);dr=ImageDraw.Draw(cap);dr.line((45,H+4,rx,H+4),fill=line)
dr.text((50,H+11),'JR東海383系 A4・Phase 1 ｜ 音響・実験・解析と検証 E（train383_e_ultra）　車体 A　機器 B　統合 F',font=ft(17),fill=grey)
dr.text((50,H+42),f'実験音源の生成 {meta["startJST"]} ｜ 原本作成・保存 {stamp} ｜ Chromium OfflineAudioContext → 48kHz AACを再デコード',font=ft(15),fill=grey)
cap.save(d/'383-A4-Sound-Spectrum.png',optimize=True)
(d/'spectrum.json').write_text(json.dumps({'author':'/root/train383_e_ultra','at':stamp,'source':fn.name,'sourceSHA256':hashlib.sha256(fn.read_bytes()).hexdigest(),'decodedSamples':len(st),'fft':N,'hopSamples':hop,'channels':2,'fBoundsHz':[65,8000],'colorRangeDbRelative':[-53,0],'columns':len(power),'modelTelemetryPoints':len(trace),'originalDimensions':[W,H],'creditedDimensions':list(cap.size),'notRealVehicleAudio':True},ensure_ascii=False,indent=2))
print('Spectrum saved',cap.size,len(st),len(power),flush=True)
