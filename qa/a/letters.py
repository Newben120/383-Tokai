# Static vector legends only; no operating-system font substitution or remote requests.
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from pathlib import Path
import json, string
root=Path(__file__).resolve().parents[2]
font=TTFont('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',fontNumber=0)
face=font.getGlyphSet()
cmap=font.getBestCmap()
chars=string.ascii_letters+string.digits+'-./:・（）号車禁煙指に定席自由席全特別快速急行回送試運転臨時団体しなの大阪名古屋長野松本ちくま白馬妙高原南小谷ホームライナーシュプールつがいけ栂池八方信濃森上木曽福島セントラライナー中津川クロモハサクシナノ乗務員室関係者以外立入禁止運転台危険非常用ドアコック手をふれないでさ引戸閉注意出口入口お待ち願蹴扉開状態き始めたら喫煙車内足もとごください手荷物ご案内定員乗降口段差確実押鍵窓車両端東海旅客鉄道株式会社遮断空気圧換算積中検査重量日建新神領'
out={}
for ch in dict.fromkeys(chars):
 p=SVGPathPen(face); b=BoundsPen(face);g=face[cmap[ord(ch)]]
 g.draw(p);g.draw(b)
 out[ch]=[*b.bounds,g.width,p.getCommands()]
notice=Path('/usr/share/doc/fonts-noto-cjk/copyright').read_text().split('License: SIL-1.1\n ------',1)[1].split('License: GPL-3+')[0]
notice=notice.replace(' .\n','\n')
path=root/'site/a/glyphs.js'
path.write_text('''/* Partial Noto Sans CJK JP Bold outlines for the printed legends, used under OFL 1.1.
Source: https://github.com/notofonts/noto-cjk · Only a subset of characters, NOT the authentic operator typeface.
'''+font['name'].getDebugName(0)+' '+font['name'].getDebugName(5)+'\n'+notice+'\n*/\nexport const OUTLINES='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(out), 'glyphs in',path.stat().st_size,'bytes')

