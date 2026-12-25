"""F | collect explicitly CC-licensed still photographs with creator/source intact.
No recordings, videos, unknown-license images or hotlink dependencies.
"""
from pathlib import Path
import json,html,re,sys,time,hashlib,urllib.request,urllib.parse
from urllib.parse import quote
from PIL import Image
R=Path(__file__).resolve().parents[1]
root=R/'qa/f/real-photos'; root.mkdir(parents=True,exist_ok=True)
def get(url):
 r=urllib.request.Request(url,headers={'User-Agent':'RailVehicleStudy/1.0 (educational 383-series 3D comparison; Wikimedia Commons)'})
 with urllib.request.urlopen(r,timeout=25) as f:return f.read()
photos={'green':'Series383 Inside Green-car.jpg','regular':'Series383 Inside.jpg','cab':'Series 383 Cab.jpg','nose':'Series383 Kuro383-2 cab body.jpg','tail':'JRCkumoha383-10.jpg','blind':'Series383-A102 Destination display.jpg','end':'Series383-A2 Shinano 20240311.jpg','wc':'Series383 saha383-12 Western style toilet.jpg'}
def clean(t):return html.unescape(re.sub('<[^>]*>','',t)).strip()
def fetch(k,n):
 if (root/(k+'.jpg')).is_file() and (root/(k+'.json')).is_file():return json.loads((root/(k+'.json')).read_text())
 title='File:'+n;page='https://commons.wikimedia.org/wiki/'+quote(title.replace(' ','_'),safe='_:');url='https://commons.wikimedia.org/w/api.php'
 q=get(url+'?'+urllib.parse.urlencode({'action':'query','format':'json','titles':title,'prop':'imageinfo','iiprop':'url|extmetadata|mime','iiurlwidth':960}))
 d=next(iter(json.loads(q)['query']['pages'].values()))['imageinfo'][0];md=d['extmetadata']
 val=lambda key:clean(md.get(key,{}).get('value',''))
 license=val('LicenseShortName');lu=val('LicenseUrl');author=val('Artist')
 if not (author and (re.search(r'^CC (?:BY|BY-SA) (?:[234]\.0|2\.5)$',license) or license=='CC0') and lu.startswith(('http://creativecommons.org/','https://creativecommons.org/'))):return {'excluded':n,'reason':'insufficient or different license','lic':license}
 if d['mime']!='image/jpeg':raise Exception('Unsupported media')
 download=d.get('thumburl') or d['url'];p=get(download)
 name=root/(k+'.jpg');name.write_bytes(p)
 with Image.open(name) as im:im.verify()
 record={'key':k,'file':n,'author':author,'source':page,'photo_date':val('DateTimeOriginal'),'license':license,'license_url':lu.replace('http:', 'https:'),'description':val('ImageDescription')[:520],'downloaded_image':download,'sha256':hashlib.sha256(p).hexdigest(),'use':'Licensed photo for visual comparison only. Separate from vehicle textures. Resolution may be reduced; original scenery/subject retained.'}
 (root/(k+'.json')).write_text(json.dumps(record,ensure_ascii=False,indent=2))
 return record
out=[]
for k,v in photos.items():
 try:
  d=fetch(k,v);out.append(d);print(k, {t:d.get(t) for t in ['author','license','excluded','reason']},flush=True)
 except (Exception,) as e:print(k,type(e).__name__,str(e)[:450],flush=True)
(root/'records.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
