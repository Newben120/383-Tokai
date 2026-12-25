"""Actual app, no substitute assets: 720p/24-fps silent inspection film.
The deterministic 120 Hz animation and 24 fps encode are independent of the much longer wall-clock software render. A separate no-caption original is preserved.
"""
from pathlib import Path
from datetime import datetime,timedelta,timezone
import sys,json,base64,io,subprocess
from PIL import Image,ImageDraw,ImageFont
here=Path(__file__).resolve().parent;sys.path.insert(0,str(here.parents[1]/'f'));import rig
rig.QA=here
out=here/'sequence-hd';out.mkdir(exist_ok=True)
W,H,FPS,FOOT=1280,720,24,100
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
F={i:ImageFont.truetype(font,i) for i in [18,24,28]}
def stamp():return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
def pipe(name,n):
 return subprocess.Popen(['ffmpeg','-nostdin','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{n}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-threads','1','-crf','18','-preset','fast','-tune','animation','-pix_fmt','yuv420p','-movflags','+faststart','-metadata','artist=Agent E (train383_e_ultra)','-metadata','comment=Render of live Three.js 383 A4 exhibit; output at 24 fps, not a rendering-speed measurement.',str(out/name)],stdin=subprocess.PIPE)
JA={'starting':'起動','running':'巻き取り中','braking':'減速中','stopping':'停止操作','paused':'途中停止','still':'停止中'}
start=stamp();logs=[];o=[];wallStart=datetime.now(timezone.utc)
with rig.Bench('sequence-hd',width=W,height=H,dpr=1,live=False) as b:
 b.meta.update({'render':'/root/train383_e_ultra','qa':'/root/train383_e_ultra','filmAt':start,'scope':'Original authored 383 A4 exhibit, no outside footage, no scenic retouch. 1280x720 WebGL frames, Chromium 158 SwiftShader. One frame for every 5 integration ticks. 24 fps encode; NOT measured GPU FPS. Screenshots are lossless PNGs; MP4 is lossy, with a separate label-free version.'})
 p=b.page;e=p.evaluate
 e("""()=>{let q=unit,s=q.state;s.solo=true;s.time='day';s.muted=true;q.setQuality('high');
  q.ui.rig.switchTo('sideRoll',2);q.ui.rig.angle(q.ui.rig.fov*.82);q.lab.setBlind('side',7,2);for(let j=0;j<180;j++)q.update(1/120);q.render();}""")
 original=pipe('383-A4-Roll-Original-720p.mp4',H);final=pipe('383-A4-Roll-Inspection.mp4',H+FOOT)
 paused=False;nPause=0;sideEnd=0;reverse=False;sideHold=0;shot='side';frontFrames=0;frontEnd=0
 manifest=(out/'frames.ndjson').open('w',encoding='utf8')
 try:
  for i in range(650):
   t=i/FPS;cmd='';action=''
   if shot=='side':
    if i==20:cmd="unit.lab.setBlind('side',22,2)";action='07→22'
    if logs and not paused and not reverse and logs[-1]['position']>=10.25:
     cmd="unit.lab.stopBlind('side',2)";action='stop midway';paused=True
    if logs and logs[-1]['phase']=='paused' and paused:
     nPause+=1
     if nPause==17:cmd="unit.lab.setBlind('side',22,2)";action='resume'
    if logs and logs[-1]['position']==22 and not reverse:
     sideEnd+=1
     if sideEnd==9:cmd="unit.state.time='night'";action='night backlight'
     if sideEnd==30:cmd="unit.lab.setBlind('side',20,2)";action='reverse 22→20';reverse=True
    if reverse and logs and logs[-1]['position']==20:
     sideHold+=1
     if sideHold>16:
      shot='front';cmd="unit.state.time='day';unit.ui.rig.switchTo('frontRoll',1);unit.ui.rig.angle(unit.ui.rig.fov*.88)";action='panorama head'
   if shot=='front':
    frontFrames+=1
    if frontFrames==17:cmd="unit.lab.setBlind('front',9)";action='05→09'
    if frontFrames>17 and logs and logs[-1]['position']==9 and logs[-1]['shot']=='front':
     frontEnd+=1
     if frontEnd>=23:break
   if cmd:e(cmd)
   row=e("""k=>{const u=unit;for(let n=0;n<5;n++)u.update(1/120);u.render();
    const gl=u.renderer.getContext(),r=k==='side'?u.state.motion.blinds.side[1]:u.state.motion.blinds.front;
    return {jpg:u.renderer.domElement.toDataURL('image/jpeg',.975).split(',')[1],
     position:r.position,number:r.current,target:r.target,phase:r.phase,velocity:r.speed,light:r.light,
     gl:gl.getError(),time:u.state.time,view:u.ui.rig.id,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]}}""",shot)
   im=Image.open(io.BytesIO(base64.b64decode(row.pop('jpg')))).convert('RGB');assert im.size==(W,H) and row['gl']==0
   row.update({'index':i,'controlTime':t,'shot':shot,'action':action,'dateJST':stamp()});logs.append(row)
   manifest.write(json.dumps(row,ensure_ascii=False)+'\n');manifest.flush()
   original.stdin.write(im.tobytes())
   frame=Image.new('RGB',(W,H+FOOT),'#111c22');frame.paste(im,(0,0));d=ImageDraw.Draw(frame)
   d.rectangle((0,H,8,H+FOOT),fill='#dd841f')
   label='側面行先幕・2号車' if shot=='side' else '正面種別幕・長野方'
   d.text((26,H+7),f"{label}    現在 {row['number']:02d}  →  目標 {row['target']:02d}     {JA.get(row['phase'],row['phase'])}",font=F[28],fill='#f4eedf')
   d.text((910,H+13),f"実験時間 {t:05.2f} 秒  ／  24 fps",font=F[18],fill='#dbe5e5')
   d.text((26,H+48),'383系A4・Phase 1 ｜ 幕・車体 A　環境 D　巻取・撮影・検証 E（train383_e_ultra）　統合 F',font=F[18],fill='#cad5d8')
   d.text((26,H+74),f"撮影開始 {start}\u3000 ／\u3000 Chromium 158・SwiftShader\u3000 ／\u3000 巻取り速度・意匠には未実測箇所があります",font=F[18],fill='#99a9b0')
   final.stdin.write(frame.tobytes())
   if i%48==0:print('encoded',i,'time',round(t,1),shot,row['position'],flush=True)
 finally:
  manifest.close()
  for proc in (original,final):
   proc.stdin.close();assert proc.wait()==0
 ended=stamp()
 b.meta['film']={'original':'383-A4-Roll-Original-720p.mp4','withCredits':'383-A4-Roll-Inspection.mp4',
   'wallStartJST':start,'wallEndJST':ended,'wallElapsedSeconds':round((datetime.now(timezone.utc)-wallStart).total_seconds(),3),
   'frames':len(logs),'fps':FPS,'playbackSeconds':len(logs)/FPS,'simulationStepSeconds':1/120,'muted':True,
   'frameManifest':'frames.ndjson','sequence':['side 07–22, stop/restart between 10 and 11','side 22 night reverse through 21 to 20','front 05,06,07,08,09 (同文コマも維持)']}
 b.check('all side frames 07..22 physically traversed',list(dict.fromkeys(z['number'] for z in logs if z['shot']=='side'))==list(range(7,23)))
 b.check('pause on fractional centre, no teleport',any(z['phase']=='paused' and 10<z['position']<11 for z in logs))
 b.check('stops at side 20 after reversal',any(z['shot']=='side' and z['position']==20 and z['target']==20 for z in logs))
 b.check('front 05..09 inclusive',list(dict.fromkeys(z['number'] for z in logs if z['shot']=='front'))==list(range(5,10)))
 b.check('no JS, GL, or missing resources',not b.meta['errors'] and not b.meta['failed'] and not b.meta['missing'] and all(z['gl']==0 for z in logs))
print('Saved',len(logs),'actual frames;',round(len(logs)/FPS,2),'s playback. Wall capture time in session.json.')
