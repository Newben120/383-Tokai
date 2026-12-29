"""Snow country around the line. Local frame: train heads +X, nose at x=+TOTAL/2, rail top z=0."""
from common import *
rng=np.random.default_rng
def grid_mesh(name,P,mat,smooth=True,wrap=False):
    n,m=P.shape[:2];me=bpy.data.meshes.new(name);V=P.reshape(-1,3).astype('f4')
    i=np.arange(n-1)[:,None]*m+np.arange(m-1)[None];q=np.stack([i,i+m,i+m+1,i+1],-1).reshape(-1,4)
    return raw_mesh(name,V,q,mat,smooth,me)
def raw_mesh(name,V,q,mat,smooth=True,me=None,mi=None,link=True):
    me=me or bpy.data.meshes.new(name);V=np.asarray(V,'f4');q=np.asarray(q,'i4');k=q.shape[1]
    me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(q.size);me.loops.foreach_set('vertex_index',q.ravel());me.polygons.add(len(q))
    me.polygons.foreach_set('loop_start',np.arange(0,q.size,k,dtype='i4'))
    try:me.polygons.foreach_set('loop_total',np.full(len(q),k,'i4'))
    except Exception:pass
    me.polygons.foreach_set('use_smooth',np.full(len(q),smooth,bool))
    for x in (mat if isinstance(mat,(list,tuple)) else [mat]):me.materials.append(x)
    if mi is not None:me.polygons.foreach_set('material_index',np.asarray(mi,'i4'))
    me.update();me.validate(clean_customdata=False) if False else None
    if not link:return me
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
# ---- noise (vectorised value/gradient noise)
def _h(a,b,s):
    h=(a.astype('int64')*374761393+b.astype('int64')*668265263+s*1274126177)&0xffffffff;h=((h^(h>>13))*1274126177)&0xffffffff;return ((h^(h>>16))&0xffffff)/16777216.
def vnoise(x,y,s=0):
    a=np.floor(x);b=np.floor(y);u=x-a;v=y-b;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10)
    return ((_h(a,b,s)*(1-u)+_h(a+1,b,s)*u)*(1-v)+(_h(a,b+1,s)*(1-u)+_h(a+1,b+1,s)*u)*v)*2-1
def fbm(x,y,o=5,s=0,g=.5,l=2.03):
    r=np.zeros(np.broadcast(x,y).shape);a=1.;n=0
    for i in range(o):r+=a*vnoise(x*l**i+i*17.3,y*l**i-i*9.1,s+i);n+=a;a*=g
    return r/n
def ridged(x,y,o=7,s=0):
    r=np.zeros(np.broadcast(x,y).shape);a=1.;w=1.;n=0
    for i in range(o):
        q=(1-np.abs(vnoise(x*2.05**i+i*13.7,y*2.05**i+i*5.3,s+i)))**2*w;r+=a*q;w=np.clip(q*1.7,0,1);n+=a;a*=.5
    return r/n
def worley(x,y,s=0):
    a=np.floor(x);b=np.floor(y);d=np.full(np.broadcast(x,y).shape,9.)
    for i in(-1,0,1):
        for j in(-1,0,1):d=np.minimum(d,(a+i+_h(a+i,b+j,s)-x)**2+(b+j+_h(a+i,b+j,s+5)-y)**2)
    return np.sqrt(d)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- materials
def pbr(name,col,rough=.8,metal=0.,spec=.3):
    m=bpy.data.materials.new(name);t,N,L=nodes(m);b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Specular IOR Level'].default_value=spec;return m
HAZE=(.62,.70,.80);REACH=None;STR=None
def haze(m,reach,col=None,strength=1.):
    """Air light between camera and object, by distance."""
    t,N,L=nodes(m);o=out_of(t);old=o.inputs[0].links[0].from_socket;c=N('ShaderNodeCameraData')
    e=math_(N,L,'EXPONENT',math_(N,L,'DIVIDE',c.outputs['View Distance'],-float(REACH or reach)));em=N('ShaderNodeEmission');em.inputs[0].default_value=(*(col or HAZE),1);em.inputs[1].default_value=STR or strength
    mx=N('ShaderNodeMixShader');lp=N('ShaderNodeLightPath');k=math_(N,L,'MAXIMUM',e,math_(N,L,'SUBTRACT',1.,lp.outputs['Is Camera Ray']));L(k,mx.inputs[0]);L(em.outputs[0],mx.inputs[1]);L(old,mx.inputs[2]);L(mx.outputs[0],o.inputs[0]);return m
def snow_mat(name='snow',bump=.02,scale=9.,sss=0.,col=(.875,.905,.945)):
    m=pbr(name,col,.62,0,.35);t,N,L=nodes(m);b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');g=N('ShaderNodeNewGeometry')
    a=N('ShaderNodeTexNoise');a.inputs['Scale'].default_value=scale;a.inputs['Detail'].default_value=8;a.inputs['Roughness'].default_value=.66;L(g.outputs['Position'],a.inputs['Vector'])
    f=N('ShaderNodeTexNoise');f.inputs['Scale'].default_value=scale*22;f.inputs['Detail'].default_value=3;f.inputs['Roughness'].default_value=.7;L(g.outputs['Position'],f.inputs['Vector'])
    p=N('ShaderNodeBump');p.inputs['Distance'].default_value=bump;p.inputs['Strength'].default_value=.75;L(math_(N,L,'ADD',a.outputs[0],math_(N,L,'MULTIPLY',f.outputs[0],.22)),p.inputs['Height']);L(p.outputs[0],b.inputs['Normal'])
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.06,.075,.10);b.inputs['Subsurface Scale'].default_value=.6
    return m
