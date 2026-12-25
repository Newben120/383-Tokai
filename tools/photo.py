"""One picture of a leading car at the head of its train, path-traced from the Blender master.
   python tools/photo.py MASTER.blend 1|6 OUT.png [--mid DIR] [--mood golden|dusk] [--size 1920x1280] [--samples 128] [--threads 0]
                         [--eye x,y,z] [--aim x,y,z] [--fov 9] [--sun azimuth,elevation] [--ev 0] [--glare .3] [--cabin 26] [--mast -1|1] [--mastx 9] [--span 42]
--mid is a folder with carN_high.glb of the cars behind (they follow at the coupled distance).
eye/aim are in car coordinates: x along the car with + towards the cab, y up, z to the side."""
import bpy,sys,math,re,random
import numpy as np
from pathlib import Path
from mathutils import Vector,noise
A=[a for a in sys.argv[1:]];opt=lambda k,d:A[A.index('--'+k)+1] if '--'+k in A else d
src,NO,out=A[0],int(A[1]),A[2];sg=1 if NO==1 else -1;mood=opt('mood','golden');nums=lambda s:[float(v) for v in s.split(',')]
bpy.ops.wm.open_mainfile(filepath=str(Path(src).resolve()));scene=bpy.context.scene;random.seed(NO*7)
v3=lambda p:Vector((sg*p[0],-p[2],p[1]))
tk=bpy.data.collections['20 撮影用の線路'];link=lambda o:(tk.objects.link(o),o)[1]
def mat(name,col,rough=.9,metal=0,glow=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if glow:b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=glow
    return m
# The rest of the train.
if opt('mid',''):
    order,length=([2,3,4],[22.215,21.3,21.3,21.3]) if NO==1 else ([5,4,3],[21.45,21.3,21.3,21.3]);x=0
    for i,n in enumerate(order):
        f=Path(opt('mid',''))/f'car{n}_high.glb'
        if not f.exists():continue
        x-=(length[i]+length[i+1])/2;old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(f));new=[o for o in bpy.data.objects if o not in old]
        for o in new:
            if o.parent is None:o.matrix_world.translation.x+=sg*x
            for s in getattr(o,'material_slots',[]):
                m=s.material;q=bpy.data.materials.get(re.sub(r'\.\d+$','',m.name)) if m else None
                # Same finish as on the leading car, unless the part carries its own printing.
                if q and q is not m and not any(k.type=='TEX_IMAGE' for k in m.node_tree.nodes):s.material=q
# Longer track.
for o in list(tk.objects):
    if re.match('レール|まくらぎ|道床と地面',o.name):
        q=o.copy();q.location.x-=sg*120*(140/141 if o.name.startswith('まくらぎ') else 1);link(q)
def autumn(m):
    # A late-October valley: every tree its own colour between cedar green, gold and rust.
    n=m.node_tree;b=n.nodes['Principled BSDF'];i=n.nodes.new('ShaderNodeObjectInfo');r=n.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements
    for k,(t,c) in enumerate([(0,(.030,.052,.018)),(.34,(.052,.075,.022)),(.52,(.165,.130,.030)),(.70,(.235,.115,.026)),(.86,(.190,.060,.022)),(1,(.045,.068,.022))]):
        q=e[k] if k<1 else (e[-1] if t==1 else e.new(t));q.color=(*c,1)
    n.links.new(i.outputs['Random'],r.inputs[0]);n.links.new(r.outputs[0],b.inputs['Base Color'])
def tube(name,pts,r,m,taper=1):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for i,(k,p) in enumerate(zip(s.points,pts)):k.co=(*v3(p),1);k.radius=1+(taper-1)*i/(len(pts)-1)
    c.materials.append(m);c.use_fill_caps=True;return link(bpy.data.objects.new(name,c))
