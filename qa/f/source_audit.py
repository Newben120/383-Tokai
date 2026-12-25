"""F | Static integrity check of a self-contained, private-site dist. Accurately labels dynamic asset exclusions."""
from pathlib import Path as P
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
from datetime import datetime,timezone,timedelta
import sys,re,json,collections,hashlib
root=P(__file__).resolve().parents[2];site=P(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'site'
target=P(sys.argv[2]) if len(sys.argv)>2 else root/'qa/f/source-audit.json'
class Page(HTMLParser):
 def __init__(self):super().__init__();self.ids=[];self.links=[]
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if d.get('id'):self.ids.append(d['id'])
  for k in ['href','src','poster']:
   if d.get(k):self.links.append((k,d[k]))
pages={}
for p in site.glob('*.html'):
 x=Page();x.feed(p.read_text());pages[p.name]=x
errors=[];local=[];external=[];byPage={}
for page,x in pages.items():
 du=[v for v,c in collections.Counter(x.ids).items() if c>1]
 if du:errors.append([page,'duplicate id',du])
 byPage[page]={'local':0,'external':0}
 for k,u in x.links:
  info=urlsplit(u)
  if info.scheme in ['https','http','mailto','data'] or info.netloc:
   external.append(u);byPage[page]['external']+=1;continue
  rel=unquote(info.path);p=(site/rel).resolve() if rel else site/page
  if not p.is_relative_to(site) or not p.is_file():errors.append([page,k,u]);continue
  if info.fragment and p.name in pages and unquote(info.fragment) not in pages[p.name].ids:errors.append([page,'unknown html fragment',u])
  local.append(u);byPage[page]['local']+=1
compiled=[]
for p in site.rglob('*.js'):
 if 'vendor' in p.parts:continue
 v=p.read_text()
 for u in re.findall(r'''(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"](\.{1,2}/[^'"]+)['"]''',v):
  if not (p.parent/u).resolve().is_file():errors.append([str(p.relative_to(site)),'missing plain ESM import',u])
 compiled.append(str(p.relative_to(site)))
hashes={str(p.relative_to(site)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(site.rglob('*')) if p.is_file()}
for desired in ['a/index.js','b/index.js','c/index.js','d/index.js','e/index.js','index.html','rolls.html','album.html','sources.html','comparison.html','e/foley-worker.js','vendor/three.module.js']:
 if desired not in hashes:errors.append([desired,'missing critical module'])
catalog=json.loads((site/'roll-archive/catalog.json').read_text());current=[*catalog['front'],*catalog['side']]
for k,tot in [('front',19),('side',30)]:
 if [r['no'] for r in catalog[k]]!=list(range(1,tot+1)):errors.append(['rolls',k,'invalid sequence'])
 for i in range(1,tot+1):
  if f'roll-archive/{k}-{i:02d}.webp' not in hashes:errors.append(['rolls',k,i])
assert target.parent.is_dir()
target.write_text(json.dumps({'JST':datetime.now(timezone(timedelta(hours=9))).isoformat(),'author':'F','sha256_all_static_assets':hashes,'count':len(hashes),'bytes':sum((site/x).stat().st_size for x in hashes),'pages':byPage,'tested_local_urls':len(local),'external_hyperlinks_not_fetched':len(external),'js_static_import_sources':len(compiled),'physical_rolls':len(current),'errors':errors,'scope':'All local literal HTML sources, file/fragment targets and relative static ES imports. Dynamic dependencies / rendering verified separately in actual browser.'},indent=2,ensure_ascii=False))
print(target,'assets',len(hashes),'entries',len(local),'modules',len(compiled),'errors',errors[:10]);sys.exit(bool(errors))
