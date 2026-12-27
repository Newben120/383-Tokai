import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from env import *
A=opt('shot','A');t0=time.time();log=lambda *a:print(f'[{time.time()-t0:.1f}]',*a,flush=True);OFF=set(opt('off','').split(','))
D_={'A':'nagano','B':'nagoya'}[A];H=TOTAL/2
bpy.ops.wm.open_mainfile(filepath=f'{S}train_{D_}.blend');sc=bpy.context.scene
turn=Matrix.Rotation(math.pi,4,'Z') if A=='B' else Matrix.Identity(4);top=0
for i in range(6):
    for o in bpy.data.collections[f'CAR{i+1}'].objects:
        o.matrix_world=turn@Matrix.Translation((CX[i],0,0))@o.matrix_world
bpy.context.view_layer.update()
top=max((o.matrix_world@Vector(c)).z for i in(1,3,5) for o in bpy.data.collections[f'CAR{i+1}'].objects for c in o.bound_box)
log('train, pantograph top',round(top,3))
out_of_ok=lambda m:any(q.type=='OUTPUT_MATERIAL' and q.inputs[0].links for q in m.node_tree.nodes)
CFG=json.load(open(opt('cfg',f'{HERE}shot_{A}.json')))
for kv in opt('set','').split(';'):
    if '=' in kv:k,v=kv.split('=',1);CFG[k]=json.loads(v)
C=lambda k:CFG[k]
import env
if C('storm'):env.REACH,env.HAZE,env.STR=C('storm')[0],tuple(C('storm')[1]),C('storm')[2]
fix_materials(lamp=C('lamp'),room=C('room'),coatk=C('coat'))
if C('storm'):
    for m in bpy.data.materials:
        n=base(m.name)
        if m.node_tree and m.users and not n.startswith('C.') and not re.search('exit|spill|filament|reflector|lens|roll-film',n) and out_of_ok(m):haze(m,1.)
eye=np.array(C('eye'),float);tgt=np.array(C('target'),float);az=math.atan2(tgt[1]-eye[1],tgt[0]-eye[0]);W,Hh=map(int,opt('size','960x518').split('x'));hf=math.atan(18/C('lens'))
SA,SE=math.radians(C('sun_az')),math.radians(C('sun_el'))
seed=C('seed')
# ---- ground
hl=C('hills') # [cx,cy,rx,ry,h]
def hill(x,y):
    z=0*x
    for cx,cy,rx,ry,h in hl:
        q=np.sqrt(((x-cx)/rx)**2+((y-cy)/ry)**2);z=z+h*np.clip(1-q,0,1)**1.15*(1+.35*fbm(x/60,y/60,4,int(cx)&63))
    return np.maximum(z,0)*sm(12,60,np.abs(y))