# ---- terrain
class Land:
    def __init__(s,seed=1,hill=None,side=1,deep=.5):s.deep=deep;s.seed=seed;s.hill=hill or (lambda x,y:0*x);s.side=side
    def z(s,x,y,fine=True):
        sd=s.seed;ay=np.abs(y);n1=fbm(x/5.,y/3.,3,sd);wob=.28*vnoise(x/6.5,np.sign(y)*7.,sd+3)+.12*vnoise(x/1.7,np.sign(y)*9.,sd+4)
        # bed: packed powder level with the rail head, two flange grooves
        dp=s.deep;z=-.045+.030*fbm(x/1.3,y/.5,3,sd+9)-.05*(1-dp)*np.exp(-((ay-1.25)/.5)**2)
        g=np.exp(-((ay-.545)/.052)**2);z=z-.075*g+.012*np.exp(-((ay-.69)/.05)**2)
        # ploughed bank, lumpy on the track side, then the undisturbed field
        q=ay+wob;bk=sm(1.75,3.5,q);crest=(.62+.16*vnoise(x/9.,np.sign(y)*3.,sd+6))*dp;lump=sm(1.7,2.3,q)*(1-sm(3.6,5.,q))*(.35+.65*dp)
        field=.34*dp-.06*(1-dp)+.20*fbm(x/23.,y/17.,4,sd+20)+.06*fbm(x/3.1,y/6.7,3,sd+30)
        z=z*(1-bk)+bk*(crest*(1-sm(3.3,8.5,q))+field*sm(3.3,8.5,q))
        if fine:z=z+lump*(.10*(1-1.6*worley(x/.42,y/.36,sd+40))+.050*(1-1.6*worley(x/.17,y/.15,sd+41))+.03*n1)+sm(4,7,ay)*(.016*fbm(x/.9,y/.35,3,sd+50))
        # buried paddy bunds
        far=sm(9,16,ay);bund=np.maximum(np.exp(-((((x+13*sd)%41.)-20.)/.9)**2),np.exp(-((((ay+3*sd)%27.)-13.)/.8)**2));z=z+far*bund*.26
        return z+s.hill(x,y)
    def polar(s,cam,az,half,mat,far=900.,n=(900,1500),near=.6):
        """Rings about the camera: even density on the picture."""
        inner=np.linspace(-half,half,n[1]);outer=np.linspace(half,2*math.pi-half,90)[1:];a=az+np.concatenate([inner,outer]);r=near*np.exp(np.linspace(0,1,n[0])*math.log(far/near))
        x=cam[0]+r[:,None]*np.cos(a)[None];y=cam[1]+r[:,None]*np.sin(a)[None];P=np.stack([x,y,s.z(x,y)],-1);o=grid_mesh('field',P,mat);return o
def mountains(cam,az,half,mat,r0,r1,height,seed,n=(420,1500),base=-5.,scale=2600.,shape=None):
    a=az+np.linspace(-half,half,n[1]);r=np.linspace(0,1,n[0])**1.25*(r1-r0)+r0;x=cam[0]+r[:,None]*np.cos(a)[None];y=cam[1]+r[:,None]*np.sin(a)[None]
    wx=x+500*fbm(x/1900,y/1900,3,seed+70);wy=y+500*fbm(x/1900+9,y/1900,3,seed+71)
    rise=sm(r0,r0+(r1-r0)*.62,r)[:,None];m=ridged(wx/scale,wy/scale,9,seed);b=.55+.45*fbm(x/5200,y/5200,2,seed+80)
    z=base+height*rise*(m*.85+.22)*b*(shape(a)[None] if shape else 1)+height*.02*fbm(x/60,y/60,4,seed+90)*rise
    return grid_mesh('mountain',np.stack([x,y,z],-1),mat)
