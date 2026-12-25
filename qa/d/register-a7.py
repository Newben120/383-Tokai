"""Fit approximate camera extrinsics of a CC0, same-family A7 photo. Not A4 metrology.
2D anchors are manual controls (px in the 960x640 derivative); world positions are
A4 model features. Pixel residuals measure only placement in this adjusted view.
"""
import numpy as np,json,pathlib,subprocess,hashlib
from scipy.optimize import least_squares
p=pathlib.Path(__file__).resolve().parents[2]; qa=p/'qa/d/d2';snap=qa/'license/maeda-A7-20260205.jpg'
js="""import{chart}from'./site/a/head-loft.js';import{FORMATION}from'./site/spec.js';const f=chart(1);const points=[[-.796,3.135],[.796,3.135],[-.567,1.833],[.567,1.833],[0,1.833]].map(([u,y])=>{let v=f(u,y);v[0]+=FORMATION[0].x;return v});
for(const c of FORMATION.slice(0,5))points.push([c.x-c.length/2,1.635,1.425]);console.log(JSON.stringify(points));"""
X=np.array(json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=p)));uv=np.array([[637,212],[811,212],[683,379],[817,379],[752,378],[381,386],[260,400],[185,410],[137,416],[101,421]],float)
names=['secondary left','secondary right','lower left','lower right','front film centre','car1-2 joint band','car2-3 joint band','car3-4 joint band','car4-5 joint band','car5-6 joint band'];w=np.array([1,1,1,1,.7,.9,.7,.6,.5,.5])
def axes(t):
 cx,cy,cz,ya,ti,roll,ff=t;y=np.deg2rad(ya);t=np.deg2rad(ti);rot=np.deg2rad(roll)
 d=np.array([-np.cos(t)*np.cos(y),np.sin(t),-np.cos(t)*np.sin(y)])
 right=np.cross(d,[0,1.,0]);right/=np.linalg.norm(right);up=np.cross(right,d)
 return np.array([cx,cy,cz]),d,right*np.cos(rot)+up*np.sin(rot),up*np.cos(rot)-right*np.sin(rot)
def project(t):
 c,f,right,up=axes(t);V=X-c;dep=V@f;fx=t[-1]/36*960;return np.stack((480+fx*(V@right)/dep,320-fx*(V@up)/dep),1)
error=lambda t:np.r_[((project(t)-uv)*w[:,None]).ravel(),(t[-1]-186)*.18,t[-2]*2]
S=least_squares(error,[106,1.3,11,10.0,.3,0,186],bounds=([84,.25,3,1,-6,-3,145],[135,4.5,25,25,6,3,235]),loss='soft_l1')
t=S.x;c,f,right,up=axes(t);tar=c+f*50;fov=2*np.arctan(12/t[-1])*180/np.pi;pred=project(t)
r={'author':'/root/train383_d_ultra','fixture':'qa/d/d2/license/maeda-A7-20260205.jpg','sha256':hashlib.sha256(snap.read_bytes()).hexdigest(),'reference':'https://commons.wikimedia.org/wiki/File:JRC_Series383-A7_Shinano-1.jpg','credit':'MaedaAkihiko, 2026-02-05 09:53, Inariyama – Shinonoi, A7, CC0 1.0','license':'https://creativecommons.org/publicdomain/zero/1.0/','modelVariant':'Model A4 / 2026-08-20, track set to straight / approximate synthetic surroundings, not identical equipment, operator, season, finish wear, or capture conditions. The original photograph is cropped/edited; its 186mm equivalent EXIF is a loose prior. Neither altitude, perspective, nor pixel residual is a measured train dimension.','referenceSize':[960,640],'projectionModel':'right-handed pinhole, no lens distortion; estimate world origin XYZ, yaw/pitch/roll in deg and focal length 35mm eq. Input residuals from visual selection. Overdetermined robust least-squares.','params':list(t),'position':list(c),'target':list(tar),'cameraUp':list(up),'fovVerticalDeg':fov,'rmsPx':np.sqrt(np.mean(np.sum((pred-uv)**2,axis=1))),'features':[{'name':n,'world':list(x),'refPx':list(u),'modelPx':list(v),'deltaPx':float(np.linalg.norm(u-v))}for n,x,u,v in zip(names,X,uv,pred)]}
(qa/'a7-registration.json').write_text(json.dumps(r,indent=2,ensure_ascii=False));print('camera',r['position'],r['target'],r['cameraUp'],r['fovVerticalDeg'],r['rmsPx']);print(np.round(pred-uv,1))
