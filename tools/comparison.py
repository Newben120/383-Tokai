"""F: rights-labelled comparison pairs, always between real photos and actual
rendered views. Full frames retained; no distortion, mirror or fake overlays.
Run after qa/f/reference_views.py. Images remain under their indicated licences.
"""
from pathlib import Path as P
from PIL import Image
from html import escape as esc
import json
R=P(__file__).resolve().parents[1];site=R/'site'; photos=R/'qa/f/real-photos';renders=R/'qa/f/refviews-registered' if (R/'qa/f/refviews-registered/session.json').is_file() and len(__import__('json').loads((R/'qa/f/refviews-registered/session.json').read_text()).get('captures',[]))>=8 else R/'qa/f/refviews24'
pairs=[
 ('end','長野方の非貫通前面','クロ383・前面斜め','窓の上下端と車体の絞りを比較。背景・画角・編成が異なるため、輪郭一致率は計上していません。','A2編成、稲荷山駅（2024年）／A4モデル'),
 ('tail','名古屋方の貫通前面','クモハ383・側面斜め','運転台の高さ、貫通幌、隣り合う側窓の関係に注目。実車写真は編成途中に連結した状態で、展示は先頭開放状態です。','クモハ383-10（2008年）／クモハ383-4'),
 ('nose','パノラマ先頭部の側面','クロ383・側面','窓下端・オレンジ帯の上り方、側扉の高さを見る比較。レンズの距離と枠位置は厳密には一致しません。','クロ383-2（2024年）／クロ383-4'),
 ('green','グリーン車','クロ383・客室','頭の白い布、青いモケット、通路・荷棚の位置関係を比較。織り・色は撮影時の照明を含むため物性測定ではありません。','系列写真（2021年）／1号車'),
 ('regular','普通車','普通車・客室','灰緑色の座面、暖色の通路、前後列ピッチを比較。座席の丸みと奥行き、細かな布の色むらは引き続き調整対象です。','系列写真（2021年）／2号車'),
 ('blind','側面幕 11｜白馬','側面行先幕','「特急しなの」と「白馬／Hakuba」の階層、黒い窓枠と幕の距離を比較。写真は別編成で、A4の使用履歴を示すものではありません。','A102編成（2025年）／2号車'),
 ('cab','非貫通先頭の運転室','クロ383・運転台','左方の計器群、右へ続く盤、座席との距離を比較。スイッチ配列や計器表示は模擬で、運転取扱を再現していません。','系列写真（2023年）／1号車'),
 ('wc','普通車の洋式トイレ','サハ383・衛生区画','便器や壁面装備の位置は時期・車種で異なります。5号車に同じ設備配置があることをこの一枚で実証するものではありません。','サハ383-12（2024年）／5号車')]
O=site/'compare';O.mkdir(exist_ok=True);man=[];shots=json.loads((renders/'session.json').read_text())['captures']
for key,label,cap,look,subjects in pairs:
 rs=next((s for s in shots if s['file']==key+'.png'),None)
 if not rs:continue
 rr=json.loads((photos/(key+'.json')).read_text());a=photos/(key+'.jpg');b=renders/(key+'.png')
 assert rr.get('license','').startswith(('CC BY','CC0','Public domain'))
 for img,out in [(a,O/(key+'-photo.webp')),(b,O/(key+'-model.webp'))]:
  with Image.open(img) as im:
   im.thumbnail((1080,810));im.convert('RGB').save(out,format='WEBP',quality=90,method=5)
 man.append({'id':key,'label':label,'cap':cap,'look':look,'subjects':subjects,'actual':rr,'model':{'author':'A–E 車両・環境／F 統合・撮影・検証','captured':rs['jst'],'saved':rs['saved'],'original':rs['file'],'environment':'Three.js r183 / Chromium 158 WebGL2 / SwiftShader','camera':{'position':rs['position'],'quaternion':rs['quaternion'],'vfov':rs['fov']}}})