def mountain_mat(name,tree=.75,rocky=.8,cell=.055,line=(900,1500),reach=9000,seed=0.):
    """Snowy slope with bare and coniferous woods, thinner on steep ground and near the top."""
    m=pbr(name,(.85,.89,.94),.85);t,N,L=nodes(m);b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');g=N('ShaderNodeNewGeometry');sp=N('ShaderNodeSeparateXYZ');L(g.outputs['Position'],sp.inputs[0]);nn=N('ShaderNodeSeparateXYZ');L(g.outputs['Normal'],nn.inputs[0])
    def ns(sc,d,r=.6,vec=None):
        q=N('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=d;q.inputs['Roughness'].default_value=r;L(vec or g.outputs['Position'],q.inputs['Vector']);return q.outputs[0]
    crown=N('ShaderNodeTexVoronoi');crown.inputs['Scale'].default_value=cell*2.6;L(g.outputs['Position'],crown.inputs['Vector'])
    patch=ramp(N,L,ns(.0042,7,.62),.40,.56);grain=ramp(N,L,crown.outputs['Distance'],.62,.22);low=ramp(N,L,sp.outputs[2],line[1],line[0])
    k=math_(N,L,'MULTIPLY',math_(N,L,'MULTIPLY',patch,low),math_(N,L,'MULTIPLY_ADD',grain,.75,.25));k=math_(N,L,'MULTIPLY',k,tree,None,True)
    rock=math_(N,L,'MULTIPLY',ramp(N,L,nn.outputs[2],.90,.62),math_(N,L,'MULTIPLY',ramp(N,L,ns(.03,8,.7),.34,.56),rocky))
    c=N('ShaderNodeMix');c.data_type='RGBA';c.inputs[6].default_value=(.86,.895,.945,1);c.inputs[7].default_value=(.060,.075,.075,1);L(k,c.inputs[0]);d=N('ShaderNodeMix');d.data_type='RGBA';d.inputs[7].default_value=(.13,.135,.15,1);L(rock,d.inputs[0]);L(c.outputs[2],d.inputs[6]);L(d.outputs[2],b.inputs['Base Color'])
    p=N('ShaderNodeBump');p.inputs['Distance'].default_value=9.;p.inputs['Strength'].default_value=.55;L(math_(N,L,'ADD',ns(.02,9,.62),math_(N,L,'MULTIPLY',grain,math_(N,L,'MULTIPLY',k,.5))),p.inputs['Height']);L(p.outputs[0],b.inputs['Normal']);return haze(m,reach)
# ---- trees
def tube(P,R,k=5):
    P=np.asarray(P,float);n=len(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;up=np.where(np.abs(T[:,2:3])>.9,np.array([[1.,0,0]]),np.array([[0,0,1.]]));A=np.cross(T,up);A/=np.linalg.norm(A,axis=1)[:,None]+1e-9;B=np.cross(T,A)
    a=np.arange(k)*2*math.pi/k;V=P[:,None]+np.asarray(R)[:,None,None]*(np.cos(a)[None,:,None]*A[:,None]+np.sin(a)[None,:,None]*B[:,None]);i=np.arange(n-1)[:,None]*k;j=np.arange(k)[None];q=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4);return V.reshape(-1,3),q
class Bag:
    def __init__(s):s.V=[];s.Q=[];s.M=[];s.n=0
    def add(s,V,q,m):s.V.append(V);s.Q.append(q+s.n);s.M.append(np.full(len(q),m));s.n+=len(V)
    def mesh(s,name,mats,smooth=False):return raw_mesh(name,np.concatenate(s.V),np.concatenate(s.Q),mats,smooth,mi=np.concatenate(s.M),link=False)
def cedar(seed,mats,H=19.,load=1.,lod=1.):
    r=rng(seed);b=Bag();lean=r.normal(0,.012,2);tr=lambda z:np.array([lean[0]*z+.05*math.sin(z*.5+seed),lean[1]*z,z]);zs=np.linspace(-.8,H,16);b.add(*tube([tr(z) for z in zs],[.24*(1-z/H*.94)*(H/19)+.012 for z in np.clip(zs,0,H)],7),0)
    z=H*r.uniform(.10,.20);Rm=H*r.uniform(.125,.155)
    LV=[];LQ=[];SV=[];SQ=[];ln=sn=0
    while z<H*.985:
        f=(z/H-.1)/.9;env=Rm*min(1,(f+.05)*5.)*(1-f)**.72+.10
        for _ in range(max(2,int(r.integers(4,7)*lod))):
            az=r.uniform(0,2*math.pi);L_=env*r.uniform(.68,1.12);d=np.array([math.cos(az),math.sin(az),0.]);side=np.array([-d[1],d[0],0.]);n=6;t=np.linspace(0,1,n);sag=-(.30+.32*load)*L_*(t**1.5)+.13*L_*t**4+.18*L_*t*(1-f)*f;C=tr(z)[None]+d[None]*(L_*t)[:,None]*.96;C[:,2]+=sag
            # foliage: overlapping drooping sprays either side of the bough
            m=int((9+L_*13)*lod);tt=r.uniform(.12,1.,m)**.8;P=np.stack([np.interp(tt,t,C[:,q]) for q in range(3)],1);w=.24*L_*(1-tt*.72)+.12;sg=r.choice([-1,1],m);dirv=d[None]*r.uniform(.25,.95,m)[:,None]+side[None]*(sg*r.uniform(.25,1.,m))[:,None]+np.array([[0,0,1.]])*r.uniform(-.75,.05,m)[:,None]
            dirv/=np.linalg.norm(dirv,axis=1)[:,None];ln_=w*r.uniform(.8,1.5,m);wd=np.cross(dirv,np.array([[0,0,1.]]));wd/=np.linalg.norm(wd,axis=1)[:,None]+1e-6;tw=r.uniform(-.8,.8,m)[:,None];wd=wd*np.cos(tw)+np.array([[0,0,1.]])*np.sin(tw);hw=(ln_*r.uniform(.16,.30,m))[:,None]
            Q=np.stack([P,P+dirv*(ln_*.5)[:,None]+wd*hw,P+dirv*ln_[:,None]+np.array([[0,0,-.12]])*ln_[:,None],P+dirv*(ln_*.5)[:,None]-wd*hw],1);LV.append(Q.reshape(-1,3));LQ.append(np.arange(4*m).reshape(-1,4)+ln);ln+=4*m
            # snow lying on the bough
            if r.random()<min(1,1.15*load) and L_>.3:
                k=5;u=np.linspace(-1,1,k);nt=6;ts=np.linspace(.16,1.03,nt);cc=np.stack([np.interp(ts,t,C[:,q]) for q in range(3)],1);wid=(.21*L_+.10)*np.sqrt(np.clip(1-((ts-.55)/.55)**2,.02,1))*r.uniform(.75,1.25,nt);th=(.07+.05*r.random(nt))*load*(1+.3*L_)
                G=cc[:,None]+side[None,None]*(wid[:,None]*u[None])[...,None];G[...,2]+=.05+th[:,None]*(1-u[None]**2)-.42*wid[:,None]*np.abs(u[None])**1.6+r.normal(0,.018,(nt,k));G[...,:2]+=r.normal(0,.03,(nt,k,2))
                i=np.arange(nt-1)[:,None]*k+np.arange(k-1)[None];q=np.stack([i,i+k,i+k+1,i+1],-1).reshape(-1,4);SV.append(G.reshape(-1,3));SQ.append(q+sn);sn+=nt*k
        z+=r.uniform(.24,.40)*(H/19)/max(.5,lod)
    b.add(np.concatenate(LV),np.concatenate(LQ),1);b.add(np.concatenate(SV),np.concatenate(SQ),2);return b.mesh(f'cedar{seed}',mats,True)
def bare(seed,mats,H=11.,depth=6):
    r=rng(seed);b=Bag()
    def grow(p,d,L_,R,lv):
        n=4;P=[p];q=d.copy()
        for _ in range(n-1):q=q+r.normal(0,.10,3)+np.array([0,0,.05 if lv<3 else -.01]);q/=np.linalg.norm(q);P.append(P[-1]+q*L_/(n-1))
        P=np.array(P);b.add(*tube(P,np.linspace(R,R*.68,n),6 if lv<2 else 4 if lv<4 else 3),0)
        flat=math.hypot(q[0],q[1])
        if flat>.55 and R<.12 and r.random()<.55:W=P+np.array([0,0,R*.8]);b.add(*tube(W,np.full(n,R*.55+.006)*np.array([.6,1,1,.7]),4),1)
        if lv>=depth:return
        for i in range(2 if lv<1 else r.integers(2,4)):
            a=r.uniform(.30,.85);ax=np.cross(q,r.normal(0,1,3));ax/=np.linalg.norm(ax);e=q*math.cos(a)+ax*math.sin(a);grow(P[-1] if i<2 else P[r.integers(1,n)],e,L_*r.uniform(.66,.86),R*r.uniform(.52,.70),lv+1)
    grow(np.array([0,0,-.5]),np.array([r.normal(0,.05),r.normal(0,.05),1.]),H*.27,H*.0155,0);return b.mesh(f'bare{seed}',mats,True)
def scatter(meshes,XYZ,S_,R_,name='t',tilt=None):
    """Instancing through a point cloud and geometry nodes: thousands of trees for the price of a few."""
    out=[];pick=rng(len(XYZ)).integers(0,len(meshes),len(XYZ))
    for k,me in enumerate(meshes):
        w=np.where(pick==k)[0]
        if not len(w):continue
        src=bpy.data.objects.new(f'{name}_src{k}',me);bpy.context.scene.collection.objects.link(src);src.hide_render=True;src.hide_viewport=False;src.location=(0,0,-5000)
        pm=bpy.data.meshes.new(f'{name}_pts{k}');pm.vertices.add(len(w));pm.vertices.foreach_set('co',XYZ[w].astype('f4').ravel())
        a=pm.attributes.new('sc','FLOAT','POINT');a.data.foreach_set('value',S_[w].astype('f4'));rr=np.zeros((len(w),3),'f4');rr[:,2]=R_[w]
        if tilt is not None:rr[:,:2]=tilt[w]
        a=pm.attributes.new('ro','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',rr.ravel());o=bpy.data.objects.new(f'{name}_{k}',pm);bpy.context.scene.collection.objects.link(o)
        g=bpy.data.node_groups.new(f'{name}_gn{k}','GeometryNodeTree');g.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry');g.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry');N=g.nodes.new;L=g.links.new
        i,q,inst,ob=N('NodeGroupInput'),N('NodeGroupOutput'),N('GeometryNodeInstanceOnPoints'),N('GeometryNodeObjectInfo');ob.inputs['Object'].default_value=src;ob.inputs['As Instance'].default_value=True;sa=N('GeometryNodeInputNamedAttribute');sa.inputs['Name'].default_value='sc';ra=N('GeometryNodeInputNamedAttribute');ra.data_type='FLOAT_VECTOR';ra.inputs['Name'].default_value='ro'
        L(i.outputs[0],inst.inputs['Points']);L(ob.outputs['Geometry'],inst.inputs['Instance']);L(sa.outputs['Attribute'],inst.inputs['Scale']);er=N('FunctionNodeEulerToRotation');L(ra.outputs['Attribute'],er.inputs[0]);L(er.outputs[0],inst.inputs['Rotation']);L(inst.outputs[0],q.inputs[0]);o.modifiers.new('i','NODES').node_group=g;out.append(o)
    return out
