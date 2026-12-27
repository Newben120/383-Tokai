import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rain_env import *
A=opt('shot','A');t0=time.time();log=lambda *a:print(f'[{time.time()-t0:.1f}]',*a,flush=True);OFF=set(opt('off','').split(','))
CFG=json.load(open(opt('cfg',f'{os.path.dirname(os.path.abspath(__file__))}/rain_{A}.json')))
for kv in opt('set','').split(';'):
    if '=' in kv:k,v=kv.split('=',1);CFG[k]=json.loads(v)
C=lambda k:CFG[k]
H=TOTAL/2;seed=C('seed');G=int(opt('grid','1'));tr=Track(C('R'),C('s0'));W,Hh=map(int,opt('size','960x640').split('x'))
bpy.ops.wm.open_mainfile(filepath=S+C('train'));sc=bpy.context.scene;TRAIN=[];BANK=math.atan(C('cant')/1067.);POSE=[tr.car(CX[i],*{0:(-.4575,7.2),5:(.075,7.2)}.get(i,(0,7.2)),BANK) for i in range(6)]
for i in range(6):
    c=bpy.data.collections[f'CAR{i+1}'];M=POSE[i]
    if i+1 in C('hide'):sc.collection.children.unlink(c);continue
    for o in c.objects:o.matrix_world=M@o.matrix_world;TRAIN.append(o)
