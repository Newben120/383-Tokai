"""Shared: train materials for Cycles, snow accretion, render settings. Train sits on world X (+X = Nagano), rail top z=0."""
import bpy,re,math,os,sys,time,json,random
import numpy as np
from mathutils import Vector,Matrix
HERE=os.path.dirname(os.path.abspath(__file__))+'/';S=os.environ.get('SNOW_WORK',HERE+'work').rstrip('/')+'/' # exported train, simulations, renders
LEN=[22.215,21.3,21.3,21.3,21.3,21.45];TOTAL=sum(LEN)
CX=[TOTAL/2-sum(LEN[:i])-LEN[i]/2 for i in range(6)]
def opt(k,d=None):
    return sys.argv[sys.argv.index('--'+k)+1] if '--'+k in sys.argv else d
def nodes(m):
    if m.node_tree is None:m.use_nodes=True
    t=m.node_tree;return t,t.nodes.new,t.links.new
def out_of(t):return next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL')
def base(n):return n[:-4] if re.search(r'\.\d{3}$',n) else n

def math_(N,L,op,a,b=None,c=None,clamp=False):
    n=N('ShaderNodeMath');n.operation=op;n.use_clamp=clamp
    for i,v in enumerate((a,b,c)):
        if v is None:continue
        if isinstance(v,(int,float)):n.inputs[i].default_value=v
        else:L(v,n.inputs[i])
    return n.outputs[0]
def ramp(N,L,v,lo,hi,a=0.,b=1.):
    n=N('ShaderNodeMapRange');n.interpolation_type='SMOOTHSTEP';L(v,n.inputs[0])
    n.inputs[1].default_value=lo;n.inputs[2].default_value=hi;n.inputs[3].default_value=a;n.inputs[4].default_value=b;return n.outputs[0]