# ---- catenary and masts
def box(b,c,s,m,R=None):
    c=np.asarray(c,float);s=np.asarray(s,float)/2;V=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)])*s
    if R is not None:V=V@np.asarray(R).T
    b.add(V+c,np.array([(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]),m)
def overhead(land,side=1,zc=5.0,x0=-560,x1=330,step=45.,shift=0.,mats=None,out=3.15):
    b=Bag();xs=np.arange(x0,x1,step)+shift;stag=.18
    for i,x in enumerate(xs):
        y=side*out;zg=float(land.z(np.array([x]),np.array([y]),False)[0]);H=8.4
        b.add(*tube([(x,y,zg-1.4),(x,y,H)],[.155,.125],14),0);b.add(*tube([(x,y,H-.01),(x,y,H+.03),(x,y,H+.08),(x,y,H+.11)],[.125,.13,.10,.02],12),3)  # snow cap
        for z in(zc+.35,zc+1.55):b.add(*tube([(x-.0,y,z),(x,y-side*.22,z)],[.05,.05],8),1)
        ti=(-1)**i*stag;a=np.array([x,y-side*.2,zc+1.55]);e=np.array([x,ti-side*.0,zc+1.12]);lo=np.array([x,y-side*.2,zc+.35])
        b.add(*tube([a,e],[.024,.024],7),1);b.add(*tube([lo,(x,ti+side*.35,zc+1.03)],[.024,.024],7),1);b.add(*tube([lo+(0,-side*.55,.05),(x,ti+side*.9,zc+.22),(x,ti,zc+.02)],[.016,.014,.012],6),1)
        for P,Q in((a,e),(lo,np.array([x,ti+side*.35,zc+1.03]))):  # insulators
            for t in np.linspace(.10,.24,7):c=P+(Q-P)*t;d=(Q-P)/np.linalg.norm(Q-P);b.add(*tube([c-d*.012,c,c+d*.012],[.02,.062,.02],10),2)
        b.add(*tube([a+(0,0,.035),a*.5+e*.5+(0,0,.03),e+(0,0,.03)],[.016,.026,.012],5),3)
        box(b,(x,y,H-.75),(.09,1.7,.09),1);box(b,(x,y,H-.69),(.10,1.6,.05),3)
        for q in(-.7,.7):b.add(*tube([(x,y+q,H-.7),(x,y+q,H-.62),(x,y+q,H-.5),(x,y+q,H-.42)],[.03,.06,.05,.03],9),2)
    for q in(-.7,.7):
        for i in range(len(xs)-1):t=np.linspace(0,1,13);b.add(*tube(np.stack([xs[i]+step*t,np.full(13,side*out+q),8.4-.42-.55*4*t*(1-t)],1),np.full(13,.011),5),1)
    for i in range(len(xs)-1):
        t=np.linspace(0,1,19);y=(-1)**i*stag*(1-2*t);mz=zc+1.12-.33*4*t*(1-t);b.add(*tube(np.stack([xs[i]+step*t,y,mz],1),np.full(19,.0085),5),1);b.add(*tube(np.stack([xs[i]+step*t,y,np.full(19,zc)],1),np.full(19,.0075),5),4)
        for u in np.arange(.5,9)/9:yy=(-1)**i*stag*(1-2*u);b.add(*tube([(xs[i]+step*u,yy,zc),(xs[i]+step*u,yy,zc+1.12-.33*4*u*(1-u))],[.004,.004],4),1)
    me=b.mesh('overhead',mats,True);o=bpy.data.objects.new('overhead',me);bpy.context.scene.collection.objects.link(o);return o,xs
def rails(mats):
    b=Bag();prof=[(-.0325,-.03),(-.0325,-.004),(-.029,0),(.029,0),(.0325,-.004),(.0325,-.03)]
    for s in(-1,1):
        y=s*.566;V=np.array([(x,y+a,c) for x in(-400,300) for a,c in prof]);n=len(prof);b.add(V,np.array([(i,i+1,i+1+n,i+n) for i in range(n-1)]),0)
    o=bpy.data.objects.new('rails',b.mesh('rails',mats));bpy.context.scene.collection.objects.link(o);return o
def poles(land,xs,y,mats):
    b=Bag()
    for i,x in enumerate(xs):
        yy=y if np.isscalar(y) else y[i];g=float(land.z(np.array([x]),np.array([yy]),False)[0]);b.add(*tube([(x,yy,g-1),(x,yy,g+1.75)],[.03,.03],10),0)
        for k in range(4):b.add(*tube([(x,yy,g+.2+.4*k),(x,yy,g+.4+.4*k)],[.032,.032],10),1)
        b.add(*tube([(x,yy,g+1.74),(x,yy,g+1.80),(x,yy,g+1.87)],[.05,.055,.01],8),2)
    o=bpy.data.objects.new('poles',b.mesh('poles',mats,True));bpy.context.scene.collection.objects.link(o)
# ---- farmhouse under deep snow
def house(seed,mats,deep=.5):
    r=rng(seed);b=Bag();W=r.uniform(12,17);D=r.uniform(7.5,9.5);E=r.uniform(3.1,3.7);two=r.random()<.5;E2=E+(2.5 if two else 0);P=r.uniform(.55,.80);rise=D/2*P+.3;ov=.95
    box(b,(0,0,E2/2-.6),(W,D,E2+1.2),0);box(b,(0,0,.45),(W+.06,D+.06,1.5),1)
    def win(x,y,z,w,h,s):
        box(b,(x,y,z),(w,.06,h),2 if r.random()<.35 else 3)
        for q in(-.5,0,.5):box(b,(x+q*w,y+s*.02,z),(.05,.08,h+.06),1)
        for q in(-.5,.12,.5):box(b,(x,y+s*.02,z+q*h),(w+.05,.08,.045),1)
        box(b,(x,y+s*.10,z+h/2+.09),(w+.25,.34,.05),1)
    for s in(-1,1):
        for x in np.arange(-W/2,W/2+.1,1.82):box(b,(x,s*(D/2+.02),E2/2),(.13,.08,E2),1)
        for z in([E-.45,E2-.1] if two else [E-.3]):box(b,(0,s*(D/2+.02),z),(W,.09,.16),1)
        for x in np.arange(-W/2+.95,W/2-.8,1.82):
            if r.random()<.62:win(x,s*(D/2+.035),1.75,1.5,1.35,s)
            if two and r.random()<.6:win(x,s*(D/2+.035),E+1.15,1.4,1.05,s)
        for y in np.arange(-D/2,D/2+.1,1.82):box(b,(s*(W/2+.02),y,E2/2),(.08,.13,E2),1)
        # gable
        V=np.array([(s*W/2,-D/2,E2-.05),(s*W/2,D/2,E2-.05),(s*W/2,.05,E2+rise-.2),(s*W/2,-.05,E2+rise-.2)]);b.add(V,np.array([(0,1,2,3)]),0)
        box(b,(s*(W/2+.03),0,E2+rise*.45),(.08,.14,rise*.9),1)
    # roof slab, then its snow: thick, rounded, sagging over the eaves
    for s in(-1,1):V=np.array([(x,s*y,z) for x in(-W/2-ov,W/2+ov) for y,z in((0,E2+rise),(D/2+ov,E2-ov*P+.25),(D/2+ov,E2-ov*P+.12),(0,E2+rise-.16))]);b.add(V,np.array([(0,1,5,4),(1,2,6,5),(2,3,7,6),(0,3,2,1),(4,5,6,7)]),4)
    T=r.uniform(.65,1.05)*(.15+.75*deep);nx,ny=40,30;u=np.linspace(-1,1,nx);v=np.linspace(-1,1,ny);U,Vv=np.meshgrid(u,v,indexing='ij');Y=Vv*(D/2+ov+.22);X_=U*(W/2+ov+.12);edge=np.clip(np.minimum((1-np.abs(U))*(W/2),(1-np.abs(Vv))*(D/2))/.55,0,1);th=T*np.sqrt(1-(1-edge)**2)*(1+.12*fbm(X_/2.2+seed,Y/2.,3,seed));base_=E2+rise-np.sqrt(Y**2+.35)*P+.2;z=base_+th-.10*(1-edge)
    G=np.stack([X_,Y,z],-1);i=np.arange(nx-1)[:,None]*ny+np.arange(ny-1)[None];b.add(G.reshape(-1,3),np.stack([i,i+ny,i+ny+1,i+1],-1).reshape(-1,4),5)
    for x in r.uniform(-W/2-.6,W/2+.6,46):
        s=r.choice([-1,1]);l=r.uniform(.12,.7);b.add(*tube([(x,s*(D/2+ov+.05),E2-ov*P+.2),(x,s*(D/2+ov+.05),E2-ov*P+.2-l*.5),(x,s*(D/2+ov+.05),E2-ov*P+.2-l)],[.03,.018,.003],5),6)
    if r.random()<.7:box(b,(r.uniform(-W/4,W/4),0,E2+rise+.35),(1.5,1.1,1.1),1);b.add(*tube([(0,.0,E2+rise+.4),(0,.0,E2+rise+1.),(0,0,E2+rise+1.3)],[1.0,.8,.1],8),5)
    # shed roof against the wall and snow piled below the eaves
    for s in(-1,1):
        k=26;x=np.linspace(-W/2-1.2,W/2+1.2,k);yy=np.linspace(0,3.4,9);A,B=np.meshgrid(x,yy,indexing='ij');h=(.15+.85*deep)*(.9+.5*fbm(A/2.+seed,B*.4+s*3,3,seed+4))*np.exp(-((B-1.3)/1.05)**2)*np.clip((1-np.abs(A)/(W/2+1.2))*5,0,1);G=np.stack([A,s*(D/2+.15+B),h-.15],-1);i=np.arange(k-1)[:,None]*9+np.arange(8)[None];b.add(G.reshape(-1,3),np.stack([i,i+9,i+10,i+1],-1).reshape(-1,4),5)
    return b.mesh(f'house{seed}',mats,False)
def flakes(cam,fwd,half,n,mat,seed,r0=1.4,r1=70.,size=(.0016,.0042),exclude=None,name='flakes',power=2.0):
    r=rng(seed);d=(r0**(power+1)+r.random(n)*(r1**(power+1)-r0**(power+1)))**(1/(power+1));f=np.array(fwd)/np.linalg.norm(fwd);R=np.cross(f,[0,0,1.]);R/=np.linalg.norm(R);U=np.cross(R,f);a=np.tan(half);P=np.array(cam)+d[:,None]*(f+R*r.uniform(-a,a,n)[:,None]+U*(r.uniform(-a,a,n)*.62)[:,None])
    if exclude is not None:P=P[exclude(P)]
    points(name,P,r.uniform(*size,len(P)),mat)
def points(name,P,R,mat):
    me=bpy.data.meshes.new(name);me.vertices.add(len(P));me.vertices.foreach_set('co',P.astype('f4').ravel());a=me.attributes.new('rad','FLOAT','POINT');a.data.foreach_set('value',np.asarray(R,'f4'));me.materials.append(mat);o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    g=bpy.data.node_groups.new(name,'GeometryNodeTree');g.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry');g.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry');N=g.nodes.new;L=g.links.new
    i,q,m,na,sm_=N('NodeGroupInput'),N('NodeGroupOutput'),N('GeometryNodeMeshToPoints'),N('GeometryNodeInputNamedAttribute'),N('GeometryNodeSetMaterial');na.inputs['Name'].default_value='rad';sm_.inputs['Material'].default_value=mat;L(i.outputs[0],m.inputs[0]);L(na.outputs['Attribute'],m.inputs['Radius']);L(m.outputs[0],sm_.inputs[0]);L(sm_.outputs[0],q.inputs[0]);o.modifiers.new('p','NODES').node_group=g;return o
