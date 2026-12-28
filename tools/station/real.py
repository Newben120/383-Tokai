"""Used surfaces: grime in the corners, worn paint, old asphalt, real ballast, dusty glass, a lit commuter saloon."""
import os,sys
sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in('../rain','../snow')]
from env import *
import rain_env as RE
def bsdf(t):return next((q for q in t.nodes if q.type=='BSDF_PRINCIPLED'),None)
def mixc(N,L,f,A,B,mode='MIX'):
    m=N('ShaderNodeMix');m.data_type='RGBA';m.blend_type=mode;m.clamp_factor=True
    for k,v in((0,f),(6,A),(7,B)):
        if hasattr(v,'node'):L(v,m.inputs[k])
        else:m.inputs[k].default_value=v if k==0 else (*v,1)
    return m.outputs[2]
def pos(N,L,scale=None):
    g=N('ShaderNodeNewGeometry').outputs['Position']
    if scale is None:return g
    m=N('ShaderNodeMapping');m.inputs['Scale'].default_value=scale;L(g,m.inputs[0]);return m.outputs[0]
def noise(N,L,v,scale,detail=5,rough=.6,dist=0.):
    n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail;n.inputs['Roughness'].default_value=rough;n.inputs['Distortion'].default_value=dist;L(v,n.inputs['Vector']);return n.outputs[0]
def voro(N,L,v,scale,feature='F1',out='Distance'):
    n=N('ShaderNodeTexVoronoi');n.feature=feature;n.inputs['Scale'].default_value=scale;L(v,n.inputs['Vector']);return n.outputs[out]
def ao(N,L,d,samples=4):
    a=N('ShaderNodeAmbientOcclusion');a.samples=samples;a.inputs['Distance'].default_value=d;return a.outputs['AO']
def base_of(b,k='Base Color'):
    i=b.inputs[k]
    if i.links:return i.links[0].from_socket
    return tuple(i.default_value)[:3] if k=='Base Color' else i.default_value
def zed(N,L):s=N('ShaderNodeSeparateXYZ');L(pos(N,L),s.inputs[0]);return s.outputs
def bump(N,L,b,h,dist,normal=None,strength=1.):
    p=N('ShaderNodeBump');p.inputs['Distance'].default_value=dist;p.inputs['Strength'].default_value=strength;L(h,p.inputs['Height'])
    if normal is not None:L(normal,p.inputs['Normal'])
    L(p.outputs[0],b.inputs['Normal'])
def weather(m,grime=.5,streak=.12,coat=0.,low=(.35,1.5),dirt=(.085,.068,.050),crev=.045):
    """Service grime on the train: seams, rain runs, brake dust low down, uneven gloss."""
    if not m.node_tree:return
    t,N,L=nodes(m);b=bsdf(t)
    if not b:return
    M=lambda op,x,y=None,z=None,c=False:math_(N,L,op,x,y,z,c)
    n1=noise(N,L,pos(N,L),1.9,9,.68);run=noise(N,L,pos(N,L,(24,24,.8)),1.,6,.62);z=zed(N,L)[2]
    f=M('MULTIPLY',ramp(N,L,ao(N,L,crev),.40,.97,1.,0.),.80*grime)
    f=M('ADD',f,M('MULTIPLY',M('MULTIPLY',ramp(N,L,z,*low,1.,0.),ramp(N,L,n1,.30,.70,.35,1.)),.42*grime))
    f=M('ADD',f,M('MULTIPLY',M('MULTIPLY',ramp(N,L,run,.50,.74),ramp(N,L,n1,.36,.64)),streak));f=M('ADD',f,M('MULTIPLY',ramp(N,L,n1,.35,.75),.05),None,True)
    L(mixc(N,L,f,base_of(b),dirt),b.inputs['Base Color'])
    r=base_of(b,'Roughness');s=noise(N,L,pos(N,L,(1,1,.55)),7.,7,.66);r=M('ADD',M('MULTIPLY_ADD',s,.20,-.10),r);r=M('MULTIPLY_ADD',f,.45,r);L(M('MAXIMUM',r,.05),b.inputs['Roughness'])
    if coat:b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat IOR'].default_value=1.48;L(ramp(N,L,s,.35,.7,.035,.16),b.inputs['Coat Roughness'])
    if not b.inputs['Normal'].links:bump(N,L,b,noise(N,L,pos(N,L),5.5,3,.5),.0011)