def snowcoat_group():
    """Shader in -> shader out: rime and packed snow by height, slope and noise. Coordinates are world metres."""
    if 'SnowCoat' in bpy.data.node_groups:return bpy.data.node_groups['SnowCoat']
    g=bpy.data.node_groups.new('SnowCoat','ShaderNodeTree');I=g.interface
    I.new_socket('Shader',in_out='INPUT',socket_type='NodeSocketShader')
    for k,v in(('Under',1.),('Roof',1.),('Face',1.),('Dust',1.)):
        s=I.new_socket(k,in_out='INPUT',socket_type='NodeSocketFloat');s.default_value=v
    I.new_socket('Shader',in_out='OUTPUT',socket_type='NodeSocketShader')
    N=g.nodes.new;L=g.links.new;gi=N('NodeGroupInput');go=N('NodeGroupOutput')
    geo=N('ShaderNodeNewGeometry');sp=N('ShaderNodeSeparateXYZ');L(geo.outputs['Position'],sp.inputs[0]);x,y,z=sp.outputs
    sn=N('ShaderNodeSeparateXYZ');L(geo.outputs['Normal'],sn.inputs[0]);nz=sn.outputs[2]
    def noise(scale,det,rough,sx=1.,sy=1.,sz=1.):
        mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sx,sy,sz);L(geo.outputs['Position'],mp.inputs[0])
        n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=rough;L(mp.outputs[0],n.inputs['Vector']);return n.outputs[0]
    M=lambda op,a,b=None,c=None,cl=False:math_(N,L,op,a,b,c,cl)
    n1=noise(3.2,7,.62);n2=noise(17,5,.7);n3=noise(1.1,6,.6,.35,1,1);ax=M('ABSOLUTE',x);ay=M('ABSOLUTE',y)
    up=ramp(N,L,nz,.15,.85)
    # packed snow on the running gear: everything below the sole bar, strongest on ledges
    low=ramp(N,L,z,1.10,.42)
    under=M('MULTIPLY',low,ramp(N,L,M('ADD',M('ADD',M('MULTIPLY',n1,.7),M('MULTIPLY',n2,.3)),M('MULTIPLY',up,.30)),.40,.60),None,True)
    under=M('MULTIPLY',under,gi.outputs['Under'])
    # roof: patches in the lee of fittings and along the corrugations
    hi=ramp(N,L,z,3.10,3.32)
    roof=M('MULTIPLY',M('MULTIPLY',hi,ramp(N,L,nz,.35,.8)),ramp(N,L,M('ADD',M('MULTIPLY',n3,.65),M('MULTIPLY',n2,.35)),.44,.60))
    roof=M('MULTIPLY',roof,gi.outputs['Roof'])
    # the leading face: crust on the apron, thinning up to the lamps
    end=ramp(N,L,ax,TOTAL/2-3.4,TOTAL/2-1.6)
    crust=M('SUBTRACT',M('ADD',M('MULTIPLY',n1,.55),M('MULTIPLY',n2,.45)),ramp(N,L,z,.20,1.35,-.16,.34))
    face=M('MULTIPLY',M('MULTIPLY',end,ramp(N,L,crust,.40,.52)),gi.outputs['Face'])
    # fine powder film on the lower body sides
    dust=M('MULTIPLY',M('MULTIPLY',ramp(N,L,z,1.75,.75),ramp(N,L,M('ADD',M('MULTIPLY',n3,.6),M('MULTIPLY',n2,.4)),.36,.72)),.55)
    dust=M('MULTIPLY',dust,gi.outputs['Dust'])
    k=M('MAXIMUM',M('MAXIMUM',under,roof),M('MAXIMUM',face,dust))
    d=N('ShaderNodeBsdfPrincipled');d.inputs['Base Color'].default_value=(.86,.89,.93,1);d.inputs['Roughness'].default_value=.75;d.inputs['Subsurface Weight'].default_value=0
    bp=N('ShaderNodeBump');bp.inputs['Distance'].default_value=.018;bp.inputs['Strength'].default_value=.8;L(M('ADD',M('MULTIPLY',k,1.2),M('MULTIPLY',n2,.5)),bp.inputs['Height']);L(bp.outputs[0],d.inputs['Normal'])
    mx=N('ShaderNodeMixShader');L(k,mx.inputs[0]);L(gi.outputs['Shader'],mx.inputs[1]);L(d.outputs[0],mx.inputs[2]);L(mx.outputs[0],go.inputs[0]);return g
def coat(m,under=1.,roof=1.,face=1.,dust=1.):
    t,N,L=nodes(m);o=out_of(t);s=o.inputs[0].links[0].from_socket;g=N('ShaderNodeGroup');g.node_tree=snowcoat_group()
    L(s,g.inputs[0]);g.inputs['Under'].default_value=under;g.inputs['Roof'].default_value=roof;g.inputs['Face'].default_value=face;g.inputs['Dust'].default_value=dust;L(g.outputs[0],o.inputs[0])
