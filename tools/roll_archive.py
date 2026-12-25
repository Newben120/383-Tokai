"""Physical, stationary sign gallery based on A's actual full-app renders, not flat artwork."""
from capture_source import roll_folder
from html import escape as esc
from pathlib import Path as P
from PIL import Image
import json
root=P(__file__).resolve().parents[1];src=roll_folder(root/'qa');site=root/'site';out=site/'roll-archive';out.mkdir(exist_ok=True)
catalog=json.loads((src/'catalog.json').read_text());session=json.loads((src/'session.json').read_text());cards=[]
evidence_file=root/'docs/A-roll-evidence.json'
evidence=json.loads(evidence_file.read_text()) if evidence_file.is_file() else {}
def provenance(k,n):
 item=evidence.get(f'{k}-{n:02d}',{})
 if not isinstance(item,dict):return ''
 urls=item.get('urls') or ([item.get('url')] if item.get('url') else [])
 clean=[x for x in urls if isinstance(x,str) and x.startswith(('https://','http://'))]
 if not clean:return ''
 return '<details><summary>このコマの根拠</summary><p>'+esc(str(item.get('note',''))+' '+str(item.get('limits','')))+'</p>'+ ' '.join('<a target="_blank" rel="noopener noreferrer" href="'+esc(x,quote=True)+'">現物資料'+str(i+1)+' ↗</a>' for i,x in enumerate(clean))+'</details>'
for k,label,car,v in [('front','正面種別幕',1,'frontRoll'),('side','側面行先幕',2,'sideRoll')]:
 cards.append(f'<section id="{k}"><h2>{label} <small>{len(catalog[k])}コマ</small></h2><div class="cards">')
 for r in catalog[k]:
  n=r['no'];nm=esc(r['name']);flag=esc(r['confidence']);p=src/f'{k}-{n:02d}.png';assert p.exists(),p
  with Image.open(p) as im:
   im.thumbnail((456,257));im.convert('RGB').save(out/(p.stem+'.webp'),quality=89,method=4)
  cards.append(f'<article data-status="{flag}" data-kind="{k}"><img loading="lazy" alt="{label} {n:02d}の実際の表示窓" src="roll-archive/{p.stem}.webp" width="432" height="243"><div><span>{label} {n:02d}</span><h3>{nm}</h3><p>{flag}</p><a href="index.html?view={v}&amp;car={car}&amp;reel={k}&amp;frame={n}">3Dでこのコマまで巻く →</a>{provenance(k,n)}</div></article>')
 cards.append('</div></section>')
head='''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>方向幕49コマの記録｜383系A4</title><link rel="icon" href="mark.svg"><link rel="stylesheet" href="notes.css"><style>.cards{display:grid;gap:1.2rem;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr))}.cards article{border:1px solid var(--line);background:#fff}.cards article img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}.cards article div{padding:.8rem 1rem 1.1rem}.cards h3{margin:.2rem 0;font-size:1.25rem}.cards p,.cards span{font-size:.82rem;color:var(--sub);margin:.25rem 0 .6rem}.cards a{font-size:.88rem}#scope{font:inherit;padding:.3rem}#count{margin-left:.6rem}.toolbar{padding:1rem 0}</style></head><body><header><a href="index.html"><img src="mark.svg" alt="">383系 特急しなの</a><a href="index.html">3D展示に戻る</a></header><main><div class="eyebrow">DESTINATION ROLLS · INDEX</div><h1>方向幕の記録</h1><p class="intro">正面19、側面30。写真は、展示車の方向幕を一コマずつ巻いて、実際の表示窓で停止させた状態です。参照した実車写真の転載ではありません。</p><p class="note">「記載なし」の白い領域は、実物が白幕だったことを意味しません。正面05・06・07は同じ名称でも別コマ。収録順は提供資料、図案は確認状態を別に管理しています。</p><nav><a href="#front">正面種別幕</a><a href="#side">側面行先幕</a><a href="comparison.html#blind">実車・白馬との比較</a></nav><div class="toolbar"><label for="scope">確認状態：</label><select id="scope"><option value="">すべて</option><option>実物資料確認済み</option><option>複数資料による推定</option><option>資料不足</option><option>収録内容未確認</option></select><span id="count" aria-live="polite">49コマ</span></div>'''
(site/'rolls.html').write_text(head+''.join(cards)+'</main><footer>Phase 1 ／ 幕面・筐体・各停止画像・照合：A、機構：E、環境：D、統合・一覧：F。A4基準日にすべての歴代図案を搭載していたという意味ではありません。撮影：Chromium 158 / WebGL2・SwiftShader。原本と記録は納品資料に保存。</footer><script src="roll-archive.js"></script></body></html>')
(site/'roll-archive.js').write_text("""const scope=document.querySelector('#scope'),cards=[...document.querySelectorAll('article[data-status]')];scope.addEventListener('change',()=>{let n=0;for(const card of cards){card.hidden=!!scope.value&&scope.value!==card.dataset.status;if(!card.hidden)n++}document.getElementById('count').textContent=n+'コマ'});""")
(out/'catalog.json').write_text(json.dumps(catalog,indent=2,ensure_ascii=False))
print('Real physical captures',sum(map(len,[catalog['front'],catalog['side']])))
