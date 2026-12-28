"""Past midnight in the Kiso hills: the 383 series on the Shinano leans into a left-hand curve, lamps lit, under the moon."""
import os,sys
ROOT_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.join(ROOT_,'../station')]
from real import *
from rain_env import Track,Ground,permanent_way,stones,scrub,leafy,in_view,passengers,PH
import rain_env as RE
t0=time.time();log=lambda *a:print(f'[{time.time()-t0:.1f}]',*a,flush=True);OFF=set(opt('off','').split(','))
CFG=json.load(open(opt('cfg',os.path.join(ROOT_,'night.json'))))
for kv in opt('set','').split(';'):
    if '=' in kv:k,v=kv.split('=',1);CFG[k]=json.loads(v)
C=lambda k:CFG[k];W,Hh=map(int,opt('size','960x640').split('x'));H=TOTAL/2;seed=C('seed');G=int(opt('grid','1'))
BANK=math.atan(C('cant')/1067.)
class Way(Track):
    """A left-hand curve that eases into straight track just ahead of the train; the cant runs out with it."""
    def __init__(t,R,s0,a,b):
        t.R,t.s0,t.bank=R,s0,BANK;t.S=np.arange(-900,700,.25);t.k=1-np.clip((t.S-a)/(b-a),0,1);i=int(np.argmin(np.abs(t.S-s0)));f=lambda v:(lambda c:c-c[i])(np.concatenate([[0],np.cumsum((v[1:]+v[:-1])*.125)]))
        t.th=f(t.k/R);t.x,t.y=f(np.cos(t.th)),f(np.sin(t.th));from scipy.spatial import cKDTree;t.tree=cKDTree(np.stack([t.x,t.y],1))
    def yaw(t,s):return np.interp(s,t.S,t.th)
    def ease(t,s):return np.interp(s,t.S,t.k)
    def fwd(t,s,y):s=np.asarray(s,float);y=np.asarray(y,float);h=t.yaw(s);return np.interp(s,t.S,t.x)-y*np.sin(h),np.interp(s,t.S,t.y)+y*np.cos(h)
    def inv(t,X,Y):
        X,Y=np.broadcast_arrays(np.asarray(X,float),np.asarray(Y,float));i=t.tree.query(np.stack([X.ravel(),Y.ravel()],1),workers=-1)[1].reshape(X.shape);dx,dy,h=X-t.x[i],Y-t.y[i],t.th[i];y=dy*np.cos(h)-dx*np.sin(h);return t.S[i]+(dx*np.cos(h)+dy*np.sin(h))/np.maximum(1-y*t.k[i]/t.R,.2),y
    def bend(t,o,shift=0.,cant=False):
        me=o.data;v=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',v);v=v.reshape(-1,3).astype(float);q=t.ease(v[:,0]);v[:,1]+=shift*q
        if cant:b=t.bank*q;v[:,1],v[:,2]=v[:,1]*np.cos(b)+v[:,2]*np.sin(b),v[:,2]*np.cos(b)-v[:,1]*np.sin(b)
        v[:,0],v[:,1]=t.fwd(v[:,0],v[:,1]);me.vertices.foreach_set('co',v.astype('f4').ravel());me.update();return o
tr=Way(C('R'),H,H+C('ease')[0],H+C('ease')[1])
bpy.ops.wm.open_mainfile(filepath=S+C('train'));sc=bpy.context.scene;TRAIN=[];POSE=[tr.car(CX[i],*{0:(-.4575,7.2),5:(.075,7.2)}.get(i,(0,7.2)),BANK) for i in range(6)]
for i in range(6):
    for o in bpy.data.collections[f'CAR{i+1}'].objects:o.matrix_world=POSE[i]@o.matrix_world;TRAIN.append(o)
bpy.context.view_layer.update();top=max((o.matrix_world@Vector(q)).z for o in TRAIN for q in o.bound_box);log('train',len(TRAIN),'pantograph',round(top,3))
for i in(0,3,5):
    q=[o for o in bpy.data.collections[f'CAR{i+1}'].objects if 'white' in o.name or 'frame' in o.name and 'rail_' in o.name][:40];r_={round(math.degrees((POSE[i].inverted()@o.matrix_world).to_euler().x),1) for o in q};log('car',i+1,'roll against the track, deg',sorted(r_))
