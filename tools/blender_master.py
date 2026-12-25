"""Editable Blender master of one leading car, from the high-detail GLB.
   python tools/blender_master.py exports/phase21 1|6 [render views,...] [--samples 96] [--size 1600x1000] [--out DIR]
Needs the bpy module (5.x). Units are metres; Blender +X points to Nagano, +Z up, origin on
the rail top midway between the coupler faces. Writes <tag>_master.blend next to the GLB."""
import bpy,sys,json,math,re,random
from pathlib import Path
from mathutils import Vector,Matrix
args=[a for a in sys.argv[1:] if not a.startswith('--')];opt=lambda k,d:sys.argv[sys.argv.index('--'+k)+1] if '--'+k in sys.argv else d
for k in('samples','size','out'):
    if '--'+k in sys.argv:args.remove(opt(k,''))
root=Path(args[0]);NO=int(args[1]);views=[v for v in (args[2].split(',') if len(args)>2 else []) if v]
tag='383-4_kuro_nagano' if NO==1 else '383-4_kumoha_nagoya';sg=1 if NO==1 else -1
v3=lambda p:Vector((p[0],-p[2],p[1]))
bpy.ops.wm.read_factory_settings(use_empty=True);scene=bpy.context.scene
assert bpy.ops.import_scene.gltf(filepath=str(root/(tag+'_high.glb')))=={'FINISHED'}
def coll(name,parent=None):
    c=bpy.data.collections.new(name);(parent or scene.collection).children.link(c);return c
top=coll('383系A4 '+('1号車 クロ383-4 長野方' if NO==1 else '6号車 クモハ383-4 名古屋方'))
G=[('01 前頭・車体外板',r'^A/shell'),('02 灯具・ワイパー・金具',r'^A/fittings'),('03 扉',r'^(A/|.*door|.*leaf)'),('04 連結器・幌',r'coupler|gangway|hose|jumper'),('05 屋上機器',r'roof|panto|aircon|AC'),('06 台車・床下',r'^rail_'),('07 客室・運転室',r'^C\.')]
groups=[(coll(n,top),re.compile(p,re.I)) for n,p in G];rest=coll('08 その他',top)
# GLB node transforms are baked to world so the helper empties can go.
meshes=[o for o in scene.objects if o.type=='MESH']
for o in meshes:
    m=o.matrix_world.copy();o.parent=None;o.matrix_world=m
    target=next((c for c,p in groups if p.search(o.name)),rest)
    for c in list(o.users_collection):c.objects.unlink(o)
    target.objects.link(o)
