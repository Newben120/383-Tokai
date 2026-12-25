"""Actual integrated blind motion as a short, silent QA film. No invented in-between frames."""
from pathlib import Path
import sys,io,base64,json,math,subprocess
from datetime import datetime,timedelta,timezone
from PIL import Image,ImageDraw,ImageFont
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[1]/'f'));import rig
def stamp():return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
rig.QA=here
W,H,FPS=704,396,15
out=here/'sequence';out.mkdir(exist_ok=True)
fontpath='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
titleFont=ImageFont.truetype(fontpath,17);fineFont=ImageFont.truetype(fontpath,11)
def enc(fname,height):
 return subprocess.Popen(['ffmpeg','-nostdin','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{height}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-threads','1','-crf','19','-preset','fast','-tune','animation','-pix_fmt','yuv420p','-movflags','+faststart','-metadata','comment=383 A4 Phase 1 | Generated directly from the local interactive Three.js scene; no field recordings.','-metadata','artist=Agent E, spatial and motion QA',str(out/fname)],stdin=subprocess.PIPE)
logs=[]
with rig.Bench('sequence',width=W,height=H,dpr=1,live=False) as b:
 b.meta.update({'render':'/root/train383_e_ultra','qa':'/root/train383_e_ultra','filmAt':stamp(),'style':'All video frames rendered in the real application; fixed 1/120s physics, 15 encoded fps; encoding frame rate is NOT a performance measurement. No edited scenic pixels. No sound.'})
 p=b.page;e=p.evaluate
 # A known reel reaches the first frame by the real mechanism before recording.
 e("""()=>{let q=unit,s=q.state;s.solo=true;s.time='day';s.muted=true;q.setQuality('high');
  q.ui.rig.switchTo('sideRoll',2);q.lab.setBlind('side',7,2);for(let j=0;j<172;j++)q.update(1/120);q.render();}""")
 clean=enc('383-Roll-Original.mp4',H)
 show=enc('383-Roll-Inspection.mp4',H+72)
 base=stamp();paused=False;pauseFrames=0;atEnd=0;night=False;reverse=False;ended=0
 try:
  for i in range(330):
   # From an actual captured position, not from expected nominal time.
   cmd=''
   if i==14:cmd="unit.lab.setBlind('side',22,2)"
   if logs and not paused and not reverse and logs[-1]['position']>=10.30:
    cmd="unit.lab.stopBlind('side',2)";paused=True
   if logs and logs[-1]['phase']=='paused' and paused:
    pauseFrames+=1
    if pauseFrames==11:cmd="unit.lab.setBlind('side',22,2)"
   if logs and logs[-1]['position']==22 and not reverse:
    atEnd+=1
    if atEnd==5:cmd="unit.state.time='night'";night=True
    if atEnd==14:cmd="unit.lab.setBlind('side',21,2)";reverse=True
   if reverse and logs and logs[-1]['position']<=21.000001:
    ended+=1
    if ended>14:break
   if cmd:e(cmd)
   res=e("""()=>{const u=unit;for(let n=0;n<8;n++)u.update(1/120);u.render();
    const g=u.renderer.getContext(),b=u.state.motion.blinds.side[1];
    return {jpg:u.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1],
     position:b.position,number:b.current,target:b.target,phase:b.phase,moving:b.moving,
     velocity:b.speed,light:b.light,gl:g.getError(),time:u.state.time,buffer:[g.drawingBufferWidth,g.drawingBufferHeight]}}""")
   jpg=res.pop('jpg');assert res['gl']==0
   im=Image.open(io.BytesIO(base64.b64decode(jpg))).convert('RGB')
   assert im.size==(W,H),im.size
   rec=dict(encodedFrame=i,second=i/FPS,capturedJST=stamp(),**res);logs.append(rec)
   clean.stdin.write(im.tobytes())
   frame=Image.new('RGB',(W,H+72),'#10191f');frame.paste(im,(0,0));d=ImageDraw.Draw(frame)
   ja={'starting':'起動','running':'巻取り中','braking':'減速','stopping':'停止操作','paused':'途中停止','still':'停止'}
   title=f"側面方向幕  2号車   現在 {res['number']:02d}  →  目標 {res['target']:02d}     {ja.get(res['phase'],res['phase'])}"
   d.text((15,H+4),title,font=titleFont,fill='#f3f1db')
   d.text((15,H+31),'正面・側面幕制作 A ／ 巻取り・撮影・動作検証 E ／ 環境 D ／ 統合 F   |   383系 A4・Phase 1',font=fineFont,fill='#d0d9dc')
   d.text((15,H+49),f'{base} JST   |   Chromium 158 / WebGL2 SwiftShader   |   展示用速度・実車実測ではありません',font=fineFont,fill='#8fa3ac')
   show.stdin.write(frame.tobytes())
   if i%30==0:print('frames',i,'roll',round(res['position'],3),flush=True)
 finally:
  for proc in [clean,show]:
   proc.stdin.close();code=proc.wait();assert not code,code
 b.meta['film']={'fps':FPS,'unmodifiedFrames':len(logs),'renderStartJST':base,'renderEndJST':stamp(),'output':['383-Roll-Original.mp4','383-Roll-Inspection.mp4'],'reelSequence':[7,22,21],'filesWithNoMusicOrOtherSound':True}
 (out/'motion.json').write_text(json.dumps(logs,ensure_ascii=False,indent=1))
 b.check('day roll 07..22 and night reverse to 21',res['position']==21 and night and reverse)
 b.check('true intermediate hold',pauseFrames>=11)
 b.check('no JS, GL, or failed loads',not b.meta['errors'] and not b.meta['failed'] and not b.meta['missing'] and all(x['gl']==0 for x in logs))
print('Done',len(logs),'frames /',len(logs)/FPS,'seconds')
