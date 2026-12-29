"""A cloudless early-autumn noon: the 383 series Shinano for Nagoya fills the finder on plain double track as a 211-5000 rapid slips away round the curve behind it."""
import os,sys
ROOT_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.join(ROOT_,'../rush')]
import city,env;city.wet=lambda m,*a:m # a dry day
from city import *
from rain_env import Track,Ground,permanent_way,stones,scrub,leafy,in_view,cloud,refaces,blades,passengers,PH
t0=time.time();log=lambda *a:print(f'[{time.time()-t0:.1f}]',*a,flush=True);OFF=set(opt('off','').split(','))
CFG=json.load(open(opt('cfg',os.path.join(ROOT_,'meet.json'))))
for kv in opt('set','').split(';'):
    if '=' in kv:k,v=kv.split('=',1);CFG[k]=json.loads(v)
C=lambda k:CFG[k];W,Hh=map(int,opt('size','960x640').split('x'));H=TOTAL/2;seed=C('seed');G=int(opt('grid','1'));OB=C('gauge');TY=[0.,OB];FZ=C('field')
# s: metres along the line, + toward Nagoya and the camera; y: right of the picture. The 383 stands on y=0 with its nose at s=0.
class Way(Track):
    """Straight where the camera stands, then an easement into a curve to the left of the picture and out of it again."""
    def __init__(t,R,c,cant):
        from scipy.spatial import cKDTree
        t.R=R;t.bank=math.atan(cant/1067.);u=np.arange(0,1400,.25);t.k_=sm(c[0],c[1],u)*(1-sm(c[2],c[3],u));f=lambda v:np.concatenate([[0],np.cumsum((v[1:]+v[:-1])*.125)]);p=f(t.k_/R);x,y=-f(np.cos(p)),-f(np.sin(p));q=np.arange(.25,400,.25)
        t.S=np.concatenate([-u[::-1],q]);t.th=np.concatenate([p[::-1],0*q]);t.k=np.concatenate([t.k_[::-1],0*q]);t.x=np.concatenate([x[::-1],q]);t.y=np.concatenate([y[::-1],0*q]);t.tree=cKDTree(np.stack([t.x,t.y],1))
    def yaw(t,s):return np.interp(s,t.S,t.th)
    def ease(t,s):return np.interp(s,t.S,t.k)
    def fwd(t,s,y):s=np.asarray(s,float);y=np.asarray(y,float);h=t.yaw(s);return np.interp(s,t.S,t.x)-y*np.sin(h),np.interp(s,t.S,t.y)+y*np.cos(h)
    def inv(t,X,Y):X,Y=np.broadcast_arrays(np.asarray(X,float),np.asarray(Y,float));i=t.tree.query(np.stack([X.ravel(),Y.ravel()],1),workers=-1)[1].reshape(X.shape);dx,dy,h=X-t.x[i],Y-t.y[i],t.th[i];return t.S[i]+dx*np.cos(h)+dy*np.sin(h),dy*np.cos(h)-dx*np.sin(h)
class Off(Track):
    """One of the two tracks."""
    def __init__(t,w,o):t.w=w;t.o=o;t.bank=w.bank
    def fwd(t,s,y):return t.w.fwd(s,np.asarray(y,float)+t.o)
    def bend(t,o,shift=0.,cant=False):
        me=o.data;v=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',v);v=v.reshape(-1,3).astype(float);q=t.w.ease(v[:,0]);v[:,1]+=shift*q
        if cant:b=t.bank*q;v[:,1],v[:,2]=v[:,1]*np.cos(b)-v[:,2]*np.sin(b),v[:,1]*np.sin(b)+v[:,2]*np.cos(b)
        v[:,0],v[:,1]=t.fwd(v[:,0],v[:,1]);me.vertices.foreach_set('co',v.astype('f4').ravel());me.update();return o
    def car(t,s,half=6.95):p=np.array([np.stack(t.fwd(s+q,0.)) for q in(-half,half)]);m=p.mean(0);d=p[1]-p[0];return Matrix.Translation((m[0],m[1],0))@Matrix.Rotation(math.atan2(d[1],d[0]),4,'Z')@Matrix.Rotation(t.bank*float(t.w.ease(s)),4,'X')
