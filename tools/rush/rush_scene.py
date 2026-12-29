"""Seven in the morning, pouring: an empty 383 series leaves for Nagano as the Shinano for Nagoya comes in on the other track."""
import os,sys
ROOT_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[ROOT_]
from city import *
from renumber import repaint
from rain_env import Track,Ground,permanent_way,stones,scrub,leafy,in_view,wetpaint,overcast,fog_grid,passengers,PH
t0=time.time();log=lambda *a:print(f'[{time.time()-t0:.1f}]',*a,flush=True);OFF=set(opt('off','').split(','))
CFG=json.load(open(opt('cfg',os.path.join(ROOT_,'rush.json'))))
for kv in opt('set','').split(';'):
    if '=' in kv:k,v=kv.split('=',1);CFG[k]=json.loads(v)
C=lambda k:CFG[k];W,Hh=map(int,opt('size','960x640').split('x'));H=TOTAL/2;seed=C('seed');G=int(opt('grid','1'));GA=3.8;SZ=-1.05
# +X: toward Nagoya and the camera, +Y: right of the picture. y=0 the outbound track, y=GA the inbound one.
def bring(path,cols=None):
    if cols is None:bpy.ops.wm.open_mainfile(filepath=S+path);return [bpy.data.collections[f'CAR{i}'] for i in range(1,7)]
    with bpy.data.libraries.load(S+path) as (a,b):b.collections=[f'CAR{i}' for i in range(1,7)]
    for c in b.collections:bpy.context.scene.collection.children.link(c)
    return list(b.collections)
PAIR=S+C('pair') # both formations in one file: quicker to open again
if not os.path.exists(PAIR):
    bring(C('inbound'));q=bring(C('outbound'),1)
    for i,c in enumerate(q):c.name=f'OUT{i+1}'
    bpy.ops.wm.save_as_mainfile(filepath=PAIR);log('paired')
else:bpy.ops.wm.open_mainfile(filepath=PAIR)
blue=[bpy.data.collections[f'CAR{i}'] for i in range(1,7)];red=[bpy.data.collections[f'OUT{i}'] for i in range(1,7)];sc=bpy.context.scene;log('open');turn=Matrix.Rotation(math.pi,4,'Z');xb=-C('behind');POSE={}
for nm,cs,x,y in(('red',red,0.,0.),('blue',blue,xb,GA)):
    POSE[nm]=[Matrix.Translation((x-H,y,0))@turn@Matrix.Translation((CX[i],0,0)) for i in range(6)]
    for i,c in enumerate(cs):
        for o in c.objects:o.matrix_basis=POSE[nm][i]@o.matrix_basis
