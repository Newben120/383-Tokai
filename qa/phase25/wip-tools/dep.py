# dep.py : ray through a rectified point (x,y on plane .95) evaluated at other depths
import json,sys
S='/tmp/claude-0/s/801663201691/scratchpad'
C={'R1':('1',(.077,.12),.06),'R2':('2',(.01,-.065),.02),'R3':('3',(.003,.05),0),'R4':('4',(-.01,-.06),.01),'R5':('5',(.005,-.07),.01),'R6':('6',(.11,.04),.02),'L1':('f47',(.087,.26),.025),'L2':('f50',(0,0),.06),'L3':('f52',(.026,.086),.04),'L4':('f49',(.036,.086),.04),'L5':('f51',(.125,.024),.08),'L2b':('f48',(-.11,-.083),.05),'L6':('f43.k',(.05,.037),.045)}
for a in sys.argv[1:]:
    k,x,y=a.split(',');c,d,dy=C[k];x=float(x);y=float(y)
    p=json.load(open(f'/home/user/383-Tokai/qa/phase25/F/cameras/a5-2026-car{c}.json' if len(c)==1 else f'{S}/refs/{c}'+('.json' if c.endswith('.k') else '.cam.json')))['p']
    ddx=d[1]+(d[0]-d[1])*min(1,max(0,(x+7.2)/14.4));ex,ey,ez=p[0]+ddx,p[1]+dy,abs(p[2])
    o=[]
    for z in (.8,.86,.95,1.0,1.05,1.1,1.15,1.2,1.25,1.28):
        t=(ez-z)/(ez-.95);o.append(f'{z:.2f}:{ex+(x-ex)*t:.2f},{ey+(y-ey)*t:.3f}')
    print(a,'cam %.1f %.2f %.1f'%(ex,ey,ez),'|',' '.join(o))