way=Way(C('R'),C('curve'),C('cant'));TRK=[Off(way,y) for y in TY]
PAIR=S+C('pair')
if not os.path.exists(PAIR):
    bpy.ops.wm.open_mainfile(filepath=S+C('curved')) # cars 1-5 lean into the curve on their pendulums; car 6 has come upright again
    for o in list(bpy.data.collections['CAR6'].objects):bpy.data.objects.remove(o)
    bpy.data.collections.remove(bpy.data.collections['CAR6'])
    with bpy.data.libraries.load(S+C('inbound')) as (a,b):b.collections=['CAR6']
    bpy.context.scene.collection.children.link(b.collections[0]);assert b.collections[0].name=='CAR6'
    with bpy.data.libraries.load(S+C('other')) as (a,b):b.collections=[f'T211-{i}' for i in range(1,5)]
    for c in b.collections:bpy.context.scene.collection.children.link(c)
    bpy.ops.wm.save_as_mainfile(filepath=PAIR);log('paired')
else:bpy.ops.wm.open_mainfile(filepath=PAIR)
sc=bpy.context.scene;turn=Matrix.Rotation(math.pi,4,'Z');POSE=[TRK[0].car(-H-CX[i],7.2)@turn for i in range(6)];A3=[];B2=[]
for i in range(6):
    for o in bpy.data.collections[f'CAR{i+1}'].objects:o.matrix_basis=POSE[i]@o.matrix_basis;A3.append(o)
for i in range(1,5):
    for o in bpy.data.collections[f'T211-{i}'].objects:o.matrix_basis=TRK[1].car(C('tail_at')-10.17-20*(4-i))@Matrix.Translation((-20.*(i-2.5),0,0))@o.matrix_basis;B2.append(o)
bpy.context.view_layer.update();bb=lambda q:np.array([o.matrix_world@Vector(c) for o in q for c in o.bound_box]);[log(k,len(v),bb(v).min(0).round(2),bb(v).max(0).round(2)) for k,v in(('383',A3),('211',B2))];top=5.
M2={sl.material for o in B2 for sl in o.material_slots if sl.material}
eye=np.array(C('eye'),float);env.HAZE=tuple(C('air_col'));env.STR=C('air_k');air=lambda m,k=1.:cloud(m,C('air')*k)
keep=[m for m in bpy.data.materials if m in M2];fix_materials(lamp=C('lamp'),room=C('room'),snow=False)
GR=[(r'D/(white|orange)$|D/cabPaint',(.22,.07,0,(.40,1.3))),(r'D/(brushed|steel|doorSteel|warm)$',(.25,.09,0,(.6,1.5))),(r'D/roof|roofGroove|A/rib',(.8,.30,0,(3.2,3.5))),(r'apron|D/iron',(.8,.25,0,(.15,1.1))),(r'front-window-frame|window-seal|D/gasket',(.4,.15,0,(.4,1.6)))]
for m in bpy.data.materials:
    n=base(m.name)
    if not m.node_tree or not m.users:continue
    t,N,L=nodes(m);b=bsdf(t)
    if m in M2: # the 211: ordinary service dust
        if re.search('steel|alumin',n) and b:weather(m,.28,.12,0,(.7,1.5))
        elif re.search('paint_(white|orange|green)|cab_panel',n):weather(m,.20,.06,0,(.8,1.4))
        elif re.search('skirt|aircon|roof',n):weather(m,.55,.18,0,(.2,1.0))
        elif re.search('bogie|underfloor|black',n):weather(m,.9,.2,0,(.2,1.2),(.13,.10,.075))
        elif 'tail lamp on' in n:b.inputs['Emission Color'].default_value=(1,.014,.008,1);b.inputs['Base Color'].default_value=(.5,.01,.008,1);b.inputs['Emission Strength'].default_value=C('tail')
        continue
    if re.search('gate-tail-exit|tail-spill|tail-lamp-backing|tail-moulded',n): # white lamps only
        if b:b.inputs['Emission Strength'].default_value=0.
        for q in t.nodes:
            if q.type=='EMISSION':q.inputs['Strength'].default_value=0.
    elif 'roll-film' in n:b.inputs['Emission Strength'].default_value=C('sign')
    elif not n.startswith('C.') and not re.search('exit|spill|filament|reflector|lens|roll|glass|pane|windscreen|cover|lamp|sign|decal|stencil|reservation',n):
        for k,a in GR:
            if re.search(k,n):weather(m,*a);break
        else:
            if not re.search('shell|white|cream|orange|stripe|door|fascia|A/',n) or 'under' in n:weather(m,.7,.15,0,(.2,1.2),(.13,.10,.075))
