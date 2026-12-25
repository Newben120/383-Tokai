"""E: Actual 383 Site window, not stubs. Capture consecutive film positions and tilt comparison.
Uses a literal v3 file route in a software WebGL2 browser; production Sites verification belongs to F.
"""
from pathlib import Path
import sys,json,math
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[1]/'f'))
import rig
from PIL import Image,ImageDraw,ImageFont
rig.QA=here
name='rendered'
with rig.Bench(name,width=840,height=480,dpr=1,live=False) as b:
    b.meta.update({'render':'/root/train383_e_ultra','qa':'/root/train383_e_ultra','scope':'Actual local production modules. Static camera + controlled 1/120 s motion, no stubs. Not a physical device or onboard footage.'})
    p=b.page;e=p.evaluate
    def shoot(name): b.shoot(name)
    def tick(n=1):e('(n)=>{for(let i=0;i<n;i++)unit.update(1/120);unit.ui.tick(true)}',n)
    def view(id,n=2):assert e('([v,n])=>unit.ui.rig.switchTo(v,n)',[id,n])
    def s(cmd):return e('()=>{const q=unit,s=q.state,b=q.lab,m=s.motion;'+cmd+'}')
    s("s.solo=true;q.setQuality('high');s.time='day';")
    view('sideRoll',2)
    s("b.setBlind('side',7,2);")
    tick(160)
    assert s("return m.blinds.side[1].position") ==7
    shoot('01-side07')
    s("b.setBlind('side',22,2);")
    def reach(target):
        return e('t=>{let n=0;while(unit.state.motion.blinds.side[1].position<t&&n++<3800)unit.update(1/120);return unit.state.motion.blinds.side[1].position}',target)
    reach(7.50);shoot('02-side07-08')
    reach(10.42);s("b.stopBlind('side',2);");tick(100)
    z=s("return {...m.blinds.side[1]}");assert z['paused'] and 10.42<z['position']<10.8,z
    shoot('03-side10-11-paused')
    s("b.setBlind('side',22,2);");reach(22);tick(20)
    assert s("return m.blinds.side[1].position") ==22
    shoot('04-side22-day')
    s("s.time='night';");tick(3);shoot('05-side22-night')
    s("s.rollLight=false;");tick(60);shoot('06-side22-night-off')
    s("s.rollLight=true;b.setBlind('side',7,2);");tick(40);shoot('07-side22-reverse')
    # Cant remains part of the track; disabling pendulum changes only the body.
    s("s.solo=false;s.time='day';s.speed=100;s.direction=1;s.cant=80;s.radius=400;s.tilt=false;")
    view('front',1);tick(880)
    u=s("return {r:m.cars[0].roll,g:m.bank,w:m.cars[0].bogies[0].yaw}");assert abs(u['r'])<.00001 and u['g']>0
    shoot('08-front-cant-only')
    s("s.tilt=true;");tick(390)
    v=s("return {r:m.cars[0].roll,g:m.bank,w:m.cars[0].bogies[0].yaw}")
    assert abs(v['g']-u['g'])<1e-8 and abs(v['w']-u['w'])<1e-8 and v['r']>.071
    shoot('09-front-cant-and-tilt')
    b.meta['controlled']={'paused':z,'cantOnly':u,'cantAndTilt':v};b.check('Local assets loaded',not b.meta['missing'] and not b.meta['failed'])
    b.check('No uncaught browser errors',not b.meta['errors'])
imgs=here/name
rows=json.loads((imgs/'session.json').read_text())['captures']
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
try: f=ImageFont.truetype(font,14)
except: f=ImageFont.load_default()
panels=[('01-side07','07 Nagoya'),('02-side07-08','07 > 08'),('03-side10-11-paused','between 10 and 11 / paused'),('04-side22-day','22 Kiso-Fukushima'),('05-side22-night','22 / lit at night'),('06-side22-night-off','22 / interior lamp off')]
sheet=Image.new('RGB',(840,3*151+55),'#10171d');d=ImageDraw.Draw(sheet)
for i,(n,label) in enumerate(panels):
    im=Image.open(imgs/(n+'.png')).convert('RGB')
    # Use full frame, do not move or repair any rendered pixels.
    im.thumbnail((410,123),Image.Resampling.LANCZOS)
    x=(i%2)*420+(420-im.width)//2;y=i//2*151;sheet.paste(im,(x,y));d.text(((i%2)*420+14,y+126),label,font=f,fill='#dde6eb')
d.text((12,456),'Phase 1 / A: body & roll, D: light, E: transport, F: viewer | Render / QA: Agent E',font=f,fill='#bbcbd4')
d.text((12,478),rows[0]['jst']+'  Chromium 158 / WebGL2 SwiftShader | Unmodified originals in rendered/',font=f,fill='#bbcbd4')
sheet.save(imgs/'roll-compare.jpg',quality=94)
print('Saved',len(rows),'unmodified renders plus 1 credited comparison sheet.')
