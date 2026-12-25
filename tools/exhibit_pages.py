"""F: Build rights-clean source notes and static accessible album from actual E2E renders."""
from capture_source import viewer_folder
from pathlib import Path
from html import escape
import json,sys
from PIL import Image
root=Path(__file__).resolve().parents[1];site=root/'site'
def esc(x):return escape(str(x or ''))
style=""":root{color-scheme:light;--bg:#f6f5f1;--ink:#182c36;--sub:#52626a;--orange:#dc5e18;--line:#cad2ce;font:16px/1.65 -apple-system,BlinkMacSystemFont,'Hiragino Sans','Noto Sans CJK JP','Yu Gothic',sans-serif}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink)}a{color:#155663;text-underline-offset:.2em}a:focus-visible{outline:3px solid #ca5919;outline-offset:3px}header,main,footer{max-width:72rem;margin:auto;padding:1rem clamp(1rem,5vw,4rem)}header{display:flex;align-items:center;justify-content:space-between;gap:1rem;border-bottom:1px solid var(--line)}header a{font-weight:650;text-decoration:none}header a:first-child{display:flex;align-items:center;gap:.7rem;color:var(--ink)}header img{height:2.2rem;width:2.2rem}header small{font-size:.8rem;color:var(--sub)}h1{font-size:clamp(2.25rem,6vw,4.6rem);line-height:1.12;margin:1rem 0 1.2rem;letter-spacing:-.05em}h2{font-size:clamp(1.4rem,4vw,2.15rem);margin:2.1rem 0 1rem}main{padding-top:2.6rem}.intro{max-width:46rem;color:#394e58}.eyebrow{text-transform:uppercase;letter-spacing:.14em;font:.82rem/1.4 monospace;color:var(--sub)}nav{display:flex;flex-wrap:wrap;gap:.7rem;margin:1.2rem 0 2.3rem}nav a{padding:.5rem .95rem;border:1px solid var(--line);border-radius:100px;text-decoration:none}.note{padding:1.1rem 1.4rem;background:#e8ede7;border-left:.24rem solid #5c796f}figure{margin:1.6rem 0 2.1rem}figure img{display:block;width:100%;height:auto;background:#dfe6de;border-radius:.4rem}figcaption{padding:.65rem 0}figcaption strong{display:block;font-size:1.15rem}figcaption small{font-size:.87rem;color:var(--sub)}.list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:1.5rem}.wide{grid-column:1/-1}.sources{padding:0;list-style:none}.sources li{border-top:1px solid var(--line);padding:1rem 0}.sources small{display:block;color:var(--sub)}footer{margin-top:2.2rem;border-top:1px solid var(--line);font-size:.9rem;color:var(--sub)}@media(max-width:620px){.list{grid-template-columns:1fr}main{padding-top:1.8rem}header small{display:none}}"""
(site/'notes.css').write_text(style)
def page(name,intro,content):
 return f'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(name)}｜383系 A4</title><link rel="icon" href="./mark.svg"><link rel="stylesheet" href="./notes.css"></head><body><header><a href="./index.html"><img src="./mark.svg" alt="">383系 <small>特急しなの／A4編成</small></a><a href="./index.html">3D展示に戻る</a></header><main><div class="eyebrow">SHINANO · SERIES 383 · A4</div><h1>{esc(name)}</h1><p class="intro">{intro}</p><nav><a href="./index.html">車両を鑑賞する</a><a href="./comparison.html">実車と比較</a><a href="./rolls.html">方向幕の記録</a><a href="./album.html">撮影アルバム</a><a href="./sources.html">資料と再現範囲</a></nav>{content}</main><footer>JR東海の公式サイトではありません。鉄道車両の造形と機構を観察するための非公式3D展示です。</footer></body></html>'
refs={}
def scan(o):
 if isinstance(o,list):
  for x in o:scan(x)
 if isinstance(o,dict):
  u=o.get('url'); t=o.get('title') or o.get('name')
  if isinstance(u,str) and u.startswith('https://') and isinstance(t,str):
   r=refs.setdefault(u,{'title':t})
   for k in ['publisher','shot_date','published','locator']:
    if isinstance(o.get(k),str) and o[k] and not r.get(k):r[k]=o[k]
  for v in o.values():
   if isinstance(v,(dict,list)):scan(v)
for p in sorted((root/'docs').glob('*.json'))+[root/'preflight/.agents/skills/383-series-reference/references/evidence.json']:
 if p.is_file():
  try:scan(json.loads(p.read_text()))
  except ValueError:pass
# Include official and period-specific case notes recorded by A–E; retain links only on reference pages.
import re
for md in sorted((root/'docs').glob('*.md')):
 for line in md.read_text().splitlines():
  for url in re.findall(r'https?://[^\s<>\]）\）｜]+',line):
   url=url.rstrip(').,。;、')
   if url in refs or not url.endswith(('.pdf','.html','.jpg','.php')) and len(url.split('/'))<4:continue
   title=re.sub(r'https?://\S+','',line).strip('- *#（）()[]:：。、｜|');title=title.strip()[:150] or url.split('/')[2]+' ／ '+md.stem
   refs[url]={'title':title,'publisher':url.split('/')[2],'locator':'担当記録：'+md.stem}
