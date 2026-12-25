"""A: production viewer integration. Drive real blind actuator, read all stopped plates.
This does not assume all historical prints are known or belong to the 2026 A4."""
from pathlib import Path as P
import sys,json,os,time,math,hashlib
from PIL import Image,ImageDraw,ImageFont
ROOT=P(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'qa/f'))
from rig import Bench,now,dump,view
class A(Bench):
 def __init__(self,run,w,h):
    super().__init__('../a/'+run,w,h)
    self.meta.update({'render':'train383_a_ultra','qa':'train383_a_ultra','window_material':'train383_a_ultra / train383_d_ultra','actuator':'train383_e_ultra','original':'raw original files without metadata margin; timestamps and checksums retained in session.json'})
def fonts(pt):
 for path in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/noto/NotoSansJP-Regular.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
  if P(path).exists():return ImageFont.truetype(path,pt)
 return ImageFont.load_default()
def sheets(b,scores):
 for kind in ['front','side']:
  arr=[v for v in b.meta['captures'] if v['file'].startswith(kind+'-')]
  for start in range(0,len(arr),8):
   items=arr[start:start+8];sw,sh=550,310;rows=math.ceil(len(items)/2);board=Image.new('RGB',(sw*2,sh*rows+79),(239,238,230));d=ImageDraw.Draw(board)
   for i,cap in enumerate(items):
    x=(i%2)*sw;y=(i//2)*sh
    im=Image.open(b.out/cap['file']).convert('RGB');im.thumbnail((sw-8,sh-32));board.paste(im,(x+(sw-im.width)//2,y))
    n=int(cap['file'].split('-')[1].split('.')[0]);rec=scores[kind][n-1]
    d.text((x+10,y+sh-29),f"{kind.upper()} {n:02d}    {rec['name']}   /   {rec['confidence']}",font=fonts(15),fill='#27323c')
   stamp=b.meta['captures'][0]['jst'][:19];d.text((12,sh*rows+4),'383系 A4 ｜ Phase 1 ｜ 実装・撮影・一次確認: train383_a_ultra　駆動: E　PBR: D　鑑賞・テスト基盤: F',font=fonts(15),fill='#253b43')
   d.text((12,sh*rows+30),f'Chromium {b.meta["chromium"]} / WebGL2 SwiftShader　撮影開始 {stamp} JST　原本保存日時はsession.jsonの各savedに記録',font=fonts(13),fill='#47565f')
   board.save(b.out/f'sheet-{kind}-{start+1:02}-{start+len(items):02}.jpg',quality=90,subsampling=0)
def plates(b):
 scores={}
 for kind in ['front','side']:
  car=1 if kind=='front' else 3
  scores[kind]=b.page.evaluate("""async k=>{const f=await import('./a/film.js');return f.catalog(k).slice(1).map(v=>({no:v.no,name:v.label,confidence:f.status(k,v.no)}))}""",kind)
  for rec in scores[kind]:
   n=rec['no']
   ans=b.page.evaluate("""([k,no,n])=>{const a=unit,t=a.state;
      const b=k==='front'?t.motion.blinds.front:t.motion.blinds.side[no-1];
      const ok=a.lab.setBlind(k,n,no);let i=0;for(;b.moving&&i<1300;i++)a.update(1/30);
      return {ok,current:b.current,target:b.target,pos:b.position,moving:b.moving,ticks:i};}""",[kind,car,n]);
   assert ans['ok'] and not ans['moving'] and ans['pos']==n and ans['current']==n and ans['target']==n,ans
   opts={'view':'frontRoll' if kind=='front' else 'sideRoll','no':car,'time':'day','quality':'standard','opt':{'solo':True,'forceDetail':True}}
   cap=b.shoot(f'{kind}-{n:02d}',opts);cap.update({'measured':ans,'catalog':rec});b.store()
 b.check('Exactly 19 + 30 stopped mechanical plates, including registration blanks',len(b.meta['captures'])==49)
 b.check('Zero reported WebGL errors',not any(v['gl'] for v in b.meta['captures']))
 b.check('No script, missing-file or failed-request error',not (b.meta['errors'] or b.meta['missing'] or b.meta['failed']))
 dump(b.out/'catalog.json',scores);sheets(b,scores)
if __name__=='__main__':
 with A('physical-stops',700,410) as b:plates(b)