fix_materials(lamp=C('lamp'),room=C('room'),snow=False)
for m in bpy.data.materials: # the shade behind the driver is down after dark; the side panes give the saloon light away
    n=base(m.name)
    if 'cabglass' in n: # a drawn cloth, faintly lit from the saloon, hanging in folds
        t,N,L=nodes(m);t.nodes.clear();e=N('ShaderNodeEmission');d=N('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(.045,.038,.030,1);ad=N('ShaderNodeAddShader');o=N('ShaderNodeOutputMaterial');e.inputs[0].default_value=(1,.74,.42,1);L(ramp(N,L,noise(N,L,pos(N,L,(1.,13.,.35)),1.,3,.5),.32,.68,C('shade')*.45,C('shade')*1.3),e.inputs[1]);L(e.outputs[0],ad.inputs[0]);L(d.outputs[0],ad.inputs[1]);L(ad.outputs[0],o.inputs[0])
    elif n.startswith('D/glass'):glass(m,C('pane'),0);next(q for q in m.node_tree.nodes if q.type=='FRESNEL').inputs['IOR'].default_value=C('pane_ior')
GR=[(r'D/(white|orange)$|D/cabPaint',(.22,.06,.6,(.45,1.3))),(r'D/(brushed|steel|doorSteel|warm)$',(.26,.12,0,(.6,1.5))),(r'D/roof|roofGroove|A/rib',(.8,.3,0,(3.2,3.5))),(r'apron|D/iron',(.9,.28,0,(.15,1.25))),(r'front-window-frame|window-seal|D/gasket',(.45,.18,0,(.4,1.6)))]
for m in bpy.data.materials:
    n=base(m.name)
    if not m.users or not m.node_tree:continue
    if 'windscreen' in n and 'P21' in n:dusty(m,.10)
    elif n.startswith('D/glass'):dusty(m,.15)
    elif 'roll-film' in n:bsdf(m.node_tree).inputs['Emission Strength'].default_value=C('sign')
    else:
        for k,a in GR:
            if re.search(k,n):weather(m,*a);break
def tp(v):s,y,z=v;return np.array([*map(float,tr.fwd(s,y)),z])
eye,tgt=tp(C('eye')),tp(C('target'));az=math.atan2(tgt[1]-eye[1],tgt[0]-eye[0]);hf=math.atan(18/C('lens'));log('eye',eye.round(2),'target',tgt.round(2),'hfov',round(math.degrees(2*hf),1))
# ---- the lie of the land: a cutting and cedars outside the curve, a meadow falling away inside
h0,y0,sl=C('slope')
def hill(X,Y):
    s,y=tr.inv(X,Y);d=np.maximum(-y-y0-1.6*vnoise(s/14.,0*s,seed+5),0);return h0*(1-np.exp(-d*sl/h0))*(1+.35*fbm(s/70.,y/60.,3,seed+6))*sm(0,3.5,d)
class Land(Ground):
    def prof(g,s,y):
        a=np.abs(y);z=np.full(np.broadcast(s,y).shape,-.205)-np.tan(g.t.bank*g.t.ease(s))*np.clip(y,-1.75,1.75)*(1-sm(1.75,3.4,a));z=z-.42*sm(1.62,2.32,a);return z+(g.field+.625)*sm(3.05,6.2,a+.25*vnoise(np.asarray(s)/5.,np.sign(y)*3.,g.seed))
    def z(g,X,Y,fine=True,full=False):
        s,y=g.t.inv(X,Y);a=np.abs(y);sd=g.seed;z=g.prof(s,y);out=sm(2.35,3.2,a);fl=sm(5.6,8.,a);n=fbm(X/11.,Y/11.,4,sd+1);m=fbm(X/1.9,Y/1.9,4,sd+2);r=fbm(X/.30,Y/.30,3,sd+3) if fine else 0
        z=z+out*(1-fl)*(.07*m+.02*r)+fl*(.28*n+.07*m+.014*r)-1.7*sm(9,40,y)
        if fine:z=z+(1-out)*.016*fbm(X/.05,Y/.05,2,sd+4)
        return (z+hill(X,Y),s,y,m) if full else z+hill(X,Y)
    def polar(g,cam,az,half,mat,near,far,n):
        inner=np.linspace(-half,half,n[1]);outer=np.linspace(half,2*math.pi-half,120)[1:];a=az+np.concatenate([inner,outer]);r=near*np.exp(np.linspace(0,1,n[0])*math.log(far/near));X=cam[0]+r[:,None]*np.cos(a)[None];Y=cam[1]+r[:,None]*np.sin(a)[None]
        z,s,y,m=g.z(X,Y,True,True);o=grid_mesh('ground',np.stack([X,Y,z],-1),mat);ay=np.abs(y);c=lambda *k:np.array(k)[None,None];mix=lambda A,B,k:A*(1-k[...,None])+B*k[...,None];t1=fbm(X/4.3,Y/3.7,4,seed+11);t2=fbm(X/.7,Y/.7,3,seed+12)
        C_=mix(c(.052,.072,.024),c(.085,.068,.034),sm(-.05,.5,t1+.4*t2));C_=mix(C_,c(.050,.034,.020),sm(9,13,-y));C_=mix(C_,c(.085,.066,.052)*np.ones_like(C_),1-sm(2.1,2.5,ay+.12*t2));bal=1-sm(2.1,2.5,ay)
        A=np.concatenate([np.clip(C_,0,1),0*bal[...,None]],-1).reshape(-1,4).astype('f4');at=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT');at.data.foreach_set('color',A.ravel());at=o.data.attributes.new('bal','FLOAT','POINT');at.data.foreach_set('value',bal.reshape(-1).astype('f4'));return o
gr=Land(tr,seed,hill,-1.25);gr.polar(eye,az,hf*1.3,RE.ground_mat(),.8,1600.,(1000//G,1500//G));log('ground')
rust=ironwork('rail web',(.085,.042,.024),0.,.6,.002);steel=pbr('rail head',(.55,.56,.58),.13,1.);slc=pbr('sleeper',(.19,.18,.165),.7);weather(slc,.8,.3,0,(-1,0));iron=pbr('clip',(.055,.040,.030),.5,.4);a,b_=C('way');permanent_way(tr,a,b_,rust,steel,slc,iron,C('clips'));PH[0]=a%.61
st=[]
for i,c in enumerate(((.115,.088,.066),(.075,.056,.043),(.150,.128,.104),(.088,.064,.046))):q=pbr(f'stone{i}',c,.7);t,N,L=nodes(q);b=bsdf(t);L(mixc(N,L,ramp(N,L,noise(N,L,pos(N,L),22.,5,.7),.35,.7),c,[k*.5 for k in c]),b.inputs['Base Color']);st.append(q)
log('stones',stones(tr,gr,*C('stones')[:2],st,seed+2,C('stones')[2]/(G*G)))
conc=pbr('concrete',(.27,.262,.245),.75);weather(conc,.9,.55,0,(-1,1.5));gal=pbr('galvanised',(.34,.35,.36),.38,.7);por=pbr('porcelain',(.58,.56,.51),.14,0,.6);cop=pbr('contact wire',(.20,.13,.08),.3,.9);trc=pbr('trough',(.15,.142,.13),.8);weather(trc,.9,.4,0,(-1,0));yel=pbr('marker yellow',(.70,.46,.03),.4);blk=pbr('marker black',(.02,.02,.02),.45);org=pbr('mast band',(.80,.20,.03),.4);wht=pbr('post white',(.68,.68,.65),.5)
b=Bag()
for x in np.arange(a,b_,.5):box(b,(x,2.78,float(gr.prof(np.array([x]),np.array([2.78]))[0])+.05),(.488,.34,.20),0)
tr.bend(RE.add('trough',b,[trc]))
o,xs=overhead(type('q',(),{'z':lambda q,x,y,f:gr.prof(x,y)})(),-1,top+.006,x0=C('masts')[0],x1=C('masts')[1],step=C('masts')[2],shift=C('masts')[3],mats=[conc,gal,por,gal,cop]);tr.bend(o,top*math.sin(BANK))
b=Bag()
for x in xs:b.add(*tube([(x,-3.15,2.55),(x,-3.15,2.72)],[.151,.150],18),0)
tr.bend(RE.add('mast bands',b,[org]),top*math.sin(BANK));b=Bag()
for s_,y_ in C('markers'): # line-side marker posts, banded for the lamps to find
    X=np.array([s_]);z_=float(gr.prof(X,np.array([y_]))[0]);b.add(*tube([(s_,y_,z_-.3),(s_,y_,z_+1.45)],[.032,.032],12),3)
    for k in range(4):b.add(*tube([(s_,y_,z_+.72+.17*k),(s_,y_,z_+.72+.17*k+.165)],[.036,.036],12),1+k%2)
tr.bend(RE.add('markers',b,[org,yel,blk,wht]))
# ---- plants of late summer
bark=pbr('bark',(.060,.042,.031),.8);leafs=[pbr(f'needles{i}',c,.5,0,.35) for i,c in enumerate([(.018,.036,.017),(.024,.041,.018),(.032,.046,.019)])];twig=pbr('twigs',(.060,.046,.036),.7);green=[pbr(f'leaves{i}',c,.62,0,.25) for i,c in enumerate([(.040,.075,.018),(.055,.085,.022),(.030,.058,.018)])];sward=[pbr('grass blade',(.070,.092,.036),.45,0,.4),pbr('dry blade',(.165,.140,.055),.5,0,.4)];susuki=[pbr('susuki',(.13,.15,.055),.5),pbr('ear',(.42,.35,.26),.8)]
if 'trees' not in OFF:
    ced=[cedar(q,[bark,leafs[q%3],leafs[q%3]],H=14+1.4*q,load=.06) for q in range(7)];sp=[leafy(bare(q,[twig,twig],H=7+1.1*q),q+60,twig,green[q%3],15000,(.07,.14),.10,'broad') for q in range(4)];sa,sb,ya,yb,n=C('wood');r=rng(seed+1);s=r.uniform(sa,sb,n);y=ya+(yb-ya)*r.random(n)**1.35;X,Y=tr.fwd(s,y);patch=fbm(X/34.,Y/34.,3,seed+15);kind=(patch<C('broad'))|((-y-abs(ya)<3.)&(r.random(n)<.6));k=np.hypot(X-eye[0],Y-eye[1])>C('clear');X,Y,kind=X[k],Y[k],kind[k];P=np.stack([X,Y,gr.z(X,Y,False)-.2],1)
    for ms,w,nm in((ced,~kind,'cedar'),(sp,kind,'broad')):scatter(ms,P[w],C('tree')*r.uniform(.72,1.2,w.sum()),r.uniform(0,6.28,w.sum()),nm,r.normal(0,.03,(w.sum(),2)))
    sa,sb,ya,yb,n=C('bush');s=r.uniform(sa,sb,n);y=ya+(yb-ya)*r.random(n);X,Y=tr.fwd(s,y);k=np.hypot(X-eye[0],Y-eye[1])>12;X,Y=X[k],Y[k];scatter(sp,np.stack([X,Y,gr.z(X,Y,False)-.1],1),r.uniform(.10,.30,len(X)),r.uniform(0,6.28,len(X)),'bush',r.normal(0,.15,(len(X),2)));log('planted',len(P))
if 'grass' not in OFF:
    n,near,far=C('grass');P=in_view(eye,az,hf*1.2,n//G,far,near,seed+20,.75);s,y=tr.inv(P[:,0],P[:,1]);ay=np.abs(y);r=rng(seed+21);p=np.where(ay<2.0,0,np.where(ay<2.9,.05,np.where(ay<3.4,.5,.95)));p=np.where(y<-12,.35,p);k=r.random(n//G)<p;Q=P[k];hi=r.random(len(Q));far_=np.hypot(*(Q-eye[:2]).T)>3.2;log('grass',scrub(gr,Q[(hi<.93)&far_],sward,seed+22,(.6,1.25),h=(.10,.36)),scrub(gr,Q[(hi>=.93)&(np.abs(y[k])>5.)&far_],susuki,seed+23,(.6,1.1),'tall',30,(.4,1.1)))
for i,(z0,span,r0,r1,hh,scl) in enumerate(C('ridge')):
    rm=pbr(f'ridge{i}',(.022,.030,.020),.9,0,.1);mountains(eye,math.radians(z0),math.radians(span),rm,r0,r1,hh,seed+30+i,(260//G,1100//G),scale=scl)
driver(POSE[0]@Matrix.Translation((8.93,.71,1.60)));r=rng(77)
for car,share in C('people'):
    q=[(6.45-1.2*i,sd*yy,1.585) for i in range(11) for sd in(-1,1) for yy in(.50,.96) if r.random()<share];passengers(POSE[car-1],q,78+car)
log('line')
# ---- moon, night sky, and the train's own light
def night_sky(path,W=1024):
    Hh_=W//2;th=((np.arange(Hh_)+.5)/Hh_-.5)*math.pi;ph=((np.arange(W)+.5)/W)*2*math.pi-math.pi;T,P=np.meshgrid(th,ph,indexing='ij');sz=np.sin(T);h=np.exp(-np.maximum(sz,0)/.20);mu=np.maximum(np.cos(T)*np.cos(P-math.radians(C('moon')[0])),0)
    c=np.array([.10,.17,.36])[None,None]*(1-h[...,None])+np.array([.34,.44,.62])[None,None]*h[...,None];c=c*(1+1.1*mu[...,None]**6);c[sz<0]=np.array([.05,.06,.08]);c.astype('f4').tofile(path)
night_sky(f'{S}sim/night.f32');sky_world(f'{S}sim/night.f32',1024,0,C('sky'),C('sky_seen'));mz,me_,mp=C('moon');sun(math.radians(mz),math.radians(me_),mp,.6,(.62,.76,1.))
def spot(P,D,e,col,size,soft=.05,blend=.9):
    l=bpy.data.lights.new('beam','SPOT');l.energy=e;l.color=col;l.spot_size=math.radians(size);l.spot_blend=blend;l.shadow_soft_size=soft;o=bpy.data.objects.new('beam',l);sc.collection.objects.link(o);o.location=P;o.rotation_euler=(-Vector(D)).to_track_quat('Z','Y').to_euler();TRAIN.append(o)
F=POSE[0];Q3=F.to_3x3()
for y in(-.62,.62):
    spot(F@Vector((LEN[0]/2+.12,y,1.47)),Q3@Vector((1,0,-.040)),C('beam'),(1,.90,.74),13);spot(F@Vector((LEN[0]/2+.12,y,1.47)),Q3@Vector((1,0,-.075)),C('beam')*.16,(1,.90,.74),62)
for i in range(6): # window light falling on the ballast and the grass
    for sd in(-1,1):
        l=bpy.data.lights.new('windows','AREA');l.shape='RECTANGLE';l.size,l.size_y=16.5,.62;l.energy=C('windows');l.color=(1.,.86,.64);o=bpy.data.objects.new('windows',l);sc.collection.objects.link(o);o.visible_camera=False;o.visible_glossy=False;o.matrix_world=POSE[i]@Matrix.Translation(((-.6 if i==0 else 0),sd*1.56,2.10))@(Matrix.Rotation(math.radians(sd*72),4,'X'))
if C('air'): # thin ground mist
    vm=volume_mat('night mist',C('air'),.55,(.93,.96,1.));b=Bag();x0,x1,y0_,y1_,z0_,z1_=C('air_box');box(b,((x0+x1)/2,(y0_+y1_)/2,(z0_+z1_)/2),(x1-x0,y1_-y0_,z1_-z0_),0);RE.add('mist',b,[vm])
fo=C('focus');cam=camera(eye,tgt,C('lens'),focus=tp(fo),fstop=C('fstop'),roll=math.radians(C('roll')))
if C('pan'):
    bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR';p=C('pan');e=bpy.data.objects.new('TR',None);sc.collection.objects.link(e);TRAIN+=[o for o in sc.objects if o.name.startswith(('driver','traveller','windows'))]
    for o in TRAIN:o.parent=e
    d=tp(fo)[:2]-eye[:2];th=lambda q:math.atan2(d[1],d[0]+q);sc.frame_start=0;sc.frame_end=2;z=cam.rotation_euler.z
    for f,q in((0,-p),(1,0.),(2,p)):e.location=(q,0,0);e.keyframe_insert('location',frame=f);cam.rotation_euler.z=z+th(q)-th(0);cam.keyframe_insert('rotation_euler',frame=f)
    sc.frame_set(1);sc.render.use_motion_blur=True;sc.render.motion_blur_shutter=1.
sc=cycles(int(opt('spp','32')),(W,Hh));sc.cycles.max_bounces=8;sc.cycles.diffuse_bounces=3;sc.cycles.volume_bounces=0;sc.cycles.sample_clamp_indirect=3;sc.cycles.use_light_tree=True
bd=opt('border')
if bd:q=list(map(float,bd.split(',')));sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=q[0],q[1],1-q[3],1-q[2]
out=opt('out',f'{S}out/night');sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='16';sc.render.filepath=out+'.exr';log('render');bpy.ops.render.render(write_still=True);log('picture')
# ---- distance (red, km) and open sky (green), for the haze and the stars
z=bpy.data.materials.new('dist');t,N,L=nodes(z);t.nodes.clear();e=N('ShaderNodeEmission');o=N('ShaderNodeOutputMaterial');c=N('ShaderNodeCameraData');cc=N('ShaderNodeCombineColor');L(math_(N,L,'MULTIPLY',c.outputs['View Z Depth'],.001),cc.inputs[0]);L(cc.outputs[0],e.inputs['Color']);L(e.outputs[0],o.inputs[0]);bpy.context.view_layer.material_override=z
if 'mist' in bpy.data.objects:bpy.data.objects['mist'].hide_render=True
w=sc.world.node_tree;w.links.clear();q=next(n for n in w.nodes if n.type=='BACKGROUND');q.inputs[0].default_value=(0,1,0,1);q.inputs[1].default_value=1.;w.links.new(q.outputs[0],next(n for n in w.nodes if n.type=='OUTPUT_WORLD').inputs[0])
sc.cycles.samples=8;sc.cycles.use_denoising=False;sc.cycles.use_adaptive_sampling=False;sc.cycles.max_bounces=0;sc.render.filepath=out+'_z.exr';bpy.ops.render.render(write_still=True);log('done')