def glass(m,tint,mixing,rough=.0,snow=0.):
    t,N,L=nodes(m);t.nodes.clear()
    out,mx,fr,gl,tr=N('ShaderNodeOutputMaterial'),N('ShaderNodeMixShader'),N('ShaderNodeFresnel'),N('ShaderNodeBsdfGlossy'),N('ShaderNodeBsdfTransparent')
    fr.inputs['IOR'].default_value=1.52;gl.inputs['Roughness'].default_value=.012+rough;tr.inputs['Color'].default_value=(*tint,1)
    L(math_(N,L,'MULTIPLY_ADD',fr.outputs[0],1.7,mixing,True),mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(gl.outputs[0],mx.inputs[2]);L(mx.outputs[0],out.inputs[0])
LAMP=1.0
def fix_materials(lamp=1.,room=1.,snow=True,coatk=(1,1,1,1)):
    for m in bpy.data.materials:
        n=base(m.name)
        if m.node_tree is None or n in('Dots Stroke',):continue
        t,N,L=nodes(m);b=next((q for q in t.nodes if q.type=='BSDF_PRINCIPLED'),None)
        if 'windscreen-side' in n or 'windscreen-gangway' in n:glass(m,(.24,.31,.31),.01)
        elif 'windscreen' in n:glass(m,(.42,.46,.46),.01)
        elif n.startswith('D/glass'):glass(m,(.30,.33,.32),.03)
        elif 'crew-door-pane' in n or 'door-pane' in n:glass(m,(.20,.22,.22),.03)
        elif 'clear-lamp-cover' in n or n.startswith('D/lens'):glass(m,(.93,.94,.94),0)
        elif 'rollGlass' in n:glass(m,(.93,.94,.94),0)
        elif re.search('C.glass|cabglass|shelfwindow|shelfpane',n):glass(m,(.90,.93,.92),0)
        elif 'exit' in n or 'spill' in n:
            img=next((q for q in t.nodes if q.type=='TEX_IMAGE'),None);im=img.image if img else None
            t.nodes.clear();o=N('ShaderNodeOutputMaterial');ad=N('ShaderNodeAddShader');tr=N('ShaderNodeBsdfTransparent');em=N('ShaderNodeEmission')
            if im:
                q=N('ShaderNodeTexImage');q.image=im;L(q.outputs['Color'],em.inputs['Color'])
            else:em.inputs['Color'].default_value=(1,.6,.25,1)
            em.inputs['Strength'].default_value=(26 if 'exit' in n else 1.)*lamp;L(tr.outputs[0],ad.inputs[0]);L(em.outputs[0],ad.inputs[1]);L(ad.outputs[0],o.inputs[0])
        elif 'roll-film' in n and b:
            src=b.inputs['Base Color'].links
            if src:L(src[0].from_socket,b.inputs['Emission Color'])
            b.inputs['Emission Strength'].default_value=1.1
        elif b:
            if 'filament' in n or 'reflector' in n and 'tail' not in n or 'drum-lens' in n:b.inputs['Emission Strength'].default_value*=lamp*1.6
            elif re.search(r'C\.(tube|warm|amber|led|footlamp)',n):b.inputs['Emission Strength'].default_value*=room
            if n in('D/steel','D/brushed','D/doorSteel','D/warm','D/roof'):
                b.inputs['Roughness'].default_value={'D/steel':.27,'D/doorSteel':.27,'D/brushed':.27,'D/warm':.30,'D/roof':.42}[n]
            if snow and not n.startswith('C.'):
                if n in('A/stencil','A/decal','A/decal-pane','A/reservation','A/signReveal','A/signBox'):continue
                lampy='lamp' in n or 'reflector' in n or 'lens' in n
                if not lampy and 'fascia' not in n and 'wiper' not in n:coat(m,*coatk)
def cycles(samples=64,size=(1480,800),bounces=8):
    sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=samples;c.use_denoising=True;c.use_adaptive_sampling=True;c.adaptive_threshold=.012
    c.max_bounces=bounces;c.diffuse_bounces=4;c.glossy_bounces=4;c.transmission_bounces=6;c.transparent_max_bounces=32;c.volume_bounces=2;c.sample_clamp_indirect=6;c.caustics_reflective=False;c.caustics_refractive=False
    sc.render.resolution_x,sc.render.resolution_y=size;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG'
    sc.view_settings.view_transform='AgX';sc.render.threads_mode='AUTO';return sc
def camera(eye,target,lens,sensor=36.,focus=None,fstop=4.,roll=0.):
    d=bpy.data.cameras.new('cam');d.sensor_width=sensor;d.lens=lens;d.clip_end=30000;d.clip_start=.05
    o=bpy.data.objects.new('cam',d);bpy.context.scene.collection.objects.link(o);E,T=Vector(eye),Vector(target);o.location=E
    q=(T-E).to_track_quat('-Z','Y');o.rotation_euler=(q.to_matrix()@Matrix.Rotation(roll,3,'Z')).to_euler();bpy.context.scene.camera=o
    if focus is not None:d.dof.use_dof=True;d.dof.focus_distance=(Vector(focus)-E).dot((T-E).normalized());d.dof.aperture_fstop=fstop;d.dof.aperture_blades=9
    return o