(O/'manifest.json').write_text(json.dumps(man,indent=2,ensure_ascii=False))
def figure(idx,caption,src,alt):
 return f'<figure><img loading="lazy" width="720" height="480" src="{src}" alt="{esc(alt)}"><figcaption><b>{idx}</b>{caption}</figcaption></figure>'
head="""<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>実車と模型を見比べる｜383系 A4</title><link rel="icon" href="./mark.svg"><link rel="stylesheet" href="./notes.css"><style>.pairs article{padding:1.6rem 0;border-top:1px solid var(--line);scroll-margin-top:1rem}.pair{display:grid;grid-template-columns:1fr 1fr;gap:1rem}.pair figure{margin:.3rem 0}.pair figure img{aspect-ratio:1.5;object-fit:contain;background:#19252b;border-radius:.25rem}.pair figcaption{font-size:.85rem;padding:.5rem}.pair figcaption b{display:block;font-size:.97rem}.pair figcaption a{overflow-wrap:anywhere}.pairs h2{margin:.5rem 0}#place{background:white;padding:.55rem;font:inherit;max-width:100%}.toolbar{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;padding:1rem 0}.pairs small{color:var(--sub)}@media(max-width:640px){.pair{grid-template-columns:1fr;gap:.2rem}}</style></head><body><header><a href="./index.html"><img src="./mark.svg" alt="">383系 <small>特急しなの／A4編成</small></a><a href="./index.html">3D展示に戻る</a></header><main><div class="eyebrow">FIELD REFERENCE · MODEL STUDY</div><h1>実車と模型を見比べる</h1><p class="intro">公開条件が明示された実車写真と、実際の展示モデルを同じ部位・近い向きから撮った画像です。写真は車体テクスチャとして使用していません。</p><p class="note">このページは寸法検査や完全一致の証明ではありません。実車の編成・時期、カメラ・レンズ・光源が異なる場合を各項目に明記しました。画像は引き伸ばさず全体を表示します。</p>"""
blocks=[]
for a in man:
 key=a['id'];rr=a['actual'];rtitle=esc(rr['file']);rights=f'撮影：{esc(rr["author"])} ／ {esc(rr["photo_date"])}。<a href="{esc(rr["source"])}" target="_blank" rel="noopener">原版 {rtitle}</a> ／ <a href="{esc(rr["license_url"])}" target="_blank" rel="noopener">{esc(rr["license"])}</a>。縮小・WebP変換。'
 m=a['model'];btxt=f'Phase 1・制作 A〜E／統合・撮影・検証 F。撮影 {esc(m["captured"][:19].replace("T"," "))} JST・原本保存 {esc(m["saved"][11:19])} JST。{esc(m["environment"])}。'
 blocks.append(f'<article id="{key}"><small>FIELD NOTE {len(blocks)+1:02d}</small><h2>{esc(a["label"])}</h2><p>{esc(a["subjects"])}</p><div class="pair">'+figure('実車写真',rights,'./compare/'+key+'-photo.webp',a['label']+'の実車')+figure('3D展示',btxt,'./compare/'+key+'-model.webp',a['label']+'の3D展示')+'</div><p>'+esc(a['look'])+'</p></article>')
nav='<div class="toolbar"><label for="place">部位を選ぶ</label><select id="place">'+''.join(f'<option value="{a["id"]}">{esc(a["label"])}</option>' for a in man)+'</select><button id="jump">比較へ移動</button></div>'
(site/'comparison.html').write_text(head+nav+'<div class="pairs">'+''.join(blocks)+'</div></main><footer>撮影原版の権利は各撮影者に帰属します。それぞれの縮小画像にも記載のライセンスが適用されます。独立して制作した3D画像やソフトウェアのライセンスとは区別します。</footer><script src="./compare.js"></script></body></html>')
(site/'compare.js').write_text("document.querySelector('#jump').addEventListener('click',()=>{const row=document.getElementById(document.querySelector('#place').value); if(row){row.tabIndex=-1;row.focus({preventScroll:true});row.scrollIntoView({block:'start'});}});")
print('Photo/model pairs',len(man))
