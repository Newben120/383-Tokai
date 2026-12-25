import json, urllib.request as U, urllib.parse as P, os, re, time, hashlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps,ImageDraw
from pathlib import Path
ROOT=Path(__file__).parent
DIR=ROOT/'refs'
UA='Train383Phase21Research/1.0 (reference comparison; Wikimedia CC licensed)'
def get(url,timeout=45):
  return U.urlopen(U.Request(url,headers={'User-Agent':UA}),timeout=timeout).read()
def api(params):
  return json.loads(get('https://commons.wikimedia.org/w/api.php?'+P.urlencode(dict(params,format='json'))))
raw=api({'action':'query','list':'categorymembers','cmtitle':'Category:JR Central 383','cmtype':'file','cmlimit':'500'})
titles=[x['title'] for x in raw['query']['categorymembers'] if x['title'].lower().endswith(('.jpg','.jpeg','.png'))]
excluded=['Inside','inside','urinal','toilet','Cab.jpg','Saha383','saha383','Moha383','moha383','Sticker','sign.jpg','Information','Destination display','Panoramio','CentralJapanRailwayCompanyType383-02','A102＋','A103＋']
titles=[t for t in titles if not any(e in t for e in excluded)]
pages=[]
for i in range(0,len(titles),22):
  a=api({'action':'query','titles':'|'.join(titles[i:i+22]),'prop':'imageinfo','iiprop':'url|size|extmetadata','iiurlwidth':'640'})
  pages += list(a['query']['pages'].values())
entries=[]
for j,p in enumerate(sorted(pages,key=lambda p:p['title'])):
  q=p['imageinfo'][0]; md=q.get('extmetadata',{})
  val=lambda k:re.sub('<[^>]*>','',md.get(k,{}).get('value','')).strip()
  lic=val('LicenseShortName')
  if not (lic.startswith('CC BY') or 'CC0' in lic or lic.startswith('Public domain') or lic=='CC-Zero'):continue
  entries.append({'id':f'wc{j:03}','title':p['title'],'url':q.get('descriptionurl'),'download':q['url'],'thumb':q.get('thumburl',q['url']),'author':val('Artist'),'date':val('DateTimeOriginal') or val('DateTime'),'license':lic,'licenseURL':val('LicenseUrl'),'description':val('ImageDescription')[:1500],'originalSize':[q['width'],q['height']]})
def thumb(e):
  p=DIR/(e['id']+'-thumb.jpg')
  try:
    if not p.exists():
      b=get(e['thumb'])
      if len(b)>0:
        import io
        with Image.open(io.BytesIO(b)) as im:
          im.thumbnail((640,640));im.convert('RGB').save(p,quality=90)
    e['thumbnail']=str(p.relative_to(ROOT))
  except Exception as ex:e['thumbnailError']=str(ex)
  return e
with ThreadPoolExecutor(4) as ex:entries=list(ex.map(thumb,entries))
(ROOT/'commons-catalog.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2))
w=1200;tw=300;th=220
for k in range(0,len(entries),24):
  g=entries[k:k+24]; sheet=Image.new('RGB',(w,th*((len(g)+3)//4)),(31,38,48));draw=ImageDraw.Draw(sheet)
  for i,e in enumerate(g):
    x=i%4*tw;y=i//4*th
    if 'thumbnail'in e:
      p=Image.open(ROOT/e['thumbnail']);p.thumbnail((tw-8,th-48));sheet.paste(p,(x+(tw-p.width)//2,y+(th-48-p.height)//2))
    draw.text((x+8,y+th-43),e['id']+' '+e['title'][5:42].encode('ascii','replace').decode(),fill='white')
    draw.text((x+8,y+th-28),e['date'][:10]+' '+e['license'],fill='#d0deef')
  sheet.save(ROOT/f'contact-{k//24}.jpg',quality=92)
print('metadata',len(entries),'thumbnail success',sum('thumbnail'in e for e in entries))
