"""A wet winter day without snow: curved track, ballast, dead grass, paddies, cedar slopes in low cloud."""
import os,sys
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../snow'))
from env import *
import env
class Track:
    """Centre line: s along the train (+ = leading end), y to its left. Left-hand curve of radius R, tangent to +X at s0."""
    def __init__(t,R=None,s0=0.):t.R=R;t.s0=s0;t.bank=0.
    def fwd(t,s,y):
        if not t.R:return np.asarray(s,float),np.asarray(y,float)
        a=(np.asarray(s,float)-t.s0)/t.R;return (t.R-y)*np.sin(a),t.R-(t.R-y)*np.cos(a)
    def inv(t,X,Y):
        if not t.R:return np.asarray(X,float),np.asarray(Y,float)
        return t.s0+t.R*np.arctan2(X,t.R-Y),t.R-np.hypot(X,t.R-Y)
    def yaw(t,s):return (np.asarray(s,float)-t.s0)/t.R if t.R else 0*np.asarray(s,float)
    def car(t,c,mid=0.,half=7.2,bank=0.):
        """Chord between the bogie centres, canted with the track; the pendulum roll is already in the exported bodies."""
        p=np.array([np.stack(t.fwd(c+mid+q,0.)) for q in(-half,half)]);m=p.mean(0);d=p[1]-p[0];return Matrix.Translation((m[0],m[1],0))@Matrix.Rotation(math.atan2(d[1],d[0]),4,'Z')@Matrix.Translation((-mid,0,0))@Matrix.Rotation(-bank,4,'X')
    def cant(t,y,z):
        """Superelevation: the outer rail is raised about the centre line."""
        return y*math.cos(t.bank)+z*math.sin(t.bank),z*math.cos(t.bank)-y*math.sin(t.bank)
    def bend(t,o,shift=0.,cant=False):
        me=o.data;v=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',v);v=v.reshape(-1,3);v[:,1]+=shift
        if cant:v[:,1],v[:,2]=t.cant(v[:,1],v[:,2])
        v[:,0],v[:,1]=t.fwd(v[:,0],v[:,1]);me.vertices.foreach_set('co',v.ravel());me.update();return o
class Ground:
    def __init__(g,tr,seed,hill,field=-1.45):g.t=tr;g.seed=seed;g.hill=hill;g.field=field
    def prof(g,s,y):
        a=np.abs(y);z=np.full(np.broadcast(s,y).shape,-.205)
        z=z-math.tan(g.t.bank)*np.clip(y,-1.75,1.75)*(1-sm(1.75,3.4,a));z=z-.42*sm(1.62,2.32,a);return z+(g.field+.625)*sm(3.05,6.2,a+.25*vnoise(np.asarray(s)/5.,np.sign(y)*3.,g.seed))
    def z(g,X,Y,fine=True,full=False):
        s,y=g.t.inv(X,Y);a=np.abs(y);sd=g.seed;z=g.prof(s,y);out=sm(2.35,3.2,a);fl=sm(5.6,8.,a)
        n=fbm(X/9.,Y/9.,4,sd+1);m=fbm(X/1.7,Y/1.7,4,sd+2);r=fbm(X/.32,Y/.32,3,sd+3) if fine else 0
        z=z+out*(1-fl)*(.07*m+.02*r)+fl*(.10*n+.055*m+.012*r)
        bx=(s+13*sd)%46.-23.;by=(a+5*sd)%31.-15.5;bund=np.maximum(np.exp(-(bx/.55)**2),np.exp(-(by/.5)**2))*sm(9,11,a);z=z+bund*.30
        if fine:z=z+(1-out)*.016*fbm(X/.05,Y/.05,2,sd+4)
        h=g.hill(X,Y);lv=g.field-.105;w=(z<lv)&(fl>.9)&(h<.02)&(bund<.05);wet=np.where(w,1.,0.);z=np.where(w,lv,z)+h
        return (z,s,y,wet,bund,n,m,h) if full else z
    def polar(g,cam,az,half,mat,near,far,n):
        inner=np.linspace(-half,half,n[1]);outer=np.linspace(half,2*math.pi-half,120)[1:];a=az+np.concatenate([inner,outer]);r=near*np.exp(np.linspace(0,1,n[0])*math.log(far/near));X=cam[0]+r[:,None]*np.cos(a)[None];Y=cam[1]+r[:,None]*np.sin(a)[None]
        z,s,y,wet,bund,n1,m1,h=g.z(X,Y,True,True);o=grid_mesh('ground',np.stack([X,Y,z],-1),mat);ay=np.abs(y)
        c=lambda *k:np.array(k)[None,None];mix=lambda A,B,k:A*(1-k[...,None])+B*k[...,None]
        t1=fbm(X/4.3,Y/3.7,4,g.seed+11);t2=fbm(X/.7,Y/.7,3,g.seed+12)
        grass=mix(c(.150,.100,.045),c(.050,.060,.020),sm(-.15,.45,t1));grass=grass*(1+.45*t2[...,None]);mud=mix(c(.036,.024,.014),c(.075,.050,.026),sm(-.3,.4,t2+.6*m1))
        fl=sm(6.5,8.5,ay)*(1-np.clip(bund*1.4,0,1));C=mix(grass,mud,fl*sm(-.55,.1,.4-t1));litter=mix(c(.110,.055,.024),c(.050,.036,.018),sm(-.3,.3,t2));C=mix(C,litter,sm(.05,1.2,h))
        bal=(1-sm(2.1,2.5,ay+.12*t2));C=mix(C,c(.085,.066,.052)*np.ones_like(C),bal);C=mix(C,c(.05,.042,.034)*np.ones_like(C),wet)
        A=np.concatenate([np.clip(C,0,1),wet[...,None]],-1).reshape(-1,4).astype('f4');at=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT');at.data.foreach_set('color',A.ravel())
        at=o.data.attributes.new('bal','FLOAT','POINT');at.data.foreach_set('value',bal.reshape(-1).astype('f4'));return o