def dusty(m,amount=1.):
    """A film of road dust on the glass, wiped clean in places."""
    t,N,L=nodes(m);o=out_of(t);s=o.inputs[0].links[0].from_socket;mx=N('ShaderNodeMixShader');d=N('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(.52,.49,.44,1);v=pos(N,L)
    f=math_(N,L,'MULTIPLY',ramp(N,L,noise(N,L,v,3.2,9,.72,.6),.38,.78,.004,.050),amount);f=math_(N,L,'ADD',f,math_(N,L,'MULTIPLY',ramp(N,L,noise(N,L,pos(N,L,(70,70,7)),1.,4,.6),.62,.80),.018*amount));f=math_(N,L,'ADD',f,math_(N,L,'MULTIPLY',ramp(N,L,ao(N,L,.05),.55,1.,1.,0.),.05*amount))
    L(f,mx.inputs[0]);L(s,mx.inputs[1]);L(d.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0])
def ironwork(name,col,rust=.5,rough=.42,edge=.006,thick=.0012):
    """Steel painted many times over: rounded arrises, chips to primer and rust, soot in the angles."""
    m=pbr(name,col,rough,0,.45);t,N,L=nodes(m);b=bsdf(t);M=lambda op,x,y=None,z=None,c=False:math_(N,L,op,x,y,z,c)
    bv=N('ShaderNodeBevel');bv.samples=4;bv.inputs['Radius'].default_value=edge;g=N('ShaderNodeNewGeometry');dt=N('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';L(bv.outputs[0],dt.inputs[0]);L(g.outputs['Normal'],dt.inputs[1])
    ed=ramp(N,L,dt.outputs['Value'],.80,.995,1.,0.);v=pos(N,L);big=noise(N,L,v,1.3,9,.7);mid=noise(N,L,v,14.,7,.7);run=noise(N,L,pos(N,L,(20,20,.7)),1.,7,.66);cr=ramp(N,L,ao(N,L,.07),.35,.95,1.,0.)
    c=mixc(N,L,ramp(N,L,big,.30,.70),[q*1.06 for q in col],[col[0]*.80,col[1]*.76,col[2]*.66])
    c=mixc(N,L,M('MULTIPLY',ramp(N,L,run,.52,.74),.38),c,(.12,.095,.065));c=mixc(N,L,M('MULTIPLY',cr,.62),c,(.055,.047,.037))
    chip=M('ADD',M('MULTIPLY',ed,ramp(N,L,mid,.50,.60)),M('MULTIPLY',ramp(N,L,mid,.70,.725),ramp(N,L,big,.45,.60)),None,True);chip=M('MULTIPLY',chip,min(1.,rust*1.6))
    c=mixc(N,L,chip,c,mixc(N,L,ramp(N,L,noise(N,L,v,60.,4),.35,.65),(.085,.034,.016),(.17,.070,.028)))
    halo=M('MULTIPLY',M('MULTIPLY',ramp(N,L,mid,.56,.70),ramp(N,L,run,.44,.62)),rust*.40);c=mixc(N,L,halo,c,(.21,.105,.045));L(c,b.inputs['Base Color'])
    L(M('MULTIPLY_ADD',chip,.35,M('MULTIPLY_ADD',big,.22,rough-.11)),b.inputs['Roughness'])
    h=M('ADD',noise(N,L,v,26.,4,.55),M('MULTIPLY',chip,-.9));bump(N,L,b,h,thick,bv.outputs[0]);return m
def sheeting(name,col):
    m=ironwork(name,col,.55,.55,.002);t,N,L=nodes(m);b=bsdf(t);s=zed(N,L)
    w=math_(N,L,'SINE',math_(N,L,'MULTIPLY',s[0],2*math.pi/.105));sm_=math_(N,L,'PINGPONG',s[0],.455);seam=ramp(N,L,sm_,0.,.010,1.,0.);src=base_of(b);L(mixc(N,L,math_(N,L,'MULTIPLY',seam,.8),src,(.03,.026,.022)),b.inputs['Base Color'])
    old=b.inputs['Normal'].links[0].from_node;p=N('ShaderNodeBump');p.inputs['Distance'].default_value=.009;L(w,p.inputs['Height']);L(p.outputs[0],old.inputs['Normal']);return m
def asphalt():
    m=pbr('platform',(.1,.1,.1),.5,0,.5);t,N,L=nodes(m);b=bsdf(t);v=pos(N,L);M=lambda op,x,y=None,z=None,c=False:math_(N,L,op,x,y,z,c)
    big=noise(N,L,v,.75,9,.66);patch=noise(N,L,v,2.6,8,.7,.4);agg=voro(N,L,v,165.,out='Color');sp=N('ShaderNodeSeparateColor');L(agg,sp.inputs[0]);cell=voro(N,L,v,165.)
    c=mixc(N,L,ramp(N,L,big,.32,.68),(.060,.058,.055),(.128,.123,.114));c=mixc(N,L,ramp(N,L,sp.outputs[0],.70,1.,0.,.55),c,(.24,.225,.20));c=mixc(N,L,ramp(N,L,sp.outputs[1],.72,1.,0.,.6),c,(.022,.021,.021))
    # cracks, old spills, trodden gum
    wv=N('ShaderNodeVectorMath');wv.operation='ADD';nn=N('ShaderNodeTexNoise');nn.inputs['Scale'].default_value=3.2;nn.inputs['Detail'].default_value=7;L(v,nn.inputs['Vector']);sc=N('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs['Scale'].default_value=.55;L(nn.outputs[1],sc.inputs[0]);L(v,wv.inputs[0]);L(sc.outputs[0],wv.inputs[1])
    ck=M('MULTIPLY',ramp(N,L,voro(N,L,wv.outputs[0],.62,'DISTANCE_TO_EDGE'),0.,.0055,1.,0.),ramp(N,L,patch,.46,.56));c=mixc(N,L,M('MULTIPLY',ck,.85),c,(.012,.011,.010))
    c=mixc(N,L,M('MULTIPLY',ramp(N,L,patch,.60,.68),.50),c,(.032,.029,.026));gum=ramp(N,L,voro(N,L,v,2.3),.028,.040,1.,0.);c=mixc(N,L,M('MULTIPLY',gum,.75),c,(.035,.033,.031));gum2=ramp(N,L,voro(N,L,pos(N,L,(1.7,1.7,1.7)),2.1),.026,.036,1.,0.);c=mixc(N,L,M('MULTIPLY',gum2,.5),c,(.23,.22,.20));L(c,b.inputs['Base Color'])
    damp=ramp(N,L,noise(N,L,v,.55,6,.62,.3),.42,.60);r=M('MULTIPLY_ADD',damp,-.21,.52);r=M('MULTIPLY_ADD',patch,-.10,r);L(M('ADD',r,M('MULTIPLY',sp.outputs[2],.06)),b.inputs['Roughness'])
    bump(N,L,b,M('ADD',M('MULTIPLY',cell,-.55),M('ADD',M('MULTIPLY',ck,-1.6),M('MULTIPLY',patch,.7))),.0019);return m
def coping(edge):
    m=pbr('coping',(.34,.325,.30),.3,0,.5);t,N,L=nodes(m);b=bsdf(t);v=pos(N,L);M=lambda op,x,y=None,z=None,c=False:math_(N,L,op,x,y,z,c);s=zed(N,L)
    wn=N('ShaderNodeTexWhiteNoise');wn.noise_dimensions='1D';L(M('FLOOR',M('DIVIDE',M('ADD',s[0],96.),.6)),wn.inputs['W']);big=noise(N,L,v,1.6,9,.68);fine=noise(N,L,v,48.,5,.7);grit=voro(N,L,v,260.,out='Color');sp=N('ShaderNodeSeparateColor');L(grit,sp.inputs[0])
    c=mixc(N,L,ramp(N,L,big,.30,.70),(.36,.340,.305),(.205,.190,.165));c=mixc(N,L,M('MULTIPLY',wn.outputs['Value'],.34),c,(.16,.148,.130));c=mixc(N,L,ramp(N,L,sp.outputs[0],.74,1.,0.,.45),c,(.09,.085,.078));c=mixc(N,L,ramp(N,L,fine,.56,.76,0.,.42),c,(.10,.090,.075))
    c=mixc(N,L,M('MULTIPLY',ramp(N,L,ao(N,L,.018),.55,.98,1.,0.),.80),c,(.035,.030,.025));c=mixc(N,L,M('MULTIPLY',ramp(N,L,M('ABSOLUTE',M('SUBTRACT',s[1],edge)),.0,.10,1.,0.),.38),c,(.10,.062,.038));L(c,b.inputs['Base Color'])
    r=M('MULTIPLY_ADD',big,.30,.055);L(M('ADD',r,M('MULTIPLY',fine,.10)),b.inputs['Roughness']);bump(N,L,b,M('ADD',M('MULTIPLY',fine,.8),M('MULTIPLY',sp.outputs[1],.25)),.0010);return m
def tactile():
    m=pbr('tactile',(.46,.36,.13),.45,0,.45);t,N,L=nodes(m);b=bsdf(t);v=pos(N,L);M=lambda op,x,y=None,z=None,c=False:math_(N,L,op,x,y,z,c);s=zed(N,L)
    wn=N('ShaderNodeTexWhiteNoise');wn.noise_dimensions='1D';L(M('FLOOR',M('DIVIDE',M('ADD',s[0],78.15),.3)),wn.inputs['W']);big=noise(N,L,v,2.2,8,.7);fine=noise(N,L,v,38.,6,.72)
    c=mixc(N,L,wn.outputs['Value'],(.50,.355,.085),(.40,.300,.105));c=mixc(N,L,ramp(N,L,big,.40,.72,0.,.55),c,(.17,.135,.080));c=mixc(N,L,ramp(N,L,fine,.52,.68,0.,.62),c,(.13,.112,.080));c=mixc(N,L,M('MULTIPLY',ramp(N,L,ao(N,L,.022),.55,.97,1.,0.),.85),c,(.040,.034,.025));L(c,b.inputs['Base Color']);L(M('MULTIPLY_ADD',fine,.30,.24),b.inputs['Roughness']);bump(N,L,b,fine,.0010);return m
def lamp_core(m,cy,cz,S,shift):
    """Tail lamp: hot in the middle, broken by the ribs of the lens."""
    t,N,L=nodes(m);e=next(q for q in t.nodes if q.type=='EMISSION');s=zed(N,L);M=lambda op,x,y=None,z=None:math_(N,L,op,x,y,z)
    y=M('SUBTRACT',M('ABSOLUTE',M('SUBTRACT',s[1],shift)),cy);z=M('SUBTRACT',s[2],cz);r2=M('ADD',M('MULTIPLY',y,y),M('MULTIPLY',z,z));hot=M('EXPONENT',M('MULTIPLY',r2,-1/.034**2));rib=M('MULTIPLY',M('ADD',M('SINE',M('MULTIPLY',y,2*math.pi/.0085)),1.35),M('ADD',M('SINE',M('MULTIPLY',z,2*math.pi/.0085)),1.35));L(M('MULTIPLY',M('MULTIPLY_ADD',hot,1.9,.30),M('MULTIPLY',rib,.55*S)),e.inputs['Strength'])
class Line(RE.Track):
    def __init__(t,yc):super().__init__();t.yc=yc
    def fwd(t,s,y):return np.asarray(s,float),np.asarray(y,float)+t.yc
class Bed:
    def __init__(g,z=-.205,fall=.10):g.v,g.fall=z,fall
    def prof(g,s,y):return np.full(np.broadcast(s,y).shape,g.v)-g.fall*sm(1.55,2.3,np.abs(y))
def track(yc,x0,x1,near,seed):
    rust=ironwork('rail web',(.075,.040,.024),0.,.62,.002);top=pbr('rail head',(.52,.52,.53),.20,1.);cn=pbr('sleeper',(.19,.175,.155),.85);weather(cn,.9,.3,0,(-1,0));clip=pbr('clip',(.06,.040,.028),.6,.4);RE.PH[0]=x0
    RE.permanent_way(Line(yc),x0,x1,rust,top,cn,clip,near);st=[]
    for i,c in enumerate(((.105,.078,.056),(.070,.050,.036),(.135,.112,.088),(.055,.043,.034))):q=pbr(f'stone {seed}{i}',c,.82);t,N,L=nodes(q);b=bsdf(t);L(mixc(N,L,ramp(N,L,noise(N,L,pos(N,L),22.,5,.7),.35,.7),c,[k*.45 for k in c]),b.inputs['Base Color']);st.append(q)
    global STONE;STONE=st;return RE.stones(Line(yc),Bed(),near[0],near[1],st,seed,620.)
def cess(yc,x0,x1,seed):RE.PH[0]=x0+.1*seed;return RE.stones(Line(yc),Bed(-.300,0.),x0,x1,STONE,seed,420.)
def ring(b,x0,x1,z0,z1,y,w,rad,m,out=.010,n=7):
    """Rounded window frame, standing proud of the wall."""
    def rr(a0,a1,c0,c1,r):
        P=[]
        for cx,cz,t in((a1-r,c1-r,0),(a0+r,c1-r,1),(a0+r,c0+r,2),(a1-r,c0+r,3)):P+=[(cx+r*math.cos((t+k/(n-1))*math.pi/2),cz+r*math.sin((t+k/(n-1))*math.pi/2)) for k in range(n)]
        return np.array(P)
    I=rr(x0,x1,z0,z1,rad);O=rr(x0-w,x1+w,z0-w,z1+w,rad+w);k=len(I);lay=lambda Q,yy:np.stack([Q[:,0],np.full(k,yy),Q[:,1]],1)
    V=np.concatenate([lay(O,y),lay(O,y-out),lay(I,y-out),lay(I,y+.035)]);b.add(V,np.array([(r*k+j,r*k+(j+1)%k,(r+1)*k+(j+1)%k,(r+1)*k+j) for r in range(3) for j in range(k)]),m)
def car211(door,yc=6.5,x0=-66.,x1=-45.):
    """JR Central 211-5000 seen across the tracks: 2.95 m wide, 1300 mm doors, 1090 mm drop windows between 490 mm pocket windows."""
    y=yc-1.475;Z0,Z1,W0,W1=1.00,3.32,1.97,2.87;b=Bag();G=Bag()
    st=pbr('211 stainless',(.56,.555,.54),.34,.80);weather(st,.85,.34,0,(.9,1.8));leaf=pbr('211 door',(.50,.495,.48),.30,.85);weather(leaf,.8,.30,0,(1.1,1.9));fr=pbr('211 sash',(.74,.74,.72),.22,.9);weather(fr,.7,.2,0,(1.9,2.1))
    og=pbr('shonan orange',(.86,.27,.035),.38);weather(og,.6,.25,.2,(1,1.8));gn=pbr('shonan green',(.012,.17,.085),.38);weather(gn,.6,.25,.2,(1,1.8));bk=pbr('211 rubber',(.018,.018,.018),.6);wall=pbr('211 wall',(.62,.59,.50),.42);moq=pbr('211 moquette',(.30,.055,.050),.95);ch=pbr('211 pole',(.75,.75,.75),.18,1.);sr=pbr('211 strap',(.72,.70,.64),.4);fl=pbr('211 floor',(.24,.17,.10),.45);roof=pbr('211 roof',(.15,.147,.138),.8);weather(roof,1.,.5,0,(3,3.4));under=pbr('211 underframe',(.050,.043,.037),.8)
    lite=pbr('211 lamp',(0,0,0),.5);q=bsdf(lite.node_tree);q.inputs['Emission Color'].default_value=(.95,1.,.90,1);q.inputs['Emission Strength'].default_value=9.;side=pbr('side lamp',(0,0,0),.5);q=bsdf(side.node_tree);q.inputs['Emission Color'].default_value=(1.,.97,.88,1);q.inputs['Emission Strength'].default_value=5.
    pane=pbr('211 glass',(0,0,0));glass(pane,(.50,.54,.52),.015);dusty(pane,1.);MS=[st,leaf,fr,og,gn,bk,wall,moq,ch,sr,fl,roof,under,lite,side]
    P=5.88;D=[door+k*P for k in(-2,-1,0,1)];win=[]
    for c in D:win+=[(c+.82,c+1.31),(c+1.67,c+2.76),(c+3.12,c+4.21),(c+4.57,c+5.06)]
    ops=sorted([(a,q,'w') for a,q in win]+[(c-.65,c+.65,'d') for c in D]);x=x0
    def panel(a,q,z0,z1):
        if q-a>.004 and z1-z0>.004:box(b,((a+q)/2,y+.025,(z0+z1)/2),(q-a,.05,z1-z0),0)
    for a,q,k in ops:
        if q<x0 or a>x1:continue
        panel(x,a,Z0,Z1);x=q
        if k=='w':
            panel(a,q,Z0,W0);panel(a,q,W1,Z1);ring(b,a+.012,q-.012,W0+.012,W1-.012,y,.034,.085,2);ring(b,a+.040,q-.040,W0+.040,W1-.040,y+.012,.030,.070,5,.002)
            if q-a>.8:box(b,((a+q)/2,y+.030,W1-.255),(q-a-.05,.022,.030),2)
            V=np.array([(a,y+.032,W0),(q,y+.032,W0),(q,y+.032,W1),(a,y+.032,W1)]);G.add(V,np.array([(0,1,2,3)]),0)
        else:
            panel(a,q,3.06,Z1);box(b,((a+q)/2,y+.02,3.045),(q-a,.075,.03),5);c=(a+q)/2
            for sg in(-1,1):
                p0,p1=(c-.645,c-.006) if sg<0 else (c+.006,c+.645);w0,w1=(p0+.10,p1-.10)
                for u0,u1,v0,v1 in((p0,p1,1.12,1.93),(p0,p1,2.84,3.03),(p0,w0,1.93,2.84),(w1,p1,1.93,2.84)):box(b,((u0+u1)/2,y+.075,(v0+v1)/2),(u1-u0,.035,v1-v0),1)
                ring(b,w0+.01,w1-.01,1.94,2.83,y+.058,.026,.075,5,.006);V=np.array([(w0,y+.078,1.93),(w1,y+.078,1.93),(w1,y+.078,2.84),(w0,y+.078,2.84)]);G.add(V,np.array([(0,1,2,3)]),0)
            box(b,(c,y+.066,2.08),(.022,.03,1.92),5);box(b,(c,y-.004,1.105),(1.34,.06,.03),2)
            for sg in(-1,1):box(b,(c+sg*.668,y-.004,2.06),(.024,.02,1.96),2)
    panel(x,x1,Z0,Z1)
    edges=[x0]+[v for c in D for v in(c-.69,c+.69)]+[x1]
    for a,q in zip(edges[::2],edges[1::2]):
        a,q=max(a,x0),min(q,x1)
        if q<=a:continue
        for z0,z1,m in((1.63,1.86,3),(1.49,1.605,4)):box(b,((a+q)/2,y-.0012,(z0+z1)/2),(q-a,.004,z1-z0),m)
        for z in(1.08,1.17,1.26,1.35,1.44):box(b,((a+q)/2,y-.003,z),(q-a,.008,.014),0)
    box(b,((x0+x1)/2,y-.0012,3.175),(x1-x0,.004,.155),3);box(b,((x0+x1)/2,y-.012,3.325),(x1-x0,.05,.03),0)
    a=np.linspace(0,math.pi,29);sec=np.stack([yc-1.475*np.sign(np.cos(a))*np.abs(np.cos(a))**.75,3.32+.35*np.sin(a)**.8],1);V=np.concatenate([np.stack([np.full(29,q),sec[:,0],sec[:,1]],1) for q in(x0,x1)]);b.add(V,np.array([(i,i+1,i+30,i+29) for i in range(28)]),11)
    box(b,(door-.17,y-.012,3.02),(.045,.030,.105),14)
    # saloon: longseats, pipe racks, round straps, two rows of tubes
    xm,LX=(x0+x1)/2,x1-x0;box(b,(xm,yc,1.15),(LX,2.8,.05),10);box(b,(xm,yc+1.43,2.2),(LX,.05,2.2),6);box(b,(xm,yc,3.27),(LX,2.8,.04),6)
    for c in D:
        sa,sb=c+.82,c+P-.82
        for sg in(-1,1):
            yy=yc+sg*1.30;box(b,((sa+sb)/2,yy,1.86),(sb-sa,.13,.52),7);box(b,((sa+sb)/2,yc+sg*1.08,1.58),(sb-sa,.48,.12),7)
            for xx in(sa-.02,sb+.02):b.add(*tube([(xx,yc+sg*.86,1.2),(xx,yc+sg*.86,3.24)],[.016,.016],10),8);box(b,(xx,yc+sg*1.12,1.72),(.035,.52,.66),6)
            for k in range(4):b.add(*tube([(sa,yc+sg*(1.36-.08*k),2.93),(sb,yc+sg*(1.36-.08*k),2.93)],[.008,.008],6),8)
            b.add(*tube([(sa,yc+sg*.90,2.96),(sb,yc+sg*.90,2.96)],[.015,.015],8),8)
            for zx in np.arange(sa+.15,sb,.34):b.add(*tube([(zx,yc+sg*.90,2.96),(zx,yc+sg*.90,2.80)],[.010,.010],6),9);k=np.linspace(0,2*math.pi,15);b.add(*tube([(zx+.052*math.cos(v),yc+sg*.90,2.748+.052*math.sin(v)) for v in k],np.full(15,.0085),6),9)
        for a_,q_ in win[4*D.index(c):4*D.index(c)+4]:ring(b,a_,q_,W0,W1,yc+1.40,.04,.08,5,.004);box(b,((a_+q_)/2,yc+1.402,2.42),(q_-a_,.004,.88),5)
    for x in np.arange(x0+.8,x1,1.35):
        for sg in(-1,1):box(b,(x,yc+sg*.62,3.235),(1.19,.05,.030),13)
    for x,w in((-63.,2.),(-60.3,1.5),(-57.9,1.7),(-55.5,1.9),(-52.8,2.2),(-49.8,2.)):box(b,(x,y+.42,.62),(w,.6,.56),12)
    box(b,(xm,y+.6,.95),(LX,1.1,.10),12);RE.add('211',b,MS);RE.add('211 panes',G,[pane])
