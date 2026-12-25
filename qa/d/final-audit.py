"""D evidence index and non-invasive bylines; raw images retained intact."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
from datetime import datetime,timezone,timedelta
import hashlib,statistics,json,os,math
w=Path(__file__).resolve().parents[2];d=w/'qa/d/d2';j=timezone(timedelta(hours=9));by='/root/train383_d_ultra';now=lambda:datetime.now(j).isoformat(timespec='seconds')
def dt(p):return datetime.fromtimestamp(p.stat().st_mtime,j).isoformat(timespec='seconds')
def load(f):
 try:return json.loads(f.read_text())
 except (FileNotFoundError,json.decoder.JSONDecodeError):return {}
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
facts={'phase':'383 Phase 1','by':by,'authorModelRequested':'GPT-6.3 Astra Persistent → fallback GPT-6.2 Astra Ultra on all six. Runtime acceptance recorded by parent; no independent backend telemetry in D.','checked':now(),'assets':{},'evidence':{},'comparisons':{},'captures':[]}
for p in sorted((w/'site/d').glob('*')):
 if p.is_file():
  x={'bytes':p.stat().st_size,'sha256':sha(p)}
  if p.suffix in ['.webp','.png']:
   im=Image.open(p);x.update(pixels=im.size,mode=im.mode);im.verify()
  facts['assets'][p.name]=x
facts['totalAssetBytes']=sum(v['bytes'] for v in facts['assets'].values())
for key in ['geometry','soft-geometry','lamp-unit','adaptation','a7-registration','cabin-field','ibl-bake','sky-bake']:
 p=d/(key+'.json')
 if p.is_file():facts['evidence'][key]={'file':str(p.relative_to(w)),'sha256':sha(p)}
mark=d/'annotated';mark.mkdir(exist_ok=True);fonts={}
def font(sz):
 if sz not in fonts:fonts[sz]=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',sz,index=0)
 return fonts[sz]
def annotate(p,shot,saved,mode,scope):
 if not p.is_file():return
 dest=mark/p.parent.name/(p.stem+'.jpg');dest.parent.mkdir(exist_ok=True)
 if not dest.exists() or p.stat().st_mtime>dest.stat().st_mtime:
  im=Image.open(p).convert('RGB');width,height=im.size
  # Narrow viewport originals retain their native size. The labelled public copy
  # has a min width to keep small print legible, without changing aspect ratio.
  ow=max(680,width);ph=round(ow*height/width);body=im.resize((ow,ph),Image.Resampling.LANCZOS) if ow!=width else im
  s=max(14,min(24,round(ow*.019)));lh=int(s*1.62);out=Image.new('RGB',(ow,ph+lh*4+14),'#142833');out.paste(body,(0,0));b=ImageDraw.Draw(out);b.line((0,ph,ow,ph),fill='#f0781b',width=2)
  rows=['383 Phase 1 ｜ '+scope+' ｜ '+mode,'制作：'+('D（展示線・環境）' if scope=='展示線単体' else 'A 外装・B 機器・C 室内・D 光学と環境・E 状態'),'撮影／個別検証：Agent D / train383_d_ultra　　全体統合：Agent F（個別検証と区別）',f'撮影：{shot}　　原本保存：{saved}']
  for i,t in enumerate(rows):
   sz=s
   while b.textlength(t,font=font(sz))>ow-24 and sz>10:sz-=1
   b.text((11,ph+5+i*lh),t,font=font(sz),fill='#f1f2e9' if i<3 else '#c2d3d9')
  out.save(dest,quality=86,subsampling=0,optimize=True)
 return {'raw':str(p.relative_to(w)),'labelled':str(dest.relative_to(w)),'shot':shot,'saved':saved,'environment':mode,'producer':scope,'renderQA':by}
# In-process and integrated captures: include pilots transparently, as checkpoint evidence
# rather than claiming they are all the final vehicle build.
for folder in sorted(d.iterdir()):
 if not folder.is_dir() or folder in [mark,d/'plates',d/'license']:continue
 r=load(folder/'render.json')
 if r and r.get('tests'):
  soft='CPU' in str(r.get('environment',{}).get('vendor',''));env='Canvas2D・CPU互換' if soft else 'WebGL2・SwiftShader'
  for v in r['tests']:
   p=folder/v['file'];x=annotate(p,v.get('shot') or '未確認',v.get('saved') or dt(p),env,'A4検証モデル')
   if x:facts['captures'].append(x)
 if folder.name.startswith('light-env-'):
  r=load(folder/'record.json')
  if not r:continue
  for i,c in enumerate(r['conditions']):
   p=folder/f"{i}-{c['time']}-{c['quality']}.png"
   if p.is_file():facts['captures'].append(annotate(p,'個別時刻未記録',dt(p),'WebGL2・SwiftShader','展示線単体'))
 elif folder.name=='glass-pair':
  r=load(folder/'record.json')
  for t in r.get('tests',[]):
   p=folder/t['filename'];facts['captures'].append(annotate(p,t['capturedJST'],dt(p),'WebGL2・SwiftShader','A4検証モデル'))
 elif folder.name in ['train-final','train-recovery']:
  r=load(folder/'report.json')
  for i,t in enumerate(r.get('states',[])):
   view,tm,q,part=t['input'];p=folder/f'{i}-{view}-{tm}-{q}.png'
   if p.is_file():facts['captures'].append(annotate(p,t['capturedJST'],dt(p),'WebGL2・SwiftShader','展示線単体' if part=='envOnly' else 'A4検証モデル'))
def perf():
 src=[load(d/n/'record.json') for n in ['light-env-original','light-env-new']];ins=[x.get('conditions',[])[:5] for x in src]
 if not all(len(c)==5 for c in ins):return {}
 return {'scene':'D’s display track only, not whole-train FPS. Same 320x180 / Chromium SwiftShader / 5 times x 4 synchronous draws per option. Concurrent jobs uncontrolled. Original and new days/boxes identical.', 'medianMs':[statistics.median(z for c in v for z in c['frames'][1:]) for v in ins], 'trianglesDay':[r[0]['tri'] for r in ins], 'drawCallsDay':[r[0]['draw'] for r in ins], 'glErrors':[r['errors'] for r in src],'successfulConditionsInclQualityRoundtrip':[sum(x['gl']==0 for x in r['conditions']) for r in src]}
facts['comparisons']['environment']=perf()
rp=load(d/'glass-pair/record.json');facts['comparisons']['frontPly']={'region':'x:[668,778),y:[260,322) on 960x640. Not a calibrated reflectance measurement. Photo and exhibit differ in date, season, actual formation and lighting.','referenceRGB':rp.get('referenceRGB'),'captures':[{k:v[k] for k in ['time','new','rgbMedian','triangles','gl']} for v in rp.get('tests',[]) if v['view']=='a7']}
r=load(d/'contact24/render.json');facts['comparisons']['headlight']={'revision':'D2 final receiving surfaces','source':str(d.relative_to(w))+'/contact24/','captures':[v['file'] for v in r.get('tests',[])]}
m=load(d/'lamp-unit.json');facts['comparisons']['receivers']=[{k:v[k] for k in ['kind','fullStateSamples','occlusionSamples','sceneClean']} for v in m.get('backends',[])]
a=load(d/'train-recovery/report.json');b=load(d/'train-final/report.json')
facts['comparisons']['wholeTrain']={'comparableNonDModules':bool(a and b and a.get('sameNonDSourceHashes')==b.get('sameNonDSourceHashes')),'conditions':[{'variant':x,'scenes':[{'input':v['input'],'medianMs':v['median'],'draw':v['draw'],'triangles':v['triangles'],'gl':v['gl']} for v in o.get('states',[])]} for x,o in [('recovery',a),('current',b)]],'warning':'Do not equate elapsed software-renderer readback times with physical-GPU or iPhone FPS; exposure, occlusion/quality and car LOD recorded by test harness.'}
(d/'final-audit.json').write_text(json.dumps(facts,indent=2,ensure_ascii=False))
print('Updated',len(facts['assets']),'assets,',len(facts['captures']),'labelled raw-image pairs.',flush=True)