# Loose stone: real three-dimensional ballast, one 1.83 m bay repeated along the line.
stone=mat('撮影用 砕石',(.2,.17,.14),.92);n=stone.node_tree;q=n.nodes.new('ShaderNodeAttribute');q.attribute_name='tone';r=n.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=(.085,.066,.052,1);e[1].color=(.34,.31,.27,1);e.new(.55).color=(.19,.150,.118,1)
n.links.new(q.outputs['Fac'],r.inputs[0]);n.links.new(r.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color'])
bays=[]
for k in range(3):
    V=[];F=[];U=[]
    for _ in range(int(opt('stones','5200'))):
        x,y=random.uniform(0,1.83),random.uniform(-3.5,3.5);w=random.uniform(.016,.034);on=abs((x+.305)%.61-.305)<.15 and abs(y)<1.05
        if on or abs(abs(y)-.566)<.10:continue
        h=(-.205 if abs(y)<1.8 else max(-.72,-.205-(abs(y)-1.8)*.52))+random.uniform(-.004,.020)-(.03 if abs(y)<1.0 else 0);n0=len(V);tone=random.random()
        ax=[Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,.5))).normalized() for _ in range(2)];c=ax[0].cross(ax[1]).normalized();b=c.cross(ax[0]);R3=(ax[0]*1.25,b*random.uniform(.75,1.1),c*random.uniform(.6,.95))
        for a in((1,1,1),(1,-1,1),(-1,-1,1),(-1,1,1),(1,1,-1),(1,-1,-1),(-1,-1,-1),(-1,1,-1)):
            v=sum((d*g*w*random.uniform(.62,1.05) for d,g in zip(R3,a)),Vector());V.append((x+v.x,y+v.y,h+v.z));U.append(tone)
        F+=[tuple(n0+i for i in f) for f in((0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0))]
    M=bpy.data.meshes.new(f'砕石{k}');M.from_pydata(V,[],F);at=M.attributes.new('tone','FLOAT','POINT');at.data.foreach_set('value',U);M.materials.append(stone);bays.append(M)
for i in range(-60,26):
    o=bpy.data.objects.new('砕石',random.choice(bays));o.location=(sg*i*1.83-.0 if sg>0 else -i*1.83,0,0);link(o)
# Foot of the ballast slope down to the grass.
M=bpy.data.meshes.new('のり尻');M.from_pydata([(x,y,z) for x in(-260,120) for y,z in((-7,-1.15),(-3.3,-.60),(3.3,-.60),(7,-1.15))],[],[(0,4,5,1),(2,6,7,3)]);M.materials.append(next(m for m in bpy.data.materials if m.name.startswith('撮影用 草地')));q=link(bpy.data.objects.new('のり尻',M));q.scale.x=sg
conc=mat('撮影用 架線柱',(.42,.40,.36));wire=mat('撮影用 架線',(.05,.045,.04),.5,.6);iron=mat('撮影用 金具',(.23,.24,.24),.55,.5);insu=mat('撮影用 がいし',(.62,.60,.55),.25)
side=float(opt('mast','-1'));span=float(opt('span','42'))
for i in range(-5,2):
    X=i*span+float(opt('mastx','9'));z=side*3.35;tube('架線柱',[(X,-1.3,z),(X,8.6,z)],.19,conc,.72)
    tube('可動ブラケット',[(X,6.45,z),(X,5.75,z*.02)],.024,iron);tube('可動ブラケット',[(X,5.35,z),(X,5.98,z*.24)],.024,iron);tube('曲引金具',[(X,5.55,z*.5),(X,5.10,-z*.05)],.013,iron);tube('がいし',[(X,6.40,z*.92),(X,6.33,z*.83)],.055,insu);tube('がいし',[(X,5.40,z*.93),(X,5.46,z*.84)],.055,insu)
    if i<1:
        s=lambda t:5.96-.62*(1-(2*t-1)**2)
        tube('ちょう架線',[(X+span*t/16,s(t/16),0) for t in range(17)],.0075,wire)
        for t in range(1,9):tube('ハンガー',[(X+span*t/9,5.02,0),(X+span*t/9,s(t/9),0)],.003,wire)
    if i<1:tube('き電線',[(X+span*t/12,8.35-.55*(1-(2*t/12-1)**2),z) for t in range(13)],.011,wire)
