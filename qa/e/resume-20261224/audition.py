"""Create actual A4 exhibit audio deliverables, with traceable chapter edits.
Episodes are genuine renderer/stage output. No purchased sound, background music,
third-party recordings, notes or photographic/movie source data are involved."""
from pathlib import Path as P
from tempfile import TemporaryDirectory
from datetime import datetime,timezone,timedelta
import json,base64,io,wave,sys,hashlib,subprocess,math
import numpy as np
root=P(__file__).resolve().parent
sys.path.insert(0,str(root.parents[1]/'f'));import rig
rig.QA=root
out=root/'soundlab'; out.mkdir(exist_ok=True)
rate=48000
def now():return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def writeWave(file,a):
 with wave.open(str(file),'wb') as f:f.setparams((2,2,rate,len(a),'NONE','raw'));f.writeframes(a.astype('<i2').tobytes())
def encode(src,target,marks,title,metaDir):
 def esc(t):return str(t).replace('\\','\\\\').replace('=','\\=').replace('#','\\#').replace(';','\\;').replace('\n',' ')
 meta=metaDir/'metadata.txt'
 text=';FFMETADATA1\ntitle='+esc(title)+'\nartist=383系車両実験・制作E\nalbum=JR東海383系 A4｜展示用合成効果音\ncomment=実装したWeb Audioから生成。実車録音ではありません。\n'
 for z in marks:text+=f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(z['start']*1000)}\nEND={round(z['end']*1000)}\ntitle={esc(z['label'])}\n"
 meta.write_text(text,encoding='utf8')
 subprocess.run(['ffmpeg','-y','-v','error','-i',str(src),'-f','ffmetadata','-i',str(meta),'-map','0:a','-map_metadata','1','-map_chapters','1','-c:a','aac','-b:a','192k','-movflags','+faststart',str(target)],check=True)
 streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_chapters','-show_streams','-show_format','-of','json',str(target)]))
 a=next(x for x in streams['streams'] if x['codec_type']=='audio')
 assert a['codec_name']=='aac' and a['channels']==2 and a['sample_rate']=='48000'
 assert [r['tags']['title'] for r in streams['chapters']]==[z['label'] for z in marks]
 pcm=subprocess.check_output(['ffmpeg','-v','error','-i',str(target),'-map','0:a','-f','f32le','-acodec','pcm_f32le','-'])
 rr=np.frombuffer(pcm,dtype='<f4').reshape((-1,2))
 assert len(rr)>=math.floor(marks[-1]['end']*rate)-2 and np.isfinite(rr).all() and max(abs(rr.max()),abs(rr.min()))<1
 return {'file':target.name,'sha256':sha(target),'bytes':target.stat().st_size,'seconds':float(a['duration']),'decodedPeak':float(np.max(np.abs(rr))),
         'decodedRms':float(np.sqrt(np.mean(rr.astype(float)**2))),'channels':2,'rate':48000,'codec':'AAC-LC','chapters':marks}
data={};manifest={'createdBy':'/root/train383_e_ultra','subject':'383 A4 Phase 1 / original machine effect render only (no music; not an actual field recording)',
 'startJST':now(),'takes':{},'files':[]}
with rig.Bench('soundlab',width=640,height=360,dpr=1,live=False) as b:
 b.meta.update(render='train383_e_ultra',qa='train383_e_ultra')
 p=b.page
 # Use a JS function on the real app page, where the real meshes and window
 # anchors have loaded. No duplicate copies of simulation/audio implementation.
 fn='('+ (root/'audition.mjs').read_text().split('async function take',1)[1]
 fn='(async function take'+fn[1:]+')'
 for k in ['run','modes','doors','reel','pan','horn']:
  log=p.evaluate(fn,k);assert log['activeAfterDispose']==0
  raw=bytearray()
  for begin in range(0,log['byteLength'],720896):
   chunk=p.evaluate("""([a,n])=>{const bytes=new Uint8Array(__ePCM.buffer,a,n),s=[];
    for(let j=0;j<n;j+=8192)s.push(String.fromCharCode(...bytes.subarray(j,j+8192)));return btoa(s.join(''));}""",[begin,min(log['byteLength']-begin,720896)])
   raw.extend(base64.b64decode(chunk))
  assert len(raw)==log['byteLength'];log['pcmSha256']=hashlib.sha256(raw).hexdigest()
  data[k]=np.frombuffer(raw,dtype='<i2').reshape(-1,2).copy()
  manifest['takes'][k]=log
  print(k,log['seconds'],round(max(log['peak']),4),log['events'],flush=True)
 b.check('No module, Javascript or page resource errors',not b.meta['errors'] and not b.meta['missing'] and not b.meta['failed'])
 manifest['chromium']=b.browser.version;manifest['renderEnvironment']='actual local exhibition / authored model anchors / OfflineAudioContext; deterministic 120 Hz physics / 60 Hz control / stereo 48000 Hz, not real A4 recording, speaker response or real-time performance'
