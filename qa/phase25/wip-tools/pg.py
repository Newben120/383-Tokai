import sys;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
from inv import at
L=lambda a,b:(240+a/4.65,480+b/4.65);R=lambda a,b:(1340+a/3.72,300+b/3.72)
def show(n,c,p,zs):print(n,' '.join('z%+.2f:x%.3f,y%.3f'%(z,*at(c,*p,2,z)[:2]) for z in zs))
Z=(-.6,-.5,-.4);Y=(.4,.5,.6)
show('L near A','f50',L(910,252),Z);show('L near B','f50',L(1545,300),Z);show('L far 1','f50',L(545,335),Y);show('L far 2','f50',L(1165,362),Y)
show('R near 1','2',R(430,252),Y);show('R near 2','2',R(25,360),Y)
show('L ped A base L','f50',L(760,395),Z);show('L ped A base R','f50',L(1060,412),Z);show('ped top','f50',L(910,292),Z)
show('drum L','f50',L(90,235),(-.4,-.3,0,.3));show('drum R','f50',L(295,235),(-.4,-.3,0,.3));show('drum top','f50',L(190,102),(-.4,-.3,0,.3));show('drum foot','f50',L(190,370),(-.4,-.3,0,.3))
show('beam L','f50',L(610,265),(-.35,-.25,0));show('beam R','f50',L(1475,300),(-.35,-.25,0))
show('housing L','f50',L(1210,215),(-.25,-.15,0));show('housing R','f50',L(1330,215),(-.25,-.15,0));show('housing top','f50',L(1260,165),(-.25,0))
show('R housing l','2',R(500,180),(0,.15,.25));show('R housing r','2',R(668,180),(0,.15,.25));show('R tie foot','2',R(655,140),(0,.1,.2))
show('silver L','f50',L(690,185),(-.3,-.15,0,.15));show('silver R','f50',L(840,205),(-.3,-.15,0,.15))
show('hook','f50',L(1642,205),(-.5,-.3,0));show('Rpipe','2',R(740,170),(0,.2,.4));show('Rhook','2',R(853,190),(0,.3,.5));show('tie foot L','f50',L(850,205),(-.2,0,.2));show('arm foot L','f50',L(1170,205),(-.1,0,.1))
from prj import pr
def r(n,P):
    a=pr('2',P);b=pr('f50',[P[0],P[1]+.065,P[2]]);print(n,P,'R crop',round((a[0]-1340)*3.72),round((a[1]-300)*3.72),'L crop',round((b[0]-240)*4.65),round((b[1]-480)*4.65))
for z in (-.6,-.45,-.3,0):r('drum top',[9.21,3.715,z]);r('drum foot',[9.21,3.40,z])
