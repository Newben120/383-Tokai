"""A street beside the line: blocks of flats, offices, shops, wires, traffic in the wet."""
import os,sys
sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),'../station')]
from real import *
Z3=np.array([0,0,1.])
def lamp(name,col,s):
    m=bpy.data.materials.new(name);t,N,L=nodes(m);t.nodes.clear();e=N('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=s;o=N('ShaderNodeOutputMaterial');L(e.outputs[0],o.inputs[0]);return m
def wet(m,rough=.16,dark=.62):
    """Rain running over a surface: darker, glossier, never quite even."""
    t,N,L=nodes(m);b=bsdf(t);M=lambda op,x,y=None,z=None,c=False:math_(N,L,op,x,y,z,c);k=noise(N,L,pos(N,L,(1.,1.,.4)),.9,6,.6);c=base_of(b);L(mixc(N,L,ramp(N,L,k,.35,.65,.75,1.),c,[dark*.9,dark*.97,dark],'MULTIPLY'),b.inputs['Base Color']);L(M('MULTIPLY_ADD',k,rough*1.6,rough*.3),b.inputs['Roughness']);b.inputs['Specular IOR Level'].default_value=.55;return m
def tiles(name,col,joint=(.10,.10,.10),size=(.235,.068),var=.10):
    """Faced with small glazed tiles, as Japanese flats are; rain stains below the sills."""
    m=pbr(name,col,.35,0,.5);t,N,L=nodes(m);b=bsdf(t);M=lambda op,x,y=None,z=None,c=False:math_(N,L,op,x,y,z,c);s=zed(N,L);u=M('ADD',s[0],s[1]);cb=N('ShaderNodeCombineXYZ');L(u,cb.inputs[0]);L(s[2],cb.inputs[1]);br=N('ShaderNodeTexBrick');br.inputs['Scale'].default_value=1.;br.inputs['Brick Width'].default_value=size[0];br.inputs['Row Height'].default_value=size[1];br.inputs['Mortar Size'].default_value=.004;br.inputs['Color1'].default_value=(*[c*(1-var) for c in col],1);br.inputs['Color2'].default_value=(*[min(1,c*(1+var)) for c in col],1);br.inputs['Mortar'].default_value=(*joint,1);L(cb.outputs[0],br.inputs['Vector'])
    run=noise(N,L,pos(N,L,(3.,3.,.10)),1.,6,.6);c=mixc(N,L,M('MULTIPLY',ramp(N,L,run,.45,.75),.45),br.outputs[0],(.06,.055,.048));L(c,b.inputs['Base Color']);return wet(m,.22,.70)
def plaster(name,col):
    m=pbr(name,col,.6);t,N,L=nodes(m);b=bsdf(t);run=noise(N,L,pos(N,L,(2.2,2.2,.09)),1.,7,.64);L(mixc(N,L,math_(N,L,'MULTIPLY',ramp(N,L,run,.42,.72),.60),col,[c*.35 for c in col]),b.inputs['Base Color']);return wet(m,.34,.72)
def road():
    """Asphalt under running water: puddles in the ruts, rings where the drops land."""
    m=pbr('road',(.05,.05,.05),.2,0,.5);t,N,L=nodes(m);b=bsdf(t);v=pos(N,L);M=lambda op,x,y=None,z=None,c=False:math_(N,L,op,x,y,z,c);big=noise(N,L,pos(N,L,(.12,.9,1.)),1.,7,.62);ag=voro(N,L,v,120.,out='Color');sp=N('ShaderNodeSeparateColor');L(ag,sp.inputs[0])
    c=mixc(N,L,ramp(N,L,noise(N,L,v,.5,8,.65),.35,.65),(.020,.021,.023),(.040,.040,.041));c=mixc(N,L,ramp(N,L,sp.outputs[0],.75,1.,0.,.4),c,(.075,.073,.070));L(c,b.inputs['Base Color']);w=ramp(N,L,big,.40,.56);L(M('MULTIPLY_ADD',w,-.20,.225),b.inputs['Roughness'])
    d=voro(N,L,v,6.5);ring=M('MULTIPLY',M('SINE',M('MULTIPLY',d,60.)),M('EXPONENT',M('MULTIPLY',d,-8.)));bump(N,L,b,M('ADD',M('MULTIPLY',M('SUBTRACT',1.,w),noise(N,L,v,70.,3)),M('MULTIPLY',ring,.55)),.0035);return m
def mesh_wire(name='mesh',col=(.20,.23,.22),pitch=.056,wire=.075):
    """Diamond netting as see-through paint: always there, never a million wires."""
    m=pbr(name,col,.35,.6);t,N,L=nodes(m);o=out_of(t);old=o.inputs[0].links[0].from_socket;s=zed(N,L);M=lambda op,x,y=None:math_(N,L,op,x,y);r=[]
    for k in(1.,-1.):q=M('FRACT',M('DIVIDE',M('ADD',s[0],M('MULTIPLY',s[2],k)),pitch));r.append(M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',q,.5)),wire))
    mx=N('ShaderNodeMixShader');tr=N('ShaderNodeBsdfTransparent');L(M('MAXIMUM',r[0],r[1]),mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(old,mx.inputs[2]);L(mx.outputs[0],o.inputs[0]);return m
def cells(b,P0,U,Nn,cw,fh,nb,nf,win,wall,frame,glassm,pick,depth=.14,mull=1,sill=True):
    """nb x nf bays of wall, each with one recessed window. win: share of the cell (u0,u1,v0,v1). pick(i,j): material of the pane."""
    if nb<1 or nf<1:return
    P0,U,Nn=[np.asarray(q,float) for q in(P0,U,Nn)];u0,u1,v0,v1=win[0]*cw,win[1]*cw,win[2]*fh,win[3]*fh;T=[];Q=[];Mt=[];n=0
    def quad(p,m):
        nonlocal n
        T.extend(p);Q.append((n,n+1,n+2,n+3));Mt.append(m);n+=4
    quad([(0,0,0),(cw,0,0),(cw,v0,0),(0,v0,0)],wall);quad([(0,v1,0),(cw,v1,0),(cw,fh,0),(0,fh,0)],wall);quad([(0,v0,0),(u0,v0,0),(u0,v1,0),(0,v1,0)],wall);quad([(u1,v0,0),(cw,v0,0),(cw,v1,0),(u1,v1,0)],wall)
    d=-depth;quad([(u0,v0,0),(u1,v0,0),(u1,v0,d),(u0,v0,d)],frame);quad([(u0,v1,0),(u1,v1,0),(u1,v1,d),(u0,v1,d)],wall);quad([(u0,v0,0),(u0,v1,0),(u0,v1,d),(u0,v0,d)],wall);quad([(u1,v0,0),(u1,v1,0),(u1,v1,d),(u1,v0,d)],wall)
    e=.045;f=d+.04
    for a,c,p,q in [(u0,u1,v0,v0+e),(u0,u1,v1-e,v1),(u0,u0+e,v0,v1),(u1-e,u1,v0,v1)]+[(u0+(u1-u0)*k/(mull+1)-e/2,u0+(u1-u0)*k/(mull+1)+e/2,v0,v1) for k in range(1,mull+1)]:quad([(a,p,f),(c,p,f),(c,q,f),(a,q,f)],frame)
    if sill:quad([(u0-.05,v0,.07),(u1+.05,v0,.07),(u1+.05,v0-.05,.07),(u0-.05,v0-.05,.07)],frame);quad([(u0-.05,v0,0),(u1+.05,v0,0),(u1+.05,v0,.07),(u0-.05,v0,.07)],frame)
    ng=n;quad([(u0,v0,d),(u1,v0,d),(u1,v1,d),(u0,v1,d)],-1);T=np.array(T,float);W=T[:,:1]*U+T[:,1:2]*Z3+T[:,2:3]*Nn
    i,j=[q.ravel() for q in np.meshgrid(np.arange(nb),np.arange(nf),indexing='ij')];O=P0+(i*cw)[:,None]*U+(j*fh)[:,None]*Z3;V=(O[:,None]+W[None]).reshape(-1,3);q=(np.arange(len(i))[:,None,None]*n+np.array(Q)[None]).reshape(-1,4);m=np.tile(np.array(Mt),(len(i),1));m[:,-1]=[glassm[pick(a,c)] for a,c in zip(i,j)];b.add(V,q,m.ravel())
class Town:
    """All the blocks share one set of materials. Local frames: x along the line, y away from it."""
    def __init__(t,seed,lit=.45,power=1.):
        t.r=rng(seed);t.lit=lit;r=t.r;W=[tiles('tile cream',(.52,.46,.36)),tiles('tile brown',(.20,.105,.066)),tiles('tile white',(.62,.62,.59)),tiles('tile grey',(.27,.28,.29)),plaster('plaster beige',(.50,.45,.37)),plaster('plaster grey',(.36,.36,.35)),plaster('plaster white',(.60,.59,.56)),plaster('plaster blue',(.27,.32,.37))];t.nw=len(W)
        t.M=W+[pbr('sash',(.10,.10,.105),.35,.6),pbr('sash light',(.45,.46,.47),.35,.7),plaster('slab',(.40,.40,.385)),pbr('pane dark',(.018,.022,.027),.05,0,.7),pbr('pane curtain',(.23,.225,.21),.10,0,.6),lamp('pane warm',(1.,.70,.38),.95*power),lamp('pane white',(.86,.96,1.),.95*power),lamp('pane dim',(1.,.66,.36),.28*power),lamp('shop',(.92,.97,1.),2.6*power),wet(pbr('roof slate',(.055,.058,.064),.4)),wet(pbr('roof brown',(.085,.050,.036),.4)),pbr('unit',(.55,.55,.53),.4),wet(pbr('iron',(.12,.125,.13),.4,.4)),lamp('stair light',(.90,1.,.93),5.*power),mesh_wire('railing',(.32,.33,.34),.11,.10)]
        t.ix={m.name:i for i,m in enumerate(t.M)};t.b=Bag();t.signs=[]
    def pane(t,p):
        k=t.r.random();ix=t.ix
        if k<p*.50:return ix['pane warm']
        if k<p*.70:return ix['pane white']
        if k<p:return ix['pane dim']
        return ix['pane dark'] if t.r.random()<.55 else ix['pane curtain']
    def block(t,x0,x1,y0,sg,D,nf,kind,z0=-1.05,wall=None):
        """x0<x1 along the line; the street front stands at y0 and faces the line; sg=+1: right of the line (+y)."""
        r,b,ix=t.r,t.b,t.ix;w=int(r.integers(0,t.nw)) if wall is None else wall;L_=x1-x0;fh={'flats':2.9,'office':3.7,'shop':3.3}[kind];g=.45 if kind=='flats' else .2;H=nf*fh+g;y1=y0+sg*D;ya,yb=min(y0,y1),max(y0,y1);slab,dark,light=ix['slab'],ix['sash'],ix['sash light'];p=t.lit*{'flats':.75,'office':.9,'shop':.7}[kind]
        G=list(range(len(t.M)));pick=lambda pp:(lambda i,j:t.pane(pp));Nf=(0,-sg,0);Pf=lambda z:(x0,y0,z0+z) # street front
        box(b,((x0+x1)/2,(ya+yb)/2,z0+g/2-.2),(L_,D,g+.4),slab);inn=.22
        box(b,((x0+x1)/2,(ya+yb)/2,z0+g+(H-g)/2),(L_-2*inn,D-2*inn,H-g-.02),ix['iron'])
        if kind=='flats':
            nb=max(2,round(L_/5.6));cw=L_/nb;cells(b,Pf(g),(1,0,0),Nf,cw,fh,nb,nf,(.10,.90,.02,.76),w,light,G,pick(p),.10,3,False);yo=y0-sg*1.35
            for j in range(nf):
                z=z0+g+j*fh
                if j or r.random()<.6:
                    box(b,((x0+x1)/2,(y0+yo)/2,z-.07),(L_,1.35,.16),slab)
                    if (j+w)%1==0:box(b,((x0+x1)/2,yo,z+.52),(L_,.10,1.02),w if w%2 else slab);box(b,((x0+x1)/2,yo,z+1.10),(L_,.06,.05),light)
                    for i in range(nb+1):box(b,(x0+i*cw+(.03 if i==0 else -.03 if i==nb else 0),(y0+yo)/2,z+fh/2-.1),(.06,1.25,fh-.18) if i%1==0 else (.06,.1,.1),slab)
                    for i in range(nb):
                        if r.random()<.8:box(b,(x0+(i+.12)*cw,y0-sg*.35,z+.36),(.75,.30,.58),ix['unit'])
            for i in range(0,nb+1,2):b.add(*tube([(x0+i*cw+.2,yo-sg*.07,z0),(x0+i*cw+.2,yo-sg*.07,z0+H)],[.045,.045],8),slab)
        elif kind=='office':
            nb=max(2,round(L_/2.6));on=[r.random()<p for _ in range(nf)];f=lambda i,j:(ix['pane white'] if r.random()<.82 else ix['pane dim']) if on[j] else (ix['pane dark'] if r.random()<.8 else ix['pane curtain']);cells(b,Pf(g),(1,0,0),Nf,L_/nb,fh,nb,nf,(.04,.96,.26,.86),w,dark,G,f,.10,1)
        else:
            nb=max(2,round(L_/3.4));cells(b,Pf(g),(1,0,0),Nf,L_/nb,fh,nb,1,(.03,.97,.02,.80),w,dark,G,lambda i,j:ix['shop'] if r.random()<.75 else ix['iron'],.25,1,False);cells(b,Pf(g+fh),(1,0,0),Nf,L_/nb,fh,nb,nf-1,(.2,.8,.30,.78),w,light,G,pick(p),.12,1);box(b,((x0+x1)/2,y0-sg*.55,z0+g+fh*.86),(L_*.96,1.1,.10),ix['iron']);t.signs.append(((x0+x1)/2,y0-sg*.12,z0+g+fh*1.0,L_*.9,.75,'front',sg))
        nd=max(2,round(D/(4.2 if kind!='office' else 3.))) # gables, the one toward the camera with a stair or a lift lobby
        for x,s in((x1,1),(x0,-1)):
            U=(0,1,0) if s>0 else (0,-1,0);P=(x,ya if s>0 else yb,z0+g);cells(b,P,U,(s,0,0),D/nd,fh,nd,nf,(.30,.70,.32,.74) if kind!='office' else (.06,.94,.28,.86),w,light,G,pick(p*.8),.12,1)
        if kind=='flats' and nf>3 and r.random()<.55: # open steel stair on the gable, lit at each landing
            yy=(ya+yb)/2+sg*D*.18
            for j in range(nf):
                z=z0+g+(j+1)*fh-.12;box(b,(x1+.75,yy,z),(1.4,2.6,.12),slab);box(b,(x1+1.42,yy,z+.55),(.04,2.6,1.0),ix['railing']);box(b,(x1+.72,yy,z-.14),(.10,.5,.05),ix['stair light'])
                R=np.array([[1,0,0],[0,.74,-.67],[0,.67,.74]]) if j%2 else np.array([[1,0,0],[0,.74,.67],[0,-.67,.74]]);box(b,(x1+.75,yy,z-fh/2),(.9,3.6,.10),ix['iron'],R)
            for e in(-1.3,1.3):b.add(*tube([(x1+1.4,yy+e,z0),(x1+1.4,yy+e,z0+H+.9)],[.07,.07],8),ix['iron'])
        yb_=sorted((y0,y0+sg*D));cells(b,(x1,y1,z0+g),(-1,0,0),(0,sg,0),L_/max(2,round(L_/4)),fh,max(2,round(L_/4)),nf,(.3,.7,.3,.75),w,light,G,pick(p),.12,1)
        top=z0+H;box(b,((x0+x1)/2,(ya+yb)/2,top-.03),(L_-.02,D-.02,.10),slab) # roof, parapet, plant
        for c,s in((((x0+x1)/2,ya+.09),(L_,.18)),(((x0+x1)/2,yb-.09),(L_,.18)),((x0+.09,(ya+yb)/2),(.18,D)),((x1-.09,(ya+yb)/2),(.18,D))):box(b,(*c,top+.42),(*s,.95),w);box(b,(*c,top+.92),(s[0]+.06,s[1]+.06,.05),light)
        px,py=x0+L_*r.uniform(.25,.75),(ya+yb)/2+sg*D*r.uniform(-.05,.25);box(b,(px,py,top+1.4),(3.2,3.6,2.8),w)
        if nf>4:b.add(*tube([(px,py,top+2.8),(px,py,top+3.1),(px,py,top+5.0),(px,py,top+5.25),(px,py,top+5.3)],[.9,1.15,1.15,.8,.05],18),ix['unit'])
        for k in range(int(L_/3.5)):box(b,(x0+1.5+k*3.2+r.uniform(-.4,.4),(ya+yb)/2+sg*D*r.uniform(-.38,-.1),top+.6),(1.0,.9,1.25),ix['unit'])
        for k in range(2):
            ax,ay=x0+L_*r.random(),(ya+yb)/2+D*r.uniform(-.4,.4);b.add(*tube([(ax,ay,top),(ax,ay,top+r.uniform(2.6,4.2))],[.022,.018],6),light)
        if kind!='flats' and r.random()<.8:t.signs.append((x1-.2 if r.random()<.5 else x0+1.,y0-sg*.75,z0+fh*2.4,.9,fh*1.7,'blade',sg))
        return top
    def house(t,x0,x1,y0,sg,D,z0=-1.05):
        """Two floors under a pitched roof, close to its neighbours."""
        r,b,ix=t.r,t.b,t.ix;w=int(r.integers(4,t.nw));G=list(range(len(t.M)));L_=x1-x0;fh=2.75;H=2*fh+.4;y1=y0+sg*D;ya,yb=min(y0,y1),max(y0,y1);light=ix['sash light'];p=t.lit
        box(b,((x0+x1)/2,(ya+yb)/2,z0+H/2),(L_-.4,D-.4,H),ix['iron']);pk=lambda i,j:t.pane(p)
        for P,U,Nn,l in(((x0,y0,z0+.4),(1,0,0),(0,-sg,0),L_),((x1,ya,z0+.4),(0,1,0),(1,0,0),D),((x0,yb,z0+.4),(0,-1,0),(-1,0,0),D)):n=max(2,round(l/3.2));cells(b,P,U,Nn,l/n,fh,n,2,(.22,.74,.18,.80),w,light,G,pk,.09,1)
        box(b,((x0+x1)/2,(ya+yb)/2,z0+.2),(L_+.04,D+.04,.5),ix['slab']);e=.55;rf=ix['roof slate'] if r.random()<.65 else ix['roof brown'];ri=D/2*.45;ym=(ya+yb)/2;zt=z0+H
        for s in(-1,1):
            yo=ym+s*(D/2+e);zo=zt-e*.45;V=np.array([(x0-e,yo,zo),(x1+e,yo,zo),(x1+e,ym,zt+ri),(x0-e,ym,zt+ri),(x0-e,yo,zo+.16),(x1+e,yo,zo+.16),(x1+e,ym,zt+ri+.16),(x0-e,ym,zt+ri+.16)]);b.add(V,np.array([(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(3,0,4,7)]),rf);b.add(*tube([(x0-e,yo+s*.06,zo+.02),(x1+e,yo+s*.06,zo+.02)],[.06,.06],8),light)
        for x in(x0,x1):b.add(np.array([(x,ya,zt),(x,yb,zt),(x,ym,zt+ri),(x,ym,zt+ri)]),np.array([(0,1,2,3)]),w)
        b.add(*tube([(x0-e,ym,zt+ri+.17),(x1+e,ym,zt+ri+.17)],[.12,.12],8),rf)
    def tower(t,x,y,wx,wy,H,style,z0=-1.05):
        """Far away in the rain: a grid of windows, mostly awake."""
        r,b,ix=t.r,t.b,t.ix;w=int(r.integers(0,t.nw));fh=3.2 if style else 3.9;nf=int(H/fh);on=[r.random()<(.55 if style else .7) for _ in range(nf)];G=list(range(len(t.M)));pk=(lambda i,j:t.pane(t.lit)) if style else (lambda i,j:(ix['pane white'] if r.random()<.8 else ix['pane dim']) if on[j] else ix['pane dark'])
        for P,U,Nn,l in(((x+wx/2,y-wy/2,z0),(0,1,0),(1,0,0),wy),((x-wx/2,y-wy/2,z0),(1,0,0),(0,-1,0),wx),((x+wx/2,y+wy/2,z0),(-1,0,0),(0,1,0),wx)):n=max(2,round(l/(3.4 if style else 3.)));cells(b,P,U,Nn,l/n,fh,n,nf,(.16,.84,.2,.8) if style else (.05,.95,.22,.88),w,ix['sash'],G,pk,.25,1,False)
        box(b,(x,y,z0+nf*fh/2),(wx-.7,wy-.7,nf*fh),ix['iron']);box(b,(x,y,z0+nf*fh+1.2),(wx,wy,2.6),w);box(b,(x,y,z0+nf*fh+4),(wx*.5,wy*.5,4.),w);box(b,(x+wx*.25,y,z0+nf*fh+6.3),(.35,.35,.35),ix['beacon']) if 'beacon' in ix else None
    def done(t,name='town'):o=bpy.data.objects.new(name,t.b.mesh(name,t.M));bpy.context.scene.collection.objects.link(o);return o
def car_mesh(name,kind,paint):
    """Vehicles seen through rain at 80 m or more. Nose toward +x, origin on the road."""
    b=Bag();P=dict(sedan=(4.6,1.78,1.44,.92),kei=(3.4,1.475,1.78,1.02),van=(4.7,1.73,1.84,1.06),truck=(4.7,1.70,1.98,1.05))[kind];L_,W,H,belt=P
    def ring(x0,x1,w,z,e=7.,n=40):a=np.arange(n)*2*math.pi/n;c,s=np.cos(a),np.sin(a);u=np.sign(c)*np.abs(c)**(2/e);v=np.sign(s)*np.abs(s)**(2/e);return np.stack([(x0+x1)/2+(x1-x0)/2*u,w/2*v,np.full(n,z)],1)
    def shell(R,m,cap=True,n=40):
        V=np.concatenate(R);k=len(R);i=np.arange(k-1)[:,None]*n;j=np.arange(n)[None];b.add(V,np.stack([i+j,i+(j+1)%n,i+n+(j+1)%n,i+n+j],-1).reshape(-1,4),m)
        if cap:T=R[-1];c=np.concatenate([T,T*np.array([.0,.0,1])+np.array([T[:,0].mean(),0,0])]);b.add(c,np.stack([np.arange(n),(np.arange(n)+1)%n,n+(np.arange(n)+1)%n,n+np.arange(n)],-1),m)
    h=L_/2;hood={'sedan':(1.15,.95),'kei':(.35,.10),'van':(.75,.12),'truck':(.12,0.)}[kind] # glass set back at the nose, at the tail
    shell([ring(-h+.10,h-.12,W-.16,.24),ring(-h+.02,h-.03,W-.03,.40),ring(-h,h,W,.62),ring(-h+.03,h-.10,W-.03,belt-.10),ring(-h+.07,h-.20,W-.10,belt)],0)
    if kind=='truck':
        shell([ring(h-1.55,h-.10,W-.10,belt),ring(h-1.50,h-.42,W-.26,H-.12)],1,False);shell([ring(h-1.52,h-.40,W-.24,H-.13),ring(h-1.46,h-.55,W-.42,H)],0);box(b,(-.75,0,1.62),(3.15,W+.06,1.75),0)
    else:
        a0,a1=-h+hood[1]*.55+.08,h-hood[0];t0,t1=-h+hood[1]+.28,h-hood[0]-(.95 if kind=='sedan' else .55);shell([ring(a0,a1,W-.12,belt-.01,6.),ring((a0+t0)/2,(a1+t1)/2,W-.22,(belt+H)/2,6.),ring(t0-.02,t1+.02,W-.34,H-.09,6.)],1,False);shell([ring(t0-.04,t1+.05,W-.33,H-.095,6.),ring(t0+.02,t1-.03,W-.42,H-.03,6.),ring(t0+.25,t1-.3,W-.80,H,6.)],0)
        for s in(-1,1):
            for A,B,q in((a1-.02,t1+.02,.035),(a0+.02,t0,.045),((a0+a1)/2-.1,(t0+t1)/2-.1,.035)):b.add(*tube([(A,s*(W/2-.065),belt),(B,s*(W/2-.175),H-.07)],[q,q],6),0)
    for x in(-h+.80,h-.82):
        for s in(-1,1):b.add(*tube([(x,s*(W/2-.20),.31),(x,s*(W/2-.20),.31),(x,s*(W/2+.005),.31),(x,s*(W/2+.006),.31)],[.02,.31,.31,.20],20),2);b.add(*tube([(x,s*(W/2+.006),.31),(x,s*(W/2+.012),.31)],[.20,.02],16),3)
    for s in(-1,1):
        box(b,(h-.07,s*(W/2-.27),.70),(.10,.36,.15),4);box(b,(-h+.04,s*(W/2-.17),.86 if kind!='truck' else .62),(.07,.20,.30 if kind in('kei','van') else .15),5);box(b,(h-1.05 if kind!='truck' else h-.4,s*(W/2+.09),belt+.10),(.10,.20,.15),0)
    box(b,(h-.02,0,.50),(.06,W*.55,.20),2);box(b,(h+.012,0,.42),(.02,.33,.165),6);box(b,(-h-.012,0,.62),(.02,.33,.165),6);return b.mesh(name,[paint,CAR['glass'],CAR['tyre'],CAR['rim'],CAR['head'],CAR['tail'],CAR['plate']],True)
CAR={}
def car_materials(head,tail):
    CAR.update(glass=pbr('car glass',(.014,.017,.020),.05,0,.8),tyre=pbr('tyre',(.015,.015,.016),.5),rim=pbr('rim',(.40,.41,.43),.3,.8),head=lamp('car head',(1.,.94,.82),head),tail=lamp('car tail',(1.,.03,.015),tail),plate=pbr('plate',(.75,.75,.70),.5))
def sheet(texts,path,w=1024,cell=160,vert=False,colours=None):
    """Lettering for the shop signs: invented names only."""
    from PIL import Image,ImageDraw,ImageFont
    F='/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf';im=Image.new('RGB',(w,cell*len(texts)));d=ImageDraw.Draw(im)
    for i,(s,bg,fg) in enumerate(texts):
        d.rectangle((0,i*cell,w,(i+1)*cell),fill=bg);z=int(min(cell*.70,w*.88/len(s)));f=ImageFont.truetype(F,z);p=(w-z*len(s))/(len(s)+1)
        for k,c in enumerate(s):
            for o in((0,0),(2,0),(0,2),(2,2),(-2,0),(0,-2)):d.text((p+k*(z+p)+o[0],i*cell+(cell-z)/2+o[1]),c,font=f,fill=fg)
    im.save(path);return im.size

def walker(seed,coat,brolly,mats):
    """Somebody on the way to work, mostly umbrella. Faces +x."""
    r=rng(seed);b=Bag();st=r.uniform(.22,.34)
    def loft(P,R,m,sx=1.,k=16):V,q=tube(P,R,k);c=np.repeat(np.asarray(P,float),k,0);b.add(c+(V-c)*np.array([sx,1,1]),q,m)
    for s in(-1,1):loft([(-.02,s*.09,.86),(s*st*.45,s*.09,.48),(s*st-.05*(s<0),s*.09,.10),(s*st-.05*(s<0),s*.09,.05)],[.092,.066,.050,.052],mats['trouser']);loft([(s*st-.09,s*.09,.045),(s*st+.02,s*.09,.05),(s*st+.14,s*.09,.035),(s*st+.17,s*.09,.03)],[.045,.055,.042,.01],mats['shoe'])
    loft([(-.01,0,.66),(-.01,0,.72),(0,0,.95),(.01,0,1.15),(.02,0,1.32),(.02,0,1.40),(.02,0,1.45)],[.15,.205,.185,.195,.20,.13,.06],coat,.68);loft([(.03,0,1.42),(.03,0,1.50)],[.055,.052],mats['skin']);loft([(.04,0,1.48),(.045,0,1.53),(.045,0,1.62),(.03,0,1.70),(.03,0,1.72)],[.04,.074,.086,.07,.02],mats['skin'],1.1);loft([(.0,0,1.52),(.005,0,1.60),(.015,0,1.69),(.02,0,1.745),(.02,0,1.75)],[.055,.092,.094,.05,.004],mats['hair'],1.05)
    loft([(.02,-.20,1.36),(.08,-.26,1.18),(.20,-.20,1.12),(.26,-.14,1.20)],[.062,.052,.043,.036],coat);loft([(.02,.21,1.36),(.0,.27,1.12),(.06,.27,.88)],[.062,.050,.036],coat);box(b,(.06,.31,.62),(.36,.11,.28),mats['shoe']);b.add(*tube([(.26,-.14,1.10),(.13,-.07,1.96)],[.007,.006],6),mats['shoe'])
    n=16;R=[(0.,0.),(.18,.012),(.36,.060),(.50,.135),(.585,.215)];A=np.arange(n)*2*math.pi/n;V=[];ax=np.array([-.10,.04,1.]);ax/=np.linalg.norm(ax);e1=np.cross([0,1.,0],ax);e1/=np.linalg.norm(e1);e2=np.cross(ax,e1);c=np.array([.13,-.07,1.97])
    for q,dz in R:
        k=1-.045*(np.abs(np.sin(A*4))) if q>.3 else np.ones(n);V.append(c+q*k[:,None]*(np.cos(A)[:,None]*e1+np.sin(A)[:,None]*e2)-dz*ax)
    V=np.concatenate(V);i=np.arange(len(R)-1)[:,None]*n;j=np.arange(n)[None];b.add(V,np.stack([i+j,i+(j+1)%n,i+n+(j+1)%n,i+n+j],-1).reshape(-1,4),brolly);return b
