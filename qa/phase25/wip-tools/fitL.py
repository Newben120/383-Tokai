# fitL.py NAME SIDE size pts "u,v,x,y;..." -> refs/NAME.json, solves
import json,sys,subprocess,numpy as np
ys=[.882,1.03,1.06,1.12,1.2,1.3,1.4,1.5,1.6,1.7,2.0,2.4,2.6,2.8,2.92,3.0,3.045,3.112];zs=[1.284,1.284,1.291,1.309,1.334,1.365,1.391,1.409,1.419,1.4235,1.426,1.4205,1.4115,1.398,1.385,1.367,1.354,1.331]
n,s,size,pts=sys.argv[1],int(sys.argv[2]),[int(v) for v in sys.argv[3].split('x')],sys.argv[4]
P=[]
for q in pts.split(';'):
    v=[float(t) for t in q.split(',')];z=v[4] if len(v)>4 else float(np.interp(v[3],ys,zs));P.append(v[:4]+[s*z])
g=[]
for ex in (12,5,0,-5,-12):
  for ez in (8,14):
    for f in (1500,2500,3500):
      yaw=np.arctan2(-ex,ez);g.append([ex,2.2,s*ez,float(yaw),0,0,f])
json.dump({'size':size,'side':s,'pts':P,'guess':g},open(f'/tmp/claude-0/s/801663201691/scratchpad/refs/{n}.json','w'))
print(subprocess.run([sys.executable,'-I','/tmp/claude-0/s/801663201691/scratchpad/tools/fit.py',f'/tmp/claude-0/s/801663201691/scratchpad/refs/{n}.json'],capture_output=True,text=True).stdout)