def volume(path,mat,H,flip=1.,gain=1.,name='plume',cut=.0,smooth=.6,near=None):
    """Density grid from the grain model -> OpenVDB volume through the Volume Cube node."""
    from scipy.ndimage import gaussian_filter
    f=open(path,'rb');nx,ny,nz=np.frombuffer(f.read(12),'i4');h,s0=np.frombuffer(f.read(8),'f4');d=np.frombuffer(f.read(),'f4').reshape(nx,ny,nz)
    d=gaussian_filter(d,smooth)*gain;d=np.clip(d-cut,0,None)
    d=d[::-1];d=d if flip>0 else d[:,::-1] # +X is ahead
    x1=H-s0;x0=x1-nx*h;y0=-ny*h/2
    if near: # [side, share left above the sole bar, z0, z1, far-side gain]
        yy=y0+(np.arange(ny)+.5)*h;zz=(np.arange(nz)+.5)*h;w=sm(near[2],near[3],zz);sb=s0+(nx-np.arange(nx)-.5)*h;share=(near[1]+(near[6]-near[1])*sm(near[5],near[5]+28,sb))[:,None,None];d=d*np.where((yy*near[0]>0)[None,:,None],1-w[None,None]*(1-share),1+(near[4]-1)*sm(1.,8.,sb)[:,None,None]).astype('f4')
    use=np.where(d.max(axis=(0,1))>cut+1e-3)[0];nz=min(nz,int(use.max())+2) if len(use) else nz;d=np.ascontiguousarray(d[:,:,:nz])
    me=bpy.data.meshes.new(name);me.vertices.add(d.size);a=me.attributes.new('dn','FLOAT','POINT');a.data.foreach_set('value',d.ravel().astype('f4'))
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    g=bpy.data.node_groups.new(name,'GeometryNodeTree');g.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry');g.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry');N=g.nodes.new;L=g.links.new
    M=lambda op,a_,b_=None,c_=None:math_(N,L,op,a_,b_,c_)
    i,q=N('NodeGroupInput'),N('NodeGroupOutput');vc=N('GeometryNodeVolumeCube');lo=(x0+h/2,y0+h/2,h/2);hi=(x0+h/2+(nx-1)*h,y0+h/2+(ny-1)*h,h/2+(nz-1)*h);vc.inputs['Min'].default_value=lo;vc.inputs['Max'].default_value=hi
    for k,v in zip(('Resolution X','Resolution Y','Resolution Z'),(nx,ny,nz)):vc.inputs[k].default_value=int(v)
    p=N('GeometryNodeInputPosition');s=N('ShaderNodeSeparateXYZ');L(p.outputs[0],s.inputs[0]);I=[M('ROUND',M('DIVIDE',M('SUBTRACT',s.outputs[c],float(lo[c])),float(h))) for c in range(3)]
    fl=M('ADD',M('MULTIPLY',I[1],float(nz)),I[2]) # < 2^24, exact
    tx=N('FunctionNodeFloatToInt');L(I[0],tx.inputs[0]);tf=N('FunctionNodeFloatToInt');L(fl,tf.inputs[0]);im=N('FunctionNodeIntegerMath');im.operation='MULTIPLY_ADD';L(tx.outputs[0],im.inputs[0]);im.inputs[1].default_value=int(ny*nz);L(tf.outputs[0],im.inputs[2])
    si=N('GeometryNodeSampleIndex');si.data_type='FLOAT';si.domain='POINT';na=N('GeometryNodeInputNamedAttribute');na.inputs['Name'].default_value='dn';L(i.outputs[0],si.inputs['Geometry']);L(na.outputs['Attribute'],si.inputs['Value']);L(im.outputs[0],si.inputs['Index']);L(si.outputs[0],vc.inputs['Density'])
    smt=N('GeometryNodeSetMaterial');smt.inputs['Material'].default_value=mat;L(vc.outputs[0],smt.inputs[0]);L(smt.outputs[0],q.inputs[0]);o.modifiers.new('v','NODES').node_group=g;me.materials.append(mat);return o