# ---- lie of the land: a yard of three tracks on a low bank, rice below it, wooded hills round the valley
dist=lambda y:np.min([np.abs(np.asarray(y,float)-q) for q in TY],0);YL,YR=OB-3.1,3.1
def hill(X,Y):
    r=np.hypot(X-10,Y);n=fbm(X/260.,Y/260.,4,seed+7);return 30*sm(560,1000,r+130*n)*(1+.75*n)+7*sm(480,640,r+130*n)
class Yard(Ground):
    def prof(g,s,y):
        s,y=np.broadcast_arrays(np.asarray(s,float),np.asarray(y,float));d=dist(y);ins=(y>OB)&(y<0);z=-.205-np.where(ins,.10*sm(1.40,1.85,d),.42*sm(1.62,2.32,d));e=np.where(np.abs(y)<np.abs(y-OB),y,y-OB);z=z+math.tan(way.bank)*way.ease(s)*np.clip(e,-1.75,1.75)*(1-sm(1.6,2.6,d));out=np.maximum(np.maximum(YL-y,y-YR),0);return z+(FZ+.62)*sm(0,2.6,out+.25*vnoise(s/5.,np.sign(y)*3.,g.seed)*(out>0))
    def z(g,X,Y,fine=True,full=False):
        s,y=way.inv(X,Y);d=dist(y);sd=g.seed;out=sm(2.2,2.9,d);m=fbm(X/1.7,Y/1.7,4,sd+2);r=fbm(X/.32,Y/.32,3,sd+3) if fine else 0;n=fbm(X/9.,Y/9.,4,sd+1);far=sm(-YL+3,-YL+8,-y)+sm(YR+3,YR+8,y);h=g.hill(X,Y);z=g.prof(s,y)+out*(.05*m+.015*r)+far*.05*n+h
        if fine:z=z+(1-out)*.018*fbm(X/.05,Y/.05,2,sd+4)
        return (z,s,y,m,d,h) if full else z
    def polar(g,cam,az,half,mat,near,far,n):
        inner=np.linspace(-half,half,n[1]);outer=np.linspace(half,2*math.pi-half,160)[1:];a=az+np.concatenate([inner,outer]);r=near*np.exp(np.linspace(0,1,n[0])*math.log(far/near));X=cam[0]+r[:,None]*np.cos(a)[None];Y=cam[1]+r[:,None]*np.sin(a)[None];z,_,y,m,d,h=g.z(X,Y,True,True);o=grid_mesh('ground',np.stack([X,Y,z],-1),mat)
        c=lambda *k:np.array(k)[None,None];mix=lambda A,B,k:A*(1-k[...,None])+B*k[...,None];t1=fbm(X/4.3,Y/3.7,4,g.seed+11);t2=fbm(X/.7,Y/.7,3,g.seed+12);one=np.ones(X.shape+(1,))
        A=mix(c(.090,.094,.044),c(.160,.130,.074),sm(-.1,.5,t1));A=mix(A,c(.17,.135,.095)*one,.6*sm(.1,.5,t2));A=mix(A,mix(c(.016,.026,.010),c(.040,.052,.020),sm(-.3,.4,t1+.4*t2)),sm(.02,.7,h));bal=1-sm(2.15,2.6,d+.15*t2);bal=bal*(1-sm(.05,.4,h));A=mix(A,c(.205,.182,.155)*one,bal);rs=np.exp(-((d-.566)/.24)**2);A=mix(A,c(.17,.095,.055)*one,.40*rs)
        A=np.concatenate([np.clip(A,0,1),0*one],-1).reshape(-1,4).astype('f4');at=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT');at.data.foreach_set('color',A.ravel());at=o.data.attributes.new('bal','FLOAT','POINT');at.data.foreach_set('value',bal.reshape(-1).astype('f4'));return o
