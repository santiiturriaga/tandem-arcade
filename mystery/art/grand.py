"""The Tideglass rooms. Run in Blender with -- manor|museum|theatre [width] [samples].
Run with ordinary Python and --finish <room> to tone and compress the rendered plate.
All assets are generated locally. Scene dimensions in metres, world Z up.
"""
from pathlib import Path
import sys, math, random
from math import sin,cos,pi,tau,sqrt,exp
ROOT=Path(__file__).resolve().parents[2]
TEMP=ROOT/'.tmp'/'grand'
TEMP.mkdir(parents=True,exist_ok=True)

def finish(room):
    from PIL import Image, ImageFilter
    import numpy as np
    out=ROOT/'public'/'case'
    out.mkdir(parents=True,exist_ok=True)
    a=Image.open(TEMP/(room+'.png')).convert('RGB')
    w,h=a.size
    scale=w/3200
    d=np.array(a,dtype=np.float32)/255
    y,x=np.ogrid[0:h,0:w]
    # Photographic halation from hot filaments and a mild edge falloff.
    mask=np.clip((d.max(2)-.68)*3.2,0,1)[...,None]
    hot=Image.fromarray(np.uint8(d*mask*255))
    for radius,k in ((4,.21),(16,.25),(46,.19)):
        scatter=np.asarray(hot.filter(ImageFilter.GaussianBlur(radius*scale)))/255
        d+=scatter*k*(1-d)
    d*=1-.105*((x/w*2-1)**6+(y/h*2-1)**4)[...,None]
    d*=1-.25*np.clip((y/h-.625)*12,0,1)[...,None]
    d+=np.random.default_rng(825).normal(0,.0038,(h,w,1))
    a=Image.fromarray(np.uint8(np.clip(d*255,0,255))).filter(ImageFilter.UnsharpMask(radius=.85,percent=65,threshold=2))
    a.save(TEMP/(room+'-proof.jpg'),quality=95,subsampling=0)
    if w==3200 and h==720:a.save(out/(room+'.webp'),quality=93,method=6)
if '--finish' in sys.argv:
    finish(sys.argv[-1])
    sys.exit()

import bpy
from mathutils import Vector, Euler
args=sys.argv[sys.argv.index('--')+1:]
ROOM=args[0]
WIDTH=int(args[1]) if len(args)>1 else 3200
SAMPLES=int(args[2]) if len(args)>2 else 36
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
rnd=random.Random(73218)
U=rnd.uniform
C=rnd.choice
def rgb(h):
    return tuple((int(h[i:i+2],16)/255)**2.2 for i in [0,2,4])
def mat(name,a,b=None,rough=.42,metal=0,scale=5,bump=.12,emit=0,stretch=None):
    m=bpy.data.materials.new(name);m.use_nodes=True
    nt=m.node_tree
    p=nt.nodes.get('Principled BSDF')
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    p.inputs['Base Color'].default_value=(*rgb(a),1)
    if emit:
        p.inputs['Emission Color'].default_value=(*rgb(a),1)
        p.inputs['Emission Strength'].default_value=emit
    if b:
        new=nt.nodes.new;link=nt.links.new
        n=new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale
        n.inputs['Detail'].default_value=5.5;n.inputs['Roughness'].default_value=.6
        n.inputs['Distortion'].default_value=.52
        tc=new('ShaderNodeTexCoord').outputs['Object']
        if stretch:
            q=new('ShaderNodeVectorMath');q.operation='MULTIPLY'
            q.inputs[1].default_value=stretch;link(tc,q.inputs[0]);tc=q.outputs[0]
        link(tc,n.inputs['Vector'])
        ramp=new('ShaderNodeValToRGB');link(n.outputs['Fac'],ramp.inputs[0])
        for e,v,h in zip(ramp.color_ramp.elements,[.28,.71],[a,b]):
            e.position=v;e.color=(*rgb(h),1)
        if 'marble' in name:
            e=ramp.color_ramp.elements.new(.46);e.color=(*rgb(b),1)
            e=ramp.color_ramp.elements.new(.433);e.color=(*rgb(a),1)
        link(ramp.outputs['Color'],p.inputs['Base Color'])
        if bump:
            bm=new('ShaderNodeBump');bm.inputs['Strength'].default_value=bump;bm.inputs['Distance'].default_value=.035
            link(n.outputs['Fac'],bm.inputs['Height']);link(bm.outputs[0],p.inputs['Normal'])
    return m

wood=mat('Walnut panels','211215','814222',.31,0,4,.16,0,(2.3,1,.25))
dark=mat('Jacobean oak','0c0a0c','3f2117',.31,0,6,.12)
trim=mat('French polish','331713','ad612d',.22,0,5,.12,0,(4,1,.4))
bronze=mat('Bronze','472018','b87530',.31,.7,11,.12)
gold=mat('Gilded brass','976024','ffe599',.24,.78,7,.1)
metal=mat('Cast iron','0e111b','4f4450',.28,.72,5,.13)
ivory=mat('Ivory','ccb98b','f8ebc6',.31,0,9,.07)
onyx=mat('Nero marble','121620','534851',.24,.18,2.8,.05,0,(1,.5,2.4))
marble=mat('Carrara marble','938b82','fff6dd',.27,.06,2.8,.03,0,(1,.3,1.7))
malachite=mat('Green marble','112024','45675c',.25,.22,2,.04)
blue=mat('Midnight flock','10162b','324567',.7,0,18,.25)
velvet=mat('Velvet','290816','aa1737',.69,0,32,.18)
navy=mat('Indigo silk','0f0e22','293157',.49,0,32,.19)
crimson=mat('Red leather','21080c','853024',.35,.05,28,.23)
shadow=mat('Deep shadow','090914')
leaf=mat('Foliage','122421','559045',.52,0,7)
light=mat('Tungsten','ffb650',emit=9)
candle=mat('Candle wicks','ffce86',emit=22)
glass=mat('Glass beads','dcb680',rough=.12,metal=.62,emit=.45)
opal=mat('Opal shade','ffb661',emit=2.55)
moon=mat('Frosted skylight','9bcaff',emit=2.7)
panes=[mat('Stained glass',col,emit=U(.42,1.22)) for col in ['153f99','1753af','5789e1','699cff','4e7ee2','204dbc']]
amber=mat('Amber glass','db8541',emit=1.6)
boards=[mat('Parquet','180d0b',h,.27,.10,1.9,.15,0,(.28,6,2)) for h in ('7b4121','915431','663525','6b3826','854f31')]
books=[mat('Bookbinding',h,rough=.54) for h in ['2d1616','67211a','401814','26223d','62402b','83552d','345046','724532','111426']]
# Geometry is batched per material, smoothing group and bevel width.
batches={}
def geo(m,verts,faces,bev=0,smooth=False):
    vs,fs=batches.setdefault((m,bev,smooth),([],[]))
    off=len(vs);vs.extend(verts)
    fs.extend(tuple(a+off for a in f) for f in faces)
def build():
    for (m,b,s),(v,f) in batches.items():
        mesh=bpy.data.meshes.new(m.name);mesh.from_pydata(v,[],f);mesh.update()
        ob=bpy.data.objects.new(m.name,mesh);scene.collection.objects.link(ob);mesh.materials.append(m)
        if s:mesh.polygons.foreach_set('use_smooth',[True]*len(f))
        if b:
            mod=ob.modifiers.new('Worn edges','BEVEL');mod.width=b;mod.segments=2;mod.harden_normals=True
        del v[:],f[:]
