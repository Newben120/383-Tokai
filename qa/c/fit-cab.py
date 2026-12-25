"""Estimate one display camera by fitting simple point correspondences on a released photograph.
NOT a vehicle survey. Photographed vehicle number and camera intrinsics unknown.
All physical coordinates are current model coordinates, metres above the interior floor.
Downsampled source: 960x720, qa/f/real-photos/cab.json (licence, camera date, source).
"""
import numpy as np, json
from pathlib import Path
from scipy.optimize import least_squares
H=Path(__file__).resolve().parent
# names, model XYZ, hand readings in px on the actual photograph, design weights.
p=[
 ('main-left-dial',[9.479,1.024,-.849],[367,256],1.2),
 ('speed-dial',[9.479,1.024,-.673],[428,257],1.2),
 ('green-lamp',[9.480,1.001,-.767],[398,273],1.0),
 ('indication-bank',[9.485,.929,-.761],[398,298],1.0),
 ('front-colour-monitor',[9.458,1.014,-.455],[500,269],.92),
 ('wing-gauge-forward',[9.406,1.043,-.114],[644,277],1.1),
 ('wing-gauge-aft',[9.267,1.043,-.114],[668,289],1.1),
 ('handset',[8.645,.946,-.17],[811,421],.97),
 ('seat-back-left-shoulder',[8.647,.950,-.855],[238,408],1.),
 ('seat-back-right-shoulder',[8.647,.950,-.389],[601,406],1.),
 ('ledge-left-corner',[9.208,.80,-1.058],[267,376],.80),
 ('ledge-right-corner',[9.208,.80,-.231],[589,375],.80),
 ('wing-near-edge',[8.537,.829,-.145],[846,548],.82),
]
A=np.array([a for _,a,b,q in p]);B=np.array([b for _,a,b,q in p]);wt=np.array([q for _,a,b,q in p])
def project(theta,A):
 cx,cy,cz,yaw,pitch,roll,fov=theta
 yaw,pitch,roll=np.deg2rad([yaw,pitch,roll]);V=np.array([np.cos(pitch)*np.cos(yaw),np.sin(pitch),np.cos(pitch)*np.sin(yaw)])
 R=np.cross(V,[0,1,0]);R/=np.linalg.norm(R);U=np.cross(R,V);obj=A-[cx,cy,cz];X=obj@R;Y=obj@U;Z=obj@V
 f=360/np.tan(np.deg2rad(fov/2));return np.column_stack((480+f*(X*np.cos(roll)+Y*np.sin(roll))/Z,360-f*(Y*np.cos(roll)-X*np.sin(roll))/Z))
def residual(t,indx):
 return ((project(t,A[indx])-B[indx])*wt[indx,None]).ravel()
bound=([7.183,1.065,-1.19,-28,-38,-5,38],[8.498,1.826,.1,35,0,5,92])
ss=['fitted','leave-seat-right-out','leave-monitor-out','leave-wing-gauge-out']
start=np.array([8.054,1.48,-.51,0,-13,0,60.]);out={'method':'manual 2D landmarks; constrained pinhole camera fitted to fixed approximate desk geometry, not dimensional validation','source':'../../qa/f/real-photos/cab.json','size':[960,720],'fit':[]}
for name,exclude in zip(ss,[[],[9],[4],[6]]):
 s=np.array([i for i in range(len(p)) if i not in exclude])
 res=least_squares(residual,start,args=(s,),bounds=bound,loss='soft_l1',f_scale=8.0)
 z=res.x;pred=project(z,A);err=np.linalg.norm(pred-B,axis=1)
 out['fit'].append({'test':name,'parameters':dict(zip(['x','y','z','yawDeg','pitchDeg','rollDeg','fov'],z)),'rmsPx':float(np.sqrt(np.mean(err[s]**2))),'medianPx':float(np.median(err[s])),'heldOutErrorsPx':err[exclude].tolist(),'points':[{'name':k[0],'model':k[1],'actualPixel':k[2],'predictedPixel':q.round(1).tolist(),'errorPx':round(float(e),2)} for k,q,e in zip(p,pred,err)]})
print(json.dumps(out['fit'][0],indent=1));(H/'fit-cab-results.json').write_text(json.dumps(out,indent=2))
