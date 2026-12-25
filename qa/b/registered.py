"""Camera-registered B bogie comparison. The two wheel-hubs and railhead are
registration references, NOT independent accuracy evidence. Camera position
is inferred (original EXIF is not used for extrinsic calibration)."""
from pathlib import Path as P
import sys, math,json, numpy as np,base64,os
from scipy.optimize import least_squares
from PIL import Image,ImageDraw,ImageFont
ROOT=P(__file__).resolve().parents[2];sys.path.insert(0,str(ROOT/'qa/f'))
import rig
rig.QA=ROOT/'qa/b'
W,H=1280,360
ext=P(os.environ.get('B_PHOTO_DIR','/tmp/383-b-reference-20261224'))
sources={'006':{'car':6,'bogie':1,'label':'Powered | C-DT61 family','url':'https://commons.wikimedia.org/wiki/File:JR_Central_383_series_EMU_006.jpg','points':[263,206,971,205,301]},
         '007':{'car':1,'bogie':0,'label':'Trailer | C-TR245 family','url':'https://commons.wikimedia.org/wiki/File:JR_Central_383_series_EMU_007.jpg','points':[312,213,998,213,301]}}
# Fix standoff; remaining projection is estimated by side-on axle spacing and
# hub height + approximate rail line. Equal x/y scales, no mesh deformation.
def project(pts,params,world=False):
 tx,ty,el,fov,roll=params
 ry=math.radians(el); rr=math.radians(roll)
 fw=np.array([0,-math.sin(ry),math.cos(ry)])
 up=np.array([0,math.cos(ry),math.sin(ry)])
 right=np.array([-1.,0,0]);up=up*math.cos(rr)-right*math.sin(rr);right=np.cross(fw,up)
 t=np.array([tx,ty,-1.02])
 eye=t-8*fw
 if world:return eye.tolist(), t.tolist(), up.tolist()
 rel=np.array(pts)-eye
 f=.5*H/math.tan(math.radians(fov/2))
 return np.stack([W/2+f*(rel@right)/(rel@fw),H/2-f*(rel@up)/(rel@fw)],axis=1)
def camera(t):
 # Front bearing cover surface z is estimated, kept constant across the two references.
 pts=[[1.125,.405,-1.02],[-1.125,.405,-1.02],[0,0,-.57]]
 def resid(p):
  uv=project(pts,p)
  return np.r_[uv[:2].ravel(),uv[2,1]]-t
 r=least_squares(resid,[0,.5,9,8.5,0],bounds=([-1,-1,-10,3,-5],[1,2,50,20,5]))
 return dict(parameters=r.x.tolist(),eye=project(pts,r.x,True)[0],target=project(pts,r.x,True)[1],up=project(pts,r.x,True)[2],fov=r.x[3],registrationErrorPx=r.fun.tolist())
def font(size):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',size)
def report(b,filename,render,e):
 ref=Image.open(ext/f'commons-{filename}.jpg').convert('RGB')
 ref.thumbnail((W,H));ren=Image.open(render).convert('RGB')
 # Preserve the full photographs, with labels OUTSIDE both frames. 
 board=Image.new('RGB',(W,2*H+162),'#15201f');d=ImageDraw.Draw(board)
 d.text((18,7),e['label']+'   /   Reference: Tennen-Gas, 2008-04-05 (not confirmed A4)',font=font(17),fill='#ecf3e8')
 board.paste(ref,(0,34))
 d.text((18,H+39),'A4 model  /  '+str(e['car'])+' car, '+('Nagoya' if e['bogie'] else 'Nagano')+'-end truck  /  estimated camera, overcast  /  '+b.meta['jst'],font=font(16),fill='#ecf3e8')
 board.paste(ren,(0,H+68))
 d.text((18,2*H+77),'Reference: '+e['url']+'  |  photo resized only',font=font(15),fill='#e5ebd4')
 d.text((18,2*H+102),'Photo and comparison plate: CC BY-SA 3.0  |  https://creativecommons.org/licenses/by-sa/3.0/',font=font(15),fill='#e5ebd4')
 d.text((18,2*H+129),'Phase 1  |  scene: A-F  |  mechanical revision, registration, render & QA: B / train383_b_ultra   |   WebGL2 / SwiftShader',font=font(14),fill='#a9c5bc')
 board.save(b.out/f'TG-{filename}-comparison.jpg',quality=92,subsampling=0)
def main(tag='registered'):
 with rig.Bench(tag,W,H,save=False) as b:
  b.meta.update(creator='Integrated A–F scene, B running gear',render='train383_b_ultra',qa='train383_b_ultra',note='Two axle centers and railhead used for registration, not independent accuracy proof.',referenceDate='2008-04-05',referenceAuthor='Tennen-Gas',comparisonLicense='CC BY-SA 3.0')
  for num,v in sources.items():
   p=camera(np.array(v['points'])); inp={**v,**p}
   result=b.page.evaluate("""async o=>{const u=unit,s=u.state,gl=u.renderer.getContext();
    s.time='overcast';u.setQuality('high');u.ui.rig.switchTo('bogie',o.car);
    u.update(0);u.renderer.setDrawingBufferSize(1280,360,1);
    const c=u.cars[o.car-1], center=c.car.bogies[o.bogie];s.forceDetail=true;s.lodByCar.fill(2);s.lodByCar[o.car-1]=0;
    for(const ci of u.cars){ci.a.update?.(s,0);ci.b.update?.(s,0);ci.c.update?.(s,0)}
    u.worldModel.update(s,0);u.scene.updateMatrixWorld(true);
    const cam=u.camera.clone(),tg=cam.position.clone();
    cam.position.fromArray(o.eye);tg.fromArray(o.target);cam.position.x+=center;tg.x+=center;
    c.root.localToWorld(cam.position);c.root.localToWorld(tg);cam.up.fromArray(o.up);cam.aspect=1280/360;cam.fov=o.fov;
    cam.lookAt(tg);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);u.renderer.render(u.scene,cam);gl.finish();
    const blob=await new Promise(res=>u.renderer.domElement.toBlob(res));const b64=await new Promise(res=>{let r=new FileReader();r.onload=()=>res(r.result.split(',')[1]);r.readAsDataURL(blob)});
    return {b64,draw:u.renderer.info.render.calls,tris:u.renderer.info.render.triangles,gl:gl.getError(),cam:cam.position.toArray(),quat:cam.quaternion.toArray()};
   }""",inp)
   path=b.out/f'TG-{num}-model.png';path.write_bytes(base64.b64decode(result.pop('b64')));stamp=rig.now();b.meta['captures'].append(dict(reference=num,url=v['url'],input=inp,saved=stamp,sha256=rig.sha(path.read_bytes()),**result))
   report(b,num,path,v);print(num,stamp,result,p,flush=True)
  b.meta['end']=rig.now();rig.dump(b.out/'session.json',b.meta)
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'registered')