unit=[(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]
quads=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
def box(m,x,y,z,w,d,h,b=0,rot=None):
    v=[(i*w*.5,j*d*.5,k*h*.5) for i,j,k in unit]
    if rot:
        mx=Euler(rot).to_matrix();v=[mx@Vector(p) for p in v]
    geo(m,[(x+i,y+j,z+k) for i,j,k in v],quads,b)
def lathe(m,x,y,z,profile,n=24,smooth=True):
    v=[];fs=[]
    for level,(h,r) in enumerate(profile):
        for j in range(n):
            a=tau*j/n
            v.append((x+r*cos(a),y+r*sin(a),z+h))
            if level:
                k=(level-1)*n+j;l=(level-1)*n+(j+1)%n;fs.append((k,l,l+n,k+n))
    base=(len(profile)-1)*n
    fs.extend([tuple(reversed(range(n))),tuple(range(base,base+n))]);geo(m,v,fs,0,smooth)
def cyl(m,x,y,z,r,h,n=24,top=None):
    lathe(m,x,y,z,[(0,r),(h,r if top==None else top)],n,False)
def orb(m,x,y,z,a,b=None,c=None,n=12,rot=None):
    b=b or a;c=c or a
    v=[];fs=[];mx=Euler(rot).to_matrix() if rot else None
    for k in range(n//2+1):
        t=pi*(k/(n//2)-.5)
        for j in range(n):
            u=tau*j/n;p=(a*cos(u)*cos(t),b*sin(u)*cos(t),c*sin(t))
            if mx:p=mx@Vector(p)
            v.append((p[0]+x,p[1]+y,p[2]+z))
            if k:
                h=(k-1)*n+j;l=(k-1)*n+(j+1)%n;fs.append((h,l,l+n,h+n))
    geo(m,v,fs,0,True)
def tube(m,path,r,n=8):
    pts=[Vector(p) for p in path];v=[];fs=[];q=None
    for k,p in enumerate(pts):
        d=(pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)]).normalized()
        if q==None:q=d.orthogonal().normalized()
        t=d.cross(q).normalized();q=t.cross(d).normalized()
        width=r[k] if isinstance(r,list) else r
        for j in range(n):
            u=tau*j/n
            v.append(tuple(p+(q*cos(u)+t*sin(u))*width))
            if k:
                h=(k-1)*n+j;l=(k-1)*n+(j+1)%n;fs.append((h,l,l+n,h+n))
    geo(m,v,fs,0,True)
def rod(m,a,b,r,n=8):tube(m,[a,b],r,n)
def ring(m,x,y,z,w,h,r,a=0,b=tau,n=44,plane='xz'):
    pts=[]
    for j in range(n+1):
        t=mix(a,b,j/n);u=w*cos(t);v=h*sin(t)
        pts.append((x+u,y+v,z) if plane=='xy' else (x+u,y,z+v))
    tube(m,pts,r)
def mix(a,b,t):return a+(b-a)*t
def frame(m,x,y,z,w,h,r=.04,d=.06,b=.007):
    for s in [-1,1]:
        box(m,x+s*w*.5,y,z,r,d,h+r,b);box(m,x,y,z+s*h*.5,w,d,r,b)
def lamp(x,y,z,power,color='ffb266',r=.25,target=None,size=2,spread=None):
    typ='POINT' if target==None else 'SPOT' if spread else 'AREA'
    l=bpy.data.lights.new('Practical',typ);l.energy=power;l.color=rgb(color)
    if typ!='AREA':l.shadow_soft_size=r
    else:l.shape='DISK';l.size=size
    if spread:l.spot_size=spread;l.spot_blend=.69
    o=bpy.data.objects.new('Practical',l);scene.collection.objects.link(o);o.location=(x,y,z)
    if target:o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def shell():
    theta=math.radians(13);target=Vector((0,0,1.111/cos(theta)))
    cam=bpy.data.cameras.new('Walkway');cam.type='ORTHO';cam.ortho_scale=3200/90
    obj=bpy.data.objects.new('Walkway',cam);scene.collection.objects.link(obj)
    obj.location=target+Vector((0,-31*cos(theta),31*sin(theta)))
    obj.rotation_euler=(target-obj.location).to_track_quat('-Z','Y').to_euler();scene.camera=obj
    scene.world=bpy.data.worlds.new('Night');scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes['Background']
    bg.inputs[0].default_value=(*rgb('435987'),1);bg.inputs[1].default_value=.2
    for x in [-13,-6,0,6,13]:
        lamp(x,-5.4,5.5,320,'8bbeff',target=(x,.3,1.9),size=5)
    box(shadow,0,1.95,2.8,38,.28,7)
    box(dark,0,.85,-.09,39,1.75,.21)
    box(bronze,0,.01,.03,38,.06,.055)
    box(shadow,0,0,6.05,40,4,.2)
    box(shadow,0,-7,-.075,39,15,.08)
def flooring(style):
    if style=='wood':
        for j in range(68):
            y=-.1-j*.20
            for i in range(-11,11):
                x=i*1.84+((j*17)%13)*.13
                box(C(boards),x,y,-.024,1.837,.198,.045,.002)
    else:
        for j in range(14):
            for i in range(-18,18):
                m=(onyx if (i+j)%2 else malachite) if style=='dark' else (marble if (i+j)%2 else onyx)
                box(m,i+.5,-j-.5,-.028,.994,.994,.055,.003)
    for y in [-.4,-.47,-1.6,-1.67,-10.6,-10.7,-11.9]:
        box(gold,0,y,.001,38,.025,.003)
    for j in range(-18,19):
        for y in [-1,-11.26]:
            box(onyx,j,y,.003,.67,.67,.004,0,(0,0,pi/4))
            box(gold,j,y,.005,.55,.55,.004,0,(0,0,pi/4))
            box(dark if style=='wood' else marble,j,y,.007,.50,.50,.004,0,(0,0,pi/4))
def column(x,y,z,h,stone=wood,r=.22):
    lathe(stone,x,y,z,[(0,r*1.55),(.14,r*1.55),(.22,r*1.31),(.35,r*1.13),(.40,r),(h-.57,r*.84),(h-.5,r),(h-.33,r*1.45),(h-.10,r*1.45),(h,r*1.6)],28)
    for j in range(15):
        a=j*tau/15
        rod(stone,(x+cos(a)*r,y+sin(a)*r,z+.4),(x+cos(a)*r*.84,y+sin(a)*r*.84,z+h-.57),.033)
    for a,q,t in [(.12,1.57,.025),(.31,1.27,.07),(.39,1.17,.02),(h-.52,1.15,.07),(h-.32,1.55,.05),(h-.11,1.58,.04)]:
        cyl(gold,x,y,z+a,r*q,t,32)
    for j in range(11):
        a=j*tau/11
        orb(gold,x+r*cos(a),y+r*sin(a),z+h-.36,.039,.039,.15,8,(0,.51,a))

def drape(x,y,z,w,h,m,cycles=9,scoop=0):
    vs=[];fs=[];N=cycles*11;M=22
    for j in range(M+1):
        f=j/M
        for i in range(N+1):
            a=i/N;u=a*tau*cycles
            v=.079*cos(u+.7*f)+.032*cos(2*u+f)+.014*sin(4*u+2*f)
            fold=(.68+.32*f)*v
            dx=(a-.5)*w
            if scoop:dx+=scoop*sin(f*pi)*a
            vs.append((x+dx,y+fold,z+f*h+.03*cos(u)*((1-f)**4)))
            if i and j:
                k=len(vs)-1;fs.append((k-N-2,k-N-1,k,k-1))
    geo(m,vs,fs,0,True)
    tube(gold,[(q[0],q[1]-.01,q[2]+.085) for q in vs[:N+1]],.015)
def swag(x,y,z,w,h,m=velvet):
    for k in range(10):
        path=[]
        for j in range(41):
            t=j/40;f=sin(pi*t)**.7
            path.append((x+(t-.5)*w,y-.09*f-.013*k,z-h*f*(.29+.071*k)))
        tube(m,path,.058,9)
    tube(gold,[(u,v-.068,a-.04) for u,v,a in path],.025)
    for j in range(1,40,2):
        u,v,a=path[j];orb(gold,u,v-.041,a-.103,.024,.024,.067,8)
def window(x,w=3.1,h=4.05,z=.42,y=1.46):
    box(blue,x,y+.1,z+h/2,w+.26,.15,h+.48)
    for i in range(8):
        for j in range(8):
            q=x+w*((i+.5)/8-.5);u=z+(j+.5)*h/8
            box(C(panes[1:]),q,y,u,w/8-.012,.04,h/8-.015)
    for i in range(9):
        box(metal,x+w*(i/8-.5),y-.05,z+h/2,.027 if i%2 else .065,.12,h)
        box(metal,x,y-.05,z+i*h/8,w,.12,.019 if i%4 else .07)
    for i in range(4):
        q=x+w*((i+.5)/4-.5)
        for j in range(3):
            u=z+h*(.18+.25*j);a=w/8-.027;b=h/8-.024
            tube(bronze,[(q-a,y-.14,u),(q,y-.14,u+b),(q+a,y-.14,u),(q,y-.14,u-b),(q-a,y-.14,u)],.021)
            box(amber,q,y-.11,u,.104,.05,.104,0,(0,pi/4,0))
        ring(gold,q,y-.14,z+h*.82,w/8-.031,.49,.02,0,pi)
    frame(dark,x,y-.1,z+h/2,w+.09,h+.09,.15,.22,.015)
    frame(gold,x,y-.22,z+h/2,w,h,.025)
    for s in [-1,1]:
        q=x+s*w*.436
        drape(q,y-.4,z-.28,.68,h+.52,navy,6,-s*.14)
        cyl(gold,q,y-.4,z+1.52,.16,.087,12)
        rod(gold,(q-.24,y-.5,z+1.57),(q+.24,y-.5,z+1.57),.024)
    swag(x,y-.57,z+h+.09,w+.43,.44,navy)
    box(marble,x,y-.22,z-.10,w+.39,.48,.11,.018)
    lamp(x,y-.68,z+2.1,220,'589cff',target=(x,-3,.1),size=2.14)
    lamp(x-.5,y-.7,z+h-.4,1107,'7ba7ff',target=(x+1,-6,0),r=.12,spread=.51)
def chandelier(x,y,z,k=1):
    def pos(a,r,h):return (x+k*r*cos(a),y+k*r*sin(a),z+k*h)
    rod(gold,(x,y,z),(x,y,z+2.2),.029*k)
    for h,r in [(.65,.19),(.57,.26),(.52,.24),(-.09,.55),(-.13,.55),(-.27,.37),(-.41,.24)]:
        ring(gold,x,y,z+h*k,r*k,r*k,.023*k,plane='xy')
    for j in range(12):
        a=tau*j/12
        tube(gold,[pos(a,.17,.03),pos(a,.31,-.04),pos(a,.5,-.02),pos(a,.72,.084),pos(a,.74,.172)],.022*k)
        u,v,q=pos(a,.74,.14)
        cyl(gold,u,v,q,.073*k,.042*k,14)
        cyl(ivory,u,v,q+.04*k,.025*k,.176*k,10)
        orb(candle,u,v,q+.25*k,.032*k,.032*k,.069*k,8)
        for n in range(13):
            f=n/12
            orb(glass,*pos(a,.19+.36*f*f,.55-.66*f),.028*k,.028*k,.048*k,8)
        for n in range(7):
            f=n/6
            orb(glass,*pos(a+f*tau/12,.73,.075-.146*sin(pi*f)),.027*k,n=8)
    for j in range(36):
        a=tau*j/36
        for n in range(4):
            orb(glass,*pos(a,.548-.057*n,-.16-n*.075),.039*k,.039*k,.066*k,8)
        orb(glass,*pos(a,.32,-.46-.047*(j%2)),.026*k,.026*k,.08*k,8)
    orb(opal,x,y,z-.13*k,.41*k,.41*k,.24*k,20)
    orb(gold,x,y,z-.53*k,.068*k)
    lamp(x,y,z-.62*k,117*k*k,'ffc272',.42*k)
    lamp(x,y-.03,z+.32*k,111*k*k,'ffb451',.36*k)
def tablelamp(x,y,z,k=1):
    lathe(bronze,x,y,z,[(0,.19*k),(.06*k,.17*k),(.11*k,.05*k),(.31*k,.09*k),(.39*k,.033*k),(.68*k,.04*k)])
    cyl(opal,x,y,z+.47*k,.285*k,.357*k,30,.176*k)
    for h,r in [(.47,.287),(.83,.178)]:cyl(gold,x,y,z+h*k,r*k,.018*k)
    for j in range(14):
        a=j*tau/14
        rod(bronze,(x+k*.283*cos(a),y+k*.283*sin(a),z+.48*k),(x+k*.18*cos(a),y+k*.18*sin(a),z+.83*k),.005*k)
    lamp(x,y-.16*k,z+.38*k,37*k*k,'ffae5a',.21)
def sconce(x,y,z):
    orb(bronze,x,y,z,.19,.07,.32)
    tube(gold,[(x,y,z-.17),(x,y-.25,z-.12),(x,y-.29,z+.1)],.041)
    cyl(gold,x,y-.29,z+.048,.123,.07)
    orb(opal,x,y-.29,z+.257,.128,.128,.22,16)
    cyl(gold,x,y-.29,z+.445,.10,.046)
    lamp(x,y-.48,z+.23,40,'ffad58',.21)
def cabinet(x,y,w,h=.81):
    box(wood,x,y,h/2,w,.51,h-.07,.03)
    box(trim,x,y,h,w+.105,.61,.09,.017)
    for j in range(3):
        u=x+w*((j+.5)/3-.5)
        box(dark,u,y-.278,h*.51,w/3-.033,.044,h-.185,.009)
        frame(bronze,u,y-.317,h*.51,w/3-.12,h-.259,.022,.02,.004)
        orb(gold,u,y-.355,h*.62,.036)
    for s in [-1,1]:orb(bronze,x+s*w*.4,y-.19,.10,.082,.082,.122)
def fern(x,y,z=0,k=1):
    lathe(onyx,x,y,z,[(0,.235*k),(.08*k,.21*k),(.38*k,.305*k),(.46*k,.30*k)])
    cyl(gold,x,y,z+.385*k,.314*k,.042*k)
    for j in range(20):
        a=j*2.4;h=U(.47,1.36)*k;r=U(.14,.71)*k
        vs=[];fs=[]
        for n in range(14):
            f=n/13;u=x+cos(a)*r*f;v=y+sin(a)*r*f;w=z+.45*k+h*(1.5*f-.74*f**3)
            for q in [-1,0,1]:
                d=q*sin(pi*f)*.073*k
                vs.append((u-sin(a)*d,v+cos(a)*d,w-abs(d)*.5))
            if n:
                for l in [0,1]:
                    b=n*3+l;fs.append((b-3,b-2,b+1,b))
        geo(leaf,vs,fs,0,True)
def shelves(x,w):
    box(dark,x,1.47,2.2,w,.48,4.28,.018)
    for j in range(8):
        z=.59+j*.434
        box(trim,x,1.21,z,w,.45,.058,.009)
        box(bronze,x,.972,z,w,.018,.018)
        u=x-w/2+.07
        while u<x+w/2-.16:
            d=U(.044,.107);h=U(.24,.39);y=U(1.02,1.12)
            box(C(books),u+d/2,y+.105,z+.031+h/2,d,.21,h,.004)
            if rnd.random()>.30:
                for a in [.075,h-.044,h-.07]:box(bronze,u+d/2,y-.005,z+.031+a,d*.87,.008,.008)
            u+=d+.009
    for j in range(4):
        u=x+(j/3-.5)*w
        box(wood,u,.978,2.18,.078,.14,3.59,.01)
        box(bronze,u,.896,2.18,.019,.021,3.59)
    box(wood,x,1.13,.33,w,.69,.58,.018)
    for j in range(3):frame(bronze,x+w*((j+.5)/3-.5),.77,.33,w/3-.09,.36,.024,.02)
    box(wood,x,1.13,4.04,w+.1,.68,.16,.017)
    lamp(x,.71,3.95,64,'ffc67d',target=(x,1,1.4),size=1.5)
def chaise(x,y,w=2.8):
    box(dark,x,y,.23,w,.72,.23,.07)
    box(crimson,x,y+.33,.759,w,.23,.909,.095)
    for s in [-1,1]:
        orb(trim,x+s*(w/2-.18),y-.29,.149,.09,.09,.127)
        box(crimson,x+s*(w/2-.125),y,.64,.24,.94,.68,.081)
        tube(crimson,[(x+s*(w/2-.115),y+j*.1,.92+.06*sin(j*.4)) for j in range(-4,5)],.146,14)
        orb(gold,x+s*(w/2-.115),y-.412,.864,.054)
    for j in range(3):
        box(crimson,x+(j-1)*(w-.51)/3,y-.1,.443,(w-.54)/3,.71,.24,.078)
    for row in range(3):
        for j in range(10):
            u=x+(j-4.5)*(w-.45)/10+.045*(row%2);z=.69+.19*row
            orb(crimson,u,y+.23,z,.17,.125,.145)
            orb(bronze,u+.12,y+.132,z-.053,.018)
    for j in range(39):orb(gold,x+w*((j+.5)/39-.5),y-.38,.24,.012,n=6)

def hearth():
    # Inlaid fireplace and raised chimney breast.
    box(wood,0,1.18,2.7,4.22,.54,5.4)
    for w,h,z,m in [(4.3,.16,.10,onyx),(4.16,.079,.20,gold),(4.12,.08,.26,malachite),(4.27,.13,2.05,onyx),(4.51,.07,2.14,gold),(4.66,.114,2.22,malachite)]:
        box(m,0,.67,z,w,.96,h,.014)
    box(shadow,0,1,1.04,2.83,.34,1.72)
    for s in [-1,1]:
        box(malachite,s*1.69,.74,1.14,.85,.78,1.74,.027)
        for q in [-.19,.19]:column(s*1.72+q,.31,.28,1.70,onyx,.108)
        for j in range(5):
            x=s*(.72+.174*j);h=.28+.093*(j%3)
            cyl(gold,x,.32,2.26,.044,.12)
            cyl(ivory,x,.32,2.36,.026,h)
            orb(candle,x,.32,2.38+h,.026,.026,.065)
        lamp(s*1.1,.15,2.86,31,'ffbb64',.19)
        sconce(s*2.46,.78,2.36)
    for j in range(10):
        rod(dark,(U(-1.12,-.46),U(.31,.7),U(.35,.54)),(U(.28,1.14),U(.33,.69),U(.36,.56)),U(.057,.094))
    embers=mat('Embers','ff440e',emit=3.4)
    orange=mat('Outer flame','ff781a',emit=3.9)
    core=mat('Flame core','ffbd42',emit=5.1)
    ash=mat('Charred logs','080507','352024',.85,0,17,.46)
    for j in range(8):
        x=U(-.72,.72)
        rod(ash,(x-.314,.37,U(.27,.42)),(x+.31,.49,U(.4,.53)),U(.054,.102),11)
    for j in range(81):
        x=U(-1.05,1.05);y=U(.41,.82);h=U(.17,.82)*(.77+.36*cos(x*7));z=U(.31,.448)
        phi=U(-pi,pi);w=U(.026,.088)
        path=[];radii=[]
        for k in range(17):
            t=k/16
            path.append((x+t*.105*sin(phi+6*t)+.028*sin(13*t+phi),y+.06*cos(t*7+phi),z+t*h))
            radii.append(.001+w*(1-t)**1.24*(1+.26*sin(12*t+phi)))
        tube(C([embers,orange,orange]),path,radii)
        tube(core,[(u,v-.036,a) for u,v,a in path[:11]],[r*(1-j/11)*.88 for j,r in enumerate(radii[:11])])
    for j in range(106):
        orb(C([embers,orange]),U(-1.04,1.04),U(.34,.53),U(.322,.443),U(.008,.034),n=6)
    for j in range(26):
        orb(orange,U(-.84,.84),.53,U(.58,1.56),.003,.004,U(.009,.022),n=6)
    for j in range(21):rod(metal,(-1.1+j*.11,.312,.245),(-1.1+j*.11,.267,.603),.013)
    for z in [.33,.6]:rod(bronze,(-1.18,.267,z),(1.18,.267,z),.028)
    lamp(0,.13,.81,173,'ff7424',.53)
    for x in [-.82,.82]:lamp(x,.42,.79,64,'ff851c',.24)
    box(malachite,0,.839,3.48,3.89,.19,2.24,.021)
    frame(gold,0,.69,3.5,3.70,2.01,.053)
    frame(bronze,0,.67,3.5,3.45,1.88,.034)
    orb(onyx,0,.64,3.52,.84,.084,.84,48)
    for r,t,m in [(.94,.028,gold),(.876,.074,bronze),(.82,.022,gold),(.66,.018,gold),(.18,.02,bronze)]:
        ring(m,0,.54,3.52,r,r,t,n=64)
    for j in range(60):
        a=j*pi/30
        def at(q):return (sin(a)*q,.515,3.52+cos(a)*q)
        rod(gold,at(.686 if j%5==0 else .765),at(.79),.016 if j%5==0 else .008)
        if j%5==0:orb(gold,*at(.613),.029)
    for a,l in [(.95,.53),(-.45,.68)]:
        rod(gold,(0,.45,3.52),(sin(a)*l,.45,3.52+cos(a)*l),.025)
    orb(gold,0,.43,3.52,.067)
    for s in [-1,1]:
        for j in range(3):
            ring(bronze,s*(1.21+.183*j),.65,3.52,.112,.55-j*.114,.015)
            orb(gold,s*(1.21+.183*j),.64,3.52,.052)
    lamp(0,-1.04,4.6,155,'ffdca0',target=(0,.45,3.5),size=1.4)
def rug(x,y,w,h):
    silk=mat('Carpet','230d19','751e28',.8,0,94,.27)
    silk2=mat('Rug border','0e1322','263347',.8,0,81,.25)
    ochre=mat('Aged thread','735029','b48b54',.78,0,73,.26)
    for j,(r,m) in enumerate([(0,silk),(.065,ochre),(.095,silk2),(.39,ochre),(.43,silk)]):
        box(m,x,y,.012+j*.001,w-2*r,h-2*r,.001)
    for q in [-1,1]:
        for j in range(int(w/.05)):
            rod(ochre,(x-w/2+j*.05,y+q*h/2,.012),(x-w/2+j*.05,y+q*(h/2+U(.07,.16)),.011),.012,5)
        for j in range(35):
            u=x+(j-17)*(w-.66)/34
            box(ochre,u,y+q*(h/2-.235),.016,.134,.134,.002,0,(0,0,pi/4))
            box(silk,u,y+q*(h/2-.235),.018,.074,.074,.002,0,(0,0,pi/4))
    for r,m in [(1.63,silk2),(1.51,ochre),(1.47,silk2),(1.06,ochre),(.98,silk),(.36,ochre),(.32,silk2)]:
        cyl(m,x,y,.022-.003*r,r,.001,32)
    for j in range(20):
        a=j*tau/20
        box(ochre,x+cos(a)*1.267,y+sin(a)*1.267,.024,.148,.148,.003,0,(0,0,a+pi/4))
        orb(ochre,x+cos(a)*.71,y+sin(a)*.71,.023,.183,.041,.001,10,(0,0,a))
def manor():
    flooring('wood')
    rug(0,-6.12,6.61,7.9)
    box(blue,0,1.7,2.55,38,.22,5.6)
    for z,h,b,d,m in [(.12,.23,.05,.36,dark),(1.11,.084,.018,.39,trim),(1.18,.037,.01,.34,gold),(4.42,.13,.018,.38,trim),(4.56,.05,.01,.5,gold),(4.74,.27,.025,.59,dark),(4.91,.14,.02,.68,trim)]:
        box(m,0,1.38,z,38,d,h,b)
    for i in range(-53,54):
        box(gold,i*.34,1.04,4.721,.089,.11,.158,.009)
    for j in range(-20,21):
        box(wood,j*.91,1.45,.631,.87,.236,1.08)
        frame(bronze,j*.91,1.293,.615,.75,.78,.027)
    for s in [-1,1]:
        for x in [2.91,6.59,11.29,14.98,17.68]:
            column(s*x,.91,0,4.61,wood,.181)
            if x>6:sconce(s*x,.66,2.33)
        for x in [4.74,13.135]:
            window(s*x)
            chandelier(s*x,-.52,4.01,.934)
        for x in [2.66,6.27,11.03,14.70]:fern(s*x,.49,0,U(.66,.94))
        shelves(s*8.96,4.11)
        chandelier(s*8.96,-.72,4.34,.65)
        if s<0:
            chaise(-8.97,.48,2.84)
            cabinet(-10.68,.41,.52,.66);tablelamp(-10.68,.41,.73)
            cabinet(-7.24,.41,.52,.66);tablelamp(-7.24,.41,.73)
        else:
            cabinet(8.96,.45,3.62,.86)
            for q in [-1,1]:tablelamp(8.96+q*1.33,.44,.91)
            cyl(gold,8.96,.45,.9,.22,.14)
            cyl(bronze,8.96,.45,1.01,.052,.82)
            orb(malachite,8.96,.45,1.79,.487,n=36)
            for d in [0,.45,.93,1.29]:
                tube(gold,[(8.96+.64*cos(j*pi/30),.45+.64*sin(j*pi/30)*sin(d),1.79+.64*sin(j*pi/30)*cos(d)) for j in range(61)],.018)
            for j in range(-3,4):
                r=.49*sqrt(1-(j*.22)**2)
                ring(bronze,8.96,.45,1.79+j*.106,r,r,.009,plane='xy')
        x=16.31*s
        for q in [-1,1]:
            u=x+q*.48
            box(wood,u,1.14,1.7,.966,.41,3.4,.02)
            for z,h in [(.66,.96),(2.17,1.64),(3.21,.18)]:
                frame(trim,u,.896,z,.76,h,.078)
                frame(gold,u,.848,z,.67,h-.09,.014)
            orb(gold,x+q*.14,.78,1.14,.074)
        frame(dark,x,1.04,1.78,2.11,3.6,.15,.51)
        frame(gold,x,.76,1.78,2.07,3.6,.031)
        lamp(x,-.28,4.2,94,'ffbc78',target=(x,.9,1.6),size=1)
    hearth()


def base(x,y,w,h,m=marble):
    for k,d,z,t,a in [(1,1,.05,.10,onyx),(.95,.95,.135,.074,gold),(.9,.9,.187,.067,m),(.81,.77,h*.5,h-.38,m),(.86,.85,h-.17,.068,gold),(.96,.95,h-.113,.052,m),(1,1,h-.05,.085,m)]:
        box(a,x,y,z,w*k,min(w,.96)*d,t,.012)
    box(bronze,x,y-.39,h*.57,w*.42,.032,.11,.006)
    frame(gold,x,y-.408,h*.57,w*.41,.1,.01,.009,.002)
def cord(x1,x2,y,n):
    for i in range(n+1):
        x=mix(x1,x2,i/n)
        lathe(bronze,x,y,0,[(0,.128),(.047,.124),(.073,.061),(.17,.03),(.68,.023),(.696,.055),(.73,.055)])
        orb(gold,x,y,.763,.057)
        if i:
            tube(velvet,[(x+(j/16-1)*(x2-x1)/n,y,.69-.188*sin(j*pi/16)) for j in range(17)],.025)
def fanlight(x,y,z,r,h):
    for j in range(18):
        a=j*pi/18;b=a+pi/18
        def point(q,d):return (x+r*q*cos(d),y,z+h*q*sin(d))
        for q in [.25,.5,.75,1.]:
            geo(C([panes[4],panes[2],panes[4],moon]),[point(q-.25,a),point(q,a),point(q,b),point(q-.25,b)],[(0,1,2,3)])
        rod(metal,(x,y-.07,z),(x+r*cos(a),y-.07,z+h*sin(a)),.026)
    for q in [.25,.50,.75,1.]:
        ring(bronze,x,y-.06,z,r*q,h*q,.031,0,pi)
    box(onyx,x,y-.05,z,2*r+.1,.2,.13)
    for w,t,m in [(.04,.075,marble),(.14,.04,gold),(.21,.06,malachite)]:
        ring(m,x,y-.13,z,r+w,h+w,t,0,pi)
def amphora(x,y,z,k,m):
    profile=[(0,.2),(.076,.21),(.142,.115),(.22,.14),(.41,.31),(.60,.365),(.72,.35),(.85,.26),(.926,.115),(1.13,.105),(1.18,.19),(1.237,.177)]
    lathe(m,x,y,z,[(a*k,b*k) for a,b in profile],40)
    for h,r in [(.073,.21),(.406,.313),(.462,.335),(.694,.363),(.763,.331),(.932,.122),(1.14,.138),(1.21,.196)]:
        ring(gold,x,y,z+h*k,r*k,r*k,.013*k,plane='xy')
    for s in [-1,1]:
        tube(gold,[(x+s*(.102+sin(j*pi/18)*.21)*k,y,z+(.88+j*.015)*k) for j in range(19)],.028*k)
    for j in range(15):
        a=tau*j/15
        orb(bronze,x+.357*k*cos(a),y+.357*k*sin(a),z+.603*k,.042*k,.042*k,.082*k)
def eagle():
    # Carved, open-winged eagle above a travertine pedestal.
    base(0,.68,2.6,.81)
    orb(onyx,0,.65,.998,.79,.41,.23,24)
    orb(marble,0,.67,1.848,.494,.382,.74,30,(0,.16,0))
    for s in [-1,1]:
        rod(marble,(s*.18,.63,1.39),(s*.31,.52,1.145),.107)
        for a in [-1,0,1]:
            tube(marble,[(s*.31,.52,1.18),(s*.30+a*.085,.37,1.23),(s*.3+a*.144,.29,1.128)],.033)
        tube(marble,[(s*.25,.68,2.24),(s*.89,.78,2.95),(s*1.44,.85,3.14),(s*1.95,.94,3.52)],[.273,.236,.173,.051],18)
        for tier in range(3):
            for j in range(18):
                q=j/17
                u=.29+q*1.26
                v=2.22+.896*sin(q*1.74)+.117*tier
                dx=.93*sin(q*1.33)+.28
                dz=-.88*cos(q*2.39)+.214*q
                scale=1.22-tier*.344
                verts=[];fs=[]
                for row in range(10):
                    a=row/9
                    f=(1-(1-a)**1.62)
                    rr=.144*(1-.125*tier)*sin(pi*a)**.56
                    for l in range(8):
                        t=tau*l/8
                        verts.append((s*(u+dx*a*scale-dz*rr*cos(t)),.78-.104*tier-.09*rr*cos(t)+rr*.39*sin(t),v+dz*f*scale+dx*rr*cos(t)-.27*sin(pi*a)))
                    if row:
                        for l in range(8):
                            b=(row-1)*8+l;d=(row-1)*8+(l+1)%8
                            fs.append((b,d,d+8,b+8) if s>0 else (b,b+8,d+8,d))
                geo(marble,verts,fs,0,True)
                tube(ivory,[(s*(u+dx*a*scale),.708-.104*tier,v+dz*(1-(1-a)**1.62)*scale-.27*sin(pi*a)) for a in [j/9 for j in range(10)]],.012)
    for j in range(6):
        for k in range(-3,4):
            x=k*.098;z=1.54+j*.108
            y=.65-.377*sqrt(max(0,1-(x/.48)**2-((z-1.83)/.74)**2))
            orb(marble,x,y,z,.067,.039,.103,10,(0,x*.86,0))
    orb(marble,.15,.59,2.41,.31,.293,.44,22,(0,.33,0))
    orb(marble,.242,.546,2.71,.29,.22,.236,26)
    orb(onyx,.361,.346,2.73,.033)
    orb(ivory,.33,.343,2.781,.148,.033,.031,10,(0,.12,0))
    tube(gold,[(.38,.48,2.703),(.55,.48,2.718),(.69,.49,2.655),(.695,.49,2.568)],[.098,.082,.047,.008],14)
    for j in range(-4,5):
        orb(marble,-.27+j*.07,.82,1.37,.075,.072,.448,12,(0,.35+j*.12,0))
    lamp(-1.65,-.6,4.26,289,'ffe0aa',target=(0,.64,1.74),size=1.2)
    lamp(1.98,.85,3.76,168,'6eacff',target=(0,.61,2),size=.74)
    cord(-2.51,2.51,.085,4)
def fossil(x):
    bone=mat('Fossil','725032','dcb47b',.53,0,11,.19)
    y=.8
    box(onyx,x,y,.126,7.63,1.22,.206,.03)
    box(gold,x,y,.226,7.57,1.16,.021)
    spine=[]
    for j in range(57):
        u=j/56
        a=x-3.74+u*6.64;z=1.02+1.19*sin(u*2.33)+.74*u**5
        spine.append((a,y,z))
        r=.025+.093*sin(u*pi*.94)
        orb(bone,a,y,z,r,.99*r,1.07*r,9)
        rod(bone,(a,y,z),(a-.072,y,z+r*U(1.72,2.22)),r*.204)
    tube(bone,spine,.031)
    for j in range(28,46):
        u,y,z=spine[j];d=.51+.49*sin((j-28)*pi/18)
        for s in [-1,1]:
            tube(bone,[(u+.21*sin(pi*a/17),y+s*.426*d*sin(a*pi/17),z-.871*d*a/17) for a in range(17)],.026)
    for s in [-1,1]:
        hip=x+.29+.16*s
        q=.82+s*.33
        knee=hip+.43+.24*s
        heel=hip-.21+.33*s
        leg=[(hip,q,2.18),(knee,q,1.38),(heel,q,.71),(heel+.139,q,.34)]
        for j,(u,v,h) in enumerate(leg):
            orb(bone,u,v,h,.152-j*.022,.136-j*.022,.141-j*.018)
        tube(bone,leg,[.112,.087,.059,.046],12)
        tube(bone,[(knee-.066,q-.042,1.38),(heel-.098,q-.061,.71)],[.038,.031])
        orb(bone,hip,q,2.13,.467,.083,.128,16,(0,.18,0))
        for j in [-1,0,1]:
            a=heel+.58-abs(j)*.068
            tube(bone,[(heel+.139,q,.34),(a-.174,q+j*.084,.331),(a,q+j*.108,.25)],[.047,.035,.01])
        tube(bone,[(x+1.63,y+s*.33,2.086),(x+1.526+.09*s,y+s*.43,1.701),(x+1.888+.09*s,y+s*.43,1.626)],[.061,.045,.031])
        for j in [-1,1]:
            tube(bone,[(x+1.888+.09*s,y+s*.43,1.626),(x+1.979+.09*s,y+s*.43,1.559+.038*j),(x+1.949+.09*s,y+s*.43,1.482+.054*j)],[.024,.02,.006])
    u=x+3.146;z=2.693
    orb(bone,u-.16,y,z+.19,.394,.224,.241,18)
    orb(bone,u+.195,y,z+.164,.449,.192,.141,18,(0,.148,0))
    for a,v,h,r,e in [(-.31,-.182,.176,.105,.119),(-.078,-.208,.26,.089,.091),(.17,-.186,.199,.119,.066),(.464,-.151,.156,.069,.032)]:
        orb(shadow,u+a,y+v,z+h,r,.036,e)
        ring(bone,u+a,y+v-.031,z+h,r,e,.016)
    tube(bone,[(u-.32,y,z+.08),(u-.143,y,z-.118),(u+.486,y,z-.266)],[.082,.103,.047],12)
    for j in range(12):
        a=u-.074+j*.052
        cyl(ivory,a,y-.096,z-.065-j*.006,.005,.108,8,.023)
        cyl(ivory,a,y-.116,z-.115-j*.01,.022,.085,8,.003)
    for q,h in [(-2.44,1.46),(1.21,1.4),(2.91,2.441)]:cyl(metal,x+q,1.08,.24,.021,h)
    for q in [-2,0,2]:lamp(x+q,-.4,4.9,281,'ffd09c',target=(x+q,.88,1.58),size=1.19)
    cord(x-3.95,x+3.95,.09,6)
def museum():
    flooring('dark')
    box(blue,0,1.72,2.66,39,.22,5.7)
    for x in [-12,-6,0,6,12]:
        for d in [-1,1]:
            q=x+d*2.53
            if 8<abs(q)<10:continue
            box(malachite,q,1.21,2.34,.85,.76,4.61,.023)
            column(q,.722,0,4.34,marble,.238)
            sconce(q,.395,2.24)
        fanlight(x,1.39,3.42,2.04,1.38)
        for h,m in [(.21,marble),(.36,gold),(3.21,marble),(3.36,gold)]:
            box(m,x,1.332,h,4.33,.29,.078,.007)
        frame(bronze,x,1.489,1.759,3.92,2.58,.044)
        frame(gold,x,1.502,1.759,3.73,2.42,.018)
        lamp(x,1.042,3.68,310,'7bc3ff',target=(x,-3,0),size=2.65)
    eagle()
    fossil(-9)
    for x in [-16.16,-4.19,4.19,16.16]:
        base(x,.75,1.127,1.04)
        amphora(x,.75,1.04,U(.86,1.23),C([crimson,onyx,malachite]))
        lamp(x,-.2,3.84,186,'ffd796',target=(x,.66,1.29),r=.12,spread=.744)
    for x in [-16.16,16.16]:
        fanlight(x,1.48,3.32,1.39,1.38)
        lamp(x,-.47,3.55,122,'ffce7c',target=(x,.52,1.45),size=1.33)
    for x in [-14.99,14.99,-2.86,2.86]:fern(x,.4,0,.86)
    # Gallery of celestial instruments.
    x=8.919;y=.79;z=2.21
    base(x,y,2.72,.674,malachite)
    cyl(gold,x,y,.674,.193,.997)
    orb(malachite,x,y,z,.744,n=36)
    for j in range(7):
        a=j*.63
        tube(gold,[(x+1.438*cos(t*pi/42),y+.51*sin(t*pi/42)*sin(a),z+1.438*sin(t*pi/42)*cos(a)) for t in range(85)],.036 if j%2==0 else .018)
    for j in range(-3,4):
        r=.745*sqrt(1-(j*.23)**2)
        ring(gold,x,y,z+j*.17,r,r,.014,plane='xy')
    for j in range(72):
        a=j*tau/72
        rod(gold,(x+1.44*cos(a),y,z+1.44*sin(a)),(x+1.51*cos(a),y,z+1.51*sin(a)),.014)
        if j%9==0:orb(gold,x+1.45*cos(a),y,z+1.45*sin(a),.091)
    for s in [-1,1]:
        q=x+s*2.26
        base(q,.75,1.015,.88)
        amphora(q,.75,.88,.89,blue)
        lamp(q,-.68,4,261,'ffc782',target=(q,.64,1.55),size=1.03)
        fern(x+s*3.83,.81,0,.94)
    lamp(x,-.74,4.56,221,'ffeac5',target=(x,y,z),size=1.24)
    cord(x-3.36,x+3.36,.1,4)
    for h,m in [(4.74,onyx),(4.85,gold),(4.95,marble)]:box(m,0,.84,h,39,.39,.082)


def crest(x,y,z,r):
    for j in range(17):
        a=j*pi/16;q=r*(.81 if j%2 else 1)
        tube(gold,[(x,y,z),(x+cos(a)*q,y,z+sin(a)*q)],[.013,.047])
    for q in [.39,.62,.79]:
        ring(bronze,x,y-.03,z,r*q,r*q,.032,0,pi)
    orb(gold,x,y-.075,z,r*.21,.061,r*.21)
def stagebox(x):
    y=.465
    # Paired private boxes with upholstered rails and turned balusters.
    for level in [0,2.29]:
        h=level+2.13
        box(shadow,x,1.36,level+1.06,3.46,.15,2.19)
        for s in [-1,1]:
            drape(x+s*1.28,1.07,level+.06,.94,2.16,velvet,7,-s*.29)
            column(x+s*1.67,.67,level,2.24,onyx,.139)
        swag(x,.81,h,3.26,.53)
        chandelier(x,.85,level+1.25,.504)
        for z,m,d,t in [(0,wood,.96,.143),(.08,gold,1.02,.076),(.23,bronze,.58,.117),(.65,gold,.31,.054),(.74,velvet,.29,.139)]:
            box(m,x,y,z+level,3.55,d,t,.025)
        for j in range(-10,11):
            lathe(gold,x+j*.163,.42,.288+level,[(0,.062),(.051,.048),(.116,.025),(.225,.055),(.34,.029),(.375,.059)],12)
        lamp(x,.263,level+1.33,36,'ffae54',.27)
    for side in [-1,1]:sconce(x+side*1.65,.49,2.37)
def trunk(x,y,z,w,h):
    box(dark,x,y,z+.5*h,w,.613,h,.027)
    for k in [-1,1]:
        box(bronze,x+k*(w*.5-.097),y,z+h/2,.06,.65,h+.033,.012)
        for q in [-1,1]:
            for a in [z+.048,z+h-.048]:
                box(gold,x+k*(w*.5-.047),y+q*.277,a,.115,.136,.066,.008)
    box(bronze,x,y,z+h*.68,w+.02,.633,.019)
    box(gold,x,y-.335,z+h*.65,.11,.025,.118,.003)
    box(shadow,x,y-.36,z+h*.66,.025,.014,.045)
def piano(x,y):
    enamel=mat('Ebony','090813','251b23',.18,.26,8,.07)
    for k in [-1,1]:
        for d in [-1,1]:
            q=x+k*1.03;v=y+d*.38
            lathe(enamel,q,v,.042,[(0,.054),(.427,.097),(.68,.14)])
            cyl(gold,q,v,.052,.072,.054)
            orb(bronze,q,v,.045,.054)
    box(enamel,x,y,.826,2.42,1.05,.328,.077)
    box(gold,x,y,.716,2.44,1.07,.045,.015)
    box(enamel,x,y-.54,.802,2.41,.314,.13,.03)
    box(enamel,x,y+.334,1.062,2.44,.45,.406,.057)
    for j in range(52):
        q=x+(j-25.5)*.0416
        box(ivory,q,y-.611,.893,.04,.222,.041,.003)
        if j%7 not in [2,6]:box(shadow,q+.017,y-.557,.92,.023,.148,.046,.004)
    for j in range(-29,30):
        q=x+j*.032
        rod(bronze,(q,y-.422,1.004),(q,y+.41,1.021),.005)
    box(enamel,x+.073,y+.006,1.654,2.667,.986,.075,.025,(0,-.456,0))
    box(gold,x+.073,y-.49,1.654,2.66,.022,.021,.005,(0,-.456,0))
    rod(gold,(x+.87,y-.216,1.01),(x+.581,y-.216,1.892),.022)
    for s in [-1,1]:box(ivory,x+s*.174,y-.316,1.151,.33,.031,.41,0,(-.246,.17*s,.07*s))
    for j in range(3):
        rod(gold,(x+(j-1)*.1,y,.13),(x+(j-1)*.1,y,.72),.022)
        box(gold,x+(j-1)*.10,y-.11,.126,.044,.242,.026,.006)
    lamp(x-.31,-.13,3.76,379,'ffe8ae',target=(x,y,.972),r=.104,spread=1.09)
def mirror(x):
    refl=mat('Mercury glass','15202c','576274',.169,.68,1.18,.07)
    box(refl,x,1.39,2.15,1.49,.142,1.912,.059)
    frame(gold,x,1.241,2.15,1.48,1.923,.097,.141)
    frame(bronze,x,1.102,2.15,1.25,1.74,.03)
    for q in [-1,1]:
        for j in range(-3,4):orb(light,x+q*.73,1.13,2.15+j*.291,.055,n=10)
        for j in range(-2,3):orb(light,x+j*.246,1.13,2.15+q*.946,.055,n=10)
    lamp(x,.83,2.26,89,'ffbd72',.66)
    for j in range(8):
        u=x+U(-.62,.62);v=U(.33,.66);h=U(.1,.286)
        cyl(C(books),u,v,1.014,.043,h,12)
        cyl(gold,u,v,1.014+h,.029,.047,12)
    box(velvet,x,.268,.592,.674,.431,.125,.056)
    for q in [-1,1]:cyl(gold,x+q*.264,.268,.06,.043,.491,14)
def scenery():
    # Painted flats, pinprick stars and a moon over the scenery lake.
    indigo=mat('Painted cyclorama','080d2d','213581',.78,0,2,.1,.31)
    mist=mat('Haze','19305c',emit=.46)
    lake=mat('Water','24457c',emit=.48)
    pale=mat('Moon','ffeece',emit=1.83)
    box(indigo,0,1.71,2.42,8.53,.093,4.5)
    for j in range(188):
        orb(C([moon,pale]),U(-3.88,3.88),1.628,U(1.92,4.68),U(.003,.016),n=6)
    orb(pale,.21,1.54,2.95,.614,.043,.614,48)
    for band,m in enumerate([mist,blue,shadow]):
        y=1.41-band*.134
        for j in range(31):
            x=(j-15)*.252;z=U(.71,1.28)+band*-.17+abs(x)*.27
            if band==0:z+=.26
            box(m,x,y,(z+.5)*.5,.251,.048,z-.42)
            if j%4==1:
                cyl(m,x,y,z,.18,.34,4,.001)
                rod(bronze,(x,y,z),(x,y,z+.471),.008)
            for a in range(5):
                if rnd.random()>.49:box(amber,x+U(-.09,.09),y-.033,U(.553,z-.07),.025,.011,.063)
    box(lake,0,1.049,.772,8.47,.039,.57)
    for j in range(161):
        box(C([moon,mist,panes[2],shadow]),U(-3.7,3.7),1.011,U(.54,1.039),U(.03,.32),.016,.011)
    for j in range(32):
        box(pale,.217+U(-.189,.193),.984,U(.571,1.0),U(.029,.32),.01,.01)
    lamp(.2,1.012,2.75,74,'669bff',.89)
def theatre():
    flooring('wood')
    box(velvet,0,1.736,2.64,39,.135,5.49)
    for x in [-14.9,-10.28,10.28,14.9]:
        drape(x,1.497,.05,5.22,4.96,velvet,24)
    for z,h,m in [(.144,.194,dark),(.31,.041,gold),(4.51,.124,gold),(4.68,.149,onyx),(4.79,.074,bronze)]:
        box(m,0,1.18,z,38,.27,h,.019)
    scenery()
    for s in [-1,1]:
        stagebox(s*6.986)
        for x in [4.41,4.88,9.22,13.84,17.44]:
            column(x*s,.577,0,4.66,bronze,.182)
            for d in [-1,1]:
                rod(gold,(x*s+d*.129,.37,.49),(x*s+d*.129,.37,4.09),.017)
            if x>9:sconce(x*s,.292,2.49)
        for j in range(26):
            orb(light,s*4.163,.463,.57+.161*j,.027,n=8)
        drape(s*3.51,.825,.43,1.201,4.28,velvet,9,s*.48)
        drape(s*3.87,.51,.43,.54,4.27,crimson,5,s*.15)
        ring(gold,s*3.76,.606,1.71,.398,.28,.041,plane='xy')
        tube(gold,[(s*3.73,.247,1.7),(s*3.33,.227,1.42),(s*3.26,.227,1.09)],.034)
        cyl(gold,s*3.26,.224,.911,.066,.227,18,.023)
        lamp(s*3.45,-.53,1.46,128,'ff6743',target=(s*3.58,.76,2.6),size=.92)
        lamp(s*2.46,.297,3.441,105,'ffbc77',target=(s*2.46,.85,4.21),size=1.57)
        lamp(s*4.34,-.569,3.44,125,'ffc568',target=(s*4.43,.38,2.13),size=1.0)
        for x in [9.82,13.45,16.38]:
            for j in range(3):rod(bronze,(x*s+.073*j,.876,.24),(x*s+.073*j,.876,4.9),.018)
        for q in [10.26,12.64,15.87]:
            lamp(s*q,.68,.398,122,'ec4838',target=(s*q,1.437,2.07),r=.12,spread=.81)
        swag(s*11.49,1.053,4.5,4.12,.73)
        swag(s*15.66,1.053,4.5,3.21,.77)
        crest(s*11.49,.769,3.74,.664)
        fern(s*8.96,.325,0,.77)
    # Stage apron and chased golden proscenium.
    for j,m in enumerate([onyx,wood,trim]):
        box(m,0,.8+j*.124,.085+j*.14,9.64-.38*j,1.53-.22*j,.14,.016)
        box(gold,0,.035+.227*j,.14+.14*j,9.61-.38*j,.047,.021,.005)
    for j in range(-18,19):
        x=j*.227
        orb(bronze,x,.52,.478,.086,.065,.054)
        orb(light,x,.481,.509,.051,.041,.037)
        if j%6==0:lamp(x,.225,.506,9,'ff9c4c',.18)
    for x in [-2.76,0,2.76]:swag(x,.494,4.69,3.14,.86)
    for j in range(5):
        box(gold if j%2 else onyx,0,.55-j*.03,4.445+.075*j,10.03,.229,.062,.011)
    crest(0,.215,4.24,.752)
    for j in range(-9,10):orb(gold,j*.487,.273,4.601,.071,.052,.07)
    piano(-11.55,.809)
    trunk(-15.72,.72,0,2.03,.61)
    trunk(-15.986,.72,.65,1.1,.41)
    trunk(-14.49,.5,0,.829,.784)
    # A tall lamp, hanging rigging and flight cases in the wings.
    tablelamp(-14.49,.53,.794,1.15)
    for s in [-1,1]:
        q=s*16.87
        for d in [-1,1]:rod(bronze,(q+d*.28,.21,.01),(q,.42,1.16),.037)
        cyl(metal,q,.433,.95,.037,1.69)
        tube(metal,[(q,.56,2.64),(q-s*.15,.1,2.55)],[.28,.337],24)
        orb(opal,q-s*.15,.08,2.53,.224,.072,.224,24)
        lamp(q-s*.16,.01,2.44,94,'ffaf5d',.31)
    cabinet(11.543,.68,3.759,.929)
    for x in [10.687,12.402]:mirror(x)
    trunk(15.085,.651,0,1.945,.644)
    trunk(15.3,.662,.684,1.22,.552)
    amphora(15.34,.652,1.238,.713,malachite)
    fern(16.287,.57,0,1.15)
    for x in [-6.99,6.99,-15.5,15.5]:lamp(x,-1.75,4.05,137,'ffb46c',target=(x,.57,1.49),size=1.52)
    for x in [-3.1,3.1]:
        lamp(x,-3.78,5.631,292,'92a8ff',target=(x*.47,-4.44,0),spread=.68)

shell()
{'manor':manor,'museum':globals().get('museum'),'theatre':globals().get('theatre')}[ROOM]()
build()
pref=bpy.context.preferences.addons['cycles'].preferences
pref.compute_device_type='HIP';pref.refresh_devices()
for dev in pref.devices:dev.use=dev.type=='HIP' and '7900 XT' in dev.name
assert any(d.use for d in pref.devices)
scene.render.engine='CYCLES'
scene.cycles.device='GPU';scene.cycles.samples=SAMPLES
scene.cycles.use_denoising=True;scene.cycles.max_bounces=5
scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=3
scene.cycles.sample_clamp_indirect=6
scene.cycles.adaptive_threshold=.045
scene.render.resolution_x=WIDTH;scene.render.resolution_y=round(WIDTH*.225);scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.58 if ROOM=='museum' else .18
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(TEMP/(ROOM+'.png'))
bpy.ops.render.render(write_still=True)