refs_html='<ul class="sources">'+''.join(f'<li><a href="{esc(u)}" target="_blank" rel="noopener noreferrer">{esc(o["title"])}</a><small>{esc(o.get("publisher"))}　{esc(o.get("shot_date") or o.get("published") or "日付未確認")}</small><span>{esc(o.get("locator"))}</span></li>' for u,o in refs.items())+'</ul>'
notes='<h2>編成と再現時点</h2><p>神領車両区のA4編成を、2026年8月20日の記録をもとに設定しました。長野方から順に、クロ383-4、モハ383-4、サハ383-4、モハ383-104、サハ383-104、クモハ383-4です。</p><div class="note">歴代の方向幕は資料集として操作できます。全49コマの番号を残していますが、すべてをこの日のA4が備えていたという意味ではありません。「記載なし」は白幕と断定しません。</div><h2>どこまで確かか</h2><p>外板曲面、屋根の奥行き、見えない機器、座席や運転台の細部、幕回し速度、振子の中心および制御特性には推定があります。音は実験用の独自合成で、実録音ではありません。展示背景は特定の駅や沿線を再現したものではありません。</p><h2>画像・素材・制作</h2><p>資料の写真をそのまま車体に貼り付けていません。アルバムは本作の3D車両を実際にレンダリングしたものです。Three.js r183.2（<a href="./vendor/LICENSE">MIT</a>）、表示文字素材（<a href="./a/OFL.txt">OFL</a>）。</p><p>A：車体外装・幕面、B：台車・床下・屋根、C：客室・運転室、D：光学材質・展示環境、E：車両実験・音響、F：統合・カメラ・操作・検証。</p><h2>参照した資料</h2>'+refs_html
(site/'sources.html').write_text(page('資料と再現範囲','何を資料で確認し、どの部分を展示用に推定したのかを区別しています。掲載した外部リンクは資料の提供元に開きます。',notes))
q=root/'qa/f'
first=q/'first-integrated'; full=viewer_folder(root/'qa'); over=q/'overview-review'
from collections import OrderedDict
entries=[('長野方｜クロ383-4','hero',1,'非貫通パノラマ型の先頭車。'),('名古屋方｜クモハ383-4','rear',6,'前面の貫通扉、幌と灯具。'),('編成全景','all',1,'長野方から名古屋方までの6両。'),('側面','side',2,'モハ383-4の側面。'),('屋根上','roof',2,'空調装置と集電装置の位置関係。'),('床下機器','under',4,'車体裏側の主回路機器と支持構造。'),('台車','bogie',2,'動力台車と軸箱、ばね。'),('パンタグラフ','panto',2,'アームと舟体の構造。'),('グリーン車','salon',1,'前方の展望室へ視線が抜ける客室。'),('普通車','salon',2,'普通車の通路と荷物棚。'),('座席とモケット','seat',2,'普通車の座席と織りを近くから。'),('デッキ','deck',3,'扉、手すり、客室への通路。'),('運転室','cab',6,'貫通型先頭車の運転台。'),('トイレ','toilet',1,'1号車の利用者向け設備。'),('側面行先幕','sideRoll',2,'実験用の歴代表示を収録。'),('正面種別幕','frontRoll',1,'ガラスの奥に独立した幕面を配置。')]
folder=site/'album';folder.mkdir(exist_ok=True);html=[];manifest=[]
for title,v,c,cap in entries:
 found=None
 for source in ([q/'extras-release',full,over,first] if v in ['toilet','urinal','nagoyaObservation'] else [full,over,first]):
  if v=='all' and source==first:continue # old tree-obstructed camera, retained only as issue evidence
  if not (source/'session.json').exists():continue
  s=json.loads((source/'session.json').read_text())
  for shot in s.get('captures',[]):
   if shot['hud'] or shot['view']!=v or shot['car']!=c or not (source/shot['file']).exists():continue
   found=(source,shot,s);break
  if found:break
 if not found:continue
 source,shot,session=found;name=f'{c}-{v}.webp'
 with Image.open(source/shot['file']) as im:im.convert('RGB').save(folder/name,quality=89,method=5)
 provider=session['initial']['renderer'];when=shot['jst'][:19].replace('T',' ')
 html.append(f'<figure class="{"wide" if not html else ""}"><a href="./album/{name}"><img src="./album/{name}" width="{shot["size"][0]}" height="{shot["size"][1]}" alt="{esc(title)}。{esc(cap)}" loading="lazy"></a><figcaption><strong>{esc(title)}</strong>{esc(cap)} <a href="./index.html?car={c}&amp;view={esc(v)}">この視点を3Dで開く</a><br><small>Phase 1 ／ A–E制作、F統合・撮影・QA　{esc(when)} JST、WebGL 2／互換描画</small></figcaption></figure>')
 manifest.append({'file':name,'title':title,'original':f'{source.name}/{shot["file"]}','captured_at':shot['jst'],'saved_at':shot['saved'],'renderer':provider})
(site/'album.html').write_text(page('撮影アルバム','すべて、この6両編成を実際の3Dビューアーで撮影した画像です。画像を選ぶと、操作表示のない写真を開けます。','<div class="list">'+''.join(html)+'</div>'))
(site/'album/manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False))
print('Built',len(refs),'source entries and',len(manifest),'actual captures')

# A native source Markdown record may place prose immediately after its closing parentheses.
# Decode, deduplicate, and export references before a new exhibit is packaged.
import subprocess,sys
subprocess.run([sys.executable,str(root/'tools/repair_sources.py')],check=True)