bpy.context.view_layer.update();top=max((o.matrix_world@Vector(q)).z for o in TRAIN for q in o.bound_box);log('train',len(TRAIN),round(top,3));[log(o.name,'roll deg',round(math.degrees((POSE[5].inverted()@o.matrix_world).to_euler().x),2)) for o in TRAIN if o.name.startswith(('rail_A4-6__frame__A','A/shell_D/white','rail_A4-6__swing-bolster__A','rail_A4-6__ps27-base'))][:0]
env.HAZE=tuple(C('mist_col'));env.STR=C('mist')
fix_materials(lamp=C('lamp'),room=C('room'),snow=False)
for m in bpy.data.materials: # tail lamps burn red; rain film on everything outside
    n=base(m.name)
    if not m.node_tree or not m.users:continue
    t,N,L=nodes(m)
    if 'gate-tail-exit' in n or 'tail-spill' in n:
        e=next(q for q in t.nodes if q.type=='EMISSION');lk=e.inputs['Color'].links
        v=N('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=(1,.060,.035)
        if lk:L(lk[0].from_socket,v.inputs[0]);L(v.outputs[0],e.inputs['Color'])
        else:e.inputs['Color'].default_value=(1,.022,.012,1)
        e.inputs['Strength'].default_value=C('tail')*(1. if 'exit' in n else .22)
    elif 'tail-lamp-backing' in n or 'tail-moulded' in n:
        b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');b.inputs['Emission Color'].default_value=(1,.02,.012,1);b.inputs['Emission Strength'].default_value=C('tail')*(.30 if 'backing' in n else .08)
    elif not n.startswith('C.') and not re.search('exit|spill|filament|reflector|lens|roll|glass|pane|windscreen|cover|lamp|sign|decal|stencil|reservation',n):
        under=not re.search('shell|white|cream|orange|stripe|steel|brushed|warm|roof|door|fascia|A/',n) or 'under' in n;wetpaint(m,.62 if under else 1.,.55 if under else .62,.5)
        if C('air')<9e3:cloud(m,C('air'))
az=math.radians(C('az')) if C('az') is not None else None
eye=np.array(C('eye'),float);tgt=np.array(C('target'),float)
if C('track_eye'):s,y,z=C('track_eye');eye=np.array([*map(float,tr.fwd(s,y)),z])
if C('track_target'):s,y,z=C('track_target');tgt=np.array([*map(float,tr.fwd(s,y)),z])
az=math.atan2(tgt[1]-eye[1],tgt[0]-eye[0]);hf=math.atan(18/C('lens'));log('eye',eye.round(2),'target',tgt.round(2),'az',round(math.degrees(az),1),'hfov',round(math.degrees(2*hf),1))
# ---- ground
sl,h0,y0=C('slope')
def hill(X,Y):
    s,y=tr.inv(X,Y);d=np.maximum(-y-y0-2.*vnoise(s/17.,0*s,seed+5),0);h=h0*(1-np.exp(-d*sl/h0))*(1+.35*fbm(s/80.,y/70.,3,seed+6));h=h*sm(0,4,d)
    e=np.maximum(y-C('far_field'),0);return h+C('far_h')*(1-np.exp(-e*.4/C('far_h')))*(1+.5*fbm(X/140.,Y/140.,4,seed+8))
tr.bank=BANK;gr=Ground(tr,seed,hill);gm=ground_mat();cl=C('cloud');veil=lambda m,k=1.:cloud(m,C('reach')*k,cl[0],cl[1],cl[2],cl[3],cl[4]);veil(gm)
gr.polar(eye,az,hf*1.25,gm,C('near'),1400.,(1100//G,1700//G));log('ground')
if C('ground_dim')!=1:
    t,N,L=nodes(gm);b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');l=b.inputs['Base Color'].links[0].from_socket;v=N('ShaderNodeVectorMath');v.operation='SCALE';L(l,v.inputs[0]);v.inputs['Scale'].default_value=C('ground_dim');L(v.outputs[0],b.inputs['Base Color'])
rust=pbr('rail side',(.085,.040,.022),.42,.3,.5);steel=pbr('rail top',(.52,.53,.55),.14,1.);slc=pbr('sleeper',(.125,.115,.102),.30,0,.5);trc=pbr('trough',(.085,.080,.070),.34,0,.5);veil(trc,1.4);iron=pbr('clip',(.05,.038,.030),.4,.4);wetpaint(slc,1.,1.,.5)
for m in(rust,steel,slc,iron):veil(m,1.4)
a,b_=C('way');permanent_way(tr,a,b_,rust,steel,slc,iron,C('clips'))
PH[0]=a%.61
st=[pbr(f'stone{i}',c,.26,0,.6) for i,c in enumerate([(.085,.068,.055),(.050,.043,.038),(.125,.104,.085),(.078,.052,.034)])]
for m in st:veil(m,1.4)
if C('stones') and 'stones' not in OFF:log('stones',stones(tr,gr,*C('stones')[:2],st,seed+2,C('stones')[2]/(G*G)))
# cable trough beside the line
b=Bag();ty=C('trough')
if ty:
    for x in np.arange(a,b_,.5):box(b,(x,ty,float(gr.prof(np.array([x]),np.array([ty]))[0])+.05),(.488,.34,.20),0)
    tr.bend(add('trough',b,[trc]))
# ---- plants
bark=pbr('bark',(.050,.036,.027),.7,0,.4);leafs=[pbr(f'needles{i}',c,.55,0,.35) for i,c in enumerate([(.016,.030,.015),(.030,.034,.015),(.052,.036,.018)])];twig=pbr('twigs',(.075,.056,.045),.6,0,.4);dead=pbr('dead leaves',(.150,.075,.030),.7);dead2=pbr('dead leaves 2',(.20,.115,.040),.6);ever=pbr('evergreen',(.030,.046,.016),.35,0,.5);straw=[pbr('straw',(.235,.160,.070),.5,0,.4),pbr('dull green',(.062,.076,.024),.5,0,.4)];susuki=[pbr('susuki',(.27,.20,.115),.55),pbr('ear',(.36,.29,.20),.8)]
for m in(*straw,*susuki):q=next(q for q in m.node_tree.nodes if q.type=='BSDF_PRINCIPLED').inputs['Base Color'];q.default_value=(*[c*C('ground_dim') for c in q.default_value[:3]],1)
for m in(bark,*leafs,twig,dead,dead2,ever,*straw,*susuki):veil(m)
if 'trees' not in OFF:
    ced=[cedar(q,[bark,leafs[q%3 if q<6 else 0],leafs[q%3 if q<6 else 0]],H=15+1.3*q,load=.06) for q in range(7)];bar=[bare(q,[twig,twig],H=8+1.2*q) for q in range(4)];bar+=[leafy(bar[q],q+60,twig,dead if q%2 else dead2,5200,(.05,.10)) for q in range(4)]+[leafy(bar[q],q+80,twig,ever,9000,(.07,.13),.12,'ever') for q in(1,2)];log('trees',sum(len(m.polygons) for m in ced+bar))
    sa,sb,ya,yb,n=C('wood');r=rng(seed+1);s=r.uniform(sa,sb,n);y=ya+(yb-ya)*r.random(n)**1.25;X,Y=tr.fwd(s,y);patch=fbm(X/38.,Y/38.,3,seed+15)+.22*r.normal(0,1,n)*.6;ed=(-y-abs(ya));kind=(patch<C('cedar'))|(ed<2.5)&(r.random(n)<.7) # True = bare
    k=np.hypot(X-eye[0],Y-eye[1])>C('clear')
    for hs,hy,_,_ in C('houses'):hx,hy=tr.fwd(hs,hy);k&=np.hypot(X-hx,Y-hy)>9.5
    X,Y,kind=X[k],Y[k],kind[k];P=np.stack([X,Y,gr.z(X,Y,False)-.2],1)
    for ms,w,nm in((ced,~kind,'cedar'),(bar,kind,'bare')):Q=P[w];scatter(ms,Q,r.uniform(.7,1.2,len(Q)),r.uniform(0,6.28,len(Q)),nm,r.normal(0,.025,(len(Q),2)))
    log('planted',len(P))
    if C('bush'):
        sa,sb,ya,yb,n=C('bush');s=r.uniform(sa,sb,n);y=ya+(yb-ya)*r.random(n);X,Y=tr.fwd(s,y);P=np.stack([X,Y,gr.z(X,Y,False)-.1],1);scatter(bar,P,r.uniform(.10,.30,n),r.uniform(0,6.28,n),'bush',r.normal(0,.15,(n,2)))
if 'grass' not in OFF:
    n,near,far=C('grass');n//=G;P=in_view(eye,az,hf*1.15,n,far,near,seed+20,.8);s,y=tr.inv(P[:,0],P[:,1]);a_=np.abs(y);r=rng(seed+21);t=fbm(P[:,0]/4.3,P[:,1]/3.7,4,seed+11);bx=(s+13*seed)%46.-23.;by=(a_+5*seed)%31.-15.5
    p=np.where(a_<2.9,.0,np.where(a_<7.2,.95,np.maximum(.05,np.maximum(np.exp(-(bx/1.)**2),np.exp(-(by/.9)**2)))));p=np.where(a_>=7.2,np.maximum(p,C('field_grass')*sm(-.1,.5,fbm(P[:,0]/11.,P[:,1]/8.,4,seed+17))),p);p=np.where((a_<2.9)&(a_>2.0),.05,p);p=np.where((a_<3.4)&(a_>=2.9),.45,p);p=np.where(y<-y0,.8,p);k=r.random(n)<p;Q=P[k];hi=r.random(len(Q))
    log('grass',scrub(gr,Q[hi<.86],straw,seed+22));log('tall',scrub(gr,Q[(hi>=.86)&(np.abs(y[k])>C('tall'))],susuki,seed+23,(.7,1.3),'tall',34,(.45,1.25)))
class LZ:
    seed=C('seed')
    def z(q,x,y,fine=True):return gr.z(*tr.fwd(x,y),fine) if tr.R else gr.z(x,y,fine)
if C('stubble'):log('stubble',stubble(gr if not tr.R else type('q',(),{'seed':seed,'z':gr.z})(),eye,az,hf*1.15,[straw[0]]*2,seed+13,far=C('stubble')[0],amount=C('stubble')[1]))
# ---- line-side
conc=pbr('concrete',(.23,.225,.21),.4,0,.5);gal=pbr('galvanised',(.30,.31,.32),.38,.7);por=pbr('porcelain',(.55,.53,.48),.12,0,.6);cop=pbr('contact wire',(.16,.10,.06),.35,.9)
for m in(conc,gal,por,cop):veil(m,1.4)
o,xs=overhead(type('q',(),{'z':lambda q,x,y,f:gr.prof(x,y)})(),C('mast_side'),top+.006,x0=C('masts')[0],x1=C('masts')[1],step=45.,shift=C('mast_shift'),mats=[conc,gal,por,gal,cop]);tr.bend(o,top*math.sin(BANK))
if C('ridge'):
    for i,(z0,span,r0,r1,hh,scl) in enumerate(C('ridge')):mountains(eye,math.radians(z0),math.radians(span),ridge_mat(f'ridge{i}',C('reach')*C('ridge_reach'),cl[0],cl[1]*1.5,cl[2],i*7.),r0,r1,hh,seed+30+i,(260//G,1100//G),scale=scl)
for i,(s,y,a,z) in enumerate(C('houses')):
    hm=[pbr('plaster',(.42,.39,.33),.6),pbr('timber',(.050,.034,.025),.6),pbr('shoji lit',(.80,.62,.36),.6),pbr('dark glass',(.03,.035,.04),.06,0,.6),pbr('eaves',(.05,.045,.04),.4),pbr('tiles',(.045,.048,.053),.22,0,.6),conc] if i==0 else hm
    if i==0:
        q=hm[2].node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(1,.55,.20,1);q.inputs['Emission Strength'].default_value=C('home')
        for m in hm[:6]:veil(m)
    me=refaces(house(seed*10+i,hm,0.),hm,lambda mi,c:(mi!=6)&~((mi==5)&(c[:,2]<2.2)));o=bpy.data.objects.new(f'house{i}',me);sc.collection.objects.link(o);X,Y=map(float,tr.fwd(s,y));o.location=(X,Y,float(gr.z(np.array([X]),np.array([Y]),False)[0])+z);o.rotation_euler=(0,0,math.radians(a)+float(tr.yaw(s)))
if C('driver'):driver(POSE[0]@Matrix.Translation((8.93,.71,1.60)));TRAIN.append(bpy.data.objects['driver'])
if C('people'):
    r=rng(77);q=[(6.45-1.2*i,sd*yy,1.585) for i in range(11) for sd in(-1,1) for yy in(.50,.96) if r.random()<C('people')];TRAIN+=passengers(POSE[0],q,78);log('travellers',len(q))
log('line')
# ---- spray thrown from the wheels
if C('spray') and 'spray' not in OFF:
    sp=C('spray');o_,sz,h=sp['origin'],sp['size'],sp['h']*G
    def dens(X,Y,Z):
        s,y=tr.inv(X,Y);Z=Z+sp['z0'];out=[]
        for k in range(X.shape[2]):
            x_,y_,z_=s[...,k],y[...,k],Z[...,k];a=np.abs(y_);n=fbm(x_/1.7+z_[0,0]*1.3,y_/.8+z_[0,0]*2.1,5,seed+40);m=fbm(x_/6.,y_/3.+z_[0,0]*.7,3,seed+41);bk=np.maximum(sp['nose']-x_,0) # metres behind the leading axle
            ta=np.maximum(-H-x_,0);ht=sp['rise']*(.35+.65*sm(0,60,bk))*(1+.5*m)*(1+.35*sm(0,25,ta));q=np.exp(-np.maximum(z_-sp['z0'],0)/ht)*np.where(ta>0,np.exp(-(a/(1.6+.05*ta))**2)*np.exp(-ta/sp['wake']),np.exp(-((a-1.55)/.62)**2))*sm(0,5,bk);q=q*np.clip(.55+1.5*n+.5*m,0,None);d=np.minimum.reduce([np.abs(X[...,k]-e) for e in(o_[0],o_[0]+sz[0])]);out.append(q*sm(0,3,d))
        return np.stack(out,-1)
    p=f'{S}sim/rain_{A}{G}.bin';fog_grid(p,o_,sz,h,dens);vm=volume_mat('spray',sp['density'],.55);v=volume(p,vm,0.,1.,1.,'spray',0.,.5);v.location=(0,o_[1]+sz[1]/2,sp['z0']);log('spray')
# ---- light
overcast(f'{S}sim/over_{A}.f32',math.radians(C('sun_az')),lum=1.,seed=seed);sky_world(f'{S}sim/over_{A}.f32',2048,0,C('sky'),C('sky_seen'));sun(math.radians(C('sun_az')),math.radians(C('sun_el')),C('sun'),C('sun_ang'),(.93,.97,1.))
def lampat(P,D,e,col,size,soft=.05):
    l=bpy.data.lights.new('beam','SPOT');l.energy=e;l.color=col;l.spot_size=math.radians(size);l.spot_blend=.9;l.shadow_soft_size=soft;o=bpy.data.objects.new('beam',l);sc.collection.objects.link(o);o.location=P;o.rotation_euler=(-Vector(D)).to_track_quat('Z','Y').to_euler();TRAIN.append(o)
F,B=POSE[0],POSE[5]
for y in(-.62,.62):lampat(F@Vector((LEN[0]/2+.1,y,1.47)),F.to_3x3()@Vector((1,0,-.045)),C('beam'),(1,.80,.52),24)
for y in(-.93,.93):lampat(B@Vector((-LEN[5]/2-.02,y,1.34)),B.to_3x3()@Vector((-1,0,-.16)),C('red'),(1,.03,.015),150,.07)
# ---- camera, panned with the train
fo=C('focus');cam=camera(eye,tgt,C('lens'),focus=(*map(float,tr.fwd(fo[0],fo[1])),fo[2]),fstop=C('fstop'),roll=math.radians(C('roll')))
if C('shift'):cam.data.shift_x,cam.data.shift_y=C('shift')
if C('pan'): # metres run while the shutter is open
    bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR';p=C('pan');e=bpy.data.objects.new('TR',None);sc.collection.objects.link(e)
    for o in TRAIN:o.parent=e
    d=np.array([fo[0],fo[1]])-eye[:2];th=lambda q:math.atan2(d[1],d[0]+q);sc.frame_start=0;sc.frame_end=2;z=cam.rotation_euler.z
    for f,q in((0,-p),(1,0.),(2,p)):
        e.location=(q,0,0);e.keyframe_insert('location',frame=f);cam.rotation_euler.z=z+th(q)-th(0);cam.keyframe_insert('rotation_euler',frame=f)
    sc.frame_set(1);sc.render.use_motion_blur=True;sc.render.motion_blur_shutter=1.;log('pan',round(math.degrees(th(p/2)-th(-p/2)),3),'deg')
sc=cycles(int(opt('spp','32')),(W,Hh));sc.cycles.volume_bounces=2;sc.cycles.volume_step_rate=C('vstep') if hasattr(sc.cycles,'volume_step_rate') else 1
bd=opt('border')
if bd:q=list(map(float,bd.split(',')));sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=q[0],q[1],1-q[3],1-q[2]
out=opt('out',f'{S}out/rain_{A}');sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='16'
sc.render.filepath=out+'.exr';log('render');bpy.ops.render.render(write_still=True);log('picture')
# ---- distance pass, for the falling rain
sc.render.use_motion_blur=False;sc.cycles.samples=1;sc.cycles.use_denoising=False;sc.cycles.use_adaptive_sampling=False;cam.data.dof.use_dof=False;sc.render.image_settings.color_depth='32'
z=bpy.data.materials.new('dist');t,N,L=nodes(z);t.nodes.clear();e=N('ShaderNodeEmission');o=N('ShaderNodeOutputMaterial');c=N('ShaderNodeCameraData');L(c.outputs['View Z Depth'],e.inputs['Strength']);L(e.outputs[0],o.inputs[0]);bpy.context.view_layer.material_override=z
if 'spray' in bpy.data.objects:bpy.data.objects['spray'].hide_render=True
sc.world.use_nodes=True;sc.world.node_tree.links.clear();q=next(n for n in sc.world.node_tree.nodes if n.type=='BACKGROUND');q.inputs[0].default_value=(1,1,1,1);q.inputs[1].default_value=1e4;sc.world.node_tree.links.new(q.outputs[0],next(n for n in sc.world.node_tree.nodes if n.type=='OUTPUT_WORLD').inputs[0])
sc.render.filepath=out+'_z.exr';bpy.ops.render.render(write_still=True);json.dump({'pan':C('pan'),'lens':C('lens'),'d':float(np.hypot(*(np.array(fo[:2])-eye[:2]))),'focus':float((np.array([*map(float,tr.fwd(fo[0],fo[1])),fo[2]])-eye)@((tgt-eye)/np.linalg.norm(tgt-eye))),'fstop':C('fstop')},open(out+'.json','w'));log('done',out)