with TemporaryDirectory(prefix='383-E-Audio-') as tmp:
 tmp=P(tmp)
 # Fixed-level sequential listening guide. Each excerpt tapers only its
 # boundary (35 and 75 ms). No change of speed or pitch, no dynamics processing,
 # no normalisation between chapters, no overlay or speech.
 clips=[('run',.20,4.50,'01　停車：ブレーキ緩解'),('run',5.0,19.0,'02　2号車：力行・GTO模擬音の変化'),('modes',.1,10.65,'03　72 km/h：力行 → 惰行 → 制動'),('reel',.1,9.85,'04　側面幕：巻取り／途中停止／逆送り'),('doors',.1,8.45,'05　乗降扉：開 → 閉'),('pan',.1,10.05,'06　パンタグラフ：下降 → 上昇'),('horn',.1,2.40,'07　長野方：警笛')]
 pieces=[];marks=[];pos=0;ins=.28
 for k,lo,hi,label in clips:
  a=data[k][round(lo*rate):round(hi*rate)].astype(np.float64);g=np.ones(len(a))
  n=int(.035*rate);g[:n]=np.linspace(0,1,n);n=int(.075*rate);g[-n:]=np.linspace(1,0,n)
  a=np.rint(a*g[:,None]).astype(np.int16)
  start=pos/rate;pieces.append(a);pos+=len(a)
  if k!=clips[-1][0]:pieces.append(np.zeros((round(ins*rate),2),dtype=np.int16));pos+=round(ins*rate)
  marks.append({'start':start,'end':pos/rate,'label':label,'take':k,'sourceRangeSec':[lo,hi]})
 collage=np.concatenate(pieces);writeWave(tmp/'exhibit.wav',collage)
 manifest['files'].append(encode(tmp/'exhibit.wav',out/'383-A4-SoundLab.m4a',marks,'383系A4｜機器音を聴き比べる（展示用合成音）',tmp))
 a=data['run'].copy();n=round(rate*.085)
 a[-n:]=np.rint(a[-n:].astype(float)*np.linspace(1,0,n)[:,None]).astype(np.int16)
 writeWave(tmp/'cycle.wav',a);st=[(0,'停車／緩解'),(4.5,'力行：0 → 90 km/h'),(47.5,'惰行：90 → 88 km/h'),(51.75,'制動：88 → 0 km/h'),(79.5,'停車')]
 m=[{'start':q[0],'end':st[i+1][0] if i+1<len(st) else len(a)/rate,'label':q[1]} for i,q in enumerate(st)]
 manifest['files'].append(encode(tmp/'cycle.wav',out/'383-A4-Traction-Cycle.m4a',m,'383系A4｜80秒走行実験・2号車外（展示用合成音）',tmp))
manifest['savedJST']=now()
(out/'soundlab.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
lines=['# 383系A4｜機器音を聴き比べる','', '公開録音の切り出しではありません。サイト自身のWeb Audioによる立体機器効果音です。383系実車との音色・音圧・スイッチング条件の完全一致は未検証。音楽や案内放送は入っていません。','', '## 試聴用チャプター', '','時刻 | そのとき聴けるもの','--- | ---']
for z in marks:
 n=round(z['start']);lines.append(f"{n//60}:{n%60:02d} | {z['label']}")
lines+=['','試聴用と走行実験通し版は別ファイル。試聴用は同じゲインの各実験から抜粋し、各カット端に短いフェードと無音を加えた。速度変更・個別音量補正・他の音の重畳はしていない。通し版は走行デモ（80秒）と前後の待ち時間を含む82秒。音量は端末側で調節してください。','','## 使用した制作物','', '車体・方向幕の実際の座標 A、台車・集電装置 B、実験制御・動的音響／収録・検証 E、鑑賞環境の統合 F。各音は実車操作方法の再現ではなく試験展示の操作に同期する。A4実車の録音・実測周波数とは区別する。保存時刻・出力ハッシュ・操作時間・描画条件はsoundlab.json。']
(out/'LISTEN-JA.md').write_text('\n'.join(lines)+'\n')
print([(z['file'],z['seconds'],z['bytes'],z['decodedPeak']) for z in manifest['files']],flush=True)
