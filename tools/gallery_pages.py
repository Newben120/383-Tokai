"""Put the frames from qa/phase21/F/gallery.mjs into the exhibit: album, splash and comparison.html.
   python3 tools/gallery_pages.py ALBUM_DIR COMPARE_DIR
Only pictures that were re-shot are replaced; captions of the rest keep their Phase 1 date."""
import json,re,sys
PHASE='Phase 3'
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parents[1];S=R/'site';A,C=Path(sys.argv[1]),Path(sys.argv[2]);dump=lambda p,o:p.write_text(json.dumps(o,indent=2,ensure_ascii=False))
stamp=lambda t:t[:19].replace('T',' ');ENV='Three.js r183 / Chromium WebGL2 / SwiftShader'
log=json.loads((A/'gallery.json').read_text());shots={q['file']:q for q in log['album']};m=json.loads((S/'album/manifest.json').read_text());h=(S/'album.html').read_text()
for e in m:
    q=shots[e['file']];src=A/('album-'+e['file'].replace('.webp','.png'));im=Image.open(src).convert('RGB');im.save(S/'album'/e['file'],quality=89,method=5)
    e.update(original='gallery.mjs/'+src.name,captured_at=q['at'],saved_at=q['saved'],renderer=log['renderer'])
    i=h.index('src="./album/'+e['file']);j=h.index('<small>',i);k=h.index('</small>',j);old=re.search(r'width="\d+" height="\d+"',h[i:j])
    h=h[:j]+f'<small>{PHASE} ／ 撮影 {stamp(q["at"])} JST、WebGL 2／互換描画'+h[k:];h=h[:i]+h[i:j].replace(old[0],f'width="{im.width}" height="{im.height}"')+h[j:]
(S/'album.html').write_text(h);dump(S/'album/manifest.json',m)
hero=shots['1-hero.webp'];im=Image.open(A/'album-1-hero.png').convert('RGB');im.thumbnail((1140,725));im.save(S/'splash.webp',quality=84,method=5)
dump(S/'splash-credit.json',{'source':'actual display capture','phase':'383/A4 '+PHASE,'jst':hero['at'],'saved_jst':hero['saved'],'capture_environment':log['renderer'],'original':'gallery.mjs/album-1-hero.png'})
log=json.loads((C/'gallery.json').read_text());m=json.loads((S/'compare/manifest.json').read_text());h=(S/'comparison.html').read_text()
for q in log['compare']:
    f=q['id']+'-model.webp';im=Image.open(C/f'compare-{q["id"]}.png').convert('RGB');im.resize((864,round(864*im.height/im.width)),Image.LANCZOS).save(S/'compare'/f,quality=88,method=5)
    e=next(x for x in m if x['id']==q['id']);e['model'].update(author=PHASE,captured=q['at'],saved=q['saved'],original=f'gallery.mjs/compare-{q["id"]}.png',environment=ENV)
    i=h.index('src="./compare/'+f);j=h.index('</b>',i)+4;k=h.index('</figcaption>',j);h=h[:j]+f'{PHASE}。撮影 {stamp(q["at"])} JST。{ENV}。'+h[k:]
(S/'comparison.html').write_text(h);dump(S/'compare/manifest.json',m);print(len(shots),len(log['compare']))