tube('トロリ線',[(-230,5.015,0),(60,5.015,0)],.0065,wire)
# Trackside grass between the camera and the train, taller toward the lens.
eye,aim=nums(opt('eye','52,1.25,7.6')),nums(opt('aim','2.6,1.95,.2'));fov=float(opt('fov','9'))
V=[];F=[];U=[]
for _ in range(int(opt('grass','26000'))):
    s=random.choice((1,1,1,-1))*math.copysign(1,eye[2]);z=s*(3.75+abs(random.gauss(0,1))*4.2);x=random.uniform(-45,eye[0]-5);X,Y=sg*x,-z;g=-1.0+.35*noise.noise((X*.05,Y*.05,0))*min(1,abs(Y)/20)
    size=random.uniform(.12,.34)*(1.8 if random.random()<.07 else 1);tone=random.random()
    for _ in range(6):
        a=random.uniform(0,2*math.pi);b=random.uniform(.12,.7);w=size*.035;ox,oy=X+random.gauss(0,.05),Y+random.gauss(0,.05);dx,dy=math.cos(a),math.sin(a);n=len(V)
        V+=[(ox-dy*w,oy+dx*w,g),(ox+dy*w,oy-dx*w,g),(ox+dx*size*b*.45+dy*w*.7,oy+dy*size*b*.45-dx*w*.7,g+size*.62),(ox+dx*size*b*.45-dy*w*.7,oy+dy*size*b*.45+dx*w*.7,g+size*.62),(ox+dx*size*b,oy+dy*size*b,g+size*(1.05-.35*b))];F+=[(n,n+1,n+2,n+3),(n+3,n+2,n+4)];U+=[tone]*5
M=bpy.data.meshes.new('手前の草');M.from_pydata(V,[],F);at=M.attributes.new('tone','FLOAT','POINT');at.data.foreach_set('value',U)
m=mat('撮影用 枯れ草まじり',(.1,.1,.04),.7);n=m.node_tree;b=n.nodes['Principled BSDF'];q=n.nodes.new('ShaderNodeAttribute');q.attribute_name='tone';r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.045,.075,.018,1);r.color_ramp.elements[1].color=(.30,.23,.085,1);r.color_ramp.elements.new(.6).color=(.085,.11,.03,1);n.links.new(q.outputs['Fac'],r.inputs[0]);n.links.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Subsurface Weight'].default_value=.0
tr=n.nodes.new('ShaderNodeBsdfTranslucent');mx=n.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.38;o=next(k for k in n.nodes if k.type=='OUTPUT_MATERIAL');n.links.new(r.outputs[0],tr.inputs[0]);n.links.new(b.outputs[0],mx.inputs[1]);n.links.new(tr.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],o.inputs[0])
M.materials.append(m);link(bpy.data.objects.new('手前の草',M))
az,el=nums(opt('sun','38,11' if mood=='golden' else '150,-3'))
# Woods beside the line: clumps of leaf cards, soft in the background.
leaf=mat('撮影用 木の葉',(.05,.075,.025),.75);autumn(leaf);bark=mat('撮影用 幹',(.06,.045,.032));kinds=[]
for k in range(5):
    V=[];F=[];tall=random.uniform(7,12);cedar=k%2==0
    for _ in range(5200):
        t=random.random()**.8;h=tall*(.16+.84*t);R=(tall*.17*(1.02-t)+.15) if cedar else tall*.30*math.sqrt(max(.02,1-(2*t-1.02)**2));a=random.uniform(0,2*math.pi);d=R*random.uniform(.55,1)**.5*(1+.22*math.sin(a*3+h*1.7+k));c=Vector((d*math.cos(a),d*math.sin(a),h));w=random.uniform(.12,.28)
        u=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,.6))).normalized()*w;e=u.cross(Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1)))).normalized()*w*.62;n=len(V);V+=[c-u,c+e,c+u,c-e];F.append((n,n+1,n+2,n+3))
    M=bpy.data.meshes.new(f'木{k}');M.from_pydata(V,[],F);M.materials.append(leaf);kinds.append(M)