bpy.context.view_layer.update();TR={'red':[o for c in red for o in c.objects],'blue':[o for c in blue for o in c.objects]};RM={sl.material for o in TR['red'] for sl in o.material_slots if sl.material};assert not RM&{sl.material for o in TR['blue'] for sl in o.material_slots}
bb=lambda q:np.array([o.matrix_world@Vector(c) for o in q for c in o.bound_box]);[log(k,len(v),bb(v).min(0).round(2),bb(v).max(0).round(2)) for k,v in TR.items()];top=bb(TR['red'])[:,2].max()
log('transfer sheets for A8',repaint(TR['red']))
fix_materials(lamp=C('lamp'),room=C('room'),snow=False)
GR=[(r'D/(white|orange)$|D/cabPaint',(.40,.10,0,(.45,1.6))),(r'D/(brushed|steel|doorSteel|warm)$',(.40,.14,0,(.75,1.7))),(r'D/roof|roofGroove|A/rib',(.9,.34,0,(3.2,3.5))),(r'apron|D/iron',(1.,.3,0,(.15,1.25))),(r'front-window-frame|window-seal|D/gasket',(.5,.2,0,(.4,1.6)))]
for m in bpy.data.materials: # tail lamps burn red; service grime, then a running film of rain
    n=base(m.name)
    if not m.node_tree or not m.users:continue
    t,N,L=nodes(m)
    if m in RM and re.search(r'C\.(tube|warm|amber|led|footlamp)',n):bsdf(t).inputs['Emission Strength'].default_value*=C('empty_room')
    if m not in RM and re.search('gate-tail-exit|tail-spill|tail-lamp-backing|tail-moulded',n): # the inbound train shows white only
        b=bsdf(t)
        if b:b.inputs['Emission Strength'].default_value=0.
        for q in t.nodes:
            if q.type=='EMISSION':q.inputs['Strength'].default_value=0.
        continue
    if 'gate-tail-exit' in n or 'tail-spill' in n:
        e=next(q for q in t.nodes if q.type=='EMISSION');lk=e.inputs['Color'].links;v=N('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=(1,.026,.020)
        if lk:L(lk[0].from_socket,v.inputs[0]);L(v.outputs[0],e.inputs['Color'])
        else:e.inputs['Color'].default_value=(1,.022,.012,1)
        e.inputs['Strength'].default_value=C('tail')*(1. if 'exit' in n else .22)
    elif 'tail-lamp-backing' in n or 'tail-moulded' in n:
        b=bsdf(t);b.inputs['Emission Color'].default_value=(1,.02,.012,1);b.inputs['Emission Strength'].default_value=C('tail')*(.30 if 'backing' in n else .08)
    elif 'roll-film' in n:bsdf(t).inputs['Emission Strength'].default_value=C('sign')
    elif not n.startswith('C.') and not re.search('exit|spill|filament|reflector|lens|roll|glass|pane|windscreen|cover|lamp|sign|decal|stencil|reservation',n):
        for k,a in GR:
            if re.search(k,n):weather(m,*a);break
        under=not re.search('shell|white|cream|orange|stripe|steel|brushed|warm|roof|door|fascia|A/',n) or 'under' in n;wetpaint(m,.62 if under else 1.,.50,.6)
eye=np.array(C('eye'),float);D=eye[0];hv=[math.atan((q-C('vp')[0])*3000/(C('focal')*3000)) for q in(0,1)] # focal: in picture widths
log('eye',eye,'lens',round(C('focal')*36,1),'mm; tail at',round(D,1),'nose at',round(D-xb,1))
# ---- the railway: two tracks on one bed
class Off(Track):
    def fwd(t,s,y):return np.asarray(s,float),np.asarray(y,float)+GA
class Yard(Ground):
    def prof(g,s,y):
        y=np.asarray(y,float);d=np.minimum(np.abs(y),np.abs(y-GA));z=-.205-np.where((y>0)&(y<GA),.09*sm(1.40,1.9,d),.42*sm(1.62,2.32,d));z=z-.75*sm(4.05,4.12,d);return np.broadcast_to(z,np.broadcast(np.asarray(s,float),y).shape)
    def z(g,X,Y,fine=True,full=False):
        d=np.minimum(np.abs(Y),np.abs(Y-GA));sd=g.seed;out=sm(2.35,2.9,d);m=fbm(X/1.7,Y/1.7,4,sd+2);r=fbm(X/.32,Y/.32,3,sd+3) if fine else 0;z=g.prof(X,Y)+out*(.05*m+.015*r)
        if fine:z=z+(1-out)*.018*fbm(X/.05,Y/.05,2,sd+4)
        lv=-.655;w=(z<lv)&(d>2.4)&(d<4.);z=np.where(w,lv,z);return (z,X,Y,m,d,w) if full else z
    def sheet(g,x0,x1,mat):
        k=np.linspace(0,1,1500//G);xs=D-(D-x1)*((D-x0)/(D-x1))**k;ys=np.concatenate([np.linspace(-4.2,8.05,900//G)]);X,Y=np.meshgrid(xs,ys,indexing='ij');z,s,y,m,d,w=g.z(X,Y,True,True);o=grid_mesh('ground',np.stack([X,Y,z],-1),mat);c=lambda *k:np.array(k)[None,None];mix=lambda A,B,k:A*(1-k[...,None])+B*k[...,None];t1=fbm(X/2.3,Y/1.7,4,g.seed+11);t2=fbm(X/.6,Y/.6,3,g.seed+12)
        bal=1-sm(2.15,2.55,d+.12*t2);A=mix(c(.058,.050,.040),c(.035,.046,.018),sm(.05,.5,t1+.3*t2));A=mix(A,c(.060,.050,.042)*np.ones_like(A),bal);A=mix(A,c(.035,.031,.027)*np.ones_like(A),w*1.);rust=np.exp(-((d-.566)/.25)**2);A=mix(A,c(.070,.040,.024)*np.ones_like(A),.45*rust)
        A=np.concatenate([np.clip(A,0,1),1.*w[...,None]],-1).reshape(-1,4).astype('f4');at=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT');at.data.foreach_set('color',A.ravel());at=o.data.attributes.new('bal','FLOAT','POINT');at.data.foreach_set('value',bal.reshape(-1).astype('f4'))
tr=Track(None);of=Off(None);yd=Yard(tr,seed,None,0.);yd.sheet(-430.,8.,RE.ground_mat());log('bed')
rust=pbr('rail side',(.085,.040,.022),.42,.3,.5);steel=pbr('rail top',(.52,.53,.55),.10,1.);slc=pbr('sleeper',(.15,.142,.13),.30,0,.5);iron=pbr('clip',(.05,.038,.030),.4,.4);wetpaint(slc,1.,1.,.5);a,b_=C('way');st=[pbr(f'stone{i}',c,.24,0,.6) for i,c in enumerate([(.085,.070,.057),(.050,.044,.040),(.125,.106,.088),(.078,.054,.037)])]
PH[0]=a%.61
for k,t_ in enumerate((tr,of)):
    permanent_way(t_,a,b_,rust,steel,slc,iron,C('clips'))
    if 'stones' not in OFF:log('stones',stones(t_,type('q',(),{'prof':lambda q,s,y,k=k:yd.prof(s,np.asarray(y)+GA*k)})(),*C('stones')[:2],st,seed+2+k,C('stones')[2]/(G*G)))
conc=wet(pbr('concrete',(.30,.292,.275),.6),.24,.70);gal=pbr('galvanised',(.30,.31,.32),.32,.7);por=pbr('porcelain',(.55,.53,.48),.12,0,.6);weather(gal,.8,.35,0,(-1,0));cop=pbr('contact wire',(.16,.10,.06),.3,.9);trc=wet(pbr('trough',(.17,.165,.155),.5),.2,.7);net=mesh_wire();dark=pbr('hood',(.02,.021,.022),.35);white=pbr('line white',(.62,.62,.60),.22);b=Bag()
def add(name,b,mats,smooth=False):o=bpy.data.objects.new(name,b.mesh(name,mats,smooth));sc.collection.objects.link(o);return o
for x in np.arange(-330,8,.5):
    for y in(-3.05,GA+3.0):box(b,(x,y,-.55),(.488,.36,.20),2)
for y,s in((-4.22,-1),(8.05,1)): # low walls and netting between the line and the streets
    for x in np.arange(-420,8,2.):
        box(b,(x,y,-.80),(1.985,.16,.92),0);b.add(*tube([(x-1.,y,-.36),(x-1.,y,.95)],[.030,.030],8),1)
    for z in(-.28,.32,.92):b.add(*tube([(-420,y,z),(8,y,z)],[.021,.021],6),1)
add('walls',b,[conc,gal,trc]);b=Bag()
for y in(-4.22,8.05):b.add(np.array([(-420,y,-.30),(8,y,-.30),(8,y,.92),(-420,y,.92)]),np.array([(0,1,2,3)]),0)
add('netting',b,[net])
# ---- portals over both tracks, and the wires
zc=top+.006;b=Bag();xs=np.arange(-396,60,C('portal')[0])+C('portal')[1];yl,yr=-3.75,GA+3.72;stag=.18
for i,x in enumerate(xs):
    for y in(yl,yr):
        b.add(*tube([(x,y,-1.4),(x,y,9.6)],[.175,.135],16),0);b.add(*tube([(x,y,9.58),(x,y,9.66)],[.14,.05],12),1);box(b,(x,y,9.15),(.10,1.9,.10),1);b.add(*tube([(x,y,2.35),(x,y,2.52)],[.166,.166],16),5)
        for q in(-.8,0,.8):b.add(*tube([(x,y+q,9.2),(x,y+q,9.28),(x,y+q,9.40),(x,y+q,9.48)],[.03,.065,.055,.03],9),2)
    for z in(7.05,7.62):
        for dx in(-.16,.16):box(b,(x+dx,(yl+yr)/2,z),(.055,yr-yl,.065),1)
    n=12;Y=np.linspace(yl+.1,yr-.1,n+1)
    for dx in(-.16,.16):
        for k in range(n):b.add(*tube([(x+dx,Y[k],7.05 if k%2 else 7.62),(x+dx,Y[k+1],7.62 if k%2 else 7.05)],[.020,.020],6),1)
    for k in range(n+1):box(b,(x,Y[k],7.05),(.32,.035,.035),1)
    for g,sd in((0.,-1),(GA,1)):
        ti=g+(-1)**i*stag;y=g+sd*2.05;b.add(*tube([(x,y,7.05),(x,y,zc+.15)],[.045,.045],10),1);A=np.array([x,y,zc+1.60]);E=np.array([x,ti,zc+1.02]);Lo=np.array([x,y,zc+.42]);b.add(*tube([A,E],[.024,.024],7),1);b.add(*tube([Lo,(x,ti+sd*.35,zc+.95)],[.024,.024],7),1);b.add(*tube([Lo+(0,-sd*.5,.05),(x,ti+sd*.8,zc+.22),(x,ti,zc+.02)],[.016,.014,.012],6),1)
        for P,Q in((A,E),(Lo,np.array([x,ti+sd*.35,zc+.95]))):
            for t in np.linspace(.08,.26,7):c=P+(Q-P)*t;d=(Q-P)/np.linalg.norm(Q-P);b.add(*tube([c-d*.012,c,c+d*.012],[.02,.066,.02],10),2)
for i in range(len(xs)-1):
    l=xs[i+1]-xs[i];t=np.linspace(0,1,19)
    for g in(0.,GA):
        y=g+(-1)**i*stag*(1-2*t);b.add(*tube(np.stack([xs[i]+l*t,y,zc+1.02-.38*4*t*(1-t)],1),np.full(19,.0085),5),1);b.add(*tube(np.stack([xs[i]+l*t,y,np.full(19,zc)],1),np.full(19,.0075),5),3)
        for u in np.arange(.5,9)/9:yy=g+(-1)**i*stag*(1-2*u);b.add(*tube([(xs[i]+l*u,yy,zc),(xs[i]+l*u,yy,zc+1.02-.38*4*u*(1-u))],[.004,.004],4),1)
    for y in(yl,yr):
        for q in(-.8,0,.8):b.add(*tube(np.stack([xs[i]+l*t,np.full(19,y+q),9.48-.62*4*t*(1-t)],1),np.full(19,.011),5),4)
add('overhead',b,[conc,gal,por,cop,dark,pbr('mast band',(.80,.20,.03),.4)],True)
# ---- the block signal the outbound train has just passed
sx,sy=C('signal');b=Bag();b.add(*tube([(sx,sy,-.7),(sx,sy,5.35)],[.075,.065],12),0);box(b,(sx+.02,sy,4.62),(.16,.44,1.34),1);box(b,(sx-.35,sy,3.72),(.8,.7,.05),0)
b.add(*tube([(sx+.095,sy,z) for z in(4.62,)]+[(sx+.10,sy,4.62)],[.52,.0],28),1) if False else None
for k,z in enumerate((5.02,4.62,4.22)):
    a_=np.linspace(0,math.pi,15);V=np.concatenate([np.stack([np.full(15,sx+q),sy+.125*np.cos(a_),z+.125*np.sin(a_)],1) for q in(.10,.38)]);b.add(V,np.array([(j,j+1,j+16,j+15) for j in range(14)]),1);b.add(*tube([(sx+.10,sy,z),(sx+.112,sy,z),(sx+.114,sy,z)],[.10,.10,.004],20),2 if k==2 else 3)
b.add(*tube([(sx-.05,sy+.45,-.7),(sx-.05,sy+.45,3.7)],[.02,.02],6),0)
for z in np.arange(-.4,3.6,.32):b.add(*tube([(sx-.05,sy+.05,z),(sx-.05,sy+.45,z)],[.012,.012],6),0)
add('signal',b,[gal,dark,lamp('red aspect',(1.,.045,.02),C('aspect')),pbr('lens dark',(.03,.035,.03),.08,0,.7)]);log('line')
# ---- streets on both sides
rd=road();pav=wet(tiles('paving',(.24,.225,.205),(.12,.115,.105),(.30,.15),.12),.18,.75);ky=pbr('tactile',(.62,.44,.05),.3);b=Bag();x0,x1=-520.,10.;R0,R1,K1=8.2,C('road'),C('road')+3.0
b.add(np.array([(x0,R0,SZ),(x1,R0,SZ),(x1,R1,SZ),(x0,R1,SZ)]),np.array([(0,1,2,3)]),0);b.add(np.array([(x0,-9.0,SZ),(x1,-9.0,SZ),(x1,-4.3,SZ),(x0,-4.3,SZ)]),np.array([(0,1,2,3)]),0)
b.add(np.array([(x0,K1-.01,SZ+.02),(x1,K1-.01,SZ+.02),(x1,260,SZ+.02),(x0,260,SZ+.02)]),np.array([(0,1,2,3)]),0);b.add(np.array([(x0,-260,SZ-.02),(x1,-260,SZ-.02),(x1,-8.9,SZ-.02),(x0,-8.9,SZ-.02)]),np.array([(0,1,2,3)]),0)
box(b,((x0+x1)/2,(R1+K1)/2+.08,SZ+.07),(x1-x0,K1-R1-.16,.15),1);mid=(R0+R1)/2+.15
for x in np.arange(x0,x1,.6):box(b,(x,R1+.08,SZ+.075),(.59,.16,.16),2)
for y in(R0+.45,R1-.45,-4.75,-8.6):box(b,((x0+x1)/2,y,SZ+.004),(x1-x0,.15,.012),3)
for x in np.arange(x0,x1,10.):box(b,(x,mid,SZ+.004),(5.,.15,.012),3)
for x in np.arange(x0,x1,.302):box(b,(x,R1+1.05,SZ+.155),(.296,.296,.012),4)
for q in C('crossings'):
    for y in np.arange(R0+.7,R1-.5,.9):box(b,(q,y+.2,SZ+.005),(3.6,.45,.012),3)
add('street',b,[rd,pav,conc,white,ky])
# guard rail along the kerb, utility poles, lamps, wires
b=Bag();py=R1+.45;px=np.arange(-505,8,C('poles')[0])+C('poles')[1];lamps=[]
for x in np.arange(-420,8,2.):b.add(*tube([(x,R1+.25,SZ),(x,R1+.25,SZ+.85)],[.035,.035],8),0)
for z in(.45,.80):b.add(*tube([(-420,R1+.25,SZ+z),(8,R1+.25,SZ+z)],[.024,.024],7),0)
for side,yy,ps in((1,py,px),(-1,-8.95,px+11.)):
    for i,x in enumerate(ps):
        h=11.2;b.add(*tube([(x,yy,SZ-.2),(x,yy,SZ+h)],[.17,.105],14),1)
        for z,l in((h-.35,1.9),(h-1.25,1.5)):
            box(b,(x,yy,SZ+z),(.075,l,.075),2)
            for q in np.linspace(-l/2+.08,l/2-.08,3):b.add(*tube([(x,yy+q,SZ+z+.04),(x,yy+q,SZ+z+.10),(x,yy+q,SZ+z+.18),(x,yy+q,SZ+z+.22)],[.025,.05,.045,.02],8),4)
        if i%2==0:
            for q in(-.36,.36):b.add(*tube([(x,yy+q,SZ+h-3.1),(x,yy+q,SZ+h-3.1),(x,yy+q,SZ+h-2.2),(x,yy+q,SZ+h-2.2)],[.02,.26,.26,.05],16),3)
            box(b,(x,yy,SZ+h-3.2),(.12,1.3,.10),2)
        if side>0 or i%2: # street lamp still burning
            A=(x,yy-side*.1,SZ+6.6);B=(x,yy-side*1.7,SZ+7.0);b.add(*tube([A,B],[.035,.028],8),2);box(b,(x,yy-side*1.95,SZ+7.0),(.20,.62,.09),2);box(b,(x,yy-side*1.95,SZ+6.945),(.15,.52,.02),6);lamps.append((x,yy-side*1.95,SZ+6.9))
        for q in(.9,1.6):box(b,(x+.13,yy,SZ+q+.5),(.05,.34,.6),7 if q<1 else 3) if i%3==0 else None
    for i in range(len(ps)-1):
        t=np.linspace(0,1,15);r=rng(seed+i+90*(side+1))
        for z,q,R,sg_ in [(h-.13,v,.009,.35) for v in(-.87,0,.87)]+[(h-1.03,v,.009,.42) for v in(-.67,0,.67)]+[(h-3.9,.05,.020,.5),(h-4.3,-.05,.030,.62),(h-4.65,.03,.016,.70),(h-4.9,0,.024,.8)]:b.add(*tube(np.stack([ps[i]+(ps[i+1]-ps[i])*t,np.full(15,yy+q),SZ+z-sg_*4*t*(1-t)*r.uniform(.8,1.2)],1),np.full(15,R),5),5)
        for k in range(2): # house drops
            u=r.random();xx=ps[i]+(ps[i+1]-ps[i])*u;tt=np.linspace(0,1,9);b.add(*tube(np.stack([xx+tt*r.uniform(-3,3),yy+side*tt*r.uniform(3.5,6.),SZ+h-4.6-.6*4*tt*(1-tt)-tt*r.uniform(0,2.)],1),np.full(9,.010),4),5)
add('street furniture',b,[wet(pbr('rail white',(.52,.52,.50),.4),.2,.9),conc,gal,wet(pbr('transformer',(.33,.34,.34),.4),.2,.8),por,pbr('cable',(.012,.012,.013),.35),lamp('street lamp',(1.,.90,.74),C('street_lamp')),pbr('board',(.62,.50,.10),.4)],True);log('street')
T=Town(seed+3,C('lit'),C('town'));T.M.append(lamp('beacon',(1.,.04,.02),40.));T.ix['beacon']=len(T.M)-1;r=rng(seed+4)
for x1_,L_,D_,n,kind,w in C('right'):T.block(x1_-L_,x1_,K1+.6+(1.4 if kind=='flats' else 0),1,D_,n,kind,SZ,w)
x=C('right')[-1][0]-C('right')[-1][1]-3
while x>-500:
    L_=r.uniform(11,26);k=r.choice(['flats','office','shop','flats']);n={'flats':r.integers(5,12),'office':r.integers(5,10),'shop':r.integers(2,5)}[k];T.block(x-L_,x,K1+.6+(1.4 if k=='flats' else 0),1,r.uniform(12,17),int(n),k,SZ);x-=L_+r.uniform(.8,3.)
for x1_,L_,D_,n,kind,w in C('left'):
    if kind=='house':T.house(x1_-L_,x1_,-9.9,-1,D_,SZ)
    else:T.block(x1_-L_,x1_,-9.9-(1.4 if kind=='flats' else 0),-1,D_,n,kind,SZ,w)
x=C('left')[-1][0]-C('left')[-1][1]-2
while x>-500:
    if r.random()<.45:L_=r.uniform(8,11);T.house(x-L_,x,-9.9-r.uniform(0,1.5),-1,r.uniform(7,9),SZ)
    else:L_=r.uniform(12,22);k=r.choice(['flats','shop','flats']);T.block(x-L_,x,-11.3,-1,r.uniform(10,14),int(r.integers(3,8)),k,SZ)
    x-=L_+r.uniform(.8,2.5)
for q in range(26): # a second row behind, taller
    x=-60-q*19+r.uniform(-4,4);s=1 if q%2 else -1;L_=r.uniform(16,26);y=(K1+20 if s>0 else -30.)+s*r.uniform(0,10);T.block(x-L_,x,y,s,14.,int(r.integers(6,14)),r.choice(['flats','office']),SZ)
for x,y,wx,wy,h,sty in C('towers'):T.tower(x,y,wx,wy,h,sty,SZ)
T.done();log('town',len(T.signs))
names=[('ひかり薬局',(20,120,70),(255,255,255)),('さくら歯科',(240,240,236),(200,60,90)),('駐車場',(30,70,160),(255,255,255)),('麺処やまと',(150,28,20),(255,236,190)),('学習塾みらい',(245,200,30),(30,30,60)),('ホテル青葉',(24,40,90),(255,250,230)),('珈琲もり',(70,42,24),(250,232,200)),('整骨院',(250,250,248),(30,110,60)),('不動産',(230,90,20),(255,255,255)),('居酒屋まる',(26,24,24),(255,190,70))]
sheet(names,f'{S}sim/signs.png');im=bpy.data.images.load(f'{S}sim/signs.png');im.pack();vn=[(q[0][:5].ljust(5),q[1],q[2]) for q in names];SM=[]
def vsheet(path): # the same names standing up, one column each
    from PIL import Image,ImageDraw,ImageFont
    o=Image.new('RGB',(200*len(names),1000));d=ImageDraw.Draw(o)
    for i,(s,bg,fg) in enumerate(names):
        d.rectangle((i*200,0,i*200+200,1000),fill=bg);z=int(min(150,940/len(s)*.92));f=ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',z);p=(1000-z*len(s))/(len(s)+1)
        for k,c in enumerate(s):[d.text((i*200+(200-z)/2+e,p+k*(z+p)+g),c,font=f,fill=fg) for e,g in((0,0),(3,0),(0,3),(3,3))]
    o.save(path)
vsheet(f'{S}sim/vsigns.png');iv=bpy.data.images.load(f'{S}sim/vsigns.png');iv.pack()
for k,i_ in enumerate((im,iv)):
    m=bpy.data.materials.new(f'signs{k}');t,N,L=nodes(m);t.nodes.clear();x=N('ShaderNodeTexImage');x.image=i_;e=N('ShaderNodeEmission');e.inputs[1].default_value=C('neon');g=N('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.08;fr=N('ShaderNodeMixShader');fr.inputs[0].default_value=.05;o=N('ShaderNodeOutputMaterial');L(x.outputs[0],e.inputs[0]);L(e.outputs[0],fr.inputs[1]);L(g.outputs[0],fr.inputs[2]);L(fr.outputs[0],o.inputs[0]);SM.append(m)
def panel(P,m,uv):
    me=bpy.data.meshes.new('sign');me.from_pydata([tuple(q) for q in P],[],[(0,1,2,3)]);u=me.uv_layers.new();[setattr(u.data[i],'uv',q) for i,q in enumerate(uv)];me.materials.append(m);sc.collection.objects.link(bpy.data.objects.new('sign',me))
fb=Bag();nn=len(names)
for k,(x,y,z,l,h_,kind,s) in enumerate(T.signs):
    q=int(r.integers(0,nn))
    if kind=='front':
        U=[(0,1-(q+1)/nn),(1,1-(q+1)/nn),(1,1-q/nn),(0,1-q/nn)];l=min(l,6.);d=-s;P=[(x+d*l/2*(1 if s>0 else 1)*(1),y-s*.16,z),(x-d*l/2,y-s*.16,z),(x-d*l/2,y-s*.16,z+h_),(x+d*l/2,y-s*.16,z+h_)];P=P if s<0 else P;box(fb,(x,y-s*.07,z+h_/2),(l+.1,.14,h_+.1),0);panel(P if s>0 else [P[0],P[1],P[2],P[3]],SM[0],U if s>0 else U)
    else: # blade sign, facing along the street
        box(fb,(x,y,z+h_/2),(.22,l+.1,h_+.1),0);U=[(q/nn,0),((q+1)/nn,0),((q+1)/nn,1),(q/nn,1)];panel([(x+.13,y-l/2,z),(x+.13,y+l/2,z),(x+.13,y+l/2,z+h_),(x+.13,y-l/2,z+h_)],SM[1],U)
if fb.V:add('sign boxes',fb,[dark])
# ---- a road bridge closing the view
bx=C('bridge')
if bx:
    b=Bag();box(b,(bx,0,7.35),(11,150,1.1),0);box(b,(bx+5.4,0,8.3),(.25,150,.95),0);box(b,(bx+5.3,0,6.72),(.6,150,.5),1)
    for y in(-7.5,11.):box(b,(bx,y,2.9),(8,1.2,8.),0)
    for y in np.arange(-70,71,2.):b.add(*tube([(bx+5.4,y,8.7),(bx+5.4,y,9.6)],[.03,.03],6),1)
    for z in(9.1,9.6):b.add(*tube([(bx+5.4,-72,z),(bx+5.4,72,z)],[.03,.03],6),1)
    add('bridge',b,[conc,gal])
# ---- traffic
car_materials(C('car_head'),C('car_tail'));paints=[wet(pbr(f'paint{i}',c,.2,me_,.6),.06,1.) for i,(c,me_) in enumerate([((.62,.63,.63),0),((.02,.021,.023),0),((.30,.32,.34),.6),((.10,.012,.012),0),((.05,.09,.17),.3),((.42,.38,.30),.4)])];ms={}
for x,y,kind,p,s in C('cars'):
    k=(kind,p)
    if k not in ms:ms[k]=car_mesh(f'{kind}{p}',kind,paints[p])
    o=bpy.data.objects.new('car',ms[k]);sc.collection.objects.link(o);o.location=(x,y,SZ+.004);o.rotation_euler=(0,0,0 if s>0 else math.pi)
    if s>0 and x>-190:
        for q in(-.55,.55):l=bpy.data.lights.new('car beam','SPOT');l.energy=C('car_beam');l.color=(1.,.92,.78);l.spot_size=1.0;l.spot_blend=.9;l.shadow_soft_size=.06;e=bpy.data.objects.new('car beam',l);sc.collection.objects.link(e);e.location=(x+2.5,y+q,SZ+.72);e.rotation_euler=(-Vector((1,0,-.06))).to_track_quat('Z','Y').to_euler()
    elif s<0 and x>-190:l=bpy.data.lights.new('car tail','POINT');l.energy=C('car_beam')*.02;l.color=(1.,.04,.02);l.shadow_soft_size=.2;e=bpy.data.objects.new('car tail',l);sc.collection.objects.link(e);e.location=(x+2.7,y,SZ+.9)
if C('walkers'): # commuters under umbrellas
    vin=pbr('clear vinyl',(.62,.66,.70),.08,0,.8);t,N,L=nodes(vin);o=out_of(t);q=o.inputs[0].links[0].from_socket;mx=N('ShaderNodeMixShader');mx.inputs[0].default_value=.42;L(N('ShaderNodeBsdfTransparent').outputs[0],mx.inputs[1]);L(q,mx.inputs[2]);L(mx.outputs[0],o.inputs[0])
    wm=[pbr('trouser',(.022,.024,.032),.7),pbr('shoe',(.012,.011,.011),.3),pbr('face',(.50,.31,.22),.6),pbr('hair w',(.010,.009,.009),.5),pbr('coat navy',(.018,.024,.045),.75),pbr('coat beige',(.30,.22,.14),.75),pbr('coat grey',(.13,.135,.14),.75),pbr('coat red',(.22,.03,.03),.75),vin,wet(pbr('brolly navy',(.012,.018,.045),.4),.12,1.),wet(pbr('brolly red',(.36,.025,.03),.4),.12,1.),wet(pbr('brolly black',(.012,.012,.013),.4),.12,1.)];ix=dict(trouser=0,shoe=1,skin=2,hair=3)
    for i,(x,y,s,c,u) in enumerate(C('walkers')):o=bpy.data.objects.new('walker',walker(seed+i,4+c,8+u,ix).mesh('walker',wm,True));sc.collection.objects.link(o);o.location=(x,y,SZ+.15);o.rotation_euler=(0,0,(0 if s>0 else math.pi)+.15*math.sin(i*2.1))
for k,(x,y,z) in enumerate(lamps):
    if x>-230:l=bpy.data.lights.new('street','SPOT');l.energy=C('street_light');l.color=(1.,.88,.70);l.spot_size=2.3;l.spot_blend=.8;l.shadow_soft_size=.2;e=bpy.data.objects.new('street',l);sc.collection.objects.link(e);e.location=(x,y,z)
# ---- green in the gaps
if 'trees' not in OFF:
    bark=pbr('bark',(.050,.040,.032),.5,0,.4);twig=pbr('twigs',(.060,.050,.042),.5);ev=[pbr(f'leaves{i}',c,.25,0,.5) for i,c in enumerate([(.022,.045,.016),(.034,.056,.018)])];tm=[leafy(bare(q,[twig,twig],H=5.2+.8*q),q+80,twig,ev[q%2],15000,(.05,.09),.12,'ever') for q in range(3)];P=np.array(C('trees'),float);scatter(tm,np.stack([P[:,0],P[:,1],np.full(len(P),SZ)],1),P[:,2],np.arange(len(P))*1.7,'tree')
    r=rng(seed+8);n=2600//G;s=r.uniform(-150,2,n);y=np.where(r.random(n)<.5,r.uniform(-4.05,-3.3,n),r.uniform(7.1,7.9,n));k=fbm(s/2.2,y,3,seed+30)>-.05;scrub(type('q',(),{'z':yd.z})(),np.stack([s[k],y[k]],1),[pbr('weed',(.075,.095,.030),.4,0,.4),pbr('straw',(.21,.155,.075),.45,0,.4)],seed+22,(.4,1.0),h=(.10,.34))
driver(POSE['blue'][5]@Matrix.Translation((-8.98,-.85,1.60))@Matrix.Rotation(math.pi,4,'Z'))
if C('people'):
    r=rng(77)
    for c in(5,4):passengers(POSE['blue'][c],[(6.45-1.2*i,sd*yy,1.585) for i in range(11) for sd in(-1,1) for yy in(.50,.96) if r.random()<C('people')],70+c)
log('furnished')
# ---- water in the air: sheets off the wheels, the torn wake behind the tail, rain bursting on the roofs
if 'spray' not in OFF:
    sp=C('spray');o_=np.array(sp['origin'],float);sz=sp['size'];h=sp['h']*G
    def dens(X,Y,Z):
        out=[]
        for k in range(X.shape[2]):
            x,y,z=X[...,k],Y[...,k],float(Z[0,0,k]);n=fbm(x/1.5+z*1.3,y/.75+z*2.1,5,seed+40);m=fbm(x/5.5,y/2.6+z*.7,3,seed+41);f=fbm(x/.45+z*3.,y/.4-z*2.,3,seed+42);D_=np.zeros_like(x)
            for g,nose,tail,s in((0.,-2*H,0.,1.),(GA,xb,xb-2*H,-1.)): # s: direction from nose to tail
                a_=np.abs(y-g);on=sm(0,4,(x-nose)*s)*(1-sm(-.3,.3,(x-tail)*s));bk=np.clip((x-nose)*s,0,None);ht=sp['rise']*(.45+.55*sm(0,50,bk))*(1+.6*m)
                D_+=on*np.exp(-max(z+.45,0)/np.maximum(ht,.1))*np.exp(-((a_-1.62)/.50)**2)*sp['wheel']
                zr=3.42-.9*np.clip(a_/1.42,0,1)**6;D_+=on*(a_<1.5)*np.exp(-np.maximum(z-zr,0)/sp['burst'][1])*(z>zr-.25)*sp['burst'][0]*(1+.8*f)
                w=(x-tail)*s;w=np.where(w>-.2,w,99.)
                if s>0:rw=1.25+.075*w;zz=(z-1.2-.02*w)/(1.6+.05*w);D_+=(w<60)*np.exp(-(np.abs(y-g)/rw)**2.4)*np.exp(-np.abs(zz)**2.4)*np.exp(-w/sp['wake'][1])*sm(-.1,1.2,w)*sp['wake'][0]*np.clip(.5+1.9*n+.7*m,0,None)
                nb_=-(x-nose)*s;D_+=np.exp(-((nb_-.4)/1.1)**2)*np.exp(-max(z+.35,0)/.42)*np.exp(-((a_-1.15)/.7)**2)*sp['bow']*(s<0)
            D_*=np.clip(.32+2.5*n+.8*m+.9*f*np.abs(n+.2),0,3.);D_+=sp['splash']*np.exp(-max(z-(-.2 if True else 0),0)/.11)*(z<.25)*np.clip(1+1.2*f,0,None);e=np.minimum.reduce([x-o_[0],o_[0]+sz[0]-x,y-o_[1],o_[1]+sz[1]-y]);out.append(D_*sm(0,1.2,e))
        return np.stack(out,-1)
    p=f'{S}sim/rush{G}.bin';fog_grid(p,o_,sz,h,dens);v=volume(p,volume_mat('spray',sp['density'],.55),0.,1.,1.,'spray',0.,.45);v.location=(0,o_[1]+sz[1]/2,o_[2]);log('spray')
if 'drops' not in OFF: # drops bursting on every upward surface
    n=C('drops')//(G*G);r=rng(seed+50);wh=pbr('drop',(.86,.90,.94),.1,0,.6);P=[]
    for g,x1_ in((0.,-.3),(GA,xb-.3)):
        k=n//3;x=x1_-(1-np.sqrt(r.random(k)))*95;u=r.uniform(-1.38,1.38,k);z=3.62-.75*(np.abs(u)/1.42)**6;P.append(np.stack([x,g+u,z+r.exponential(.045,k)],1))
    k=n//3;d=D+2-0+(150)*r.random(k)**2.;x=D-d;y=r.uniform(-4,16,k);zg=np.where((y>-3.9)&(y<7.9),yd.prof(x,y)+.01,np.where(y>8.2,SZ,-.3));P.append(np.stack([x,y,zg+r.exponential(.05,k)],1));P=np.concatenate(P);RE.points('burst',P,r.uniform(.0014,.0042,len(P)),wh);log('drops',len(P))
# ---- light: a grey morning, brighter behind the camera
az=math.radians(C('sun_az'));overcast(f'{S}sim/rush.f32',az,lum=1.,seed=seed);sky_world(f'{S}sim/rush.f32',2048,0,C('sky'),C('sky_seen'));sun(az,math.radians(C('sun_el')),C('sun'),55,(.86,.94,1.))
def lampat(P,D_,e,col,size,soft=.05):l=bpy.data.lights.new('beam','SPOT');l.energy=e;l.color=col;l.spot_size=math.radians(size);l.spot_blend=.9;l.shadow_soft_size=soft;o=bpy.data.objects.new('beam',l);sc.collection.objects.link(o);o.location=P;o.rotation_euler=(-Vector(D_)).to_track_quat('Z','Y').to_euler();return o
B=POSE['blue'][5];R=POSE['red'][5];q3=B.to_3x3()
for y in(-.81,.81):
    lampat(B@Vector((-LEN[5]/2-.08,y,1.33)),q3@Vector((-1,0,-.045)),C('beam'),(1,.86,.62),16);lampat(B@Vector((-LEN[5]/2-.08,y,1.33)),q3@Vector((-1,0,-.10)),C('beam')*.18,(1,.86,.62),64);lampat(B@Vector((-LEN[5]/2+.1,y*1.06,3.04)),q3@Vector((-1,0,-.06)),C('beam')*.5,(1,.86,.62),18)
for y in(-.93,.93):lampat(R@Vector((-LEN[5]/2-.06,y,1.34)),R.to_3x3()@Vector((-1,0,-.18)),C('red'),(1,.03,.015),150,.07)
# ---- camera on a footbridge: level, shifted, so that uprights stay upright
fo=C('focus');cam=camera(eye,eye+np.array([-100.,0,0]),C('focal')*36,focus=(fo,eye[1],eye[2]),fstop=C('fstop'));vx,vy=C('vp');cam.data.shift_x=.5-vx;cam.data.shift_y=-(.5-vy)*Hh/W;cam.data.clip_end=4000
if C('run'): # metres each train covers while the shutter is open
    bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR';p=C('run')/2;sc.frame_start=0;sc.frame_end=2
    for nm,s in(('red',-1),('blue',1)):
        e=bpy.data.objects.new(nm,None);sc.collection.objects.link(e)
        for o in TR[nm]:o.parent=e
        for f,q in((0,-p),(1,0.),(2,p)):e.location=(s*q,0,0);e.keyframe_insert('location',frame=f)
    sc.frame_set(1);sc.render.use_motion_blur=True;sc.render.motion_blur_shutter=1.
sc=cycles(int(opt('spp','32')),(W,Hh));sc.cycles.volume_bounces=1;sc.cycles.max_bounces=7;sc.cycles.sample_clamp_indirect=4;sc.cycles.use_light_tree=True;sc.cycles.transparent_max_bounces=40
if hasattr(sc.cycles,'volume_step_rate'):sc.cycles.volume_step_rate=C('vstep')
bd=opt('border')
if bd:q=list(map(float,bd.split(',')));sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=q[0],q[1],1-q[3],1-q[2]
out=opt('out',f'{S}out/rush');sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='16';sc.render.filepath=out+'.exr';log('render');bpy.ops.render.render(write_still=True);log('picture')
# ---- distance pass for the falling rain and the grey between
sc.render.use_motion_blur=False;sc.cycles.samples=1;sc.cycles.use_denoising=False;sc.cycles.use_adaptive_sampling=False;cam.data.dof.use_dof=False;sc.render.image_settings.color_depth='32';sc.cycles.max_bounces=0
z=bpy.data.materials.new('dist');t,N,L=nodes(z);t.nodes.clear();e=N('ShaderNodeEmission');o=N('ShaderNodeOutputMaterial');c=N('ShaderNodeCameraData');L(c.outputs['View Z Depth'],e.inputs['Strength']);L(e.outputs[0],o.inputs[0]);bpy.context.view_layer.material_override=z
for k in('spray','netting','burst'):
    if k in bpy.data.objects:bpy.data.objects[k].hide_render=True
w=sc.world.node_tree;w.links.clear();q=next(n for n in w.nodes if n.type=='BACKGROUND');q.inputs[0].default_value=(1,1,1,1);q.inputs[1].default_value=1e4;w.links.new(q.outputs[0],next(n for n in w.nodes if n.type=='OUTPUT_WORLD').inputs[0])
sc.render.filepath=out+'_z.exr';bpy.ops.render.render(write_still=True);json.dump({'pan':0,'lens':C('focal')*36,'d':D,'focus':D-fo,'fstop':C('fstop')},open(out+'.json','w'));log('done')