vx,vy=C('vp');foc=C('focal');az=math.pi+math.atan((vx-.5)/foc);hf=math.atan(.5/foc);el=math.atan((vy-.5)*Hh/W/foc) # yaw to the left of the line, tilt up
log('eye',eye,'lens',round(foc*36,1),'mm; turned',round(math.degrees(az)-180,1),'deg, tilted up',round(math.degrees(el),1))
gr=Yard(None,seed,hill,FZ);gm=RE.ground_mat();t,N,L=nodes(gm);b=bsdf(t)
for k in('Roughness','Specular IOR Level'):
    for l in list(b.inputs[k].links):t.links.remove(l)
b.inputs['Roughness'].default_value=.92;b.inputs['Specular IOR Level'].default_value=.2;air(gm);gr.polar(eye,az,hf*1.3,gm,14.,5000.,(1500//G,1300//G));log('ground')
# ---- three tracks: two mains with bright rails, the loop between them dull
rust=pbr('rail side',(.120,.075,.052),.8,.1,.3);steel=pbr('rail top',(.62,.62,.62),.13,1.);slc=pbr('sleeper',(.40,.385,.355),.85);weather(slc,.8,.2,0,(-2,-1),(.16,.12,.085));iron=pbr('clip',(.10,.065,.045),.7,.3);st=[pbr(f'stone{i}',c,.82,0,.3) for i,c in enumerate([(.225,.195,.165),(.145,.132,.118),(.31,.28,.24),(.205,.152,.110)])];a,b_=C('way');PH[0]=a%.61
for k,(y,t_) in enumerate(zip(TY,TRK)):
    permanent_way(t_,a,b_,rust,steel,slc,iron,C('clips'))
    if 'stones' not in OFF:log('stones',stones(t_,type('q',(),{'prof':lambda q,s,v,y=y:gr.prof(s,np.asarray(v)+y)})(),*C('stones')[:2],st,seed+2+k,C('stones')[2]/(G*G)))
# ---- line-side: trough, portals, wires, posts
conc=pbr('concrete',(.36,.35,.325),.85);weather(conc,.7,.8,0,(-3,-2),(.15,.135,.11));gal=pbr('galvanised',(.47,.48,.49),.42,.75);weather(gal,.5,.2,0,(-3,-2));por=pbr('porcelain',(.80,.78,.72),.15,0,.6);cop=pbr('contact wire',(.20,.13,.09),.35,.9);dark=pbr('dark',(.02,.021,.022),.4);band=pbr('mast band',(.85,.62,.05),.5);wht=pbr('post white',(.80,.80,.78),.5)
for m in(conc,gal,por,cop,wht):air(m)
b=Bag()
def add(name,b,mats,smooth=False):o=bpy.data.objects.new(name,b.mesh(name,mats,smooth));sc.collection.objects.link(o);return o
for y in(OB-3.42,3.42):
    for x in np.arange(-260,34,.5):box(b,(x,y,float(gr.prof(np.array([x]),np.array([y]))[0])+.05),(.488,.34,.20),0)
TRK[0].bend(add('trough',b,[conc,gal,por,cop,dark,band,wht]));zc=top+.006
def pole(): # weathered concrete: long rain streaks, a darker head
    m=pbr('mast concrete',(.27,.25,.215),.88);t,N,L=nodes(m);b_=bsdf(t);p=pos(N,L);v=N('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=(9,9,.55);L(p,v.inputs[0]);n1=noise(N,L,v.outputs[0],1.,5);n2=noise(N,L,p,38.,3);r=N('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.36;r.color_ramp.elements[1].position=.66;r.color_ramp.elements[0].color=(.135,.120,.098,1);r.color_ramp.elements[1].color=(.335,.315,.275,1);L(math_(N,L,'ADD',n1,math_(N,L,'MULTIPLY_ADD',n2,.22,-.11)),r.inputs[0]);L(r.outputs[0],b_.inputs['Base Color']);return m
ocs=[pole(),pbr('bracket steel',(.40,.415,.43),.42,.70),por,cop,pbr('sheath',(.045,.045,.047),.55),pbr('orange tape',(.70,.125,.008),.5),wht,pbr('arm alloy',(.62,.64,.66),.33,.85),pbr('guy guard',(.80,.55,.04),.5)]
for m in ocs[:2]+ocs[4:]:air(m)
import catenary as OC
for (x,sd),t_,no in zip(C('masts'),TRK,(41,40)):
    S_,W_=OC.line(lambda s,y,t_=t_:gr.prof(np.array([s]),np.array([y+t_.o]))[0],t_,x,sd,zc,ocs,eye,lean=C('lean'),first=no);dx,dy=W_[:,0]-eye[0],W_[:,1]-eye[1];g_=np.arctan2(dy,dx)-az;g_=(g_+math.pi)%(2*math.pi)-math.pi;vis=[(int(s),round(.5-foc*math.tan(q),3)) for s,q in zip(S_,g_) if abs(q)<hf*1.2];log('masts at',vis)
log('line')
# ---- leaves that let the sun through
def leaf(name,col,var=.35,tr=.45,hue=.522):
    m=pbr(name,col,.5,0,.35);t,N,L=nodes(m);b=bsdf(t);o=out_of(t);oi=N('ShaderNodeObjectInfo');h=N('ShaderNodeHueSaturation');h.inputs['Color'].default_value=(*col,1);L(math_(N,L,'MULTIPLY_ADD',oi.outputs['Random'],-.045,hue),h.inputs['Hue']);n=noise(N,L,pos(N,L),1.3,3);L(math_(N,L,'MULTIPLY_ADD',math_(N,L,'ADD',oi.outputs['Random'],n),var,1.-var*1.0),h.inputs['Value']);L(h.outputs[0],b.inputs['Base Color'])
    s=N('ShaderNodeBsdfTranslucent');g=N('ShaderNodeMixRGB');g.blend_type='MULTIPLY';g.inputs[0].default_value=1.;L(h.outputs[0],g.inputs[1]);g.inputs[2].default_value=(1.5,1.55,.60,1);L(g.outputs[0],s.inputs[0]);mx=N('ShaderNodeMixShader');mx.inputs[0].default_value=tr;L(b.outputs[0],mx.inputs[1]);L(s.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0]);air(m);return m
bark=pbr('bark',(.12,.090,.065),.9);twig=pbr('twigs',(.10,.078,.058),.9);air(bark);air(twig);lv=[leaf(f'leaf{i}',c) for i,c in enumerate([(.055,.105,.020),(.080,.125,.024),(.042,.085,.022)])];nd=[leaf(f'needle{i}',c,.3,.2) for i,c in enumerate([(.026,.055,.018),(.034,.060,.020)])];gv=[leaf('blade',(.100,.120,.048),.4,.45,.505),leaf('blade dry',(.27,.205,.095),.4,.45,.50)];rc=[leaf('rice leaf',(.25,.235,.075),.35,.4,.50),leaf('rice ear',(.44,.32,.115),.3,.3,.50)]
if 'trees' not in OFF:
    big=[leafy(bare(q,[twig,twig],H=9+1.3*q),q+80,twig,lv[q%3],34000//G,(.07,.13),.10,'oak') for q in range(4)];ced=[cedar(q,[bark,nd[q%2],nd[q%2]],H=15+1.4*q,load=.05) for q in range(4)];log('trees',sum(len(m.polygons) for m in big+ced));r=rng(seed+1)
    def plant(P,s0,s1,p,nm):
        h=hill(P[:,0],P[:,1]);k=fbm(P[:,0]/60.,P[:,1]/60.,3,seed+15)+.10*r.normal(0,1,len(P))<p;Q=np.stack([P[:,0],P[:,1],gr.z(P[:,0],P[:,1],False)-.2],1)
        for ms,w,q in((big,k,'oak'),(ced,~k,'cedar')):scatter(ms,Q[w],r.uniform(s0,s1,w.sum()),r.uniform(0,6.28,w.sum()),nm+q,r.normal(0,.03,(w.sum(),2)))
        log(nm,len(P))
    n,a,b_=C('forest');P=in_view(eye,az,hf*1.25,n//G,b_,a,seed+3,.62);P=P[hill(P[:,0],P[:,1])>1.5];plant(P,.75,1.25,.14,'wood')
    P=in_view(eye,az,math.pi,C('ring')*4,1300.,620.,seed+5,.8);P=P[(hill(P[:,0],P[:,1])>1.5)&(P[:,0]<0)][:C('ring')];plant(P,.8,1.2,.1,'ring')
    P=in_view(eye,az,hf*1.25,16000,900.,450.,seed+6,.8);h=hill(P[:,0],P[:,1]);P=P[(h>.3)&(h<8)][:2600];plant(P,.18,.5,.9,'brush')
    n=C('near_wood');P=in_view(eye,az,hf*1.25,n*8,470.,330.,seed+9,1.);k=fbm(P[:,0]/45.,P[:,1]/45.,3,seed+16)>.12;P=P[k&(np.abs(way.inv(*P.T)[1])>14)][:n];plant(P,.55,.95,.25,'grove')
    m=RE.ridge_mat('far ridge',C('air'),1e4,2e4,1.);t,N,L=nodes(m)
    for q in t.nodes:
        if q.type=='MIX' and getattr(q,'data_type','')=='RGBA':q.inputs[6].default_value=(.060,.095,.028,1);q.inputs[7].default_value=(.026,.052,.020,1)
    mountains(eye,az,hf*1.5,m,2600.,9000.,C('ridge'),seed+30,(400//G,1300//G),scale=2300.);log('ridge')
if 'grass' not in OFF:
    n,a,b_=C('grass');P=in_view(eye,az,hf*1.2,n//G,b_,a,seed+20,.75);x,y=way.inv(*P.T);d=dist(y);r=rng(seed+21);ins=(y>OB)&(y<0);hi,lo=C('rice')[:2];o1,o2=C('rice_out');p=np.where(d<2.0,.010,np.where(ins,.16,.95));p=np.where((y<hi-1)&(y>lo),.0,p);p=np.where((y>o1+1)&(y<o2),0.,p);p*=np.where(ins|(d<2.4),sm(-.1,.35,fbm(x/3.,y/1.2,3,seed+22))*2,1);k=(r.random(len(P))<p);Q=P[k];u=r.random(len(Q));tall=(d[k]>4.6)&(u>.86);log('grass',scrub(gr,Q[~tall],gv,seed+22,(.45,1.15),n=50,h=(.10,.36)),scrub(gr,Q[tall],gv,seed+23,(.8,1.3),'tall',34,(.4,1.0)))
if 'rice' not in OFF: # ripe rice in rows, thinner with distance over a sheet of its own colour
    hi,lo,n=C('rice');m=leaf('rice sheet',(.34,.235,.075),.35,.05,.495);out=C('rice_out')
    for q,(y0,y1) in enumerate(((lo,hi),out)):S0,Y0=np.meshgrid(np.linspace(-330,34,500),np.linspace(y0,y1,110),indexing='ij');X,Y=way.fwd(S0,Y0);bu=np.exp(-((S0%38.-19)/.5)**2);grid_mesh(f'rice sheet{q}',np.stack([X,Y,FZ+.40+.08*fbm(X/3.,Y/3.,4,seed+60)-.8*bu],-1),m)
    P=in_view(eye,az,hf*1.2,n//G,330.,45.,seed+24,.7);x=np.round(P[:,0]/.18)*.18;y=np.round(P[:,1]/.30)*.30;s_,y_=way.inv(x,y);k=(((y_<hi)&(y_>lo))|((y_>out[0])&(y_<out[1])))&(np.abs(s_%38.-19)>.6)&(s_>-330);x,y=x[k],y[k];r=rng(seed+25);me=[blades(900+q,rc,60,(.62,.98),.07) for q in range(6)];far=np.hypot(x-eye[0],y-eye[1]);scatter(me,np.stack([x,y,np.full(len(x),FZ+.0)],1),r.uniform(1.25,1.5,len(x))*(1+.12*sm(60,250,far)),r.uniform(0,6.28,len(x)),'rice');log('rice',len(x))
# ---- a hamlet across the fields
if 'homes' not in OFF:
    hm=[pbr('plaster w',(.72,.69,.61),.8),pbr('timber',(.13,.085,.055),.8),pbr('shoji',(.70,.66,.56),.7),pbr('dark glass',(.03,.035,.04),.06,0,.6),pbr('eaves',(.14,.12,.10),.7),pbr('tiles',(.105,.112,.125),.30,0,.5),conc]
    for m in hm[:6]:air(m)
    t,N,L=nodes(hm[5]);b=bsdf(t);tc=N('ShaderNodeTexCoord');q=N('ShaderNodeSeparateXYZ');L(tc.outputs['Object'],q.inputs[0]);M=lambda op,x,y=None,z=None:math_(N,L,op,x,y,z);u=M('ABSOLUTE',M('SINE',M('MULTIPLY',q.outputs[0],math.pi/.27)));v=M('FRACT',M('MULTIPLY',M('ABSOLUTE',q.outputs[1]),1/.22));bump(N,L,b,M('ADD',u,M('MULTIPLY',v,.55)),.035);wn=N('ShaderNodeTexWhiteNoise');cb=N('ShaderNodeCombineXYZ');L(M('FLOOR',M('MULTIPLY',q.outputs[0],1/.27)),cb.inputs[0]);L(M('FLOOR',M('MULTIPLY',q.outputs[1],1/.22)),cb.inputs[1]);L(cb.outputs[0],wn.inputs['Vector'])
    L(mixc(N,L,M('MULTIPLY',M('POWER',M('SUBTRACT',1.,u),2.),.75),mixc(N,L,wn.outputs['Value'],(.080,.086,.098),(.150,.155,.165)),(.02,.021,.024)),b.inputs['Base Color'])
    seen=lambda D_,px:(eye[0]-D_*math.cos(q:=math.atan((vx-px)/foc)),eye[1]-D_*math.sin(q)) # a spot by distance and place in the picture
    for i,(D_,px,a) in enumerate(C('farm')):
        x,y=seen(D_,px)
        q=rng(seed*10+i);wl,_,e_=q.uniform(12,17),q.uniform(7.5,9.5),q.uniform(3.1,3.7);ht=e_+(2.5 if q.random()<.5 else 0);rg=ht+_/2*q.uniform(.55,.80)+.3
        me=refaces(house(seed*10+i,hm,0.),hm,lambda mi,c:(mi!=6)&~((mi==5)&((c[:,2]<2.2)|(c[:,2]>rg+.3)))&~((mi==1)&(np.abs(c[:,1])<.6)&(np.abs(c[:,0])<5.2)&(c[:,2]>3.5)));b=Bag();box(b,(0,0,rg+.02),(wl+2.0,.34,.42),0);b.add(*tube([(-wl/2-1.05,0,rg+.26),(wl/2+1.05,0,rg+.26)],[.13,.13],10),0);rd=add('ridge tiles',b,[hm[5]]);rd.location=(x,y,float(gr.z(np.array([x]),np.array([y]),False)[0])+.2);rd.rotation_euler=(0,0,math.radians(a));o=bpy.data.objects.new(f'farm{i}',me);sc.collection.objects.link(o);o.location=(x,y,float(gr.z(np.array([x]),np.array([y]),False)[0])+.2);o.rotation_euler=(0,0,math.radians(a))
    log('hamlet')
driver(POSE[5]@Matrix.Translation((-8.98,-.85,1.60))@Matrix.Rotation(math.pi,4,'Z'))
r=rng(77);[passengers(POSE[c],[(6.45-1.2*i,sd*yy,1.585) for i in range(11) for sd in(-1,1) for yy in(.50,.96) if r.random()<C('people')],70+c) for c in(5,4)]
# ---- sun and sky from one model, so that light and shade keep their true ratio
w=bpy.data.worlds.new('clear');sc.world=w;t=w.node_tree or (setattr(w,'use_nodes',True),w.node_tree)[1];bg=next(q for q in t.nodes if q.type=='BACKGROUND');k=t.nodes.new('ShaderNodeTexSky');k.sky_type='MULTIPLE_SCATTERING';k.sun_disc=True;k.sun_elevation=math.radians(C('sun_el'));k.sun_rotation=math.radians(90-C('sun_dir'));k.altitude=300
for q,v in(('aerosol_density',.35),('air_density',1.),('ozone_density',1.4)):
    if hasattr(k,q):setattr(k,q,v)
t.links.new(k.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=C('sky')
d=np.array([math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)]);cam=camera(eye,eye+100*d,foc*36,focus=tuple(eye+C('focus')*d),fstop=C('fstop'));cam.data.clip_end=12000
sc=cycles(int(opt('spp','32')),(W,Hh));sc.cycles.max_bounces=8;sc.cycles.sample_clamp_indirect=6;sc.cycles.transparent_max_bounces=40
bd=opt('border')
if bd:q=list(map(float,bd.split(',')));sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=q[0],q[1],1-q[3],1-q[2]
out=opt('out',f'{S}out/meet');sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='16';sc.render.filepath=out+'.exr';log('render');bpy.ops.render.render(write_still=True);log('picture')
