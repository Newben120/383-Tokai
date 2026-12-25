# Any interior surface seen first from outside through opaque skin? Cast rays from 14 exterior cameras.
import bpy,sys,collections
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]);[bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type in('MESH','CURVE') and (o.hide_render or o.name[:2] in('草地','山並','まく','レー','道床'))];s=bpy.context.scene;dg=bpy.context.evaluated_depsgraph_get();sg=int(sys.argv[2]);R=collections.Counter();ex={}
see=('clear-lamp','glass','Glass','windscreen','exit','lens','rollGlass')
cams=[(sg*x,z,y) for x,y,z in((17,2,6),(17,2,-6),(20,1.8,0),(9,1.8,9),(9,1.8,-9),(14,5,4),(14,5,-4),(14,.7,4),(14,.7,-4))];n=0
for e in cams:
    e=Vector((e[0],-e[1],e[2]))
    for i in range(110):
        for j in range(70):
            t=Vector((sg*(7.2+3.9*i/110),0,.15+3.4*j/70)) if abs(e.y)>5 else Vector((sg*10.2,-1.5+3*i/110,.15+3.4*j/70))
            d=(t-e).normalized();at=e.copy()
            for _ in range(8):
                h,loc,nn,k,ob,m=s.ray_cast(dg,at,d)
                if not h:break
                me=ob.data
                if ob.modifiers:break
                if not me.materials:at=loc+d*.0005;continue
                mat=me.materials[me.polygons[k].material_index].name
                if any(q in mat for q in see) and not mat.startswith('C.'):break
                n+=1
                if nn.dot(d)>0:
                    key=(ob.name.split('#')[0],mat);R[key]+=1;ex.setdefault(key,(round(loc.x,2),round(loc.z,2),round(-loc.y,2)))
                break
print('RAYS',n)
for k,c in R.most_common(25):print(c,k,ex[k])