def volume_mat(name,density=1.,aniso=.45,col=(.985,.99,1.)):
    m=bpy.data.materials.new(name);t,N,L=nodes(m);t.nodes.clear();o=N('ShaderNodeOutputMaterial');v=N('ShaderNodeVolumePrincipled');v.inputs['Color'].default_value=(*col,1);v.inputs['Density'].default_value=density;v.inputs['Anisotropy'].default_value=aniso;L(v.outputs[0],o.inputs['Volume']);return m
def sky_world(f32,W,sun_az,strength=1.,seen=1.,veil=None):
    a=np.fromfile(f32,'f4').reshape(W//2,W,3);im=bpy.data.images.new('sky',W,W//2,float_buffer=True);im.colorspace_settings.name='Linear Rec.709'
    # file longitude 0 at column centre is +X; Blender's equirect centre looks to +X with u decreasing to the left(+Y)
    a=a[:,::-1];q=np.ones((W//2,W,4),'f4');q[...,:3]=a;im.pixels.foreach_set(q.ravel());im.pack()
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=im;bg=t.nodes['Background'];t.links.new(e.outputs[0],bg.inputs[0]);lp=t.nodes.new('ShaderNodeLightPath');k=t.nodes.new('ShaderNodeMapRange');t.links.new(lp.outputs['Is Camera Ray'],k.inputs[0]);k.inputs[3].default_value=strength;k.inputs[4].default_value=strength*seen;t.links.new(k.outputs[0],bg.inputs[1])
    if veil: # [share, colour, strength]: falling snow hides the clouds from the camera
        o=next(q for q in t.nodes if q.type=='OUTPUT_WORLD');b2=t.nodes.new('ShaderNodeBackground');b2.inputs[0].default_value=(*veil[1],1);b2.inputs[1].default_value=veil[2];mx=t.nodes.new('ShaderNodeMixShader');f=t.nodes.new('ShaderNodeMath');f.operation='MULTIPLY';t.links.new(lp.outputs['Is Camera Ray'],f.inputs[0]);f.inputs[1].default_value=veil[0];t.links.new(f.outputs[0],mx.inputs[0]);t.links.new(bg.outputs[0],mx.inputs[1]);t.links.new(b2.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0])
    return w
def sun(az,el,energy,angle=.6,col=(1,.93,.80)):
    l=bpy.data.lights.new('sun','SUN');l.energy=energy;l.angle=math.radians(angle);l.color=col;o=bpy.data.objects.new('sun',l);bpy.context.scene.collection.objects.link(o);d=Vector((math.cos(el)*math.cos(az),math.cos(el)*math.sin(az),math.sin(el)));o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def grass(land,centres,mats,seed):
    """Dead susuki stems standing out of the snow."""
    r=rng(seed);b=Bag()
    for cx,cy,n in centres:
        for _ in range(n):
            x,y=cx+r.normal(0,.28),cy+r.normal(0,.22);z=float(land.z(np.array([x]),np.array([y]),False)[0]);h=r.uniform(.45,1.25);a=r.uniform(0,6.28);k=r.uniform(.12,.55)*h;t=np.linspace(0,1,6);P=np.stack([x+math.cos(a)*k*t**2,y+math.sin(a)*k*t**2,z-.05+h*t*(1-.18*t)],1);b.add(*tube(P,np.linspace(.0032,.0014,6),4),0)
            if r.random()<.55:
                e=P[-1];d=P[-1]-P[-2];d/=np.linalg.norm(d)
                for u in np.linspace(0,1,34):q=d*.75+r.normal(0,.16,3)+np.array([.25,.10,-.10]);f=e+d*.13*u;l=r.uniform(.07,.13)*(1-.35*u);b.add(*tube([f,f+q*l*.5,f+q*l+np.array([0,0,-.035])],[.0009,.0014,.0004],3),1)
    o=bpy.data.objects.new('grass',b.mesh('grass',mats,True));bpy.context.scene.collection.objects.link(o)

def tuft_mesh(seed,mats,stems=26):
    r=rng(seed);b=Bag()
    for _ in range(stems):
        x,y=r.normal(0,.13,2);h=r.uniform(.22,.72);a=r.uniform(0,6.28);k=r.uniform(.15,.75)*h;t=np.linspace(0,1,5);P=np.stack([x+math.cos(a)*k*t**1.8,y+math.sin(a)*k*t**1.8,-.12+(h+.1)*t*(1-.3*t*t)],1);b.add(*tube(P,np.linspace(.0036,.0012,5),3),0)
        if r.random()<.3:
            e=P[-1];d=P[-1]-P[-2];d/=np.linalg.norm(d)
            for _ in range(8):q=d+r.normal(0,.18,3)+np.array([0,0,-.15]);b.add(*tube([e,e+q*.05,e+q*.10],[.001,.0022,.0005],3),1)
    return b.mesh(f'tuft{seed}',mats,True)
def tufts(land,cam,az,half,n,mats,seed,far=150.,clearx=None):
    """Dry grass showing through: along the bunds, the ditch and the foot of the bank."""
    r=rng(seed);d=np.sqrt(r.random(n*6))*far;a=az+r.uniform(-half,half,n*6);x=cam[0]+d*np.cos(a);y=cam[1]+d*np.sin(a);ay=np.abs(y);sd=land.seed
    bund=np.maximum(np.exp(-((((x+13*sd)%41.)-20.)/1.0)**2),np.exp(-((((ay+3*sd)%27.)-13.)/.9)**2))*sm(9,16,ay);foot=np.exp(-((ay-6.2)/1.3)**2)*.8;p=np.maximum(bund,foot)*sm(-.15,.45,fbm(x/7.,y/5.,3,sd+60))+.035*sm(.1,.5,fbm(x/11.,y/9.,3,sd+61))*sm(8,14,ay)
    k=(r.random(n*6)<p*(.10+.9*sm(5,28,d)))&(ay>3.6);x,y=x[k][:n],y[k][:n];me=[tuft_mesh(q+3,mats) for q in range(5)];scatter(me,np.stack([x,y,land.z(x,y,False)],1),r.uniform(.6,1.25,len(x)),r.uniform(0,6.28,len(x)),'tuft');return len(x)

def ballast_patches(m,amount=.5):
    """Stones and dark ground where the wind has thinned the snow beside the rails."""
    t,N,L=nodes(m);b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');g=N('ShaderNodeNewGeometry');sp=N('ShaderNodeSeparateXYZ');L(g.outputs['Position'],sp.inputs[0]);M=lambda op,a,c=None,d=None,cl=False:math_(N,L,op,a,c,d,cl)
    def ns(sc,d,r=.6):q=N('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=d;q.inputs['Roughness'].default_value=r;L(g.outputs['Position'],q.inputs['Vector']);return q.outputs[0]
    ay=M('ABSOLUTE',sp.outputs[1]);band=M('MULTIPLY',ramp(N,L,ay,.60,.85),ramp(N,L,ay,2.35,1.55));mid=M('MULTIPLY',ramp(N,L,ay,.45,.30),.55);band=M('MAXIMUM',band,mid)
    v=N('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=19;L(g.outputs['Position'],v.inputs['Vector']);e=N('ShaderNodeTexVoronoi');e.inputs['Scale'].default_value=19;e.feature='DISTANCE_TO_EDGE';L(g.outputs['Position'],e.inputs['Vector'])
    k=M('ADD',M('ADD',M('MULTIPLY',ns(1.4,5),.65),M('MULTIPLY',ns(9,4,.7),.35)),M('MULTIPLY',v.outputs['Distance'],-.16));lo=.52-.16*amount;k=M('MULTIPLY',ramp(N,L,k,lo-.015,lo+.03),band)
    c=N('ShaderNodeValToRGB');c.color_ramp.elements[0].color=(.045,.036,.030,1);c.color_ramp.elements[1].color=(.20,.17,.145,1);s=N('ShaderNodeSeparateColor');L(v.outputs['Color'],s.inputs[0]);L(s.outputs[0],c.inputs[0])
    x=N('ShaderNodeMix');x.data_type='RGBA';L(k,x.inputs[0]);x.inputs[6].default_value=b.inputs['Base Color'].default_value;L(c.outputs[0],x.inputs[7]);L(x.outputs[2],b.inputs['Base Color'])
    bp=N('ShaderNodeBump');bp.inputs['Distance'].default_value=.03;L(M('MULTIPLY',M('MINIMUM',e.outputs['Distance'],.12),M('MULTIPLY',k,7.)),bp.inputs['Height']);old=b.inputs['Normal'].links[0].from_socket;L(old,bp.inputs['Normal']);L(bp.outputs[0],b.inputs['Normal'])
def stubble(land,cam,az,half,mats,seed,far=60.,amount=.5):
    """Cut rice stools in rows, their tips just clearing the thin snow."""
    r=rng(seed);me=[]
    for q in range(5):
        b=Bag();rr=rng(q+50)
        for _ in range(20):x,y=rr.normal(0,.022,2);h=rr.uniform(.03,.10);d=rr.normal(0,.030,2);b.add(*tube([(x,y,-.05),(x+d[0],y+d[1],h)],[.0034,.0030],3),0)
        me.append(b.mesh(f'stool{q}',mats,True))
    X,Y=np.meshgrid(np.arange(cam[0]-far,cam[0]+far,.19),np.concatenate([np.arange(7.6,far,.31),-np.arange(7.6,far,.31)]),indexing='ij');x=X.ravel()+r.normal(0,.018,X.size);y=Y.ravel()+r.normal(0,.014,X.size)
    d=np.hypot(x-cam[0],y-cam[1]);a=(np.arctan2(y-cam[1],x-cam[0])-az+math.pi)%(2*math.pi)-math.pi;k=(d<far)&(d>1.2)&(np.abs(a)<half);x,y,d=x[k],y[k],d[k]
    p=sm(.42-amount,.75-amount,.5+.5*fbm(x/7.5,y/5.5,4,seed+7))*(1-sm(far*.6,far,d));bund=np.maximum(np.exp(-((((x+13*land.seed)%41.)-20.)/1.3)**2),np.exp(-((((np.abs(y)+3*land.seed)%27.)-13.)/1.2)**2));k=r.random(len(x))<p*(1-bund)*(.35+.5*(vnoise(x/.9,y/.31,seed+8)>-.15));x,y=x[k],y[k]
    scatter(me,np.stack([x,y,land.z(x,y)-r.uniform(.0,.07,len(x))],1),r.uniform(.7,1.2,len(x)),r.uniform(0,6.28,len(x)),'stool');return len(x)
def driver(M):
    """A driver at the controls, seen only through tinted glass. Local frame: faces +X, seat point at the origin."""
    navy=pbr('uniform',(.012,.016,.032),.85);skin=pbr('skin',(.50,.30,.21),.6);white=pbr('glove',(.80,.80,.78),.8);gold=pbr('braid',(.55,.38,.10),.4,.6);b=Bag()
    def loft(P,R,m,sx=1.,k=16):
        V,q=tube(P,R,k);c=np.repeat(np.asarray(P,float),k,0);V=c+(V-c)*np.array([sx,1,1]);b.add(V,q,m)
    loft([(0,0,-.05),(0,0,.0),(.01,0,.18),(.02,0,.38),(.01,0,.50),(0,0,.56),(0,0,.60)],[.02,.165,.165,.20,.205,.14,.055],0,.66);loft([(.01,0,.56),(.02,0,.68)],[.058,.055],1);loft([(.03,0,.64),(.035,0,.68),(.035,0,.76),(.025,0,.84),(.02,0,.88)],[.03,.072,.086,.080,.05],1,1.12)
    loft([(.02,0,.815),(.02,0,.835),(.02,0,.875),(.03,0,.905),(.03,0,.915)],[.094,.097,.098,.122,.02],0,1.1);loft([(.02,0,.838),(.02,0,.852)],[.0985,.0985],3,1.1);loft([(.10,0,.822),(.125,0,.812),(.127,0,.808)],[.02,.075,.004],0,.8)
    for s in(-1,1):loft([(0,s*.19,.50),(.03,s*.25,.40),(.10,s*.27,.24),(.24,s*.24,.20),(.40,s*.20,.22)],[.05,.062,.052,.045,.036],0);loft([(.39,s*.20,.22),(.43,s*.195,.225),(.49,s*.19,.22),(.51,s*.19,.215)],[.034,.044,.042,.01],2)
    loft([(.0,.09,.0),(.25,.10,.03),(.45,.10,.02)],[.085,.080,.07],0);loft([(.0,-.09,.0),(.25,-.10,.03),(.45,-.10,.02)],[.085,.080,.07],0)
    o=bpy.data.objects.new('driver',b.mesh('driver',[navy,skin,white,gold],True));bpy.context.scene.collection.objects.link(o);o.matrix_world=M;return o

def snowfall(cam,fwd,half,n,mat,seed,exclude=None,r0=1.1,r1=110.,power=1.15,size=(.0022,.0058),wind=(-2.2,1.0,-1.5),shutter=1/250.,asp=.62,clear=None):
    """Falling flakes: small ragged clusters, drawn out a little by wind and shutter."""
    r=rng(seed);w=np.array(wind)*shutter;me=[]
    ic=np.array([(0,0,1),(.894,0,.447),(.276,.851,.447),(-.724,.526,.447),(-.724,-.526,.447),(.276,-.851,.447),(.724,.526,-.447),(-.276,.851,-.447),(-.894,0,-.447),(-.276,-.851,-.447),(.724,-.526,-.447),(0,0,-1)]);fc=np.array([(0,1,2),(0,2,3),(0,3,4),(0,4,5),(0,5,1),(1,6,2),(2,7,3),(3,8,4),(4,9,5),(5,10,1),(2,6,7),(3,7,8),(4,8,9),(5,9,10),(1,10,6),(6,11,7),(7,11,8),(8,11,9),(9,11,10),(10,11,6)])
    for q in range(8):
        V=[];F=[];k=0
        for _ in range(int(r.integers(3,6))):c=r.normal(0,.55,3);v=ic*r.uniform(.45,.85)*r.uniform(.7,1.2,(12,1))+c;V.append(v);F.append(fc+k);k+=12
        V=np.concatenate(V);t=(V@(w/np.linalg.norm(w)))[:,None];V=V+np.sign(t)*(w/.004)*.5*.7 # stretch along the drift, in units of the flake radius
        me.append(raw_mesh(f'flake{q}',V,np.concatenate(F),[mat],True,link=False))
    d=(r0**(power+1)+r.random(n)*(r1**(power+1)-r0**(power+1)))**(1/(power+1));f=np.array(fwd)/np.linalg.norm(fwd);R=np.cross(f,[0,0,1.]);R/=np.linalg.norm(R);U=np.cross(R,f);a=math.tan(half);P=np.array(cam)+d[:,None]*(f+R*r.uniform(-a,a,n)[:,None]+U*(r.uniform(-a,a,n)*asp)[:,None]);k=(P[:,2]>.05)&(exclude(P) if exclude else True);P=P[k]
    sz=r.uniform(*size,len(P))*(1+.6*(d[k]>45))
    if clear: # [u,v,hu,hv,depth]: no flake in front of this part of the picture (-1..1 of the half width), nearer than depth
        q=P-np.array(cam);z=q@f;u=q@R/z/a*1.05;v=q@U/z/a*1.05;m=(abs(u-clear[0])<clear[2])&(abs(v-clear[1])<clear[3])&(z<clear[4]);print('cleared',m.sum());P=P[~m];sz=sz[~m]
    scatter(me,P,sz,np.zeros(len(P)),'flake')