land=Land(seed,hill,deep=C('deep'));snow=snow_mat('field snow',.016,8.,C('sss'));field_h=C('haze')
ballast_patches(snow,C('ballast'))
haze(snow,field_h[0],strength=field_h[1])
G=int(opt('grid','1'));land.polar(eye,az,hf*1.12,snow,n=(1000//G,1700//G),near=.35,far=1500.);log('ground')
rm=pbr('rail',(.42,.41,.40),.28,.9);rails([rm])
# ---- woods and hills
bark=pbr('bark',(.075,.055,.042),.9);leaf=pbr('needles',(.020,.036,.019),.75);clump=pbr('tree snow',(.86,.895,.94),.8);twig=pbr('twigs',(.060,.048,.042),.9)
mats=[bark,leaf,clump]
for m in(*mats,twig):haze(m,field_h[0],strength=field_h[1])
if 'trees' not in OFF:
    ced=[cedar(s,mats,H=16+1.6*s,load=C('load')) for s in range(5)];bar=[bare(s,[twig,clump],H=9+1.3*s) for s in range(4)];log('trees',[len(m.polygons) for m in ced+bar])
    r=rng(seed+1);P=[];K=[]
    for kind,cx,cy,rx,ry,n in C('woods'):
        x=cx+rx*(2*r.random(n)-1);y=cy+ry*(2*r.random(n)-1);keep=((x-cx)/rx)**2+((y-cy)/ry)**2+.5*fbm(x/25,y/25,3,seed+5)<.95;keep&=np.abs(y)>9.5;x,y=x[keep],y[keep]
        P.append(np.stack([x,y,land.z(x,y,False)-.25],1));K.append(np.full(len(x),kind=='bare'))
    P=np.concatenate(P);K=np.concatenate(K)
    # nobody parks a tree in front of the lens or on a house
    d=np.hypot(P[:,0]-eye[0],P[:,1]-eye[1]);keep=d>C('clear');keep&=np.min(np.stack([np.hypot(P[:,0]-hx,P[:,1]-hy) for hx,hy,_ in C('houses')] or [d]),0)>11;P,K=P[keep],K[keep]
    for ms,w,nm in((ced,~K,'cedar'),(bar,K,'bare')):
        if w.sum():Q=P[w];scatter(ms,Q,r.uniform(.72,1.18,len(Q)),r.uniform(0,6.28,len(Q)),nm,r.normal(0,.02,(len(Q),2)))
    log('planted',len(P))
for i,(r0,r1,hh,sd,sc_,rc,tr) in enumerate(C('mountains')):mountains(eye,az,hf*1.35,mountain_mat(f'mt{i}',tr,reach=rc,line=(hh*.45,hh*.95)),r0,r1,hh,sd,(300//G,1300//G),scale=sc_)
# ---- village
if C('houses') and 'houses' not in OFF:
    hm=[pbr('plaster',(.56,.52,.45),.9),pbr('timber',(.085,.058,.042),.85),pbr('shoji lit',(.80,.62,.36),.6),pbr('dark glass',(.03,.035,.04),.12,0,.6),pbr('tin roof',(.16,.055,.040),.6),snow_mat('roof snow',.03,3.),pbr('ice',(.75,.84,.92),.15,0,.7)]
    b=hm[2].node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(1,.58,.22,1);b.inputs['Emission Strength'].default_value=C('home')
    for m in hm:haze(m,field_h[0],strength=field_h[1])
    for i,(x,y,a) in enumerate(C('houses')):o=bpy.data.objects.new(f'house{i}',house(seed*10+i,hm,C('deep')));sc.collection.objects.link(o);o.location=(x,y,float(land.z(np.array([x]),np.array([y]),False)[0])-.1);o.rotation_euler=(0,0,math.radians(a))
    log('houses')
conc=pbr('concrete',(.34,.335,.32),.85);gal=pbr('galvanised',(.40,.41,.42),.5,.7);por=pbr('porcelain',(.62,.60,.55),.25,0,.5);cop=pbr('contact wire',(.20,.12,.07),.4,.9)
for m in(conc,gal,por,cop):haze(m,field_h[0]*1.4,strength=field_h[1])
overhead(land,C('mast_side'),top+.006,step=45.,shift=C('mast_shift'),mats=[conc,gal,por,clump,cop])
if C('poles'):poles(land,*C('poles'),mats=[pbr('red',(.55,.035,.03),.5),pbr('white',(.75,.75,.73),.5),clump])
straw=[pbr('straw',(.255,.185,.105),.8),pbr('plume',(.46,.36,.24),.9)]
if C('grass'):grass(land,C('grass'),straw,seed)
if C('tufts'):log('tufts',tufts(land,eye,az,hf*1.1,C('tufts'),straw,seed+9))
if C('stubble'):log('stubble',stubble(land,eye,az,hf*1.1,straw,seed+13,amount=C('stubble')))
driver(turn@Matrix.Translation((CX[0 if A=='A' else 5],0,0))@(Matrix.Translation((8.93,.71,1.60)) if A=='A' else Matrix.Translation((-8.98,-.85,1.60))@Matrix.Rotation(math.pi,4,'Z')))
log('line')
# ---- snow in the air
cam=camera(eye,tgt,C('lens'),focus=(H-1.2+C('focus_dx'),0,1.9),fstop=C('fstop'),roll=math.radians(C('roll')))
fl=pbr('flake',(.93,.95,.98),.6);
if 'flakes' not in OFF:
    ex=lambda P:~((np.abs(P[:,1])<1.6)&(P[:,2]<3.6)&(P[:,0]<H+.2))
    b=fl.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(.8,.88,1,1);b.inputs['Emission Strength'].default_value=.22
    snowfall(eye,tgt-eye,hf*1.05,C('flakes'),fl,seed+3,exclude=ex,wind=C('wind'),size=C('flake_size'),clear=C('flake_clear'))
if 'plume' not in OFF:
    pv=C('plume');lum=pbr('lump',(.96,.97,.985),1.,0,0);lb=lum.node_tree.nodes['Principled BSDF'];lb.inputs['Emission Color'].default_value=(.86,.92,1,1);lb.inputs['Emission Strength'].default_value=.42;q=np.fromfile(f'{S}sim/{pv["file"]}_big.bin','f4').reshape(-1,7);q=q[np.random.default_rng(1).random(len(q))<pv['lump_n']/len(q)];Pp=np.stack([H-q[:,0],pv['flip']*q[:,1],q[:,2]],1);points('lumps',Pp,q[:,3]*pv['lump'],lum)
    vm=volume_mat('powder',pv['density'],pv['aniso']);volume(f'{S}sim/{pv["file"]}_near.bin',vm,H,pv['flip'],1e-3,'near',pv['cut'],pv['smooth'],pv.get('near'))
    volume(f'{S}sim/{pv["file"]}_far.bin',vm,H,pv['flip'],1e-3,'far',pv['cut'],.55,pv.get('near'))
    log('powder')
# ---- light
sky_world(f'{S}sim/{C("sky")}.f32',C('sky_w'),SA,C('sky_gain'),C('sky_seen'),[C('storm')[3],C('storm')[1],C('storm')[2]] if C('storm') else None);sun(SA,SE,C('sun'),C('sun_ang'),C('sun_col'))
for i,(x,y,z,e) in enumerate(C('beams')): # head lamps throw real light into the powder
    l=bpy.data.lights.new('beam','SPOT');l.energy=e;l.color=(1,.80,.52);l.spot_size=math.radians(26);l.spot_blend=.8;l.shadow_soft_size=.05;o=bpy.data.objects.new('beam',l);sc.collection.objects.link(o);o.location=(H+x,y,z);o.rotation_euler=Vector((-1,0,.045)).to_track_quat('Z','Y').to_euler()
sc=cycles(int(opt('spp','32')),(W,Hh));sc.cycles.volume_step_rate=C('vstep') if hasattr(sc.cycles,'volume_step_rate') else 1
sc.cycles.volume_bounces=C('vb');sc.cycles.max_bounces=max(8,C('vb'))
sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=C('exposure')
bd=opt('border')
if bd:
    q=list(map(float,bd.split(',')));sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=q[0],q[1],1-q[3],1-q[2]
out=opt('out',f'{S}out/{A}.png');sc.render.filepath=out
if '--exr' in sys.argv:sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='16'
if '--save' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=f'{S}scene_{A}.blend')
log('render');bpy.ops.render.render(write_still=True);log('done',out)
