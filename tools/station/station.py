"""An old riveted-steel station at night, 1997: 383 series on the Chikuma. Track along X, rail top z=0, platform on -Y."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from real import *
t0=time.time();log=lambda *a:print(f'[{time.time()-t0:.1f}]',*a,flush=True);OFF=set(opt('off','').split(','))
CFG=dict(train='chikuma/train_nagano.blend',f=2706.2,ex=0.,lamp=1.,tail=30.,room=5.,tube=150.,sky=.018,front=1.5,fstop=3.6,up=420.,side=70.,haze=1.,led=3.,clock=1.6)
for kv in opt('set','').split(';'):
    if '=' in kv:k,v=kv.split('=',1);CFG[k]=json.loads(v)
C=lambda k:CFG[k];W,Hh=map(int,opt('size','1268x1015').split('x'))
bpy.ops.wm.open_mainfile(filepath=S+C('train'));sc=bpy.context.scene
for i in range(6):
    for o in bpy.data.collections[f'CAR{i+1}'].objects:o.matrix_world=Matrix.Translation((CX[i],.09,0))@o.matrix_world
FX=-TOTAL/2;CAMX,CY,CZ=-76.943,-3.466,2.643;YAW,PIT=.1908,-.0243;VX,VY=1157,441;PZ=1.04;EDGE=-1.49 # solved from 17 points on the car in the 1997 photograph
fix_materials(lamp=C('lamp'),room=C('room'),snow=False)
for m in bpy.data.materials:
    n=base(m.name)
    if not m.node_tree or not m.users:continue
    t,N,L=nodes(m)
    if 'gate-tail-exit' in n or 'tail-spill' in n:
        e=next(q for q in t.nodes if q.type=='EMISSION');lk=e.inputs['Color'].links
        if lk:v=N('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=(1,.085,.06);L(lk[0].from_socket,v.inputs[0]);L(v.outputs[0],e.inputs['Color'])
        else:e.inputs['Color'].default_value=(1,.085,.06,1)
        e.inputs['Strength'].default_value=C('tail')*(1. if 'exit' in n else .14)
    elif 'tail-lamp-backing' in n or 'tail-moulded' in n:b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');b.inputs['Emission Color'].default_value=(1,.02,.012,1);b.inputs['Emission Strength'].default_value=C('tail')*(.22 if 'backing' in n else .07)
    elif 'roll-film-front' in n:next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=C('front')
GR=[(r'D/(white|orange)$',(.62,.13,.55,(.45,1.6))),(r'D/cabPaint',(.60,.12,.55,(.45,1.6))),(r'D/(brushed|steel|doorSteel|warm)$',(.62,.20,0,(.75,1.7))),(r'D/roof|roofGroove|A/rib',(.95,.34,0,(3.2,3.5))),(r'apron|D/iron',(1.15,.34,0,(.15,1.25))),(r'front-window-frame|window-seal|D/gasket',(.55,.20,0,(.4,1.6))),(r'D/(dark|black)$',(.7,.2,0,(.2,1.4)))]
for m in bpy.data.materials:
    n=base(m.name)
    if not m.users or not m.node_tree:continue
    if 'windscreen' in n and 'P21' in n:dusty(m,.75)
    elif n.startswith('D/glass'):dusty(m,.8)
    elif 'gate-tail-exit' in n:lamp_core(m,.93,1.34,C('tail')*1.25,.09)
    else:
        for k,a in GR:
            if re.search(k,n):weather(m,*a);break
def em(name,col,s):
    m=pbr(name,(0,0,0),.6);b=next(q for q in m.node_tree.nodes if q.type=='BSDF_PRINCIPLED');b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=s;return m
def add(name,b,mats,smooth=False):o=bpy.data.objects.new(name,b.mesh(name,mats,smooth));sc.collection.objects.link(o);return o
beam=ironwork('gantry',(.46,.47,.47),.6,.5,.004);cream=ironwork('cream paint',(.52,.495,.415),.55,.40);ceil=sheeting('ceiling',(.44,.43,.385));pipe=ironwork('white pipe',(.62,.61,.57),.35,.36,.004,.0006);dark=ironwork('dark steel',(.040,.040,.043),.35,.45,.004)
asph=asphalt();cope=coping(EDGE);yel=tactile();conc=pbr('concrete',(.21,.20,.185),.8);weather(conc,1.1,.6,0,(-.3,.9));green=ironwork('green box',(.045,.10,.075),.6,.42);yel2=ironwork('yellow edge',(.55,.40,.06),.6,.42);blk=pbr('ink',(.012,.012,.012),.5);white=em('lit sign',(1,.98,.92),1.6);tube_=[em(f'fluorescent {i}',c,C('tube')*k) for i,(c,k) in enumerate((((.94,1.,.91),1.05),((1.,.97,.88),.95),((.88,1.,.95),1.),((1.,.93,.90),.55)))]
X0,X1=-96.,82.
# ---- platform
b=Bag();nx=int((X1-X0)/.6)
y0,y1=EDGE-.52,-9.;box(b,((X0+X1)/2,(y0+y1)/2,PZ/2),(X1-X0,abs(y1-y0),PZ),0);box(b,((X0+X1)/2,EDGE-.30,PZ/2-.10),(X1-X0,.44,PZ-.2),2)
for i in range(nx):x=X0+.3+i*.6;box(b,(x,EDGE-.26,PZ-.05),(.594,.52,.104),1)
add('platform',b,[asph,cope,conc])
b=Bag();tx=np.arange(-78.,-20,.30);ty=-2.60 # guiding strip: four bars to the tile
for x in tx:
    box(b,(x,ty,PZ+.001),(.296,.298,.006),0)
    for q in range(4):box(b,(x,ty-.1125+.075*q,PZ+.006),(.265,.030,.009),0)
box(b,(30,ty,PZ+.003),(100,.298,.012),0);add('tactile',b,[yel])
b=Bag();r=rng(3) # rows of small raised studs on the coping
for x in np.arange(-78,-40,.05):
    for q in range(6):box(b,(x,EDGE-.09-.07*q,PZ+.003),(.030,.022,.004),0)
add('studs',b,[cope])
# ---- roadbed and rails
b=Bag();bal=pbr('formation',(.050,.041,.034),.95);box(b,(0,8,-.48),(X1-X0+40,40,.30),0);add('formation',b,[bal]);log('stones',track(0.,-84.,X1,(-73.,-40.),1),track(6.5,-84.,X1,(-72.,-44.),2),track(10.3,-84.,X1,(-60.,-44.),4),cess(3.0,-73.,-44.,5),cess(3.5,-73.,-44.,6))
# ---- colonnade and arched roof
PT=5.0;COL=CAMX+7.4+np.arange(-3,28)*PT;cy=CY-.15-.193;SEC=np.array([(CY-l,CZ+h) for l,h in((.17,.50),(.165,.85),(.08,1.10),(-.17,1.30),(-.46,1.53),(-.80,1.74),(-1.15,1.89),(-1.6,1.95),(-2.0,1.88),(-2.3,1.76))])
def smooth(P,n=48):
    from scipy.interpolate import splprep,splev
    k,_=splprep(P.T,s=0);return np.stack(splev(np.linspace(0,1,n),k),1)
cv=smooth(SEC);d=np.gradient(cv,axis=0);nrm=np.stack([-d[:,1],d[:,0]],1);nrm/=np.linalg.norm(nrm,axis=1)[:,None];nrm*=np.sign((nrm@np.array([.3,1.])).mean()) # outward, up
def strip(b,x0,x1,A,B,m): # ribbon between two section curves / planes
    n=len(A);V=np.concatenate([np.stack([np.full(n,x0),A[:,0],A[:,1]],1),np.stack([np.full(n,x1),B[:,0],B[:,1]],1)]);b.add(V,np.array([(i,i+1,i+1+n,i+n) for i in range(n-1)]),m)
b=Bag();PB=Bag();RV=[]
sheet=cv+nrm*.30;strip(b,X0,X1,sheet,sheet,1)
for i in range(4,len(cv),8):box(b,((X0+X1)/2,sheet[i,0],sheet[i,1]-.05),(X1-X0,.05,.09),1) # purlins
for x in COL:
    # plate-girder arch rib: web, two pairs of angles, rivets
    strip(b,x,x,cv+nrm*.02,cv+nrm*.30,0)
    for off in(.0,.075):
        for sx in(-1,1):strip(b,x+sx*.012,x+sx*.012,cv+nrm*off,cv+nrm*off+nrm*.004,0)
    strip(b,x-.085,x+.085,cv,cv,0);strip(b,x-.010,x-.010,cv,cv+nrm*.075,0);strip(b,x-.012,x-.012,cv+nrm*.225,cv+nrm*.30,0)
    s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(cv,axis=0),axis=1))])
    for u in np.arange(.05,s[-1],.095):
        for off in(.040,.262):p=[np.interp(u,s,cv[:,q]+nrm[:,q]*off) for q in(0,1)];RV.append((x-.014,*p,0))
    # built-up column
    h=4.6;box(b,(x,cy,(PZ+h)/2),(.24,.30,h-PZ),0)
    for sy in(-1,1):
        box(b,(x-.128,cy+sy*.145,(PZ+h)/2),(.014,.085,h-PZ),0);box(b,(x,cy+sy*.187,(PZ+h)/2),(.27,.012,h-PZ),0)
        for z in np.arange(PZ+.08,h,.095):RV+= [(x-.137,cy+sy*.145,z,0),(x-.09,cy+sy*.195,z,1)]
    box(b,(x,cy,PZ+.205),(.31,.42,.41),3)
    # rain-water pipe swinging in from the gutter
    pw=smooth(np.array([(cy+.40,4.40),(cy+.32,4.10),(cy+.20,3.82),(cy+.02,3.62),(cy-.16,3.42),(cy-.24,3.12),(cy-.25,2.70),(cy-.25,2.2),(cy-.25,1.5)]),70);PB.add(*tube([(x-.20,p[0],p[1]) for p in pw],np.full(70,.042),20),0)
box(b,((X0+X1)/2,cy,4.55),(X1-X0,.30,.28),0);fa=cv[-1];box(b,((X0+X1)/2,fa[0]+.03,fa[1]+.12),(X1-X0,.05,.36),0);box(b,((X0+X1)/2,fa[0]+.02,fa[1]-.06),(X1-X0,.12,.02),0)
box(b,((X0+X1)/2,cy-2.6,4.80),(X1-X0,5.2,.06),1) # the bay behind the columns
add('roof',b,[cream,ceil,pipe,green],False)
add('downpipes',PB,[pipe],True);a=np.arange(8)*math.pi/4;V=np.array([(0,0,0)]+[(-.6,.7*math.cos(q),.7*math.sin(q)) for q in a]+[(0,math.cos(q),math.sin(q)) for q in a]);V[0]=(-.85,0,0);Fq=[(1+i,9+i,9+(i+1)%8,1+(i+1)%8) for i in range(8)]+[(0,1+2*i,1+(2*i+1)%8,1+(2*i+2)%8) for i in range(4)];hemi=raw_mesh('rivet',V,np.array(Fq),[cream],True,link=False)
RV=np.array(RV);RV=RV[(RV[:,0]>CAMX)&(RV[:,0]<CAMX+45)];scatter([hemi],RV[:,:3],np.full(len(RV),.0145),np.where(RV[:,3]>0,-math.pi/2,0.),'rivet');log('rivets',len(RV))
# ---- tubes on the far side of every rib: the camera sees their light, not the lamps
b=Bag();r=rng(21);TX=np.concatenate([COL,(COL+PT/2)[COL<CAMX+8]])
for x in TX:
    for y,z in((CY+1.55,CZ+2.09),(cy-1.6,4.55)):b.add(*tube([(x+.09,y-.58,z),(x+.09,y+.58,z)],[.016,.016],8),int(r.choice(4,p=[.45,.25,.22,.08])))
add('tubes',b,tube_);b=Bag()
for x in TX:
    for y,z in((CY+1.55,CZ+2.09),(cy-1.6,4.55)):box(b,(x+.03,y,z),(.05,1.26,.10),0)
add('battens',b,[pipe])
# ---- conduits, junction boxes, clips, labels: a century of additions
b=Bag();Y=lambda l:CY-l
for l,h,R in((-1.02,1.775,.013),(-1.07,1.795,.009),(-.33,1.365,.016),(-.38,1.40,.011)):
    xs=np.arange(CAMX+4,CAMX+60,1.25);j_=rng(int(h*100));b.add(*tube([(x,Y(l),CZ+h-.012*abs(math.sin((x-CAMX)*math.pi/2.5))+j_.normal(0,.003)) for x in xs],np.full(len(xs),R),8),0)
for x in COL[(COL>CAMX+4)&(COL<CAMX+50)]:
    box(b,(x-.02,Y(-1.04),CZ+1.79),(.12,.16,.07),0);box(b,(x-.02,Y(-.35),CZ+1.385),(.12,.17,.06),0)
    for q,R,z0 in((-.075,.011,2.05),(-.045,.008,1.75)):b.add(*tube([(x-.150,cy-q,z0),(x-.150,cy-q,3.55)],[R,R],8),0)
    box(b,(x-.165,cy+.06,1.98),(.07,.12,.17),0);box(b,(x-.205,cy+.06,2.0),(.012,.05,.05),1)
    for z in(2.4,2.9,3.4):box(b,(x-.150,cy+.06,z),(.030,.10,.018),0)
    box(b,(x-.139,cy-.05,2.62),(.004,.13,.18),2);box(b,(x-.142,cy-.05,2.655),(.002,.09,.014),1);box(b,(x-.142,cy-.05,2.62),(.002,.09,.014),1)
add('conduits',b,[pipe,dark,pbr('enamel plate',(.62,.61,.56),.3)])
# ---- hanging signs. l: metres to the right of the lens, d: metres ahead
P=lambda d,l,h:(CAMX+d,CY-l,CZ+h);b=Bag();r=rng(11)
FONT=bpy.data.fonts.load(next(p for p in('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') if os.path.exists(p)))
def text(s,loc,size,mat,face='cam',ext=.002):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.font=FONT;c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.extrude=ext;c.materials.append(mat);o=bpy.data.objects.new('t',c);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(math.pi/2,0,-math.pi/2) if face=='cam' else (math.pi/2,0,math.pi if face=='far' else 0);return o
def rod(d,l,h,top=2.20,R=.0135):b.add(*tube([P(d,l,h),P(d,l,top)],[R,R],8),0)
for d,l,h,R in((9.75,-1.55,1.48,.030),(11.,-1.55,1.42,.017),(11.6,-1.55,1.44,.017),(12.1,-1.55,1.45,.022),(13.,-1.55,1.40,.024),(13.3,-1.50,1.36,.014),(15.2,-1.55,.86,.016)):rod(d,l,h,R=R)
signs=[(14.3,-1.46,1.01,.36,.375,'10'),(23.2,-1.64,.875,.36,.38,'10'),(32.,-1.62,.92,.36,.38,'10'),(41.,-1.62,.92,.36,.38,'10')]
for d,l,h,w,hh,s in signs:
    box(b,P(d,l,h+hh/2),(.16,w,hh),1);box(b,P(d,l,h+hh+.012),(.18,w+.03,.025),2);box(b,P(d,l,h-.012),(.18,w+.03,.025),2)
    for q in(-.13,.13):rod(d,l+q,h+hh)
    text(s,(CAMX+d-.083,CY-l,CZ+h+hh*.5),hh*.86,blk)
red=em('led red',(1,.11,.05),C('led')*1.15);rb=Bag()
LW=1.8
for d,l in((18.7,-1.62),(24.4,-1.65),(30.,-1.65),(37.,-1.65),(45.,-1.65)): # train describers, seen almost edge-on
    box(b,P(d+LW/2,l-.06,.60),(LW+.12,.10,.76),2)
    for q in(-.7,.7):rod(d+LW/2+q,l-.06,.98)
    for row in range(4):
        x=0.
        while x<LW-.12:
            w=r.uniform(.05,.13)
            w=r.choice([.075,.15,.15]);zc=.865-.176*row
            if r.random()<.9:
                for q in r.choice(5,r.integers(2,5),replace=False):box(rb,P(d+.02+x+w/2,l-.004,zc-.062+.031*q),(w*.9,.006,.013),0)
                for q in r.choice(3,r.integers(1,3),replace=False):box(rb,P(d+.02+x+w*(.12+.38*q),l-.004,zc),(.016,.006,.137),0)
            x+=w+.03
add('led',rb,[red])
for d in(16.4,17.3,22.,23.,27.5,28.6,33.,34.5,40.,43.):
    rod(d,-1.6+r.uniform(-.04,.04),r.uniform(1.0,1.4))
# speakers, mirrors, a far lamp
for d,l,h in((26,-1.39,.71),(26,-.77,.62),(33,-1.0,.72)):rod(d,l,h,R=.010);b.add(*tube([P(d-.12,l,h-.02),P(d-.05,l,h),P(d+.1,l,h)],[.10,.085,.04],12),2)
box(b,P(38,-1.03,.45),(.1,.22,.32),1)
# lit panels on the columns
warm=em('warm panel',(1,.84,.58),1.3)
for d,l,z,w,hh in((17.0,.12,.76,.19,.32),(22.0,.17,.10,.15,.32)):box(b,P(d,l,z),(.06,w,hh),3)
# litter bin and post by the nearest column
box(b,P(6.9,.262,-1.40),(.05,.10,.92),5);b.add(*tube([P(6.9,.255,-.94),P(6.9,.255,-.92),P(6.9,.255,-.89)],[.055,.055,.02],12),0)
add('fittings',b,[pipe,white,dark,warm,green,yel2],False)
# ---- clock, 11:35
D_,l,h=24.6,-.93,1.19;b=Bag();fc=em('dial',(1,.50,.10),C('clock')*.30);tk=em('ticks',(1,.93,.72),C('clock')*1.5)
def disc(c,R,x,m,n=40):a=np.arange(n)*2*math.pi/n;V=np.array([(x,c[1],c[2])]+[(x,c[1]+R*math.cos(q),c[2]+R*math.sin(q)) for q in a]);b.add(V,np.array([(0,1+2*i%n,1+(2*i+1)%n,1+(2*i+2)%n) for i in range(n//2)]),m)
c=P(D_,l,h);b.add(*tube([(c[0]-.07,c[1],c[2]),(c[0]+.07,c[1],c[2])],[.315,.315],40),1);disc(c,.30,c[0]-.062,0)
def hand(t,r0,r1,w,m,x):
    a=math.pi/2-t*2*math.pi;u=np.array([0,-math.cos(a),math.sin(a)]);v=np.array([0,-math.sin(a),-math.cos(a)]);o=np.array([x,c[1],c[2]]);b.add(np.array([o+u*r0-v*w,o+u*r1-v*w,o+u*r1+v*w,o+u*r0+v*w]),np.array([(0,1,2,3)]),m)
for i in range(12):hand(i/12,.215,.275,.013,2,c[0]-.066)
hand((11+35/60)/12,-.03,.15,.013,2,c[0]-.070);hand(35/60,-.03,.24,.009,2,c[0]-.074);box(b,(c[0],c[1],c[2]+.62),(.08,.16,.38),3);b.add(*tube([(c[0],c[1],c[2]+.3),(c[0],c[1],4.6)],[.02,.02],8),4)
add('clock',b,[fc,dark,tk,white,pipe])
log('platform side')
# ---- across the tracks: catenary beams, the next platform and a commuter train
b=Bag()
for d,(ya,yb) in((38.9,(5.19,8.64)),(55.9,(3.4,9.63)),(76.,(5.,10.)),(98.,(5.,10.))):
    z=6.9;b.add(*tube([(CAMX+d,-1.2,z),(CAMX+d,24,z)],[.075,.075],10),0);b.add(*tube([(CAMX+d,24,-.3),(CAMX+d,24,z+1.7)],[.13,.13],10),0)
    for y in(ya,yb,14.5):b.add(*tube([(CAMX+d,y,z),(CAMX+d,y,z+1.45)],[.045,.045],8),0)
    b.add(*tube([(CAMX+d,ya,z+1.45),(CAMX+d,yb,z+1.45)],[.03,.03],8),0)
    for yc in(0.,6.5):b.add(*tube([(CAMX+d,yc+1.4,z),(CAMX+d,yc+1.4,5.3),(CAMX+d,yc,5.15)],[.028,.028,.02],8),0)
    for yc in(0.,6.5,10.3): # hangers and stacked insulators
        for k in range(5):b.add(*tube([(CAMX+d,yc,z-.14-.075*k),(CAMX+d,yc,z-.165-.075*k)],[.075,.045],12),2)
        b.add(*tube([(CAMX+d,yc,z),(CAMX+d,yc,5.95)],[.011,.011],6),1)
for yc in(0.,6.5,10.3):
    for z in(5.03,5.95):b.add(*tube([(X0,yc,z),(X1+60,yc,z)],[.007,.009],5),1)
    for x in np.arange(-58,60,5.):b.add(*tube([(x,yc,5.03),(x,yc,5.95)],[.0035,.0035],4),1)
add('gantry',b,[beam,dark,pbr('porcelain',(.55,.53,.48),.15)])
q=bpy.data.lights.new('spill C','AREA');q.shape='RECTANGLE';q.size,q.size_y=16,.6;q.energy=C('side');q.color=(.95,1.,.94);o=bpy.data.objects.new('spill C',q);sc.collection.objects.link(o);o.location=(-57,.6,5.6);o.rotation_euler=(math.radians(62),0,0);o.visible_camera=False;o.visible_glossy=False # and across to the 211
for nm,p,sz,k in(('spill A',(-34,4.0,3.95),(46,3.),1.),('spill B',(6,9.,4.6),(60,6.),1.2)): # platform light finding its way up to the steelwork
    q=bpy.data.lights.new(nm,'AREA');q.shape='RECTANGLE';q.size,q.size_y=sz;q.energy=C('up')*k;q.color=(.93,1.,.93);o=bpy.data.objects.new(nm,q);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(math.pi,0,0);o.visible_camera=False;o.visible_glossy=False
tl=math.tan(YAW+math.atan((634-81)/C('f')));car211(CAMX+(5.025-CY)/tl) # the doorway at the left edge of the photograph
log('211 door',round(CAMX+(5.025-CY)/tl,2))
b=Bag();ny=12.4;box(b,(-10,ny+3,.5),(150,5.2,1.04),0)
for x in np.arange(-70,60,5.):
    b.add(*tube([(x,ny+2.6,1),(x,ny+2.6,4.6)],[.11,.11],10),1);b.add(*tube([(x,ny+2.6,4.55),(x,ny-1.2,5.35)],[.07,.07],8),1);b.add(*tube([(x,ny+2.6,4.55),(x,ny+6.2,5.35)],[.07,.07],8),1);b.add(*tube([(x,ny+2.6,3.9),(x,ny+.4,5.0)],[.045,.045],8),1)
for sg,yy in((-1,ny-1.4),(1,ny+6.4)):V=np.array([(-72,ny+2.6,4.62),(60,ny+2.6,4.62),(60,yy,5.45),(-72,yy,5.45)]);b.add(V,np.array([(0,1,2,3)]),2);b.add(V+np.array([0,0,.06]),np.array([(0,1,2,3)]),2)
for yy in(ny-1.4,ny+.3,ny+1.6):box(b,(-6,yy,4.62+(ny+2.6-yy)*.207-.05),(132,.06,.09),1)
for x in np.arange(-68,60,2.5):b.add(*tube([(x,ny+1.0,4.62),(x+1.2,ny+1.0,4.62)],[.016,.016],8),3);box(b,(x+.6,ny+1.0,4.67),(1.26,.12,.05),1);box(b,(x,ny+.5,5.02),(.05,3.6,.07),1)
add('next platform',b,[conc,cream,ceil,em('far tubes',(.90,1.,.9),70.)])
# the town beyond
b=Bag();r=rng(5);mats=[pbr('tower',(.16,.16,.16),.8),em('window',(.95,.90,.70),.30),em('red wall',(.46,.11,.07),.030),em('neon',(.20,.30,1.),5.),em('neon w',(.80,.88,1.),4.),em('lamp',(1,.93,.80),160.),dark,em('grey wall',(.42,.46,.44),.034)]
def far(d,px0,px1,py0,py1,m,th=1.):f=C('f');y0,y1=[CY-(p-VX)/f*d for p in(px0,px1)];z0,z1=[CZ-(p-VY)/f*d for p in(py0,py1)];box(b,(CAMX+d+th/2,(y0+y1)/2,(z0+z1)/2),(th,abs(y1-y0),abs(z1-z0)),m)
far(130,82,190,-60,150,7);far(131,82,192,150,262,2);far(129.5,82,88,40,140,6)
for lv,wn_ in enumerate((.035,.08,.16,.30)):mats.append(em(f'office {lv}',((.80,.95,.88),(.95,.90,.74),(.88,1.,.92),(1.,.90,.70))[lv],wn_))
mats.append(pbr('mullion',(.05,.05,.05),.7))
for i in range(15): # an office block late in the evening: most floors dark, a few still working
    for j in range(17):
        x=86+i*6.9;y_=-6+j*9.2;k=r.random();late=.55 if j in(3,8,9,13) else .16;far(129.4,x,x+4.9,y_,y_+4.3,8+int(r.integers(1,4)) if k<late else 8 if k<.55 else 12,.2)
for i in range(16):far(129,83.6+i*6.9,85.2+i*6.9,-60,150,7,.3)
far(128,38,80,44,52,1);far(170,-200,80,60,330,0)
for q in range(13):
    x=692+q*6.2
    for row in(0,1):
        if r.random()<.9:
            m_=3 if r.random()<.6 else 4;y_=275+row*20
            for k in r.choice(4,r.integers(2,4),replace=False):far(118+.1*q,x,x+4.6,y_+3.6*k,y_+3.6*k+1.5,m_,.1)
            far(118.05+.1*q,x+r.choice([0,1.8,3.4]),x+r.choice([4.6]),y_,y_+12,m_,.1) if r.random()<.25 else None
f=C('f');d=70;b.add(*tube([(CAMX+d,CY-(412-VX)/f*d,CZ-(212-VY)/f*d),(CAMX+d,CY-(412-VX)/f*d,CZ-(196-VY)/f*d)],[.12,.16],12),5);b.add(*tube([(CAMX+d+.3,CY-(404-VX)/f*d,0),(CAMX+d+.3,CY-(404-VX)/f*d,CZ-(205-VY)/f*d)],[.07,.07],8),6)
for q in range(46):
    x,yy=r.uniform(-20,640),r.uniform(196,282);k=r.random();far(150+q*.05,x,x+r.uniform(2,5),yy,yy+r.uniform(2,4),1 if k<.6 else 4 if k<.8 else 2 if k<.9 else 3,.05)
add('town',b,mats)
b=Bag() # vending machines out of frame: the glow on the cab glass and the coping
for x in(-74.6,-73.3):box(b,(x,-7.1,PZ+.92),(1.15,.7,1.84),0);box(b,(x,-6.74,PZ+1.25),(1.0,.02,.95),1)
add('machines',b,[pipe,em('machine',(.95,1.,1.),9.)])
# ---- behind the glass of the empty rear cab: drawn curtain, blind, a yellow notice
b=Bag();cur=em('curtain',(.90,.50,.25),.12);cb=next(q for q in cur.node_tree.nodes if q.type=='BSDF_PRINCIPLED');cb.inputs['Base Color'].default_value=(.62,.37,.20,1);card=pbr('notice',(.92,.62,.34),.6);cc=next(q for q in card.node_tree.nodes if q.type=='BSDF_PRINCIPLED');cc.inputs['Emission Color'].default_value=(1.,.66,.34,1);cc.inputs['Emission Strength'].default_value=.28
xc=CX[5]-8.62;
def through(px,py,x):
    F=np.array([math.cos(YAW)*math.cos(PIT),math.sin(YAW)*math.cos(PIT),math.sin(PIT)]);R=np.cross(F,[0,0,1]);R/=np.linalg.norm(R);d=F+R*(px-634)/C('f')-np.cross(R,F)*(py-507.5)/C('f');return np.array([CAMX,CY,CZ])+d*(x-CAMX)/d[0]
def drape(x,a,b_,pitch,m,n=140):
    (_,ya,zt),(_,yb,zb)=through(*a,x),through(*b_,x);yy=np.linspace(ya,yb,n);V=np.concatenate([np.stack([x+.016*np.sin(yy*2*math.pi/pitch)+.004*np.sin(yy*31),yy,np.full(n,z)],1) for z in(zb,zt)]);b.add(V,np.array([(i,i+1,i+n+1,i+n) for i in range(n-1)]),m)
drape(CX[5]-9.62,(248,405),(321,552),.042,0);drape(CX[5]-9.62,(381,405),(405,470),.040,0)
V=np.array([through(px,py,FX+q) for px,py,q in((572,483,.49),(612,521,.52),(611,580,.49),(575,564,.46))]);b.add(V,np.array([(0,1,2,3)]),2)
for a0 in np.arange(.12,.86,.105):
    e=lambda u,v:(V[0]*(1-u)+V[1]*u)*(1-v)+(V[3]*(1-u)+V[2]*u)*v-np.array([.004,0,0])
    b.add(np.array([e(.12,a0),e(.88 if a0<.7 else .5,a0),e(.88 if a0<.7 else .5,a0+.028),e(.12,a0+.028)]),np.array([(0,1,2,3)]),3)
add('cab dressing',b,[cur,dark,card,pbr('print',(.34,.20,.10),.7)],False)
# ---- night air, lens
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.42,.44,.62,1);bg.inputs[1].default_value=C('sky')
f=C('f');yaw,pit=YAW,PIT;eye=np.array([CAMX,CY,CZ]);tg=eye+10*np.array([math.cos(yaw)*math.cos(pit),math.sin(yaw)*math.cos(pit),math.sin(pit)])
cam=camera(eye,tg,36*f/1268,focus=(FX+.3,-.4,1.8),fstop=C('fstop'))
sc=cycles(int(opt('spp','32')),(W,Hh));sc.cycles.max_bounces=7;sc.cycles.diffuse_bounces=4;sc.cycles.sample_clamp_indirect=4;sc.cycles.use_light_tree=True
bd=opt('border')
if bd:q=list(map(float,bd.split(',')));sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=q[0],q[1],1-q[3],1-q[2]
out=opt('out');sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='16';sc.render.filepath=out+'.exr';log('render');bpy.ops.render.render(write_still=True);log('picture')
# ---- distance, for the haze under the roof
z=bpy.data.materials.new('dist');t,N,L=nodes(z);t.nodes.clear();e=N('ShaderNodeEmission');o=N('ShaderNodeOutputMaterial');c=N('ShaderNodeCameraData');L(c.outputs['View Z Depth'],e.inputs['Strength']);L(e.outputs[0],o.inputs[0]);bpy.context.view_layer.material_override=z;sc.cycles.samples=6;sc.cycles.use_denoising=False;sc.cycles.max_bounces=0;sc.render.filepath=out+'_z.exr';bpy.ops.render.render(write_still=True);log('done')
