"""Three original, side-on Cycles location paintings.
blender --background --factory-startup --python modern.py -- pool 1600 12
Use 3200 as width to write the final WebP asset. Smaller runs are temporary.
"""
import bpy, sys, os, math, random
from pathlib import Path
from math import sin,cos,pi,tau,sqrt
from mathutils import Vector as V, Matrix
from collections import defaultdict

root=Path(__file__).resolve().parents[2]
work=root/'.tmp'/'modern'
args=sys.argv[sys.argv.index('--')+1:]
room=args[0]
width=int(args[1]) if len(args)>1 else 1600
samples=int(args[2]) if len(args)>2 else 12
rng=random.Random(37486)
U=rng.uniform
pick=rng.choice
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='HIP'
prefs.refresh_devices()
for device in prefs.devices:
    device.use=device.type=='HIP' and '7900' in device.name
    if device.use:print('RENDER DEVICE',device.name,flush=True)
S.cycles.device='GPU'
S.cycles.samples=samples
S.cycles.use_denoising=True
S.cycles.denoiser='OPENIMAGEDENOISE'
S.cycles.max_bounces=6
S.cycles.glossy_bounces=4
S.cycles.transmission_bounces=5
S.cycles.diffuse_bounces=3
S.cycles.sample_clamp_indirect=7
S.cycles.use_adaptive_sampling=True
S.cycles.adaptive_threshold=.018 if width>=3200 else .065
S.render.resolution_x=width;S.render.resolution_y=round(width*9/40)
S.render.resolution_percentage=100
S.render.image_settings.file_format='WEBP' if width>=3200 else 'PNG'
S.render.image_settings.quality=94
S.render.image_settings.color_mode='RGB'
S.render.filepath=str(root/'public'/'case'/(room+'.webp')) if width>=3200 else str(work/(room+'.png'))
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
S.view_settings.exposure=.25
def rgb(hex):
    if not isinstance(hex,str):return hex
    return tuple(((int(hex[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))
def shade(h,k):return tuple(x*k for x in rgb(h))
def obj(name,data):
    o=bpy.data.objects.new(name,data)
    S.collection.objects.link(o)
    return o
W=bpy.data.worlds.new('Civil twilight')
S.world=W;W.use_nodes=True
W.node_tree.nodes['Background'].inputs['Color'].default_value=(*rgb('31456A'),1)
W.node_tree.nodes['Background'].inputs['Strength'].default_value=.24
ang=math.radians(13.5)
cam=obj('Orthographic cutaway',bpy.data.cameras.new('Portrait lens'))
cam.data.type='ORTHO';cam.data.ortho_scale=3200/90;cam.data.clip_end=230
cam.location=(0,-42*cos(ang),42*sin(ang)+100/90/cos(ang))
cam.rotation_euler=(pi/2-ang,0,0);S.camera=cam

def mat(name,h,r=.4,metal=0.,bump=0.,scale=8.,light=0.,var=.22):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nt=m.node_tree;N=nt.nodes.new;link=nt.links.new
    p=nt.nodes['Principled BSDF'];C=rgb(h)
    p.inputs['Base Color'].default_value=(*C,1)
    p.inputs['Roughness'].default_value=r
    p.inputs['Metallic'].default_value=metal
    if light:
        p.inputs['Emission Color'].default_value=(*C,1)
        p.inputs['Emission Strength'].default_value=light
    if bump:
        tex=N('ShaderNodeTexCoord');noise=N('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=scale
        noise.inputs['Detail'].default_value=4.5
        noise.inputs['Roughness'].default_value=.68
        link(tex.outputs['Object'],noise.inputs['Vector'])
        ramp=N('ShaderNodeValToRGB')
        for e,t in zip(ramp.color_ramp.elements,[-1,1]):
            e.position=.5+t*.24;e.color=(*shade(h,1.+t*var),1.)
        link(noise.outputs['Fac'],ramp.inputs[0]);link(ramp.outputs[0],p.inputs['Base Color'])
        b=N('ShaderNodeBump')
        b.inputs['Strength'].default_value=.65;b.inputs['Distance'].default_value=bump
        link(noise.outputs['Fac'],b.inputs['Height']);link(b.outputs['Normal'],p.inputs['Normal'])
        rough=N('ShaderNodeMapRange')
        rough.inputs['To Min'].default_value=max(.03,r-.09)
        rough.inputs['To Max'].default_value=min(1.,r+.09)
        link(noise.outputs['Fac'],rough.inputs[0]);link(rough.outputs[0],p.inputs['Roughness'])
    return m
def emit(h,k=2.):return mat('Light '+str(h),h,.29,light=k)
iron=mat('Cast iron','141D29',.32,.54,.002,8)
rubber=mat('Rubber','0A1121',.55)
brass=mat('Champagne brass','E7AF5E',.235,.86,.0012,30)
bronze=mat('Bronzed frames','825631',.28,.79,.001,22)
steel=mat('Stainless steel','CCDEE2',.18,.94)
cream=mat('Ivory lacquer','F1E0BD',.31,.07,.0006,19)
stone=mat('Limestone','D9CBB9',.34,.02,.005,4)
navy=mat('Blue marble','12293E',.22,.18,.003,2.1,var=.52)
teal=mat('Lagoon glazed tile','14546A',.22,.17,.0026,6.1)
green=mat('Fronds','34734C',.37,.01,.006,9)
mint=mat('Young fronds','72A548',.36,.01,.004,8)
wood=mat('Walnut','6C351F',.27,.05,.004,3.3,var=.46)
cloth=mat('Fine linen','DFCDBA',.77,.0,.014,110)
red=mat('Chili leather','B82F24',.37,.02,.002,32)
frost=emit('FFD198',6)
tungsten=emit('FFBB69',12)
cool=emit('A7ECFF',5)
starlight=emit('CDE8FF',1.9)
goldglow=emit('FFAF54',2.7)

# Mesh batches keep the thousands of panes, tiles and fittings inexpensive.
batches=defaultdict(lambda:[[],[]])
def mesh(v,f,m,b=0,smooth=False):
    verts,faces=batches[m,b,smooth]
    base=len(verts)
    verts.extend(v)
    faces.extend(tuple(base+i for i in p) for p in f)
def bake():
    for (m,b,smooth),(v,f) in batches.items():
        me=bpy.data.meshes.new(m.name)
        me.from_pydata(v,[],f);me.update()
        o=obj(m.name,me)
        me.materials.append(m)
        if smooth:
            for p in me.polygons:p.use_smooth=True
        if b:
            mod=o.modifiers.new('Worn edges','BEVEL')
            mod.width=b;mod.segments=3 if width>=3200 else 2
            mod.limit_method='ANGLE';mod.harden_normals=True
            mod.use_clamp_overlap=False
            norm=o.modifiers.new('Weighted light','WEIGHTED_NORMAL')
    print('Geometry',sum(len(v) for v,f in batches.values()),'vertices',len(batches),'batches',flush=True)
cubeFaces=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
def box(x,y,z,w,d,h,m,b=0,a=0):
    matrix=Matrix.Rotation(a,3,'Z') if isinstance(a,(int,float)) else a
    v=[]
    for zz in (-h*.5,h*.5):
        for xx,yy in ((-w,-d),(w,-d),(w,d),(-w,d)):
            v.append(V((x,y,z))+matrix@V((xx/2,yy/2,zz)))
    mesh(v,cubeFaces,m,min(b,w*.36,d*.36,h*.36))
def rod(a,b,r,m,n=12,r2=None):
    a=V(a);b=V(b);d=(b-a).normalized()
    e=d.orthogonal().normalized();g=d.cross(e)
    if r2 is None:r2=r
    v=[p+q*(cos(i*tau/n)*e+sin(i*tau/n)*g) for p,q in ((a,r),(b,r2)) for i in range(n)]
    f=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    mesh(v,f,m,0,True)
    mesh(v,[tuple(reversed(range(n))),tuple(range(n,2*n))],m)
def cylinder(x,y,z,r,h,m,n=24,r2=None):
    rod((x,y,z),(x,y,z+h),r,m,n,r2)
def ball(x,y,z,r,m,scale=(1,1,1),n=16):
    v=[];f=[]
    for i in range(n//2+1):
        a=pi*i/(n//2)
        for j in range(n):
            t=tau*j/n
            v.append((x+r*scale[0]*sin(a)*cos(t),y+r*scale[1]*sin(a)*sin(t),z+r*scale[2]*cos(a)))
            if i:
                p=n*(i-1);u=(j+1)%n
                f.append((p+j,p+j+n,p+u+n,p+u))
    mesh(v,f,m,0,True)
def arc(center,r,thick,m,u=(1,0,0),v=(0,0,1),start=0,stop=tau,n=40):
    points=[V(center)+r*(V(u)*cos(a)+V(v)*sin(a)) for a in [start+i*(stop-start)/n for i in range(n+1)]]
    for p,q in zip(points,points[1:]):rod(p,q,thick,m,8)
def lamp(x,y,z,power,col='FFD093',size=1,aim=None,length=None):
    l=bpy.data.lights.new('Fixture','AREA' if aim is not None else 'POINT')
    o=obj('Fixture',l);o.location=(x,y,z);l.energy=power;l.color=rgb(col)
    if aim is not None:
        o.rotation_euler=(V(aim)-o.location).to_track_quat('-Z','Y').to_euler()
        l.shape='RECTANGLE';l.size=size;l.size_y=length or size
    else:l.shadow_soft_size=size
def pot(x,y,k=1):
    cylinder(x,y,.01,.25*k,.63*k,navy,32,.34*k)
    for h in [.06,.58,.64]:cylinder(x,y,h*k,(.27+h*.14)*k,.022*k,brass,32)
    for j in range(31):
        a=U(0,tau);D=U(.4,1.12)*k;H=U(.45,1.85)*k
        vv=[];ff=[]
        for i in range(9):
            t=i/8;s=sin(pi*t)**.79*.079*k
            h=H*t+.39*k*sin(t*pi)+.58*k
            u=t*t*D
            for side in [-1,0,1]:
                vv.append((x+cos(a)*u-side*s*sin(a),y+sin(a)*u+side*s*cos(a),h-abs(side)*s*.43))
            if i:
                for b in range(2):
                    q=(i-1)*3+b;ff.append((q,q+3,q+4,q+1))
        mesh(vv,ff,pick([green,green,mint]))
def tiles(y1,y2,w,d,materials,gap=.012,z=0):
    box(0,(y1+y2)/2,z-.075,37,y2-y1,.13,iron)
    y=y1+d/2
    while y<y2+.001:
        x=-math.ceil(18/w)*w+w/2
        while x<18.5:
            box(x,y,z-.028,w-gap,d-gap,.052,pick(materials),.004)
            x+=w
        y+=d
def sconce(x,y,z,k=1):
    box(x,y,z,.22*k,.17*k,1.34*k,bronze,.035*k)
    rod((x,y-.09,z-.46*k),(x,y-.09,z+.46*k),.078*k,frost,18)
    for h in [-.48,.48]:cylinder(x,y-.09,z+k*h-.07*k,.099*k,.14*k,brass)
    lamp(x,y-.29,z,52*k,'FFB369',.26*k)
def skyline(y,z0):
    sky=emit('183759',1.4)
    box(0,y+.96,z0+3.,39,.1,11,sky)
    tones=[emit(h,v) for h,v in [('FFCE97',2.2),('A7CFFF',1.4),('579DAC',.85),('DE9845',1.58)]]
    for layer in [0,1]:
        mats=[emit(h,.73) for h in (['234366','192B4A','293452'] if not layer else ['0A1B37','17243E','12283C'])]
        x=-19.
        while x<19:
            w=U(.35,1.14);h=U(.85,2.98)-layer*.65
            Y=y+.36-layer*.5
            box(x+w/2,Y,z0+h*.5,w,.19,h,pick(mats))
            if rng.random()<.28:box(x+w*.4,Y,z0+h+.2,.022,.02,.44,mats[0])
            for i in range(1,int(h/.157)):
                for j in range(1,int(w/.13)):
                    if rng.random()<.49:box(x+j*.13,Y-.11,z0+i*.15,.062,.02,.041,pick(tones))
            x+=w+.03
    for j in range(130):ball(U(-18,18),y+.44,z0+U(1.4,6),U(.003,.012),starlight,n=6)
def lounge(x,y,m):
    for z in [.13,.36]:box(x,y,z,1.97,.78,.085,wood,.035)
    box(x,y,.435,1.92,.72,.117,m,.054)
    for dx in [-.82,.82]:
        for dy in [-.29,.29]:cylinder(x+dx,y+dy,0,.033,.39,brass)
    box(x-.96,y,.78,.115,.73,.88,m,.05,Matrix.Rotation(-.32,3,'Y'))
    for j in range(2):rod((x+.5,y-.28,.569+j*.12),(x+.5,y+.28,.569+j*.12),.073,cloth,16)
def pool():
    S.view_settings.exposure=-.24
    deck=[mat('Wet limestone',c,.238,.035,.006,4,var=.38) for c in ['81979D','9AA6A4','81939F','88979B']]
    tiles(-14.4,0,.8,.8,deck)
    for y in [-1.16,-11.74]:
        box(0,y,.001,37,.39,.009,navy)
        for h in [-.22,.22]:box(0,y+h,.007,37,.032,.012,brass)
        for j in range(-39,40):
            box(j*.48,y,.008,.188,.188,.01,cream,0,pi/4)
            box(j*.48,y,.015,.119,.119,.01,teal,0,pi/4)
    for j in range(-22,23):
        for h in [-.32,-.27,-.22,-.17,-.12]:box(j*.8+.4,h,.004,.75,.024,.01,bronze)
    box(0,5.1,-1.1,37,10.2,1.71,navy)
    for side in [-1,1]:
        box(side*15.64,4.85,-.035,4.8,9.7,.07,stone,.015)
        for k in range(13):
            box(side*15.64,k*.79,.003,4.8,.019,.007,navy)
    for y in [.29,8.66]:
        for j in range(-17,17):box(j*.8+.4,y,.017,.787,.63,.055,cream,.007)
    box(0,9.44,.003,26.54,.99,.055,stone)
    aqua=mat('Micro rippled turquoise','036D87',.105,.08,.026,3.65,.49,.71)
    p=aqua.node_tree.nodes['Principled BSDF']
    p.inputs['Coat Weight'].default_value=.12
    p.inputs['Coat Roughness'].default_value=.09
    nt=aqua.node_tree
    nt.links.new(nt.nodes['Bump'].outputs[0],p.inputs['Coat Normal'])
    # Two scales of surface ripple and refracted caustics on the tiled basin.
    N=nt.nodes.new;link=nt.links.new
    xy=N('ShaderNodeTexCoord').outputs['Object']
    warp=N('ShaderNodeTexNoise');warp.inputs['Scale'].default_value=1.6
    link(xy,warp.inputs['Vector'])
    add=N('ShaderNodeVectorMath');add.operation='ADD'
    link(xy,add.inputs[0]);link(warp.outputs['Color'],add.inputs[1])
    vor=N('ShaderNodeTexVoronoi');vor.feature='DISTANCE_TO_EDGE'
    vor.inputs['Scale'].default_value=1.95
    link(add.outputs[0],vor.inputs['Vector'])
    caustic=N('ShaderNodeValToRGB')
    for e,d,col in zip(caustic.color_ramp.elements,[.001,.068],['16D9D3','006581']):
        e.position=d;e.color=(*rgb(col),1)
    link(vor.outputs[0],caustic.inputs[0]);link(caustic.outputs[0],p.inputs['Emission Color'])
    p.inputs['Emission Strength'].default_value=1.63
    def wave(x,y):
        return -.099+.009*sin(11*x+3*y)+.009*sin(13*y-.7*x)+.011*sin(6*y-1.5*x)
    nx=290;ny=106
    points=[];faces=[]
    for i in range(ny+1):
        for j in range(nx+1):
            x=-13.38+26.76*j/nx;y=.51+7.93*i/ny
            points.append((x,y,wave(x,y)))
            if i*j:
                k=(i-1)*(nx+1)+j-1
                faces.append((k,k+1,k+nx+2,k+nx+1))
    mesh(points,faces,aqua,0,True)
    for x in [-13.44,13.44]:
        box(x,4.54,.018,.39,8.03,.084,cream,.008)
    lineblue=mat('Pool blue','064BB8',.23,.08)
    cork=mat('Ivory floats','FFF9D8',.4,.01,light=.17)
    for y in [2.5,4.48,6.47]:
        rod((-13.3,y,-.047),(13.3,y,-.047),.024,navy)
        for j in range(188):
            x=-13.24+j*.141
            rope=red if abs(x)>11.64 else cork if (j//6)%2 else lineblue
            rod((x,y,-.053),(x+.118,y,-.053),.074,rope,10)
    for x in [-11.4,-4.85,6.2,11.56]:
        for v in (-.31,.31):
            u=x+v
            rod((u,.13,.06),(u,.13,.67),.035,steel)
            arc((u,.46,.67),.33,.036,steel,(0,1,0),(0,0,1),0,pi,16)
            rod((u,.79,.67),(u,.79,-.12),.036,steel)
            cylinder(u,.13,.04,.085,.045,steel)
            cylinder(u,.79,-.085,.063,.05,steel)
        rod((x-.3,.79,.029),(x+.3,.79,.029),.04,steel)
    # Recessed uplights in the pool walls and cool bounced light.
    for j in range(-6,7):
        x=j*1.97
        box(x,8.36,-.029,.48,.06,.042,cool)
        if j%2==0:lamp(x,7.89,.15,82,'46F5FF',.54)
        box(x,.58,.003,.39,.057,.027,cool)
    for x in [-12,-6,0,6,12]:
        lamp(x,3.33,4.75,223,'31F2E6',4.2,(x,4.3,0),1.35)
        lamp(x,-3.5,4.8,154,'79BEE4',4.6,(x,-5.,0),3.)
    skyline(10.62,-.37)
    for y,z,w,h,m in [(9.89,.32,.45,.75,navy),(9.7,.7,.28,.055,brass),(9.89,3.55,.55,1.32,navy),(9.6,2.91,.34,.083,brass),(9.6,2.98,.36,.053,frost)]:
        box(0,y,z,37,w,h,m,.009)
    for i in range(-4,5):
        x=4*i
        for a in [-1.71,-1.58,-.81,0,.81,1.58,1.71]:box(x+a,9.93,1.8,.056,.13,2.32,bronze,.009)
        box(x,9.89,2.12,3.9,.095,.05,brass)
        for r in [.31,.38,.62,.69]:arc((x,9.76,2.12),r,.019,brass,start=0,stop=pi,n=20)
        for a in range(13):
            ang=pi*a/12
            rod((x+.37*cos(ang),9.76,2.12+.37*sin(ang)),(x+.81*cos(ang),9.76,2.12+.81*sin(ang)),.011,brass,7)
        for j in range(15):box(x+(j-7)*.223,9.65,.326,.2,.08,.614,teal,.009)
        for v in [-1,1]:box(x+v*1.57,9.65,.34,.038,.047,.66,brass)
    for i in range(-5,5):
        x=i*4+2
        box(x,9.56,1.54,.59,.89,3.18,navy,.06)
        for v in [-.24,-.18,-.12,.12,.18,.24]:box(x+v,9.106,1.5,.029,.045,2.7,brass,.007)
        for z in [.08,.18,.29,2.67,2.79,2.92]:
            box(x,9.42,z,.76,1.02,.079,brass if z in [.18,2.79] else navy,.015)
        sconce(x,9.07,1.61)
        if abs(x)<15:
            lamp(x,8.96,2.62,113,'FFC274',.65,(x,7.6,0),.8)
    # Symmetric Art Deco service alcoves flank the pool.
    for d in [-1,1]:
        x=d*15.95
        box(x,8.18,2.24,4.38,.31,4.5,navy,.05)
        box(x,8.0,1.52,2.44,.12,3.12,wood,.045)
        for j in range(-8,9):box(x+j*.13,7.911,1.58,.105,.052,3.1,wood,.01)
        for v in [-1.21,0,1.21]:
            box(x+v,7.86,1.58,.032,.08,3.1,brass,.006)
        for v in [-.17,.17]:
            rod((x+v,7.745,.98),(x+v,7.745,1.68),.022,brass)
        for v in [-1.59,1.59]:sconce(x+v,7.83,1.98,.82)
        for r in [.43,.5,.71]:arc((x,7.86,2.26),r,.014,brass)
        for j in range(9):
            rod((x-1+j*.25,7.83,2.81),(x-.24+j*.06,7.83,1.71),.008,brass)
        pot(d*17.25,4.65,1.35)
        pot(d*13.86,7.27,.99)
        lounge(x,2.1,teal)
        lounge(x,4.54,cloth)
        lamp(x,4.23,3.99,443,'FFD58D',2.63,(x,3,0),2.1)
        for j in range(4):
            y=1.52+j*1.98;xx=13.98*d
            box(xx,y,.26,.58,.56,.5,navy,.06)
            box(xx,y,.54,.74,.69,.08,steel,.013)
            box(xx,y,.6,.71,.64,.055,teal,.008)
            box(xx+d*.26,y,.665,.14,.6,.12,cream,.022)
    for x in [-12,-8,-4,4,8,12]:
        rod((x,7.91,2.79),(x,7.91,5.1),.018,brass)
        cylinder(x,7.91,2.84,.12,.145,bronze)
        ball(x,7.91,2.66,.225,frost,n=24)
        arc((x,7.91,2.65),.23,.018,brass,(1,0,0),(0,1,0))
        lamp(x,7.91,2.29,49,'FFB861',.25)
    for x in [-15,-9,-3,3,9,15]:
        lamp(x,1.66,4.78,197,'FFD697',1.1,(x,-5,0),.76)
    for x in [-9.24,9.3]:
        pot(x,8.91,.73)
    for j in range(-15,16):
        h=2.4+.55*cos(j*.26)
        box(.109*j,9.31,h/2,.112,.38,h,navy,.008)
        box(.109*j,9.11,h/2,.022,.045,h,brass,.006)
    for r,m,y in [(.93,brass,9.06),(.866,bronze,8.96),(.81,navy,8.89)]:
        rod((0,y,1.78),(0,y-.09,1.78),r,m,64)
    for r in [.45,.73,.89]:arc((0,8.78,1.78),r,.014,brass,n=64)
    for j in range(60):
        a=tau*j/60
        def clock(r,y):return (r*sin(a),y,1.78+r*cos(a))
        rod(clock(.54 if j%5==0 else .65,8.73),clock(.714,8.73),.018 if j%5==0 else .008,goldglow)
    for a,r in [(5.15,.47),(.91,.638)]:
        rod((0,8.71,1.78),(sin(a)*r,8.71,1.78+cos(a)*r),.022,frost)
    ball(0,8.67,1.78,.068,brass)
    lamp(0,7.76,2.5,42,'FFD894',.6,(0,8.88,1.65),.61)
    for x in [-12.93,12.93]:
        cylinder(x,8.96,0,.042,1.85,steel)
        cylinder(x,8.96,0,.24,.065,brass)
        for j in range(8):
            arc((x,8.84,1.36),.409,.086,red if j%2 else cream,start=j*pi/4,stop=(j+1)*pi/4,n=9)
        arc((x,8.84,1.36),.519,.014,cream,n=36)
    # Rolled towels on a wheeled teak trolley.
    tx=-16.99;ty=.93
    for dx in [-.58,.58]:
        for dy in [-.265,.265]:
            cylinder(tx+dx,ty+dy,.09,.021,1.04,brass)
            ball(tx+dx,ty+dy,.064,.057,rubber,n=10)
    for z in [.17,.61,1.04]:
        box(tx,ty,z,1.3,.62,.059,wood,.013)
        for j in range(5):
            rod((tx-.465+j*.23,ty-.23,z+.137),(tx-.465+j*.23,ty+.21,z+.137),.105,cloth,24)
            rod((tx-.465+j*.23,ty-.244,z+.137),(tx-.465+j*.23,ty-.23,z+.137),.044,stone,16)
    pot(16.96,.98,.85)

glass=mat('Cut crystal','BCDEEA',.08,.1)
glass.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.82
bottleGlass=[mat('Wine','224031',.13,.33),mat('Cognac','8C4417',.17,.23),mat('Port','461F28',.22,.3)]
def bottles(x,y,z,k=1):
    m=pick(bottleGlass)
    cylinder(x,y,z,.064*k,.27*k,m,16)
    cylinder(x,y,z+.27*k,.064*k,.046*k,m,16,.026*k)
    cylinder(x,y,z+.316*k,.026*k,.116*k,m,16)
    cylinder(x,y,z+.42*k,.028*k,.023*k,pick([brass,cream,red]),16)
    cylinder(x,y,z+.075*k,.065*k,.121*k,pick([bronze,cream,navy]),16)
def goblet(x,y,z):
    cylinder(x,y,z,.059,.009,glass,20)
    cylinder(x,y,z,.007,.106,steel,10)
    cylinder(x,y,z+.103,.016,.077,glass,24,.068)
    cylinder(x,y,z+.18,.068,.091,glass,24,.054)
    arc((x,y,z+.272),.054,.0029,cream,(1,0,0),(0,1,0),n=24)
def podium(x,y,k=1):
    cylinder(x,y,0,.42*k,.05*k,bronze)
    cylinder(x,y,.05*k,.34*k,.12*k,brass,32,.09*k)
    cylinder(x,y,.17*k,.09*k,.82*k,iron)
    cylinder(x,y,.99*k,.12*k,.16*k,brass,24,.364*k)
    cylinder(x,y,1.12*k,.57*k,.056*k,brass,48)
    cylinder(x,y,1.174*k,.565*k,.036*k,navy,48)
def trophy(x,y,z,k,n):
    cylinder(x,y,z,.204*k,.129*k,navy,24)
    cylinder(x,y,z+.13*k,.163*k,.035*k,brass)
    cylinder(x,y,z+.166*k,.106*k,.232*k,brass,24,.041*k)
    cylinder(x,y,z+.39*k,.055*k,.072*k,brass,24,.176*k)
    if n%2:
        ball(x,y,z+.642*k,.234*k,brass,n=22)
        for h in [-.12,0,.12]:
            arc((x,y,z+(.642+h)*k),sqrt(.234**2-h*h)*k,.01*k,steel,(1,0,0),(0,1,0),n=20)
    else:
        cylinder(x,y,z+.46*k,.151*k,.397*k,brass,32,.249*k)
        cylinder(x,y,z+.85*k,.267*k,.036*k,brass)
        for d in [-1,1]:
            arc((x+d*.219*k,y,z+.685*k),.147*k,.024*k,brass,n=23)
def stadium():
    S.view_settings.exposure=-.46
    lacquer=mat('Polished slate','263446',.238,.2,.0037,4.2,var=.53)
    tiles(-14.4,4.8,1.24,.96,[lacquer])
    for y in [-11.91,-1.16]:
        box(0,y,.014,37,.49,.034,wood)
        for a in [-.29,-.19,.19,.29]:box(0,y+a,.032,37,.028,.012,brass)
    for j in range(86):
        box(-18+j*.424,.107,.014,.419,.16,.028,bronze)
    # A foreshortened association football pitch beyond the private box.
    turf=[mat('Mown grass',c,.72,0,.036,14,var=.57) for c in ['135322','287523']]
    stripe=mat('Chalk lines','E6F3E0',.57,light=.22)
    yc=19.46;z=-2.42;half=10.85;wide=4.22
    box(0,yc,z-.082,37,16,.14,turf[0])
    for i in range(20):box((i-9.5)*1.34,yc,z-.026,1.34,12.41,.05,turf[i%2])
    def line(a,b,t=.016):rod((*a,z+.008),(*b,z+.008),t,stripe,7)
    def rect(x,y,w,h):
        for s in [-1,1]:
            line((x-w,y+s*h),(x+w,y+s*h));line((x+s*w,y-h),(x+s*w,y+h))
    rect(0,yc,half,wide)
    line((0,yc-wide),(0,yc+wide))
    arc((0,yc,z+.011),2.19,.018,stripe,(1,0,0),(0,.654,0),n=72)
    cylinder(0,yc,z,.07,.023,stripe)
    for d in [-1,1]:
        rect(d*(half-1.58),yc,1.58,2.57)
        rect(d*(half-.56),yc,.56,1.25)
        cylinder(d*(half-2.14),yc,z,.05,.021,stripe)
        arc((d*(half-2.14),yc,z+.01),1.8,.017,stripe,(-d,0,0),(0,.65,0),-.95,.95,34)
        for side in [-1,1]:
            x=half*d;v=yc+side*.674
            cylinder(x,v,z,.025,.61,stripe,10)
            rod((x,v,z+.61),(x+d*.46,v,z+.49),.015,stripe)
            cylinder(x+d*.46,v,z,.011,.49,stripe,10)
            cylinder(x,yc+wide*side,z,.011,.35,cream,8)
            box(x+d*.055,yc+wide*side,z+.32,.13,.015,.078,red)
        rod((half*d,yc-.674,z+.61),(half*d,yc+.674,z+.61),.022,stripe)
        for j in range(15):
            v=yc-.68+j*.097
            rod((d*half,v,z+.608),(d*(half+.459),v,z+.49),.003,cream,6)
            cylinder(d*(half+.46),v,z,.003,.49,cream,6)
        for j in range(6):
            rod((d*(half+.46),yc-.68,z+.09*j),(d*(half+.46),yc+.68,z+.09*j),.003,cream,6)
    blue=emit('1E5CC1',1.07);cyan=emit('A9F3FF',2.2);white=emit('C7E7FF',13)
    stands=mat('Stadium decks','384158',.5)
    chair=[mat('Stadium seats',h,.4,light=.099) for h in ['1859AC','0D3078','366BD5','DEA342','848FA6','282E47']]
    sky=emit('1C2C5B',.64)
    box(0,34.3,-2.13,45,.21,10,sky)
    for side in [-1,1]:
        y0=yc+side*5.44
        for i in range(-22,23):
            box(i*.71,y0,z+.099,.708,.09,.196,blue if i%6 else goldglow)
            box(i*.71,y0-.051,z+.189,.69,.005,.016,cyan)
    # Sweeping banks of individually modelled seats, aisle lights and railings.
    for j in range(13):
        level=z+.086+j*.051+(.147 if j>6 else 0)
        y0=yc+6.21+j*.162
        for section in range(-6,7):
            x=section*2.61
            y=y0-((abs(x)/15.5)**2)*1.22
            box(x,y,level-.103,2.615,.19,.224,stands)
            box(x-1.184,y,level+.025,.23,.17,.039,stone)
            if j in [0,7]:
                box(x,y-.094,level+.103,2.59,.069,.194,blue)
                box(x,y-.13,level+.176,2.585,.015,.02,cyan)
                continue
            for k in range(17):
                u=x-.967+k*.132
                color=pick(chair[:3]) if j not in [5,11] else chair[3]
                if (k+j*2+section)%11==0:color=chair[4]
                box(u,y,level+.035,.12,.121,.037,color,.009)
                box(u,y+.035,level+.116,.118,.042,.127,color,.012,Matrix.Rotation(-.14,3,'X'))
    for j in range(9):
        y0=yc-6.83-j*.224
        level=z+.12+j*.061
        for n in range(-87,88):
            if n%16==0:continue
            u=.155*n
            y=y0+u*u*.00314
            box(u,y,level,.136,.056,.17,pick(chair[:3]),.009)
    for x in [-11.74,-7.04,-2.35,2.35,7.04,11.74]:
        y=26.53-abs(x)*.033
        box(x,y,-1.505,2.43,.14,.357,iron,.011)
        for a in range(13):
            for b in range(3):
                box(x+(a-6)*.177,y-.098,-1.62+b*.115,.126,.052,.076,white)
        for d in [-1,1]:cylinder(x+d*.92,y,-1.357,.028,1.11,iron,8)
        lamp(x,y-.43,-1.68,78,'AFD8FF',2.84,(x,24.72,-2.61),.36)
    for x in [-12,-6,0,6,12]:
        lamp(x,yc,6,886,'DFEFFF',5,(x,yc,-2.44),5)
        S.objects[-1].visible_glossy=False
    for y in [14.8,24.36]:
        for x in [-11,-4,4,11]:
            lamp(x,y,2.1,235,'ECF7FF',.58,(x*.82,yc*.54+y*.46,-2.45),.45)
            S.objects[-1].visible_glossy=False
    # Metal-framed panoramic glass with an open, unobstructed center view.
    for x in [-12.42,-8.18,-4.21,4.21,8.18,12.42]:
        box(x,4.44,2.53,.115,.287,5.24,iron,.017)
        box(x,4.28,2.31,.031,.021,4.68,bronze,.004)
    box(0,4.2,.06,36,.3,.152,iron,.014)
    box(0,4.2,.166,36,.24,.025,cool)
    for x in [-11.37,-6.06,6.06,11.37]:
        rod((x,3.45,3.49),(x,3.45,5.51),.013,brass)
        cylinder(x,3.45,3.43,.188,.34,bronze,32,.053)
        ball(x,3.45,3.39,.121,frost,n=18)
        lamp(x,3.45,3.11,82,'FFD99D',.17)
    club=mat('Espresso tufted leather','772923',.34,.18,.0028,41)
    def seat(x,y,a):
        def bit(u,v,h,w,d,z,m,b):
            box(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),h,w,d,z,m,b,a)
        cylinder(x,y,0,.373,.076,bronze)
        cylinder(x,y,.075,.118,.36,iron)
        bit(0,0,.47,1.023,.86,.22,club,.088)
        bit(0,-.398,.919,.96,.17,.972,club,.073)
        bit(0,-.491,.974,.813,.06,.72,wood,.022)
        for j in range(-4,5):bit(j*.084,-.528,.975,.023,.031,.665,bronze,.009)
        for d in [-1,1]:
            bit(d*.502,.033,.703,.136,.822,.292,club,.051)
            bit(d*.502,.033,.797,.142,.663,.03,brass,.01)
    for d in [-1,1]:
        for j in [2.23,7.89]:
            x=d*j
            for a in [-1,1]:seat(x+a*.998,2.31,.25*a)
            podium(x,2.48,.73)
            bottles(x-.093,2.55,.888,.94)
            goblet(x+.139,2.43,.889)
            goblet(x-.24,2.35,.89)
        pot(11.94*d,1.36,1.24)
        pot(5.06*d,3.36,.82)
        lamp(6*d,2.51,4.44,493,'D7EAFF',5.36,(6*d,.23,0),1.55)
    for side in [-1,1]:
        x=side*15.4
        box(x,4.14,2.4,5.84,.474,4.8,wood,.052)
        for n in range(43):
            box(x+(n-21)*.126,3.883,2.3,.099,.065,4.61,wood,.013)
        for u in [-2.58,-2.51,2.51,2.58]:
            box(x+u,3.75,2.3,.038,.131,4.63,brass,.009)
        for u in [-2.14,2.14]:sconce(x+u,3.6,2.64,1.19)
        box(x,3.671,2.32,3.56,.338,3.54,iron,.033)
        for u in [-1.755,0,1.755]:box(x+u,3.373,2.35,.061,.374,3.62,brass,.014)
        for j in range(4):
            z0=.77+j*1.032
            box(x,3.306,z0,3.61,.486,.088,wood,.014)
            box(x,3.042,z0,3.63,.039,.036,brass,.007)
            box(x,3.09,z0-.063,3.57,.024,.025,frost)
            lamp(x,3.14,z0-.096,36,'FFC75B',3.31,(x,3.28,z0-.93),.11)
            if j==3:continue
            if side<0:
                for k in range(15):
                    if k==7 or rng.random()<.11:continue
                    u=x+(k-7)*.224
                    bottles(u,3.29,z0+.051,U(.81,1.34))
                    if k%2:goblet(u+.09,3.133,z0+.051)
            else:
                for k in [-1.36,-.53,.53,1.36]:
                    trophy(x+k,3.23,z0+.052,U(.69,1.),j+round(k*4))
        lamp(x,1.6,4.27,392,'FFD688',2.96,(x,1.8,0),1.63)
    x=-15.43
    box(x,1.42,.672,4.8,.84,1.35,navy,.04)
    for i in range(-24,25):
        box(x+i*.096,.984,.662,.083,.071,1.167,wood,.015)
    box(x,1.42,1.35,5.08,1.06,.125,navy,.024)
    box(x,.95,1.27,4.95,.061,.039,frost)
    for x in [-17.06,-15.49,-13.92]:
        cylinder(x,.44,.01,.277,.041,brass)
        cylinder(x,.44,.047,.052,.686,steel)
        cylinder(x,.44,.742,.291,.124,club,32)
        arc((x,.44,.309),.196,.019,brass,(1,0,0),(0,1,0),n=22)
        goblet(x+.2,1.27,1.421);bottles(x-.114,1.42,1.421,1.1)
    for x in [13.81,15.52,17.23]:
        box(x,1.78,.57,1.12,.98,1.14,navy,.04)
        box(x,1.78,1.16,1.153,1.017,.054,brass,.012)
        trophy(x,1.78,1.206,1.28 if x!=15.52 else 1.84,0 if x==15.52 else 1)
    for x in [-15,-9,-3,3,9,15]:
        lamp(x,-4.8,4.96,172,'ADC8FF',4.7,(x,-5.5,0),2.15)
        lamp(x,-.38,4.28,198,'FFAB60',1.9,(x,2.22,.69),.77)
    lamp(0,4.51,1.43,118,'DCFAFF',4.63,(0,1.3,0),1.15)
    # Table service, mouth-blown lamps, and an opera-glass viewing stand.
    for x in [-7.89,-2.23,2.23,7.89]:
        cylinder(x+.01,2.233,.893,.068,.032,brass)
        cylinder(x+.01,2.233,.929,.018,.129,brass)
        cylinder(x+.01,2.233,1.05,.122,.134,frost,22,.074)
        lamp(x+.01,2.13,1.106,8,'FFAC56',.14)
    x=-10.62
    for a in [0,2.094,4.189]:
        rod((x+.46*cos(a),2.12+.46*sin(a),.008),(x,2.12,1.32),.029,bronze)
    cylinder(x,2.12,1.2,.075,.285,brass)
    for d in [-1,1]:
        for y,r,m,k in [(2.1,.098,navy,.33),(2.256,.117,brass,.055),(1.893,.062,rubber,.13)]:
            rod((x+.128*d,y-k*.5,1.527),(x+.128*d,y+k*.5,1.527),r,m,24)
    x=10.52
    for z in [.24,.96]:box(x,1.44,z,1.35,.788,.054,wood,.021)
    for u in [-.592,.592]:
        for a in [-.316,.316]:
            cylinder(x+u,1.44+a,.08,.028,1.05,brass)
            ball(x+u,1.44+a,.073,.073,rubber)
    for u in [-.329,.329]:
        cylinder(x+u,1.44,1.006,.265,.032,steel)
        ball(x+u,1.44,1.1,.239,steel,(1,1,.774),32)
        ball(x+u,1.44,1.321,.046,brass)

def celestial(y):
    neb=mat('Northlight nebula','050D28',.83,light=.8)
    nt=neb.node_tree;N=nt.nodes.new;link=nt.links.new
    xyz=N('ShaderNodeTexCoord')
    mul=N('ShaderNodeVectorMath');mul.operation='MULTIPLY'
    mul.inputs[1].default_value=(.176,.3,.475)
    link(xyz.outputs['Object'],mul.inputs[0])
    n=N('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value=1.23;n.inputs['Detail'].default_value=8
    n.inputs['Roughness'].default_value=.64;n.inputs['Distortion'].default_value=.21
    link(mul.outputs[0],n.inputs['Vector'])
    ramp=N('ShaderNodeValToRGB')
    e=ramp.color_ramp.elements;e[0].position=.251;e[0].color=(*rgb('050D28'),1)
    e[1].position=.716;e[1].color=(*rgb('9E90C3'),1)
    for p,h in [(.428,'102044'),(.545,'254880'),(.587,'435E94'),(.643,'614B90')]:
        e.new(p).color=(*rgb(h),1)
    link(n.outputs[0],ramp.inputs[0])
    link(ramp.outputs[0],nt.nodes['Principled BSDF'].inputs['Emission Color'])
    box(0,y,2,38,.09,9,neb)
    stars=[emit('99DBFF',1.4),emit('FFCA90',2.6),emit('9EB4FF',5.8),emit('D3F3FF',13)]
    for j in range(2120):
        x=U(-17,17);z=U(-.4,4.28)
        r=.0026+.014*rng.random()**5
        t=pick(stars)
        ball(x,y-.13,z,r,t,n=6)
        if j%91==0:
            box(x,y-.18,z,.081,.004,.004,t)
            box(x,y-.18,z,.004,.004,.102,t)
    moon=mat('Pearl moon','E1E6E6',.38,.05,.024,6.74,1.19,.42)
    p=moon.node_tree.nodes['Principled BSDF']
    moon.node_tree.links.new(moon.node_tree.nodes['Color Ramp'].outputs[0],p.inputs['Emission Color'])
    ball(-2.618,y-.68,1.966,.454,moon,n=48)
    # Distant snowy mountains on the horizon.
    cliff=emit('12223D',.44)
    snow=emit('6279A2',.86)
    dark=emit('1B3055',.57)
    for j in range(52):
        x=U(-16,16);z=U(-.12,1.07)
        h=y-1.11-U(0,.35)
        slice=[(x-2,h,-.75),(x-.67,h,z*.63),(x,h,z),(x+.33,h,z*.89),(x+.85,h,z*.62),(x+1.9,h,-.75)]
        mesh(slice,[(0,5,4,3,2,1)],pick([cliff,dark]))
        mesh([slice[1],slice[2],slice[3],slice[4],(x+.29,h-.003,z*.773),(x+.04,h-.003,z*.82),(x-.41,h-.002,z*.638)],
            [(0,6,5,4,3,2,1)],snow)
def instrument(middle,axis,k=1):
    O=V(middle);A=V(axis).normalized()
    side=V((0,0,1)).cross(A).normalized()
    above=A.cross(side)
    paint=mat('Oxidised brass','C18B3C',.25,.86,.0034,9.5,var=.28)
    enamel=mat('Reflector enamel','0F3240',.22,.52,.0026,3.3)
    lens=mat('Sapphire objective','133465',.164,.87,.00031,3,.21)
    def pos(t,a=0,b=0):return O+k*(t*A+a*above+b*side)
    def tube(a,b,r,m,r2=None,offset=0,bias=0,n=44):
        rod(pos(a,offset,bias),pos(b,offset,bias),r*k,m,n,(r if r2==None else r2)*k)
    tube(-3.25,-2.85,.106,iron,.158)
    tube(-3.12,-2.65,.13,brass,.17)
    tube(-2.81,-2.16,.19,paint,.267)
    tube(-2.1,2.98,.285,paint,.462)
    tube(2.99,3.8,.536,enamel,.612)
    tube(3.8,3.854,.613,brass)
    tube(3.854,3.865,.565,iron)
    tube(3.865,3.879,.517,iron)
    # Slightly convex front element, modelled with an independent polished rim.
    face=[];quads=[]
    for j in range(15):
        radius=.49*j/14
        for i in range(64):
            a=tau*i/64
            face.append(pos(3.894+.056*(1-(j/14)**2),radius*cos(a),radius*sin(a)))
            if j:
                q=(j-1)*64
                l=(i+1)%64
                quads.append((q+i,q+l,q+l+64,q+i+64))
    mesh(face,quads,lens,0,True)
    arc(pos(3.88),.505*k,.012*k,bronze,above,side,n=64)
    for t,r in [(-3.21,.152),(-3.01,.171),(-2.81,.241),(-2.19,.326),(-1.99,.349),(-.46,.431),(.43,.455),(2.49,.503),(2.98,.551),(3.67,.625)]:
        tube(t-.053,t+.053,r,brass)
        tube(t-.024,t+.024,r+.003,bronze)
    for t in [-1.82,-1.69,-.74,.75,.838,2.29,2.41,2.65]:
        r=.295+(t+2.1)*.035
        tube(t-.022,t+.022,r,enamel)
    tube(-.49,.46,.414,enamel)
    for t,r in [(-2.14,.321),(-.5,.429),(.45,.461),(2.94,.55),(3.739,.625)]:
        for i in range(14):
            u=cos(tau*i/14);v=sin(tau*i/14)
            tube(t-.022,t+.022,.024,steel,offset=u*r,bias=v*r,n=8)
    for a,b in [(-.39,0),(.42,.31),(.42,-.31)]:
        tube(-1.98,2.8,.018,bronze,offset=a,bias=b)
    for t in [-1.5,-.77]:
        rod(pos(t,.25,-.18),pos(t,.58,-.18),k*.039,iron)
    tube(-2.05,-.31,.091,enamel,offset=.565,bias=-.18)
    for t in [-1.85,-1.53,-.74,-.46]:
        tube(t-.036,t+.036,.124,brass,offset=.565,bias=-.18)
    tube(-2.271,-2.05,.059,brass,offset=.565,bias=-.18)
    for a in [-2.9,-2.54,-1.14]:
        rod(pos(a,-.07,-.16),pos(a,-.07,-.379),k*.023,brass)
        rod(pos(a,-.07,-.378),pos(a,-.07,-.428),k*.086,iron,24)
def observeMount():
    for z,h,r,q,m in [(0,.13,1.65,1.65,navy),(.12,.04,1.61,1.61,brass),(.16,.09,1.42,1.27,iron),(.25,.17,1.12,.89,navy),(.42,.076,.885,.845,brass),(.49,.91,.76,.452,iron),(1.4,.14,.57,.62,brass),(1.54,.25,.62,.62,navy),(1.79,.14,.63,.57,brass),(1.93,.35,.49,.354,iron)]:
        cylinder(0,2.52,z,r,h,m,64,q)
    for i in range(32):
        a=i*tau/32
        rod((cos(a)*.744,2.52+sin(a)*.744,.57),(cos(a)*.493,2.52+sin(a)*.493,1.37),.017,bronze)
        cylinder(1.02*cos(a),2.52+1.02*sin(a),.306,.051,.043,brass,6)
    for i in range(68):
        a=i*tau/68
        box(cos(a)*.62,2.52+sin(a)*.62,1.68,.072,.033,.159,bronze,.004,a)
    for y in [1.855,3.185]:
        box(0,y,2.119,.64,.206,1.144,navy,.092)
        rod((0,y-.13,2.55),(0,y+.12,2.55),.408,brass,48)
        rod((0,y-.18,2.55),(0,y-.132,2.55),.341,iron,48)
        arc((0,y-.203,2.55),.283,.019,brass,n=48)
        for i in range(24):
            a=i*tau/24
            rod((.21*cos(a),y-.223,2.55+.21*sin(a)),(.32*cos(a),y-.223,2.55+.32*sin(a)),.008,brass)
        ball(0,y-.205,2.55,.125,brass)
    instrument((0,2.52,2.55),(.892,-.286,.358),1.03)
def globe(x,y,z,r):
    blue=mat('Celestial sphere','102D64',.28,.19,.0034,4.2,.105)
    ball(x,y,z,r,blue,n=32)
    for j in range(9):
        a=j*pi/9
        arc((x,y,z),r*1.019,.006,brass,(cos(a),sin(a),0),(0,0,1),n=24)
    for i in range(-3,4):
        h=i*.235
        arc((x,y,z+h*r),r*sqrt(1-h*h)*1.012,.006,brass,(1,0,0),(0,1,0),n=24)
    arc((x,y,z),r*1.25,.028,brass,n=40)
    for j in range(56):
        u=U(-1,1);v=U(-1,1)
        if u*u+v*v>.93:continue
        ball(x+u*r,y-sqrt(1-u*u-v*v)*r,z+v*r,.014,starlight,n=6)
    cylinder(x,y,z-r*1.25-.21,.127,.237,brass,22,.048)
def desk(x,y,display=False):
    paper=mat('Chart paper','DAC49F',.72,0,.001,83)
    bezel=mat('Phosphor screen','022039',.29,.11,light=.66)
    signal=emit('75F8F9',1.16)
    box(x,y,.88,3.66,1.1,.13,wood,.023)
    for d in [-1,1]:
        xx=x+d*1.34
        box(xx,y,.455,.759,.94,.845,wood,.019)
        for j in range(3):
            box(xx,y-.527,.229+j*.238,.696,.094,.212,wood,.015)
            box(xx,y-.58,.239+j*.238,.21,.026,.026,brass,.005)
    for j in range(4):
        box(x+U(-1.27,.72),y+U(-.29,.2),.955+j*.012,.46,.564,.013,paper,.002,U(-.6,.6))
    for j in range(3):rod((x+.78+j*.104,y-.261,1.04),(x+.78+j*.104,y+.377,1.04),.049,paper,18)
    if display:
        for j in [-1,1]:
            u=x+.598*j
            cylinder(u,y+.239,.968,.035,.493,iron)
            box(u,y+.199,1.474,1.171,.1,.718,iron,.023)
            box(u,y+.14,1.476,1.082,.022,.63,bezel)
            if j==1:
                for r in [.085,.161,.248]:arc((u,y+.117,1.48),r,.006,signal,n=36)
                rod((u-.4,y+.116,1.48),(u+.4,y+.116,1.48),.006,signal)
                rod((u,y+.116,1.201),(u,y+.116,1.75),.006,signal)
            else:
                for k in range(44):
                    xx=u-.48+k*.022
                    h=U(.013,.23)+.19*sin(k*.37)**4
                    box(xx,y+.115,1.205+h/2,.012,.009,h,signal)
            for k in range(30):ball(u+U(-.52,.52),y+.111,1.48+U(-.253,.253),U(.003,.009),starlight,n=6)
        lamp(x,y-.19,1.31,7,'4CD2FD',.641)
        box(x,y-.302,.989,.741,.287,.064,iron,.013)
        for j in range(4):
            for k in range(14):box(x-.331+k*.048,y-.412+j*.059,1.025,.041,.045,.022,steel)
    else:
        globe(x-.67,y,1.567,.295)
        for j in range(6):box(x+1.42,y,.966+j*.065,.427,.55,.064,pick([red,navy,bronze,teal]),.009,U(-.2,.2))
    for i in ([-1] if display else [1]):
        u=x+i*1.428
        cylinder(u,y+.31,.969,.161,.036,bronze)
        cylinder(u,y+.31,.989,.02,.65,brass)
        rod((u,y+.31,1.48),(u-i*.28,y+.02,1.78),.024,brass)
        cylinder(u-i*.28,y+.02,1.59,.233,.212,brass,32,.092)
        cylinder(u-i*.28,y+.02,1.57,.221,.034,frost)
        lamp(u-i*.28,y+.02,1.49,31,'FFB562',.18)
def observatory():
    S.view_settings.exposure=-.124
    woodpile=[mat('Parquet '+h,h,.294,.03,.0037,4,var=.43) for h in ['704432','593329','6A3F2E','684634','603727']]
    tiles(-14.04,6.84,1.514,.36,woodpile,.009)
    for y in [-11.94,-.73]:
        box(0,y,.009,37,.47,.023,navy)
        for d in [-1,1]:box(0,y+.24*d,.021,37,.021,.011,brass)
    # A compass rose inlaid flush with the promenade.
    for x,r in [(0,4.5),(-12.4,2.47),(12.4,2.47)]:
        y=-6.53
        for j,d in enumerate([.29,.32,.79,.835,.949,.988]):
            ring=[];faces=[];radius=d*r
            for i in range(145):
                a=tau*i/144
                for q in [radius,radius+(.03 if j%2 else .052)]:
                    ring.append((x+q*cos(a),y+q*sin(a),.005))
                if i:faces.append((2*i-2,2*i-1,2*i+1,2*i))
            mesh(ring,faces,brass if j%2 else bronze)
        for j in range(96):
            a=tau*j/96
            u=.851 if j%4==0 else .896
            rod((x+r*u*cos(a),y+r*u*sin(a),.007),(x+.93*r*cos(a),y+.93*r*sin(a),.007),.009,brass,6)
        for j in range(16):
            a=tau*j/16;d=.721 if j%2==0 else .477
            def pt(q,t):return (x+q*r*cos(a+t),y+q*r*sin(a+t),.009)
            mesh([pt(.12,0),pt(.224,-.17),pt(d,0)],[(0,1,2)],bronze)
            mesh([pt(.12,0),pt(.224,.17),pt(d,0)],[(0,2,1)],brass)
    celestial(9.46)
    wall=mat('Blue plaster','132039',.51,.16,.0064,8)
    for z,h,d,m in [(.41,.832,.864,navy),(.78,.22,.981,wood),(.92,.062,1.06,brass),(.99,.094,1.172,wood)]:
        box(0,6.4,z,37,d,h,m,.021)
    for j in range(-35,36):
        box(j*.531,5.929,.423,.488,.111,.705,wood,.018)
        box(j*.531,5.861,.423,.431,.044,.601,navy,.009)
    for x in [-13.52,-8.41,-4.74,4.74,8.41,13.52]:
        box(x,6.21,2.672,.462,.601,5.436,iron,.039)
        for j in range(-2,3):
            box(x+j*.077,5.87,2.354,.044,.107,4.708,brass if j%2 else bronze,.006)
        for z in [.081,.922,1.27,3.37,3.68]:
            box(x,6.06,z,.577,.717,.117,brass,.011)
        sconce(x,5.68,2.356,.85)
    for x in [-10.94,-6.58,6.58,10.94]:
        r=2.52 if abs(x)>9 else 1.88
        for j in [-1,0,1]:
            box(x+j*.652,6.477,2.651,.048,.14,3.45,bronze)
        for z in [1.54,3.27]:
            box(x,6.478,z,r*2,.134,.043,bronze)
        for d in [0,.126]:
            arc((x,6.441,2.28),r-d,.045,brass if d else iron,start=0,stop=pi,n=34)
    for q in [0,.114,.362]:
        arc((0,6.32,-1.19),5.483-q,.066,brass if q else iron,start=.413,stop=pi-.413,n=56)
    for d in [-1,1]:
        for j in range(4):
            arc((0,6.22,-1.17),5.55+.097*j,.027,bronze,start=.414,stop=pi-.414,n=56)
    # Two wall libraries of research volumes.
    pages=mat('Deckle paper','D2BB89',.76)
    binding=[mat('Book leather',h,.423,.09,.003,14) for h in ['7A2527','744425','124347','16263C','85532D','43422D','854138']]
    for x in [-15.93,15.93]:
        box(x,5.1,2.44,4.86,.347,4.95,wall)
        for j in range(5):
            box(x+(j-2)*1.102,4.72,2.32,.109,.68,4.62,wood,.009)
            box(x+(j-2)*1.102,4.356,2.32,.04,.029,4.66,brass,.008)
        for j in range(9):
            z=.63+j*.478
            box(x,4.637,z,4.562,.547,.049,wood,.007)
            box(x,4.345,z,4.579,.037,.02,bronze,.004)
            if j in [3,7]:
                lamp(x,4.322,z-.073,26,'FFB269',4.11,(x,4.529,z-.637),.1)
                box(x,4.279,z-.041,4.21,.028,.014,goldglow)
            for i in range(4):
                a=x+(i-2)*1.102+.092
                if j in [3,6] and (i+j)%3==0:
                    for k in range(3):
                        rod((a+.33+.144*k,4.293,z+.116),(a+.33+.144*k,4.888,z+.116),.079,pages,16)
                    continue
                while a<x+(i-1)*1.102-.158:
                    w=U(.036,.094);h=U(.241,.425)
                    f=U(4.373,4.473)
                    box(a+w/2,f+.143,z+.026+h/2,w,.289,h,pick(binding),.004)
                    for u in [.15,.82,.9]:
                        if rng.random()<.81:box(a+w/2,f-.005,z+.024+h*u,w*.79,.008,.009,brass)
                    a+=w+.006
        box(x,4.317,.382,4.63,.816,.767,wood,.031)
        lamp(x,2.8,3.8,296,'FFC984',2.721,(x,4.359,1.927),2.18)
    observeMount()
    desk(-11.05,2.2,False);desk(10.68,2.61,True)
    for x,k in [(-15.87,1.13),(15.937,1.24)]:
        podium(x,2,1)
        globe(x,2,2.24,.62*k)
        lamp(x,1.1,3.38,122,'FFC88F',1.112,(x,2,1.57),1.)
    # Tripod-mounted transit at the east window.
    for x,d in [(-6.738,-1),(6.468,1)]:
        for a in [.52,2.61,4.71]:
            v=V((x+.774*cos(a),2.382+.774*sin(a),.013))
            u=V((x,2.382,1.751))
            rod(v,u,.039,bronze,12,.066)
            rod(v.lerp(u,.325),v.lerp(u,.39),.068,brass)
        cylinder(x,2.382,1.642,.231,.202,iron)
        cylinder(x,2.382,1.743,.243,.056,brass)
        if d>0:instrument((x,2.382,1.965),(-.723,-.309,.609),.381)
        else:
            O=(x,2.382,2.761)
            for a in [0,.388,.85,1.4,2.02]:
                arc(O,.947,.017,brass,(cos(a),sin(a),0),(0,0,1),n=64)
            for a in [0,.319,-.504,1.37]:
                arc(O,.974,.024,brass,(cos(a),0,sin(a)),(0,1,0),n=64)
            ball(*O,.222,brass,n=22)
            rod((x,2.382,1.801),(x,2.382,3.79),.018,brass)
    for x in [-12.408,-8.38,8.38,12.408]:
        cylinder(x,1.14,0,.266,.096,bronze)
        cylinder(x,1.14,.08,.043,1.94,brass)
        cylinder(x,1.14,1.784,.231,.289,bronze,32,.131)
        cylinder(x,1.14,1.721,.216,.063,frost)
        lamp(x,1.14,1.67,55,'FFB469',.173)
    for x in [-15,-10,-5,0,5,10,15]:
        lamp(x,4.794,3.81,245,'76B6FF',3.25,(x,-1.22,.49),1.5)
        lamp(x,-6.3,5.74,89,'649AFE',4.19,(x,-5.97,0),2.6)
    for x in [-6.738,6.468]:
        lamp(x,.493,3.56,228,'FFCA7E',.682,(x,2.174,2.034),1.16)
    lamp(-1.95,-1.47,4.57,541,'FFD18E',2.631,(0,2.52,2.),.87)
    lamp(2.483,1.931,5.47,455,'FFE4B8',2.31,(1.84,2.45,2.68),.77)
    lamp(4.672,-.602,2.73,111,'93D5FF',1.04,(3.28,1.23,3.47),1.172)
    S.objects[-1].visible_glossy=False
    # Rolling library ladder at the west cabinets, and low deskside stools.
    for x in [-17.01,-16.369]:
        rod((x,2.58,.068),(x,4.26,4.35),.041,wood)
        ball(x,2.58,.072,.074,iron)
    for i in range(11):
        u=.084+i*.081
        rod((-17.01,2.58+u*1.68,.068+u*4.28),(-16.369,2.58+u*1.68,.068+u*4.28),.031,brass)
    for x in [-10.43,10.56]:
        cylinder(x,.797,.073,.058,.492,brass)
        cylinder(x,.797,.525,.327,.12,wood,36)
        cylinder(x,.797,.65,.306,.116,navy,36)
        arc((x,.797,.667),.307,.013,bronze,(1,0,0),(0,1,0),n=36)
        for j in range(5):
            u=x+.326*sin(tau*j/5);v=.797+.326*cos(tau*j/5)
            rod((u,v,.088),(x,.797,.166),.036,bronze)
            ball(u,v,.053,.053,iron,n=10)

if room=='pool':pool()
elif room=='stadium':stadium()
elif room=='observatory':observatory()
else:raise ValueError(room)
bake()
bpy.ops.render.render(write_still=True)