for o in [o for o in bpy.data.objects if o.type=='EMPTY']:bpy.data.objects.remove(o)
for g in [c for c in top.children if not c.objects]:bpy.data.collections.remove(g)
# Cycles-side materials: laminated glass and lamp covers as thin dielectric sheets.
def glass(m,tint,mixing):
    n=m.node_tree;n.nodes.clear();N=n.nodes.new;L=n.links.new
    out,mx,fr,gl,tr=N('ShaderNodeOutputMaterial'),N('ShaderNodeMixShader'),N('ShaderNodeFresnel'),N('ShaderNodeBsdfGlossy'),N('ShaderNodeBsdfTransparent')
    fr.inputs['IOR'].default_value=1.52;gl.inputs['Roughness'].default_value=.012;tr.inputs['Color'].default_value=(*tint,1)
    k=N('ShaderNodeMath');k.operation='MULTIPLY_ADD';k.inputs[1].default_value=1.7;k.inputs[2].default_value=mixing;k.use_clamp=True
    L(fr.outputs[0],k.inputs[0]);L(k.outputs[0],mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(gl.outputs[0],mx.inputs[2]);L(mx.outputs[0],out.inputs[0])
for m in bpy.data.materials:
    if m.node_tree is None:continue
    n=m.name
    if 'windscreen-side' in n or 'windscreen-gangway' in n:glass(m,(.20,.27,.27),.01)
    elif 'windscreen' in n:glass(m,(.40,.44,.44),.01)
    elif n.startswith('D/glass'):glass(m,(.36,.38,.37),.02)
    elif 'clear-lamp-cover' in n or n.startswith('D/lens') or 'rollGlass' in n:glass(m,(.93,.94,.94),0)
    elif re.search('C.glass|cabglass|shelfwindow',n):glass(m,(.90,.93,.92),0)
    elif 'roll-film' in n:
        # Backlit film: the print itself glows.
        t=m.node_tree;b=t.nodes['Principled BSDF'];src=b.inputs['Base Color'].links
        if src:t.links.new(src[0].from_socket,b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value=1.0
    elif 'apron-' in n:
        # Brake dust in patches, browner toward the bogie (A5, A7, A9).
        t=m.node_tree;N=t.nodes.new;L=t.links.new;b=t.nodes['Principled BSDF'];co=N('ShaderNodeTexCoord');no=N('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.1;no.inputs['Detail'].default_value=9;r=N('ShaderNodeValToRGB');c=b.inputs['Base Color'].default_value[:3];k=1 if 'soiled' in n else .35
        r.color_ramp.elements[0].position=.34;r.color_ramp.elements[1].position=.66;r.color_ramp.elements[0].color=(*[v*1.25 for v in c],1);r.color_ramp.elements[1].color=(*[v*(1-.45*k)*(1-.10*i*k) for i,v in enumerate(c)],1)
        L(co.outputs['Object'],no.inputs['Vector']);L(no.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color'])
# Face control surface: clean quads on the measured section family.
grid=json.loads((root/(tag+'_face-grid.json')).read_text());h,w=len(grid),len(grid[0])
me=bpy.data.meshes.new('前頭曲面 編集用四角形面');me.from_pydata([v3(p) for r in grid for p in r],[],[(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(h-1) for i in range(w-1)]);me.update()
for p in me.polygons:p.use_smooth=True
ed=coll('10 編集用 前頭曲面（非表示）',top);ob=bpy.data.objects.new(me.name,me);ed.objects.link(ob);ob.hide_render=True;ob['説明']='写真測量で求めた水平断面の族。窓・灯具の開口は切っていない。'
for name,rows in(('水平断面線',range(0,h,4)),('縦断面線',None)):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D'
    for line in ([grid[j] for j in rows] if rows else [[grid[j][i] for j in range(h)] for i in range(0,w,8)]):
        s=cu.splines.new('POLY');s.points.add(len(line)-1)
        for q,p in zip(s.points,line):q.co=(*v3(p),1)
    c=bpy.data.objects.new(name,cu);c.hide_render=True;ed.objects.link(c)
# Cameras recovered from the photographs, for overlay work.
pc=coll('11 実写照合カメラ');src=Path(__file__).resolve().parents[1]/'qa/phase21/R/photogrammetry'/('cams1f.json' if NO==1 else 'cams6.json')
for k,c in json.loads(src.read_text()).items():
    if not isinstance(c,dict) or 'eye' not in c:continue
    d=bpy.data.cameras.new('実写照合 '+k);W,H=c['size'];d.sensor_fit='HORIZONTAL';d.sensor_width=36;d.lens=c['f']*36/W;px,py=c.get('c',(W/2,H/2));d.shift_x=(W/2-px)/W;d.shift_y=(py-H/2)/W;d.clip_end=2000
    o=bpy.data.objects.new(d.name,d);R=Matrix([v3(c['right']),-v3(c['down']),-v3(c['ahead'])]).transposed();o.matrix_world=Matrix.Translation(v3(c['eye']))@R.to_4x4();o['画像寸法']=f'{W}x{H}';pc.objects.link(o)
# Track and light for the beauty renders only.
tk=coll('20 撮影用の線路');random.seed(383)
def pbr(name,col,rough,metal=0,bump=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;return m,b
def box(name,x0,x1,y0,y1,z0,z1,mat,bev=0):
    M=bpy.data.meshes.new(name);V=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)];M.from_pydata(V,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);M.materials.append(mat);o=bpy.data.objects.new(name,M);tk.objects.link(o)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2
    return o
steel,_=pbr('撮影用 レール側面',(.115,.062,.038),.75,.25);head,_=pbr('撮影用 レール頭頂',(.55,.55,.54),.22,.95);conc,_=pbr('撮影用 PCまくらぎ',(.36,.345,.32),.9)
for s in(-1,1):
    y=s*(.5335+.0325);prof=[(-.0635,-.153),(.0635,-.153),(.0635,-.141),(.012,-.125),(.0075,-.10),(.0075,-.052),(.0325,-.038),(.0325,-.006),(.026,0),(-.026,0),(-.0325,-.006),(-.0325,-.038),(-.0075,-.052),(-.0075,-.10),(-.012,-.125),(-.0635,-.141)]
    M=bpy.data.meshes.new('レール');n=len(prof);M.from_pydata([(x,y+a,b) for x in(-60,60) for a,b in prof],[],[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]);M.materials.append(steel);M.materials.append(head)
    for i,p in enumerate(M.polygons):p.material_index=1 if i in(8,) else 0
    tk.objects.link(bpy.data.objects.new('レール',M))
for i in range(-70,71):box('まくらぎ',i*.61-.12,i*.61+.12,-1.0,1.0,-.345,-.165,conc,.012)
def ground():
    M=bpy.data.meshes.new('道床と地面');xs=[-60+i*.6 for i in range(201)];ys=[-3.4,-2.9,-2.4,-2.05,-1.75,-1.2,0,1.2,1.75,2.05,2.4,2.9,3.4]
    z=lambda y:-.205 if abs(y)<1.8 else max(-.62,-.205-(abs(y)-1.8)*.52)
    V=[(x,y,z(y)) for x in xs for y in ys];k=len(ys);M.from_pydata(V,[],[(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1) for i in range(200) for j in range(k-1)]);o=bpy.data.objects.new(M.name,M);tk.objects.link(o)
    m,b=pbr('撮影用 バラスト',(.2,.18,.16),.95);n=m.node_tree;N=n.nodes.new;L=n.links.new
    tc=N('ShaderNodeTexCoord');vo=N('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=17;vo.inputs['Randomness'].default_value=1
    e=N('ShaderNodeTexVoronoi');e.feature='DISTANCE_TO_EDGE';e.inputs['Scale'].default_value=17
    r=N('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.085,.070,.058,1);r.color_ramp.elements[1].color=(.36,.33,.30,1)
    sep=N('ShaderNodeSeparateColor');mu=N('ShaderNodeMix');mu.data_type='RGBA';mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1
    r2=N('ShaderNodeValToRGB');r2.color_ramp.elements[0].color=(.12,.11,.10,1);r2.color_ramp.elements[1].position=.16
    bp=N('ShaderNodeBump');bp.inputs['Strength'].default_value=1;bp.inputs['Distance'].default_value=.035
    for t in(vo,e):L(tc.outputs['Object'],t.inputs['Vector'])
    L(vo.outputs['Color'],sep.inputs[0]);L(sep.outputs[0],r.inputs[0]);L(e.outputs['Distance'],r2.inputs[0]);L(r.outputs[0],mu.inputs[6]);L(r2.outputs[0],mu.inputs[7]);L(mu.outputs[2],b.inputs['Base Color']);L(e.outputs['Distance'],bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal'])
    M.materials.append(m)
ground()
def land():
    # Verge, rolling meadow and two wooded ridges: enough for believable reflections.
    from mathutils import noise
    def sheet(name,X,Y,z,mat):
        k=len(Y);M=bpy.data.meshes.new(name);M.from_pydata([(x,y,z(x,y)) for x in X for y in Y],[],[(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1) for i in range(len(X)-1) for j in range(k-1)]);M.materials.append(mat)
        for p in M.polygons:p.use_smooth=True
        tk.objects.link(bpy.data.objects.new(name,M))
    def natural(name,a,b,scale,bump):
        m,q=pbr(name,a,.95);n=m.node_tree;N=n.nodes.new;L=n.links.new;t=N('ShaderNodeTexCoord');u=N('ShaderNodeTexNoise');u.inputs['Scale'].default_value=scale;u.inputs['Detail'].default_value=12;u.inputs['Roughness'].default_value=.68;r=N('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.70;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].color=(*b,1);bp=N('ShaderNodeBump');bp.inputs['Distance'].default_value=bump
        L(t.outputs['Object'],u.inputs['Vector']);L(u.outputs[0],r.inputs[0]);L(r.outputs[0],q.inputs['Base Color']);L(u.outputs[0],bp.inputs['Height']);L(bp.outputs[0],q.inputs['Normal']);return m
    grass=natural('撮影用 草地',(.030,.045,.014),(.135,.140,.055),2.6,.12);wood=natural('撮影用 山林',(.012,.022,.010),(.055,.072,.034),.11,3.5)
    far=[4,7,12,20,34,60,100,170,300,520]
    for s in(-1,1):sheet('草地',[-520+i*13 for i in range(81)],[s*3.3]+[s*y for y in far],lambda x,y:-.98 if abs(y)<3.6 else -1.0+.35*noise.noise((x*.05,y*.05,0))*min(1,abs(y)/20),grass)
    def haze(m,reach):
        # Air between the camera and the hills, so that they sit behind the train.
        n=m.node_tree;N=n.nodes.new;L=n.links.new;o=next(q for q in n.nodes if q.type=='OUTPUT_MATERIAL');old=o.inputs[0].links[0].from_socket
        c=N('ShaderNodeCameraData');q=N('ShaderNodeMath');q.operation='DIVIDE';q.inputs[1].default_value=-reach;e=N('ShaderNodeMath');e.operation='EXPONENT';em=N('ShaderNodeEmission');em.inputs[0].default_value=(.40,.50,.60,1);em.inputs[1].default_value=.62;mx=N('ShaderNodeMixShader')
        L(c.outputs['View Distance'],q.inputs[0]);L(q.outputs[0],e.inputs[0]);L(e.outputs[0],mx.inputs[0]);L(em.outputs[0],mx.inputs[1]);L(old,mx.inputs[2]);L(mx.outputs[0],o.inputs[0])
    haze(wood,620);haze(grass,900)
    def ridge(name,r,h,seed):
        na,nt=1080,44;V=[]
        for i in range(na+1):
            a=i*2*math.pi/na;ca,sa=math.cos(a),math.sin(a);tall=max(.20,.62+.75*noise.fractal((ca*2.4,sa*2.4,seed),1,2,6))
            for j in range(nt+1):
                t=j/nt;x,y=(r+t*170)*ca,(r+t*170)*sa;crown=noise.noise((x*.16,y*.16,seed))*2.6+noise.noise((x*.41,y*.41,seed))*1.1
                V.append((x,y,-6+h*tall*math.sin(t*math.pi/2)**1.2*(1+.16*noise.noise((x*.012,y*.012,seed)))+crown*min(1,t*6)))
        M=bpy.data.meshes.new(name);k=nt+1;M.from_pydata(V,[],[(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1) for i in range(na) for j in range(nt)]);M.materials.append(wood);tk.objects.link(bpy.data.objects.new(name,M))
    ridge('山並み 手前',300,40,1.7);ridge('山並み 奥',520,96,5.1)
    def tufts(count):
        # Trackside grass around the driving end only.
        V=[];F=[]
        for _ in range(count):
            side=random.choice((-1,1));y=side*(3.7+abs(random.gauss(0,1))*5.5);x=sg*random.uniform(-6,34);g=-.99+.35*noise.noise((x*.05,y*.05,0))*min(1,abs(y)/20);size=random.uniform(.10,.30)*(1.5 if random.random()<.08 else 1)
            for _ in range(7):
                a=random.uniform(0,2*math.pi);b=random.uniform(.15,.75);w=size*.05;ox,oy=x+random.gauss(0,.05),y+random.gauss(0,.05);dx,dy=math.cos(a),math.sin(a);n=len(V)
                V+=[(ox-dy*w,oy+dx*w,g),(ox+dy*w,oy-dx*w,g),(ox+dx*size*b*.45+dy*w*.7,oy+dy*size*b*.45-dx*w*.7,g+size*.62),(ox+dx*size*b*.45-dy*w*.7,oy+dy*size*b*.45+dx*w*.7,g+size*.62),(ox+dx*size*b,oy+dy*size*b,g+size*(1.05-.35*b))];F+=[(n,n+1,n+2,n+3),(n+3,n+2,n+4)]
        blade,q=pbr('撮影用 草の葉',(.085,.115,.035),.8);M=bpy.data.meshes.new('線路脇の草');M.from_pydata(V,[],F);M.materials.append(blade);tk.objects.link(bpy.data.objects.new('線路脇の草',M))
    tufts(9000)
land()
wd=bpy.data.worlds.new('撮影用の空');scene.world=wd;wd.use_nodes=True;wn=wd.node_tree;sky=wn.nodes.new('ShaderNodeTexSky')
types=[t.identifier for t in sky.bl_rna.properties['sky_type'].enum_items];sky.sky_type=next(t for t in('MULTIPLE_SCATTERING','NISHITA','SINGLE_SCATTERING') if t in types)
sky.sun_elevation=math.radians(38);sky.sun_rotation=math.atan2(sg*.72,-.55);sky.sun_disc=False
bg=wn.nodes['Background'];wn.links.new(sky.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.085
sun=bpy.data.lights.new('太陽','SUN');sun.energy=4.6;sun.angle=math.radians(.9);sun.color=(1,.955,.90);so=bpy.data.objects.new('太陽',sun);tk.objects.link(so);d=Vector((sg*.72,-.55,.72)).normalized();so.rotation_euler=d.to_track_quat('Z','Y').to_euler()
V={'quarter-left':((sg*18.6,2.5,6.3),(sg*8.7,1.75,.05),24),'quarter-right':((sg*18.6,2.5,-6.3),(sg*8.7,1.75,-.05),24),'front':((sg*24,1.9,0),(sg*9.5,1.72,0),15),'side':((sg*8.4,1.9,16),(sg*8.4,1.78,0),18.5),'high':((sg*17.5,6.0,5.2),(sg*9.0,1.9,.1),25),'low':((sg*15.2,.55,3.9),(sg*10,1.45,.1),32),'lamps':((sg*13.9,1.9,2.4),(sg*10.45,1.42,.35),24),'door':((sg*12.4,2.0,5.2),(sg*9.4,1.7,1.4),26),'apron':((sg*14.2,1.0,2.3),(sg*10.3,.62,.1),24)}
rc=coll('21 レンダリング用カメラ')
for k,(e,t,f) in V.items():
    c=bpy.data.cameras.new('レンダ '+k);c.sensor_fit='VERTICAL';c.sensor_height=24;c.lens=12/math.tan(math.radians(f/2));c.clip_end=2000;o=bpy.data.objects.new(c.name,c);rc.objects.link(o);E,T=v3(e),v3(t);o.location=E;o.rotation_euler=(T-E).to_track_quat('-Z','Y').to_euler()
scene.camera=bpy.data.objects['レンダ quarter-left']
scene.render.engine='CYCLES';scene.cycles.samples=int(opt('samples',96));scene.cycles.use_denoising=True;scene.cycles.max_bounces=10;scene.cycles.transparent_max_bounces=24;scene.cycles.device='CPU'
W,H=map(int,opt('size','1600x1000').split('x'));scene.render.resolution_x=W;scene.render.resolution_y=H;scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX';scene.view_settings.look=next((l for l in('AgX - High Contrast','High Contrast') if l in [i.identifier for i in scene.view_settings.bl_rna.properties['look'].enum_items]),'None')
scene.view_settings.exposure=.45
scene.unit_settings.system='METRIC';scene['車両']='JR東海383系 A4編成 '+('1号車 クロ383-4' if NO==1 else '6号車 クモハ383-4');scene['注意']='寸法は写真測量による推定で、図面値ではない。動く部分・方向幕はWeb版が正。'
out=Path(opt('out',root));out.mkdir(parents=True,exist_ok=True)
if not views or 'save' in views:
    bpy.ops.file.pack_all();bpy.context.preferences.filepaths.save_version=0;dst=root/(tag+'_master.blend');bpy.ops.wm.save_as_mainfile(filepath=str(dst.resolve()),compress=True)
    bpy.ops.wm.open_mainfile(filepath=str(dst.resolve()));o=bpy.data.objects;bb=[q.matrix_world@Vector(p) for q in o if q.type=='MESH' and q.users_collection[0].name[:2] in('01','02','03','04','05','06','07','08') for p in q.bound_box]
    print('MASTER',dst.stat().st_size,'objects',len(o),'meshes',len(bpy.data.meshes),'materials',len(bpy.data.materials),'packed',sum(bool(i.packed_file) for i in bpy.data.images),'/',len(bpy.data.images),'size',[round(max(b[i] for b in bb)-min(b[i] for b in bb),3) for i in range(3)],flush=True)
    print('COLLECTIONS',[(c.name,len(c.objects)) for c in bpy.data.collections]);scene=bpy.context.scene
for k in views:
    if k=='save':continue
    scene.camera=bpy.data.objects['レンダ '+k];scene.render.filepath=str((out/f'{tag}_{k}.png').resolve());bpy.ops.render.render(write_still=True);print('RENDER',k,flush=True)
