"""Cross-check the encoded film *pixels*, not just motion-log numbers.
Vertical texture displacement is estimated between adjacent decoded images from
a fixed central sign window, leaving out housing edges and lower credits.
"""
from pathlib import Path
import subprocess,sys,json,math,datetime
import numpy as np
from PIL import Image,ImageDraw,ImageFont
here=Path(__file__).resolve().parent
def inspect(d,hd):
 fn='383-A4-Roll-Original-720p.mp4' if hd else '383-Roll-Original.mp4';video=d/fn
 meta=json.loads((d/'session.json').read_text())
 if hd:rows=[json.loads(z) for z in (d/'frames.ndjson').read_text().splitlines()]
 else:rows=json.load((d/'motion.json').open())
 fps=meta['film']['fps']
 info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(video)]))['streams'];assert len(info)==1 and info[0]['codec_type']=='video'
 width,height=512,288
 ff=subprocess.Popen(['ffmpeg','-v','error','-i',str(video),'-vf',f'scale={width}:{height}:flags=area','-f','rawvideo','-pix_fmt','gray','-threads','1','-'],stdout=subprocess.PIPE)
 font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
 N=len(rows);poster=Image.new('RGB',(768,3*165+70),'#111c22');dpa=ImageDraw.Draw(poster)
 posters={p:n for n,p in enumerate(sorted(set([0,next((i for i,r in enumerate(rows) if r['phase']=='paused'),N//3),next((i for i,r in enumerate(rows) if r['phase']=='still' and r['position']==22),N//2),next((i for i,r in enumerate(rows) if r['time']=='night' and r['velocity']<-.2),2*N//3),next((i for i,r in enumerate(rows) if r.get('shot')=='front'),N-30),N-1])))}
 out=[];still=[];prev=None;flat=0
 for i,z in enumerate(rows):
  raw=ff.stdout.read(width*height);assert len(raw)==width*height,(i,len(raw))
  gray=np.frombuffer(raw,dtype=np.uint8).reshape(height,width)
  # The mutable sign art has strong horizontal glyph edges; vertical displacement
  # of these edges can be compared across frames even when the artwork differs
  # from the next frame that is just entering the window.
  f=gray.astype(np.float32)/255
  # Use *spatial* high-pass on x (two-sided finite difference, 3px baseline)
  # to remove static large-scale illumination and film tint.
  f=f[:,3:]-f[:,:-3];ts=z.get('shot','side')
  if prev is not None and ts==rows[i-1].get('shot','side') and z['time']==rows[i-1]['time']:
   dp=z['position']-rows[i-1]['position']
   if ts=='side':xa,xb,ya,yb=round(width*.27),round(width*.73),round(height*.438),round(height*.565)
   else:xa,xb,ya,yb=round(width*.34),round(width*.66),round(height*.46),round(height*.55)
   P=prev[ya:yb,xa:xb];pn=np.sum(P*P)
   if abs(dp)<1e-9:
    sg=(f[ya:yb,xa:xb]-P);still.append(float(np.sqrt(np.mean(sg*sg))))
   elif abs(dp)>=.018 and pn>P.size*.0008:
    best=-2;dyp=0
    for dy in range(-21,22):
     Q=f[ya+dy:yb+dy,xa:xb];qn=np.sum(Q*Q)
     cc=float(np.sum(Q*P)/np.sqrt(max(float(qn*pn),1e-12)))
     if cc>best:best,dyp=cc,dy
    out.append([ts,dp,dyp,best,i])
   else:flat+=1
  prev=f
  if i in posters:
   j=posters[i];im=Image.fromarray(gray).convert('RGB');im.thumbnail((374,124),Image.Resampling.LANCZOS)
   x=j%2*384+(384-im.width)//2;y=j//2*165
   poster.paste(im,(x,y));dpa.text((j%2*384+10,y+128),f"{i/fps:05.2f}s  {ts}  {z['number']:02d}→{z['target']:02d}  {z['phase']}",font=ImageFont.truetype(font,15),fill='#dbe5dc')
 assert not ff.stdout.read(1);ff.stdout.close();assert ff.wait()==0
 good=[r for r in out if r[3]>.75 and r[2]!=0]
 def sample(sign,kind):
  q=[r for r in good if r[1]*sign>0 and (kind=='all' or r[0]==kind)]
  return {'frames':len(q),'directionMatched':sum(r[1]*r[2]<0 for r in q),'medianSignedShiftAt512px':float(np.median([r[2] for r in q])) if q else None,
  'medianCorrelation':round(float(np.median([r[3] for r in q])),4) if q else None}
 groups={k+'+' :sample(1,k) for k in ['side','front','all']};groups['side-']=sample(-1,'side')
 report={'author':'/root/train383_e_ultra','file':fn,'resolution':[info[0]['width'],info[0]['height']],'streams':len(info),'frames':len(rows),'checkedDecoderFrames':len(rows),'playbackSeconds':float(info[0]['duration']),'fps':fps,'capturedJST':[meta['film'].get('wallStartJST',meta['film'].get('renderStartJST')),meta['film'].get('wallEndJST',meta['film'].get('renderEndJST'))],'motionEvidence':groups,'excludedLowTextureOrVerySlowFrames':flat,'scoredPairs':len(out),'highConfidencePairs':len(good),'stationaryPairs':len(still),'meanStationaryEdgeRMSE':float(np.mean(still)) if still else None,'method':'original label-free film decoded at 512x288; max normalized cross-correlation on horizontal-texture gradients over +/-21 image rows; score>0.75 and nonzero shift selected for direction comparison. Cropped/blank/low-texture or too-small motions may produce no observation. Not a test of real A4 up/down correspondence or the nominal browser frame rate.'}
 (d/'decoded.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 dpa.text((12,495),'383 Phase 1 / camera & pixel verification E (train383_e_ultra) / Render: Chromium 158, SwiftShader',font=ImageFont.truetype(font,13),fill='#cad6d9')
 dpa.text((12,520),'Decoded grayscale probe, not the artwork color reference / '+str(report['capturedJST'][0]),font=ImageFont.truetype(font,13),fill='#a2b3ba')
 poster.save(d/'decoded-probe.jpg',quality=92)
 assert abs(len(rows)/fps-report['playbackSeconds'])<.002
 assert groups['side+']['frames']>=20 and groups['side-']['frames']>=5,groups
 assert groups['side+']['directionMatched']/groups['side+']['frames']>.9,groups
 assert groups['side-']['directionMatched']/groups['side-']['frames']>.85,groups
 return report
for target in sys.argv[1:] or ['sequence']:
 r=inspect(here/target,target=='sequence-hd');print(json.dumps(r,ensure_ascii=False,indent=2))