for _ in range(int(opt('trees','420'))):
    s=random.choice((1,-1));x=random.uniform(-260,40);z=s*(random.uniform(17,34)+max(0,-x)*.10+abs(random.gauss(0,1))*16);t=z*math.copysign(1,eye[2])/math.sin(math.radians(az))
    if el>0 and 0<t<15/math.tan(math.radians(el)) and x-t*math.cos(math.radians(az))>-70:continue # would shade the train
    o=bpy.data.objects.new('木',random.choice(kinds));o.location=(sg*x,-z,-1.2);o.rotation_euler.z=random.uniform(0,6.28);q=random.uniform(.75,1.35);o.scale=(q,q,q*random.uniform(.9,1.15));link(o)
# Light.
d=Vector((sg*math.cos(math.radians(az)),-math.copysign(1,eye[2])*math.sin(math.radians(az)),math.tan(math.radians(max(el,.5))))).normalized()
sun=bpy.data.objects['太陽'];sun.rotation_euler=d.to_track_quat('Z','Y').to_euler();w=scene.world.node_tree;sky=next(k for k in w.nodes if k.type=='TEX_SKY');bg=w.nodes['Background']
sky.sun_disc=False;sky.sun_elevation=math.radians(el);sky.sun_rotation=math.atan2(d.x,d.y)
if mood=='golden':sun.data.energy=float(opt('sunpower','5.2'));sun.data.color=(1,.74,.47);sun.data.angle=math.radians(.8);bg.inputs[1].default_value=float(opt('sky','.13'))
else:
    # After-glow: a painted gradient, orange low behind the train and deep blue overhead.
    sun.data.energy=0;bg.inputs[1].default_value=float(opt('sky','.5'));N=w.nodes.new;L=w.links.new
    tc,dot,add,ramp,up,mixc=N('ShaderNodeTexCoord'),N('ShaderNodeVectorMath'),N('ShaderNodeMath'),N('ShaderNodeValToRGB'),N('ShaderNodeSeparateXYZ'),N('ShaderNodeMapRange')
    dot.operation='DOT_PRODUCT';dot.inputs[1].default_value=(d.x,d.y,0);mixc.inputs[1].default_value,mixc.inputs[2].default_value,mixc.inputs[3].default_value,mixc.inputs[4].default_value=-1,1,.16,0
    add.operation='ADD';e=ramp.color_ramp.elements
    for i,(t,c) in enumerate([(0,(1.25,.42,.09)),(.035,(1.0,.33,.11)),(.075,(.55,.22,.20)),(.125,(.20,.15,.27)),(.22,(.055,.090,.23)),(1,(.014,.034,.12))]):
        q=e[0] if i==0 else e[-1] if t==1 else e.new(t);q.position=t;q.color=(*c,1)
    L(tc.outputs['Generated'],dot.inputs[0]);L(dot.outputs['Value'],mixc.inputs[0]);L(tc.outputs['Generated'],up.inputs[0]);L(up.outputs['Z'],add.inputs[0]);L(mixc.outputs[0],add.inputs[1]);L(add.outputs[0],ramp.inputs[0]);L(ramp.outputs[0],bg.inputs[0])
haze={'golden':((.62,.66,.74,1),float(opt('haze','.42'))),'dusk':((.16,.22,.36,1),float(opt('haze','.16')))}[mood]
for m in bpy.data.materials:
    if m.node_tree is None:continue
    for k in m.node_tree.nodes:
        if k.type=='EMISSION' and m.name.startswith('撮影用'):k.inputs[0].default_value=haze[0];k.inputs[1].default_value=haze[1]
        if k.type=='MATH' and k.operation=='DIVIDE' and m.name.startswith('撮影用'):k.inputs[1].default_value*=float(opt('reach','4'))
        if k.type=='VALTORGB' and m.name.startswith('撮影用 山林'):k.color_ramp.elements[0].position=.40;k.color_ramp.elements[1].position=.60;k.color_ramp.elements[0].color=(.016,.030,.012,1);k.color_ramp.elements[1].color=(.260,.115,.028,1)
    if mood=='dusk':
        b=m.node_tree.nodes.get('Principled BSDF')
        if b and re.search('roll-film',m.name):b.inputs['Emission Strength'].default_value=.55
        if b and re.search('-exit',m.name):b.inputs['Emission Strength'].default_value*=float(opt('lamps','5'))
