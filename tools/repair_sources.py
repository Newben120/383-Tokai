"""Preserve actual attribution; remove surrounding Markdown syntax from bare citation URLs, coalesce only identical targets."""
from pathlib import Path as P
from html.parser import HTMLParser
from html import escape
from urllib.parse import urlsplit
import csv,json,re
R=P(__file__).resolve().parents[1];site=R/'site';orig=(site/'sources.html').read_text()
def clean(a):
 out='';level=0
 for c in a.strip():
  if c in '[]<>\r\n\t （）「」“”｜、。' or c in chr(96):break
  if c=='(':level+=1
  if c==')':
   if not level:break
   level-=1
  out+=c
 return out.rstrip('.,;')
class Ref(HTMLParser):
 def __init__(self):super().__init__();self.inside=False;self.x=None;self.part='';self.rows=[]
 def handle_starttag(self,t,a):
  d=dict(a)
  if t=='ul' and 'sources' in d.get('class','').split():self.inside=True
  if not self.inside:return
  if t=='li':self.x={};self.rows.append(self.x)
  if not isinstance(self.x,dict):return
  if t=='a':self.x['source_url']=d.get('href','')
  if t in ['a','small','span']:self.part=t;self.x[t]=''
 def handle_endtag(self,t):
  if self.inside and t=='ul':self.inside=False;self.x=None
  if self.inside and t=='li':self.x=None
  if t==self.part:self.part=''
 def handle_data(self,s):
  if self.inside and self.x is not None and self.part:self.x[self.part]+=s
p=Ref();p.feed(orig);assert len(p.rows)>=35
rows={};fixed=[]
for v in p.rows:
 u=clean(v['source_url']);parts=urlsplit(u)
 if not (parts.scheme in ['http','https'] and parts.hostname) or parts.hostname.endswith('chatgpt.site') or parts.hostname in ['127.0.0.1','localhost']:continue
 if v['source_url']!=u:fixed.append([v['source_url'],u])
 if u not in rows or v['source_url']==u:rows[u]=v
records=''.join('<li><a href="'+escape(u,quote=True)+'" target="_blank" rel="noopener noreferrer">'+escape(v['a'])+'</a><small>'+escape(v.get('small',''))+'</small><span>'+escape(v.get('span',''))+'</span></li>' for u,v in rows.items())
page=re.sub(r'<ul class="sources">.*?</ul>','<ul class="sources">'+records+'</ul>',orig,flags=re.S);assert len(rows)>=35
(site/'sources.html').write_text(page)
with (R/'docs/REFERENCES.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['原典URL','資料名・担当による引用箇所','出典・日付','対象・注記']);w.writerows([u,v['a'],v.get('small',''),v.get('span','')] for u,v in rows.items())
(R/'qa/f/source-links.json').write_text(json.dumps({'agent':'F','origin_rows':len(p.rows),'unique_cleaned_records':len(rows),'repaired_targets':len(fixed),'scope':'Fixes punctuation surrounding links in original agent Markdown; does not retrospectively claim each server responds or authenticates.'},indent=2,ensure_ascii=False))
for u in rows:assert clean(u)==u,u
print('Verified',len(rows),'unique reference records;',len(fixed),'markup repairs.')