def ground_mat():
    m=pbr('ground',(.1,.1,.1),.5,0,.5);t,N,L=nodes(m);b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');a=N('ShaderNodeAttribute');a.attribute_name='Col';bl=N('ShaderNodeAttribute');bl.attribute_name='bal';g=N('ShaderNodeNewGeometry');M=lambda op,x,y=None,z=None,c=False:math_(N,L,op,x,y,z,c)
    def ns(sc,d,r=.65):q=N('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=d;q.inputs['Roughness'].default_value=r;L(g.outputs['Position'],q.inputs['Vector']);return q.outputs[0]
    n1,n2=ns(7,8),ns(55,4);v=N('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=17;L(g.outputs['Position'],v.inputs['Vector']);sc=N('ShaderNodeSeparateColor');L(v.outputs['Color'],sc.inputs[0])
    k=M('ADD',M('MULTIPLY_ADD',n1,1.1,.45),M('MULTIPLY',bl.outputs['Fac'],M('MULTIPLY_ADD',sc.outputs[0],1.2,-.6)));mx=N('ShaderNodeVectorMath');mx.operation='SCALE';L(a.outputs['Color'],mx.inputs[0]);L(k,mx.inputs['Scale']);L(mx.outputs[0],b.inputs['Base Color'])
    w=a.outputs['Alpha'];L(M('MULTIPLY_ADD',M('SUBTRACT',1.,w),M('MULTIPLY_ADD',n1,.55,.24),.012),b.inputs['Roughness'])
    L(M('MULTIPLY_ADD',w,.42,.10),b.inputs['Specular IOR Level'])
    # rain rings on standing water
    r=N('ShaderNodeTexVoronoi');r.inputs['Scale'].default_value=7.;L(g.outputs['Position'],r.inputs['Vector']);ring=M('MULTIPLY',M('SINE',M('MULTIPLY',r.outputs['Distance'],55.)),M('EXPONENT',M('MULTIPLY',r.outputs['Distance'],-9.)))
    d=N('ShaderNodeBump');d.inputs['Distance'].default_value=.03;d.inputs['Strength'].default_value=.9;L(M('MULTIPLY',M('SUBTRACT',1.,w),M('ADD',n1,M('MULTIPLY',n2,.35))),d.inputs['Height']);e=N('ShaderNodeBump');e.inputs['Distance'].default_value=.0016;L(M('MULTIPLY',w,ring),e.inputs['Height']);L(d.outputs[0],e.inputs['Normal']);L(e.outputs[0],b.inputs['Normal']);return m
def wetpaint(m,dark=1.,rough=.5,coat=.6):
    """Rain film on paint and steel: smoother, a little darker, with running beads."""
    if m.node_tree is None:return
    t,N,L=nodes(m);b=next((q for q in t.nodes if q.type=='BSDF_PRINCIPLED'),None)
    if not b:return
    i=b.inputs['Roughness']
    if i.links:L(math_(N,L,'MULTIPLY',i.links[0].from_socket,rough),i)
    else:i.default_value*=rough
    if dark<1:
        i=b.inputs['Base Color']
        if i.links:v=N('ShaderNodeVectorMath');v.operation='SCALE';L(i.links[0].from_socket,v.inputs[0]);v.inputs['Scale'].default_value=dark;L(v.outputs[0],i)
        else:i.default_value=(*[q*dark for q in i.default_value[:3]],1)
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.04;b.inputs['Coat IOR'].default_value=1.33
    g=N('ShaderNodeNewGeometry');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(60,60,9);L(g.outputs['Position'],mp.inputs[0]);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.;n.inputs['Detail'].default_value=3;L(mp.outputs[0],n.inputs['Vector']);v=N('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=95;L(g.outputs['Position'],v.inputs['Vector'])
    p=N('ShaderNodeBump');p.inputs['Distance'].default_value=.0012;p.inputs['Strength'].default_value=.55;L(math_(N,L,'ADD',n.outputs[0],math_(N,L,'MULTIPLY',ramp(N,L,v.outputs['Distance'],.42,.15),.8)),p.inputs['Height']);L(p.outputs[0],b.inputs['Coat Normal'])
def cloud(m,reach,lo=1e4,hi=2e4,amount=1.,scale=.0045,seed=0.,col=None,strength=None):
    """Air light by distance plus torn low cloud that hangs on the slope between heights lo..hi."""
    t,N,L=nodes(m);o=out_of(t);old=o.inputs[0].links[0].from_socket;c=N('ShaderNodeCameraData');M=lambda op,x,y=None,z=None,q=False:math_(N,L,op,x,y,z,q);e=M('EXPONENT',M('DIVIDE',c.outputs['View Distance'],-float(reach)))
    if lo<9e3:
        g=N('ShaderNodeNewGeometry');s=N('ShaderNodeSeparateXYZ');L(g.outputs['Position'],s.inputs[0]);mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,2.6);mp.inputs['Location'].default_value=(seed,seed*3,0);L(g.outputs['Position'],mp.inputs[0]);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=7;n.inputs['Roughness'].default_value=.52;L(mp.outputs[0],n.inputs['Vector'])
        h=M('DIVIDE',M('SUBTRACT',s.outputs[2],float(lo)),float(hi-lo));q=ramp(N,L,M('ADD',M('MULTIPLY',h,.36),M('MULTIPLY',n.outputs[0],1.)),.52,.80,0.,amount);q=M('MULTIPLY',q,ramp(N,L,c.outputs['View Distance'],45.,170.));e=M('MULTIPLY',e,M('SUBTRACT',1.,q))
    em=N('ShaderNodeEmission');em.inputs[0].default_value=(*(col or env.HAZE),1);em.inputs[1].default_value=strength or env.STR or 1.;mx=N('ShaderNodeMixShader');lp=N('ShaderNodeLightPath');L(M('MAXIMUM',e,M('SUBTRACT',1.,lp.outputs['Is Camera Ray'])),mx.inputs[0]);L(em.outputs[0],mx.inputs[1]);L(old,mx.inputs[2]);L(mx.outputs[0],o.inputs[0]);return m
def refaces(me,mats,keep):
    """Copy of a mesh without the faces that keep(material index, face centre) rejects."""
    n=len(me.polygons);V=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',V);V=V.reshape(-1,3);mi=np.empty(n,'i4');me.polygons.foreach_get('material_index',mi);tot=np.empty(n,'i4');me.polygons.foreach_get('loop_total',tot);st=np.empty(n,'i4');me.polygons.foreach_get('loop_start',st);lv=np.empty(len(me.loops),'i4');me.loops.foreach_get('vertex_index',lv);assert (tot==4).all()
    q=lv[st[:,None]+np.arange(4)[None]];k=keep(mi,V[q].mean(1));return raw_mesh(me.name+'w',V,q[k],mats,True,mi=mi[k],link=False)
def add(name,bag,mats,smooth=False):
    o=bpy.data.objects.new(name,bag.mesh(name,mats,smooth));bpy.context.scene.collection.objects.link(o);return o
def leafy(src,seed,mats,leaf,n,size,lo=.25,name='oak'):
    """Dead or evergreen leaves hung on the twigs of a bare tree."""
    r=rng(seed);V=np.empty(len(src.vertices)*3,'f4');src.vertices.foreach_get('co',V);V=V.reshape(-1,3);k=len(src.polygons);q=np.empty(k*4,'i4');src.loops.foreach_get('vertex_index',q);b=Bag();b.add(V,q.reshape(-1,4),0);T=V[(V[:,2]>V[:,2].max()*lo)];tw=T[len(T)//3:]
    c=tw[r.integers(0,len(tw),n)]+r.normal(0,.12,(n,3));a=r.normal(0,1,(n,3));a/=np.linalg.norm(a,axis=1)[:,None];e=np.cross(a,r.normal(0,1,(n,3)));e/=np.linalg.norm(e,axis=1)[:,None];s=r.uniform(*size,n)[:,None];b.add(np.stack([c-a*s,c+e*s*.6,c+a*s,c-e*s*.6],1).reshape(-1,3),np.arange(4*n).reshape(-1,4),1);return b.mesh(name+str(seed),[mats,leaf],True)
def permanent_way(tr,s0,s1,rail,top,conc,clip,near=None):
    prof=np.array([(-.0325,-.030),(-.0325,-.006),(-.027,-.0006),(-.012,0),(.012,0),(.027,-.0006),(.0325,-.006),(.0325,-.030),(.0085,-.042),(.0085,-.125),(.0635,-.142),(.0635,-.153),(-.0635,-.153),(-.0635,-.142),(-.0085,-.125),(-.0085,-.042)]);n=len(prof);S_=np.arange(s0,s1+.1,2.);b=Bag();tp=Bag()
    for sd in(-1,1):
        V=np.array([(x,sd*.566+a,c) for x in S_ for a,c in prof]);F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(S_)-1) for j in range(n)];m=[1 if j in(2,3,4) else 0 for i in range(len(S_)-1) for j in range(n)];b.V.append(V);b.Q.append(np.array(F)+b.n);b.M.append(np.array(m));b.n+=len(V)
    tr.bend(add('rails',b,[rail,top]),cant=True)
    b=Bag();r=rng(5);w=np.array([(-1.0,-.115,-.36),(1.0,-.115,-.36),(1.0,.115,-.36),(-1.0,.115,-.36)])
    for x in np.arange(s0,s1,.61):
        e=r.normal(0,.008);z0=-.158;Y=[-1.0,-.80,-.42,0,.42,.80,1.0];Z=[z0-.012,z0,z0,z0-.022,z0,z0,z0-.012];V=[];F=[]
        for y,z in zip(Y,Z):V+=[(x+e-.125,y,-.34),(x+e-.095,y,z-.012),(x+e-.080,y,z),(x+e+.080,y,z),(x+e+.095,y,z-.012),(x+e+.125,y,-.34)]
        for i in range(6):F+=[(i*6+j,i*6+j+1,(i+1)*6+j+1,(i+1)*6+j) for j in range(5)]
        F+=[(0,1,4,5),(1,2,3,4),(36,37,40,41),(37,38,39,40)];b.add(np.array(V),np.array(F),0)
        if near and near[0]<x<near[1]:
            for sd in(-1,1):
                for q in(-1,1):box(b,(x+e,sd*.566+q*.085,-.140),(.075,.055,.028),1);b.add(*tube([(x+e,sd*.566+q*.098,-.13),(x+e,sd*.566+q*.098,-.105)],[.015,.013],6),1)
    tr.bend(add('sleepers',b,[conc,clip]),cant=True)
def stones(tr,gr,s0,s1,mats,seed,dens=420.):
    r=rng(seed);me=[]
    ic=np.array([(0,0,1),(.894,0,.447),(.276,.851,.447),(-.724,.526,.447),(-.724,-.526,.447),(.276,-.851,.447),(.724,.526,-.447),(-.276,.851,-.447),(-.894,0,-.447),(-.276,-.851,-.447),(.724,-.526,-.447),(0,0,-1)]);fc=np.array([(0,1,2),(0,2,3),(0,3,4),(0,4,5),(0,5,1),(1,6,2),(2,7,3),(3,8,4),(4,9,5),(5,10,1),(2,6,7),(3,7,8),(4,8,9),(5,9,10),(1,10,6),(6,11,7),(7,11,8),(8,11,9),(9,11,10),(10,11,6)])
    for q in range(9):V=ic*r.uniform(.72,1.12,(12,1))*np.array([r.uniform(.9,1.35),r.uniform(.7,1.),r.uniform(.6,.9)]);me.append(raw_mesh(f'stone{q}',V,fc,[mats[q%len(mats)]],False,link=False))
    n=int((s1-s0)*4.6*dens);s=r.uniform(s0,s1,n);y=r.uniform(-2.3,2.3,n);d=np.abs((s-s0+.305)%.61-.305) if False else np.abs(((s-near_phase(s0))+.305)%.61-.305);k=~((d<.115)&(np.abs(y)<1.02)&(r.random(n)>.012))&(np.abs(np.abs(y)-.566)>.05);k&=~((np.abs(np.abs(y)-.566)<.14)&(d<.17));s,y=s[k],y[k]
    X,Y=tr.fwd(s,y);z=gr.prof(s,y)+r.uniform(-.012,.018,len(s));sz=r.uniform(.017,.034,len(s));t=r.uniform(0,6.28,(len(s),2));scatter(me,np.stack([X,Y,z],1),sz,r.uniform(0,6.28,len(s)),'stone',t);return len(s)
PH=[0.]
def near_phase(s0):return PH[0]
def blades(seed,mats,n=46,h=(.12,.42),spread=.16):
    """A tussock of flat, bent, rain-heavy blades."""
    r=rng(seed);b=Bag()
    for i in range(n):
        x,y=r.normal(0,spread,2);H=r.uniform(*h);a=r.uniform(0,6.28);k=r.uniform(.25,1.05)*H;t=np.linspace(0,1,5);P=np.stack([x+math.cos(a)*k*t**1.7,y+math.sin(a)*k*t**1.7,-.04+H*t*(1-.42*t*t)],1);w=np.array([.0035,.0042,.0036,.0024,.0004])*r.uniform(.7,1.4);sd=np.array([-math.sin(a),math.cos(a),0]);V=np.concatenate([P-sd*w[:,None],P+sd*w[:,None]]);b.add(V,np.array([(j,j+1,j+6,j+5) for j in range(4)]),int(r.random()<.35))
    return b.mesh(f'blades{seed}',mats,True)
def scrub(gr,P,mats,seed,scale=(.7,1.5),name='grass',n=46,h=(.12,.42)):
    r=rng(seed);me=[blades(seed*10+q,mats,n,h) for q in range(6)];P=np.stack([P[:,0],P[:,1],gr.z(P[:,0],P[:,1],False)-.01],1);scatter(me,P,r.uniform(*scale,len(P)),r.uniform(0,6.28,len(P)),name);return len(P)
def in_view(cam,az,half,n,far,near,seed,power=1.):
    r=rng(seed);d=near+(far-near)*r.random(n)**power;a=az+r.uniform(-half,half,n);return np.stack([cam[0]+d*np.cos(a),cam[1]+d*np.sin(a)],1)
def ridge_mat(name,reach,lo,hi,amount,seed=0.):
    """Winter woodland from afar: cedar blocks among bare grey-brown oaks."""
    m=pbr(name,(.05,.05,.04),.9,0,.1);t,N,L=nodes(m);b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');g=N('ShaderNodeNewGeometry')
    def ns(sc,d,r=.6):q=N('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=d;q.inputs['Roughness'].default_value=r;L(g.outputs['Position'],q.inputs['Vector']);return q.outputs[0]
    v=N('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=.16;L(g.outputs['Position'],v.inputs['Vector']);gr=ramp(N,L,v.outputs['Distance'],.75,.1,.25,1.25);x=N('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=(.085,.062,.045,1);x.inputs[7].default_value=(.018,.030,.018,1);L(ramp(N,L,ns(.012,6),.46,.54),x.inputs[0]);s=N('ShaderNodeVectorMath');s.operation='SCALE';L(x.outputs[2],s.inputs[0]);L(gr,s.inputs['Scale']);L(s.outputs[0],b.inputs['Base Color'])
    p=N('ShaderNodeBump');p.inputs['Distance'].default_value=6.;p.inputs['Strength'].default_value=.8;L(gr,p.inputs['Height']);L(p.outputs[0],b.inputs['Normal']);return cloud(m,reach,lo,hi,amount,.0032,seed)
def overcast(path,az,W=2048,lum=1.,seed=3):
    """Stratus deck: brighter overhead and toward the hidden sun, soft rolls near the horizon."""
    H=W//2;th=((np.arange(H)+.5)/H-.5)*math.pi;ph=((np.arange(W)+.5)/W)*2*math.pi-math.pi;T,P=np.meshgrid(th,ph,indexing='ij');sz=np.sin(T);D=np.maximum(sz,.02)+.10;x=np.cos(T)*np.cos(P)/D;y=np.cos(T)*np.sin(P)/D
    n=fbm(x*.9,y*.9,6,seed,.55);m=fbm(x*.33+4,y*.33,3,seed+9);mu=np.cos(T)*np.cos(P-az);L_=(.50+.62*np.maximum(sz,0))*(1+.30*sm(0,1,mu))*(1+(.42*n+.38*m)*sm(-.02,.30,sz))
    L_=np.where(sz<0,.5,L_)*lum;c=np.stack([L_*.86,L_*.94,L_*1.04],-1);c[...,0]*=1+.05*m;c.astype('f4').tofile(path)
def fog_grid(path,origin,size,h,dens):
    """Density field in world axes, stored like the snow plume: dens(X,Y,Z)."""
    n=[int(round(q/h)) for q in size];ax=[origin[i]+(np.arange(n[i])+.5)*h for i in range(3)];d=np.asarray(dens(*np.meshgrid(*ax,indexing='ij')),'f4')[::-1]
    with open(path,'wb') as f:np.array(n,'i4').tofile(f);np.array([h,-(origin[0]+size[0])],'f4').tofile(f);d.tofile(f)
def passengers(M,places,seed):
    """Seated travellers behind the tinted panes; +X is ahead."""
    r=rng(seed);cl=[pbr(f'coat{i}',c,.85) for i,c in enumerate([(.020,.024,.034),(.17,.14,.10),(.12,.022,.022),(.055,.065,.05),(.24,.23,.21)])];skin=pbr('skin p',(.48,.30,.21),.6);hair=[pbr('hair a',(.012,.010,.009),.5),pbr('hair b',(.16,.15,.145),.6)];mats=cl+[skin]+hair;out=[]
    for i,(x,y,z) in enumerate(places):
        b=Bag();c=int(r.integers(0,5));h=6+int(r.random()<.35);k=r.uniform(.93,1.05);ln=r.uniform(-.03,.07);tn=r.uniform(-.5,.5)
        def loft(P,R,m,sx=1.,n=14):
            V,q=tube(P,R,n);C_=np.repeat(np.asarray(P,float),n,0);V=C_+(V-C_)*np.array([sx,1,1]);b.add(V*k,q,m)
        loft([(-.02,0,-.02),(-.03,0,.02),(-.06+ln*.3,0,.20),(-.09+ln*.7,0,.40),(-.10+ln,0,.50),(-.09+ln,0,.56),(-.08+ln,0,.60)],[.03,.17,.165,.205,.20,.13,.06],c,.68);loft([(-.09+ln,0,.56),(-.07+ln,0,.68)],[.056,.052],5)
        hx=-.05+ln;loft([(hx+.01,0,.63),(hx+.015,0,.67),(hx+.01,0,.75),(hx,0,.83),(hx-.005,0,.875)],[.03,.068,.080,.074,.02],5,1.12);loft([(hx-.035,0,.66),(hx-.032,0,.70),(hx-.024,0,.78),(hx-.014,0,.86),(hx-.01,0,.90),(hx-.01,0,.905)],[.045,.074,.090,.084,.045,.004],h,1.08)
        for s in(-1,1):loft([(-.09+ln,s*.18,.50),(-.06+ln,s*.24,.38),(.02,s*.24,.22),(.16,s*.17,.17),(.25,s*.09,.18)],[.05,.06,.052,.043,.034],c);loft([(-.03,s*.09,.02),(.22,s*.10,.05),(.42,s*.10,.03)],[.085,.08,.07],0)
        o=bpy.data.objects.new(f'traveller{i}',b.mesh(f'traveller{i}',mats,True));bpy.context.scene.collection.objects.link(o);o.matrix_world=M@Matrix.Translation((x,y,z))@Matrix.Rotation(tn*.25,4,'Z');out.append(o)
    return out
