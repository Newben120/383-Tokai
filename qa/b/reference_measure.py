"""Independent image landmarks and intensity patches, beyond the three camera-fit points.
Needs original unretouched CC BY-SA photos and two already captured matching camera shots.
Do not treat 2D source pixel values as absolute surface reflectances or production dimensions."""
from pathlib import Path
from PIL import Image
import json, numpy as np, os
r=Path(__file__).resolve().parent
src=Path(os.environ.get('B_PHOTO_DIR','/tmp/383-b-reference-20261224'))
out={'units':'image pixels after aspect-preserving resample; y down','size':[520,146],
 'method':'Photographs of the series (not of verified A4). Independent feature: median luminance across a horizontal section of the lower cast frame, strongest downward intensity fall in the 110:119 band. This band excludes the rail. Image measurements only. ROIs selected by B after optical inspection; not blind validation. Source exposure is different.',
 'carTypes':{}}
for n in ['006','007']:
 group={'source':f'https://commons.wikimedia.org/wiki/File:JR_Central_383_series_EMU_{n}.jpg','registrationExcludes':['lower frame contour','paint luminance'],
        'xBand':([241,260] if n=='006' else [258,272]),'referencePatchXYXY':([225,102,280,108] if n=='006' else [243,103,282,108]),'series':[]}
 x0,x1=group['xBand'];l,t,rr,bb=group['referencePatchXYXY']
 for kind,p in [('photo',src/f'commons-{n}.jpg'),('early B; not recovery v3',r/f'registered-first/TG-{n}-model.png'),('release B',r/f'registered-release/TG-{n}-model.png')]:
  size=(520,146);a=np.asarray(Image.open(p).convert('RGB').resize(size));L=a@np.array([.2126,.7152,.0722]);sp=np.median(L[:,x0:x1],axis=1)
  ci=110+int(np.argmin(np.diff(sp[110:120])));x=sp[ci]-sp[ci+1]
  group['series'].append({'kind':kind,'edgeY':ci+.5,'edgeContrastLuma':float(x),'medianCastPatchLuma_0_255':float(np.median(L[t:bb,l:rr]))})
 out['carTypes'][n]=group
(r/'registered-release/independent-checks.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print(json.dumps(out['carTypes'],ensure_ascii=False))