if '--list' in A:
    for m in bpy.data.materials:
        b=m.node_tree and m.node_tree.nodes.get('Principled BSDF')
        if b and b.inputs['Emission Strength'].default_value>0 and (max(b.inputs['Emission Color'].default_value[:3])>0 or b.inputs['Emission Color'].links):print('GLOW',m.name,round(b.inputs['Emission Strength'].default_value,2),[round(v,2) for v in b.inputs['Emission Color'].default_value[:3]],flush=True)
# Head lamps throw light on the track.
power=float(opt('beam','0' if mood=='golden' else '260'))
if power:
    for s in(-1,1):
        L=bpy.data.lights.new('前照灯の光','SPOT');L.energy=power*30;L.color=(1,.90,.74);L.spot_size=math.radians(26);L.spot_blend=.9;L.shadow_soft_size=.06;o=link(bpy.data.objects.new(L.name,L));E=v3((11.25,1.35,s*.55));o.location=E;o.rotation_euler=(v3((34,-.1,s*.7))-E).to_track_quat('-Z','Y').to_euler()
# Saloon lighting: a row of soft warm-white sources under the ceiling of every car.
cabin=float(opt('cabin','0' if mood=='golden' else '26'))
if cabin:
    for i in range(4):
        for k in range(8):
            L=bpy.data.lights.new('車内灯','POINT');L.energy=cabin;L.color=(1,.90,.76);L.shadow_soft_size=.25;o=link(bpy.data.objects.new(L.name,L));o.location=v3((-i*21.4-9+k*2.25,3.02,0))
# Long lens focused on the face.
c=bpy.data.cameras.new('写真');c.sensor_width=36;c.sensor_fit='HORIZONTAL';c.lens=18/math.tan(math.radians(fov/2));c.clip_end=3000;o=link(bpy.data.objects.new('写真',c));E,T=v3(eye),v3(aim);o.location=E;o.rotation_euler=(T-E).to_track_quat('-Z','Y').to_euler();o.rotation_euler.rotate_axis('Z',math.radians(float(opt('roll','0'))))
c.dof.use_dof=True;c.dof.focus_distance=(v3((10.4,1.6,.4*math.copysign(1,eye[2])))-E).length;c.dof.aperture_fstop=float(opt('f','2.8'));scene.camera=o
W,H=map(int,opt('size','1920x1280').split('x'));R=scene.render;R.resolution_x,R.resolution_y,R.resolution_percentage=W,H,100;scene.cycles.samples=int(opt('samples','128'));scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.02;scene.cycles.use_denoising=True;scene.cycles.sample_clamp_indirect=6
if int(opt('threads','0')):R.threads_mode='FIXED';R.threads=int(opt('threads','0'))
scene.view_settings.exposure=float(opt('ev','.3'));scene.view_settings.look=opt('look','AgX - Medium High Contrast');R.filepath=str(Path(out).resolve());
glare=float(opt('glare','0' if mood=='golden' else '.3'))
if glare:
    # Veil of light a real lens spreads round lit lamps.
    t=bpy.data.node_groups.new('写真の光のにじみ','CompositorNodeTree');t.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor');a,g,z=[t.nodes.new(k) for k in('CompositorNodeRLayers','CompositorNodeGlare','NodeGroupOutput')]
    if '--list' in A:print('GLARE',[(q.name,getattr(q,'default_value',None)) for q in g.inputs])
    for k,v in (('Type',opt('veil','Bloom')),('Threshold',float(opt('threshold','3'))),('Strength',glare),('Size',float(opt('spread','.35')))):
        if k in g.inputs:g.inputs[k].default_value=v
    t.links.new(a.outputs['Image'],g.inputs['Image']);t.links.new(g.outputs['Image'],z.inputs[0]);scene.compositing_node_group=t;R.use_compositing=True;R.compositor_device='CPU'
bpy.ops.render.render(write_still=True);print('PHOTO',out,flush=True)
