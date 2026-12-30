# Background kampung Indonesia Blender 3D detail + SUPER glossy (v6 Baginda Raja)
# Karakter tetap kit Ngonten (layer chroma Remotion), background ini murni Blender.
import bpy, math, random, sys, os
from mathutils import Vector
random.seed(7)
argv = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def arg(k, d):
    return argv[argv.index(k)+1] if k in argv else d
START=int(arg('--start','1')); END=int(arg('--end','1633')); OUT=os.path.abspath(arg('--out','bg/frame_'))
STILL=arg('--still','')  # comma frames -> render stills only
ENGINE=arg('--engine','eevee').lower()  # eevee (default, GitHub) | cycles (fallback Colab)
CYCLES_SAMPLES=int(arg('--cycles-samples','32'))

bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
# ---------- materials: PBR prosedural, glossy super mengkilat di permukaan keras ----------
def mat(name, col, rough=0.5, metal=0.0, coat=0.0, tex=None, texscale=5.0, bump=0.25, alpha=1.0, emit=None, emit_s=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    nt=m.node_tree; bsdf=nt.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value=(*col,1)
    bsdf.inputs['Roughness'].default_value=rough
    bsdf.inputs['Metallic'].default_value=metal
    for k in ('Coat Weight','Clearcoat'):
        if k in bsdf.inputs: bsdf.inputs[k].default_value=coat
    for k in ('Coat Roughness','Clearcoat Roughness'):
        if k in bsdf.inputs: bsdf.inputs[k].default_value=0.08
    if alpha<1:
        bsdf.inputs['Alpha'].default_value=alpha
        for k in ('Transmission Weight','Transmission'):
            if k in bsdf.inputs: bsdf.inputs[k].default_value=0.65
        if 'IOR' in bsdf.inputs: bsdf.inputs['IOR'].default_value=1.33
        try: m.surface_render_method='DITHERED'
        except Exception:
            try: m.blend_method='BLEND'
            except Exception: pass
    if emit:
        for k in ('Emission Color','Emission'):
            if k in bsdf.inputs: bsdf.inputs[k].default_value=(*emit,1)
        if 'Emission Strength' in bsdf.inputs: bsdf.inputs['Emission Strength'].default_value=emit_s
    if tex:
        tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value=(texscale,texscale,texscale)
        nt.links.new(tc.outputs['Object'],mp.inputs['Vector'])
        if tex=='noise': tx=nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value=6; tx.inputs['Detail'].default_value=6; tx.inputs['Roughness'].default_value=0.8
        elif tex=='wave': tx=nt.nodes.new('ShaderNodeTexWave'); tx.wave_type='BANDS'; tx.inputs['Scale'].default_value=14; tx.inputs['Distortion'].default_value=1.2; tx.inputs['Detail'].default_value=3
        elif tex=='brick': tx=nt.nodes.new('ShaderNodeTexBrick'); tx.inputs['Scale'].default_value=4; tx.inputs['Mortar Size'].default_value=0.012; tx.inputs['Brick Width'].default_value=0.42; tx.inputs['Row Height'].default_value=0.16
        elif tex=='voronoi': tx=nt.nodes.new('ShaderNodeTexVoronoi'); tx.inputs['Scale'].default_value=9
        nt.links.new(mp.outputs['Vector'],tx.inputs['Vector'])
        ramp=nt.nodes.new('ShaderNodeValToRGB')
        dark=tuple(c*0.55 for c in col); light=tuple(min(1,c*1.35+0.08) for c in col)
        ramp.color_ramp.elements[0].color=(*dark,1); ramp.color_ramp.elements[1].color=(*light,1)
        src=tx.outputs['Color'] if 'Color' in tx.outputs else tx.outputs[0]
        nt.links.new(src,ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'],bsdf.inputs['Base Color'])
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=0.06
        nt.links.new(src,bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],bsdf.inputs['Normal'])
        rr=nt.nodes.new('ShaderNodeValToRGB')
        rr.color_ramp.elements[0].color=(max(0.03,rough*0.35),)*3+(1,)
        rr.color_ramp.elements[1].color=(min(0.95,rough*1.9+0.12),)*3+(1,)
        nt.links.new(src,rr.inputs['Fac']); nt.links.new(rr.outputs['Color'],bsdf.inputs['Roughness'])
        disp=nt.nodes.new('ShaderNodeDisplacement'); disp.inputs['Scale'].default_value=0.035; disp.inputs['Midlevel'].default_value=0.5
        nt.links.new(src,disp.inputs['Height'])
        outn=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]
        nt.links.new(disp.outputs['Displacement'],outn.inputs['Displacement'])
    return m

M={}
M['asphalt']=mat('aspal basah super glossy',(0.05,0.055,0.07),0.16,0.0,0.85,'voronoi',3,0.5)
M['sidewalk']=mat('trotoar',(0.32,0.3,0.28),0.25,0,0.7,'noise',4,0.4)
M['grass']=mat('rumput',(0.08,0.3,0.07),0.35,0,0.6,'noise',8,0.6)
M['seng']=mat('seng bergelombang super glossy',(0.62,0.3,0.16),0.12,0.85,1.0,'wave',2,0.9)
M['sengBlue']=mat('seng biru glossy',(0.15,0.32,0.5),0.12,0.85,1.0,'wave',2,0.9)
M['tile']=mat('genteng glossy',(0.48,0.16,0.08),0.18,0.1,1.0,'brick',3,0.8)
M['plank']=mat('papan warung',(0.45,0.26,0.12),0.38,0,0.5,'noise',5,0.55)
M['plankD']=mat('papan gelap',(0.3,0.17,0.08),0.4,0,0.5,'noise',5,0.55)
M['wallCream']=mat('dinding krem',(0.85,0.72,0.5),0.3,0,0.6,'noise',4,0.3)
M['wallMint']=mat('dinding mint',(0.45,0.75,0.6),0.28,0,0.7,'noise',4,0.3)
M['wallPink']=mat('dinding pink',(0.85,0.55,0.55),0.28,0,0.7,'noise',4,0.3)
M['wallBlue']=mat('dinding biru',(0.4,0.6,0.85),0.28,0,0.7,'noise',4,0.3)
M['brick']=mat('bata',(0.55,0.22,0.14),0.35,0,0.5,'brick',3,0.7)
M['iron']=mat('tiang besi super glossy',(0.55,0.58,0.62),0.05,1.0,1.0)
M['ironDark']=mat('besi gelap glossy',(0.16,0.17,0.2),0.1,1.0,1.0)
M['glass']=mat('kaca super glossy',(0.75,0.9,0.95),0.03,0.0,1.0,alpha=0.32)
M['leaf']=mat('daun basah super glossy SSS alpha-mask',(0.07,0.42,0.1),0.12,0,1.0,'noise',7,0.4,alpha=0.96)
M['leaf2']=mat('daun muda glossy',(0.2,0.6,0.14),0.14,0,1.0,'noise',7,0.4)
for _lm in (M['leaf'],M['leaf2']):
    _b=_lm.node_tree.nodes['Principled BSDF']
    for _k in ('Subsurface Weight','Subsurface'):
        if _k in _b.inputs: _b.inputs[_k].default_value=0.38
    if 'Subsurface Radius' in _b.inputs: _b.inputs['Subsurface Radius'].default_value=(0.25,0.7,0.2)
    if 'Subsurface Color' in _b.inputs: _b.inputs['Subsurface Color'].default_value=(0.15,0.65,0.18,1)
M['moss']=mat('lumut weathering',(0.16,0.42,0.14),0.55,0,0.25,'noise',9,0.7)
M['straw']=mat('jerami lumbung',(0.72,0.55,0.25),0.4,0,0.5,'wave',4,0.8)
M['trunk']=mat('batang',(0.3,0.2,0.12),0.45,0,0.4,'noise',6,0.7)
M['bamboo']=mat('bambu glossy',(0.62,0.55,0.3),0.22,0,0.8,'wave',3,0.5)
M['lpg']=mat('tabung LPG glossy',(0.05,0.55,0.2),0.08,0.3,1.0)
M['cart']=mat('gerobak glossy',(0.7,0.45,0.15),0.15,0.2,1.0,'noise',4,0.3)
M['white']=mat('putih glossy',(0.95,0.94,0.9),0.15,0,0.9)
M['red']=mat('merah glossy',(0.75,0.08,0.06),0.12,0,1.0)
M['yellow']=mat('kuning glossy',(0.95,0.7,0.1),0.14,0,1.0)
M['hill']=mat('bukit',(0.12,0.38,0.18),0.5,0,0.3,'noise',2,0.5)
M['cloud']=mat('awan',(0.95,0.96,1.0),0.6)
M['sign']=mat('papan nama',(0.98,0.96,0.9),0.1,0,1.0)
M['signRed']=mat('tulisan merah',(0.8,0.05,0.05),0.15,0,0.9,emit=(0.5,0.02,0.02),emit_s=0.25)
M['lamp']=mat('lampu warung',(1,0.75,0.4),0.2,emit=(1,0.62,0.25),emit_s=0.0)
M['rain']=mat('hujan',(0.65,0.8,1),0.1,0,1.0,alpha=0.5,emit=(0.35,0.5,0.8),emit_s=0.7)
M['bolt']=mat('petir',(0.85,0.92,1),0.2,emit=(0.7,0.85,1),emit_s=14)
for i,c in enumerate([(0.9,0.15,0.1),(0.1,0.5,0.9),(0.95,0.75,0.1),(0.1,0.7,0.3),(0.85,0.4,0.05),(0.6,0.2,0.8)]):
    M[f'sachet{i}']=mat(f'sachet{i}',c,0.12,0.4,1.0)

def box(name,loc,scale,material,rot=(0,0,0),bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc,rotation=rot); o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if material: o.data.materials.append(material)
    if bevel>0:
        mod=o.modifiers.new('bev','BEVEL'); mod.width=bevel; mod.segments=2
    return o
def cyl(name,loc,radius,depth,material,rot=(0,0,0),verts=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=radius,depth=depth,location=loc,rotation=rot); o=bpy.context.object; o.name=name
    if material: o.data.materials.append(material)
    for p in o.data.polygons: p.use_smooth=True
    return o
def sph(name,loc,scale,material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=loc); o=bpy.context.object; o.name=name; o.scale=scale
    if material: o.data.materials.append(material)
    for p in o.data.polygons: p.use_smooth=True
    return o
def cone(name,loc,r1,r2,depth,material,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=r1,radius2=r2,depth=depth,location=loc,rotation=rot); o=bpy.context.object; o.name=name
    if material: o.data.materials.append(material)
    return o
def tube(name,a,b,r,material):
    a,b=Vector(a),Vector(b); d=b-a; o=cyl(name,(a+b)/2,r,d.length,material,verts=12)
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference(d.normalized()); return o
def cable(name,pts,r,material):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=2
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for bp,p in zip(sp.bezier_points,pts): bp.co=p; bp.handle_left_type='AUTO'; bp.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,cu); sc.collection.objects.link(o); cu.materials.append(material); return o

# ---------- ground: jalan aspal basah reflektif + trotoar + rumput ----------
box('jalan aspal basah',(0,-6.8,-0.06),(26,10,0.12),M['asphalt'])
for i,x in enumerate(range(-9,10,3)):
    box(f'marka{i}',(x,-4.6,0.012),(1.5,0.16,0.02),M['white'])
box('trotoar',(0,0.4,0.07),(26,4.2,0.14),M['sidewalk'])
box('halaman warung',(0,3.2,0.03),(26,1.6,0.06),M['grass'])
for i in range(46):
    x=random.uniform(-8,8); y=random.uniform(0.9,2.3)
    sph(f'batu{i}',(x,y,0.1),(random.uniform(.06,.18),random.uniform(.05,.13),random.uniform(.04,.09)),M['sidewalk'])

# ---------- WARKOP BU SRI: dinding papan, etalase, sachet, toples, atap seng, tiang besi ----------
WX,WY=0,4.6
for i in range(15):  # dinding papan vertikal bervariasi
    box(f'papan{i}',(-3.5+i*0.5,WY+1.35,1.45),(0.46,0.09,2.9),M['plank'] if i%2 else M['plankD'])
box('dinding kiri',(-3.75,WY+0.4,1.45),(0.1,2.0,2.9),M['plank']); box('dinding kanan',(3.75,WY+0.4,1.45),(0.1,2.0,2.9),M['plank'])
for x in (-3.6,-1.2,1.2,3.6): cyl(f'tiang warung{x}',(x,WY-0.75,1.55),0.07,3.1,M['trunk'])
box('meja etalase',(0,WY-0.05,0.62),(6.6,0.8,1.24),M['plankD'],bevel=0.03)
box('kaca etalase',(0,WY-0.48,1.05),(6.2,0.04,0.85),M['glass'])
box('rak belakang',(0,WY+1.12,1.85),(6.4,0.08,0.08),M['plankD']); box('rak2',(0,WY+1.12,2.35),(6.4,0.08,0.08),M['plankD'])
for r in range(3):
    for i in range(26):
        box(f'sachet{r}_{i}',(-3.05+i*0.245,WY+1.02,1.62+r*0.48),(0.19,0.05,0.34),M[f'sachet{(i+r)%6}'],rot=(0,0,random.uniform(-.05,.05)))
for i,x in enumerate((-2.5,-1.9,2.1,2.7)):  # toples kerupuk kaca glossy + isi
    cyl(f'toples{i}',(x,WY-0.35,1.52),0.24,0.55,M['glass']); cyl(f'kerupuk{i}',(x,WY-0.35,1.44),0.2,0.38,M['yellow']); cyl(f'tutup toples{i}',(x,WY-0.35,1.83),0.25,0.06,M['red'])
cyl('jam dinding',(2.75,WY+1.24,2.55),0.34,0.06,M['white'],rot=(math.radians(90),0,0))
tube('jarum jam1',(2.75,WY+1.18,2.55),(2.9,WY+1.18,2.72),0.02,M['ironDark']); tube('jarum jam2',(2.75,WY+1.18,2.55),(2.58,WY+1.18,2.62),0.015,M['ironDark'])
# atap seng bergelombang dua sisi + bubungan
box('atap seng depan',(0,WY-0.25,3.9),(8.6,3.1,0.09),M['seng'],rot=(math.radians(24),0,0))
box('atap seng belakang',(0,WY+1.65,3.9),(8.6,2.4,0.09),M['sengBlue'],rot=(math.radians(-24),0,0))
cyl('bubungan',(0,WY+0.72,4.53),0.11,8.7,M['iron'],rot=(0,math.radians(90),0))
# papan nama + teks 3D
box('papan nama',(0,WY-1.85,3.18),(5.6,0.12,0.72),M['sign'],bevel=0.03)
bpy.ops.object.text_add(location=(0,WY-1.97,3.18),rotation=(math.radians(90),0,0))
tx=bpy.context.object; tx.data.body='WARKOP BU SRI'; tx.data.align_x='CENTER'; tx.data.align_y='CENTER'; tx.data.size=0.52; tx.data.extrude=0.035; tx.data.materials.append(M['signRed'])
# TIANG BESI di atap (ujung = target petir)
ROD=(1.9,WY+0.55,6.55)
cyl('tiang besi',(ROD[0],ROD[1],5.25),0.045,2.7,M['iron'])
sph('ujung tiang besi',ROD,(0.11,0.11,0.14),M['yellow'])
tube('kabel tiang ke tanah',(ROD[0],ROD[1],4.1),(2.5,WY-1.4,0.05),0.02,M['ironDark'])
box('bangku samping',(-3.1,WY-1.15,0.48),(1.7,0.42,0.1),M['plank'],bevel=0.03)
# lampu warung gantung
lamp_obj=sph('bola lampu',(0,WY-0.5,2.55),(0.13,0.13,0.13),M['lamp'])
tube('kabel lampu',(0,WY-0.5,3.25),(0,WY-0.5,2.68),0.015,M['ironDark'])

# ---------- rumah tetangga + lumbung ----------
def house(x,y,wall,roofmat,s=1.0):
    box(f'rumah{x}',(x,y,1.35*s),(3.6*s,2.6*s,2.7*s),wall,bevel=0.04)
    box(f'atap rumah A{x}',(x,y-0.78*s,3.25*s),(4.2*s,2.0*s,0.1),roofmat,rot=(math.radians(30),0,0))
    box(f'atap rumah B{x}',(x,y+0.78*s,3.25*s),(4.2*s,2.0*s,0.1),roofmat,rot=(math.radians(-30),0,0))
    box(f'pintu{x}',(x-0.85*s,y-1.33*s,0.95*s),(0.82*s,0.07,1.9*s),M['plankD'])
    box(f'jendela{x}',(x+0.8*s,y-1.33*s,1.65*s),(1.05*s,0.06,0.9*s),M['glass'])
    box(f'kusen{x}',(x+0.8*s,y-1.36*s,1.65*s),(1.18*s,0.04,1.02*s),M['white'])
house(-6.6,5.2,M['wallMint'],M['tile']); house(6.8,5.4,M['wallPink'],M['tile'],0.95)
house(-11.5,7.5,M['wallBlue'],M['sengBlue'],1.1); house(11.8,7.8,M['wallCream'],M['tile'],1.05)
house(-4.8,10.5,M['brick'],M['tile'],0.9); house(5.2,11,M['wallMint'],M['seng'],0.9)
# lumbung padi kanan belakang: badan papan di atas tiang + atap melengkung-ish
for dx in (-0.8,0.8):
    for dy in (-0.6,0.6): cyl(f'tiang lumbung{dx}{dy}',(5.1+dx,3.1+dy,0.55),0.08,1.1,M['trunk'])
box('badan lumbung',(5.1,3.1,1.85),(2.3,1.7,1.5),M['plank'],bevel=0.05)
box('atap lumbung A',(5.1,2.55,3.0),(2.9,1.5,0.09),M['tile'],rot=(math.radians(38),0,0))
box('atap lumbung B',(5.1,3.65,3.0),(2.9,1.5,0.09),M['tile'],rot=(math.radians(-38),0,0))

# ---------- pohon pisang/kelapa daun glossy, tiang listrik+kabel, pagar bambu, jemuran ----------
def banana(x,y,s=1.0):
    tube(f'batang pisang{x}',(x,y,0),(x+0.18*s,y,2.5*s),0.13*s,M['leaf2'])
    for j in range(8):
        a=j/8*math.pi*2
        leaf=sph(f'daun pisang{x}_{j}',(x+0.18*s+math.cos(a)*0.95*s,y+math.sin(a)*0.95*s,2.85*s),(1.05*s,0.3*s,0.09*s),M['leaf'] if j%2 else M['leaf2'])
        leaf.rotation_euler=(0,math.radians(-24),a)
    sph(f'pisang{x}',(x+0.45*s,y+0.2,2.0*s),(0.17*s,0.17*s,0.3*s),M['yellow'])
banana(-4.9,2.6,1.05); banana(4.55,1.9,0.95); banana(-8.8,3.6,1.2); banana(9.2,3.2,1.1)
def palm(x,y,s=1.0):
    pts=[(x,y,0)]
    for i in range(1,5): pts.append((x+0.22*i*s,y,1.7*i*s))
    for i in range(4): tube(f'kelapa{x}_{i}',pts[i],pts[i+1],0.15*s,M['trunk'])
    top=pts[-1]
    for j in range(9):
        a=j/9*math.pi*2
        leaf=sph(f'daun kelapa{x}_{j}',(top[0]+math.cos(a)*1.25*s,top[1]+math.sin(a)*1.25*s,top[2]+0.15),(1.35*s,0.26*s,0.08*s),M['leaf'])
        leaf.rotation_euler=(0,math.radians(-30),a)
    for j in range(4): sph(f'buah kelapa{x}_{j}',(top[0]+random.uniform(-.3,.3),top[1]+random.uniform(-.3,.3),top[2]-0.35),(0.19,0.19,0.19),M['leaf2'])
palm(8.7,4.6,1.0); palm(-9.6,5.4,0.9)
for x in (-6.2,6.4):
    cyl(f'tiang listrik{x}',(x,1.15,3.4),0.09,6.8,M['trunk'])
    box(f'palang listrik{x}',(x,1.15,6.35),(1.5,0.09,0.09),M['trunk'])
    for dx in (-0.55,0.55): cyl(f'isolator{x}{dx}',(x+dx,1.15,6.15),0.07,0.2,M['white'])
cable('kabel listrik 1',[(-6.2,1.15,6.35),(-3,1.0,5.75),(0,0.95,5.6),(3.2,1.0,5.8),(6.4,1.15,6.35)],0.022,M['ironDark'])
cable('kabel listrik 2',[(-6.2,1.3,6.05),(0,1.1,5.35),(6.4,1.3,6.05)],0.018,M['ironDark'])
for side in (-1,1):
    for i in range(7):
        cyl(f'pagar bambu{side}_{i}',(side*(3.9+i*0.42),0.72,0.45),0.045,0.9,M['bamboo'])
    tube(f'rel pagar{side}',(side*3.85,0.72,0.72),(side*6.5,0.72,0.72),0.035,M['bamboo'])
cable('tali jemuran',[(-5.2,3.3,2.15),(-4.3,3.25,2.0),(-3.5,3.3,2.15)],0.012,M['ironDark'])
for i,c in enumerate(['red','white','yellow','sachet1']):
    box(f'jemuran{i}',(-4.95+i*0.42,3.28,1.72),(0.36,0.03,0.62),M[c],rot=(0,0,random.uniform(-.06,.06)))
# gerobak gorengan + LPG + motor sederhana glossy
box('gerobak',(3.15,2.15,0.78),(1.25,0.75,0.95),M['cart'],bevel=0.04)
box('kaca gerobak',(3.15,1.76,1.12),(1.1,0.04,0.55),M['glass'])
box('atap gerobak',(3.15,2.15,1.62),(1.45,0.95,0.06),M['sengBlue'],rot=(math.radians(10),0,0))
for dx in (-0.45,0.45): cyl(f'roda gerobak{dx}',(3.15+dx,2.15,0.28),0.28,0.08,M['ironDark'],rot=(0,math.radians(90),0))
cyl('tabung LPG',(4.05,1.85,0.42),0.21,0.72,M['lpg']); cyl('leher LPG',(4.05,1.85,0.84),0.08,0.14,M['iron'])
for i in range(8): sph(f'gorengan{i}',(2.78+i*0.11,1.95,1.02),(0.07,0.06,0.05),M['yellow'])
box('bodi motor',(-3.9,1.35,0.62),(1.25,0.32,0.42),mat('motor biru glossy',(0.05,0.25,0.75),0.06,0.4,1.0),rot=(0,0,math.radians(-4)),bevel=0.09)
for dx in (-0.58,0.58): cyl(f'roda motor{dx}',(-3.9+dx,1.35,0.34),0.34,0.1,M['ironDark'],rot=(0,math.radians(90),0))
box('jok motor',(-4.05,1.35,0.92),(0.72,0.3,0.13),M['ironDark'],bevel=0.05)
# bukit + awan + tanaman foreground
for i,(x,y,s) in enumerate([(-17,24,11),(-6,28,13),(6,27,12),(17,25,11)]):
    sph(f'bukit{i}',(x,y,-2.2),(s,s*0.55,4.6),M['hill'])
clouds=[]
for i,(x,y,z) in enumerate([(-10,20,11),(-2,23,12.5),(7,21,11.5),(14,24,13)]):
    g=[]
    for dx,dz,s in [(0,0,2.7),(1.8,0.35,1.9),(-1.9,0.2,1.7)]:
        g.append(sph(f'awan{i}_{dx}',(x+dx,y,z+dz),(s,s*0.42,0.75),M['cloud']))
    clouds.append(g)
for i in range(26):
    x=random.choice([random.uniform(-8,-3.4),random.uniform(3.4,8)]); y=random.uniform(-1.6,0.7)
    sph(f'semak{i}',(x,y,0.28),(random.uniform(.3,.55),random.uniform(.25,.45),random.uniform(.25,.42)),M['leaf'] if i%2 else M['leaf2'])
    if i%3==0: sph(f'bunga{i}',(x+0.25,y-0.15,0.55),(0.07,0.07,0.07),M['red'] if i%2 else M['yellow'])

for i,(x,y,sx,sy) in enumerate([(-2.4,-3.2,0.85,0.3),(1.9,-4.0,1.0,0.35),(0.1,-5.6,1.3,0.42),(-3.4,-6.2,0.9,0.32),(3.6,-6.0,0.95,0.34)]):
    sph(f'genangan{i}',(x,y,0.015),(sx,sy,0.02),mat(f'genangan glossy{i}',(0.35,0.55,0.75),0.02,0.0,1.0,alpha=0.45))
for i,(x,y) in enumerate([(-4.4,-1.2),(4.5,-1.4),(-5.2,-3.2),(5.3,-3.4)]):
    sph(f'tanaman depan{i}',(x,y,0.42),(0.62,0.5,0.5),M['leaf'])
    sph(f'tanaman depan b{i}',(x+0.4,y+0.2,0.68),(0.42,0.36,0.38),M['leaf2'])
for i,x in enumerate((-1.7,0,1.65,3.1)):
    sph(f'bayangan karakter{i}',(x,1.75,0.16),(0.42,0.2,0.015),mat(f'bayangan{i}',(0.04,0.04,0.05),0.4,0,0.3,alpha=0.42))
for i in range(30):
    sph(f'batu bawah genangan{i}',(random.uniform(-4,4),random.uniform(-6.4,-2.6),0.02),(random.uniform(.07,.16),random.uniform(.05,.11),0.035),M['sidewalk'])
# 4 instance scattering rumput/tanaman acak ukuran+rotasi
for i in range(240):
    x=random.choice([random.uniform(-8.5,-3.2),random.uniform(3.2,8.5),random.uniform(-8,8)])
    y=random.uniform(-1.7,2.4) if abs(x)>3.2 else random.uniform(2.5,3.6)
    s=random.uniform(0.6,1.7)
    blade=cone(f'rumput scatter{i}',(x,y,0.16*s),0.035*s,0.0,0.34*s,M['leaf'] if i%2 else M['leaf2'],
               rot=(random.uniform(-.25,.25),random.uniform(-.25,.25),random.uniform(0,3.14)))
# 7 practical lights: string lights warung
for i in range(11):
    x=-3.3+i*0.66; z=2.78-0.14*math.sin(i/10*math.pi)
    sph(f'bohlam string{i}',(x,WY-1.25,z),(0.055,0.055,0.07),M['lamp'])
cable('kabel string lights',[(-3.4,WY-1.25,2.82),(0,WY-1.25,2.62),(3.4,WY-1.25,2.82)],0.012,M['ironDark'])
# 8 volumetric steam uap gerobak gorengan + kopi
steam_mat=bpy.data.materials.new('uap volumetrik'); steam_mat.use_nodes=True
snt=steam_mat.node_tree; snt.nodes.clear()
vol=snt.nodes.new('ShaderNodeVolumePrincipled')
vol.inputs['Density'].default_value=0.55; vol.inputs['Color'].default_value=(0.92,0.95,1,1)
if 'Anisotropy' in vol.inputs: vol.inputs['Anisotropy'].default_value=0.45
out=snt.nodes.new('ShaderNodeOutputMaterial'); snt.links.new(vol.outputs[0],out.inputs['Volume'])
steams=[]
for i,(x,y,z,s) in enumerate([(3.15,2.0,1.85,0.34),(3.3,1.9,2.2,0.46),(3.0,2.1,2.55,0.58),(-1.9,3.6,1.75,0.26)]):
    o=sph(f'uap steam{i}',(x,y,z),(s,s*0.8,s*0.72),steam_mat); steams.append(o)
    for fr,dz,sc_ in [(1,0,1),(820,0.22,1.18),(1633,0.45,1.35)]:
        o.location.z=z+dz; o.scale=(s*sc_,s*0.8*sc_,s*0.72*sc_)
        o.keyframe_insert('location',frame=fr); o.keyframe_insert('scale',frame=fr)
# procedural geometry: gelombang seng satu-satu di atap warung + genteng baris rumah tetangga
for i in range(34):
    x=-4.1+i*0.25
    tube(f'gelombang seng{i}',(x,WY-1.55,3.28),(x,WY+0.72,4.5),0.035,M['seng'])
for hx,hy in [(-6.6,5.2),(6.8,5.4)]:
    for r in range(5):
        for i in range(12):
            box(f'genteng satu-satu{hx}_{r}_{i}',(hx-1.85+i*0.34,hy-1.55+r*0.36,2.78+r*0.34),(0.3,0.42,0.05),M['tile'],rot=(math.radians(30),0,0))
for i in range(26):  # weathering lumut di atap/dinding bawah
    sph(f'lumut{i}',(random.uniform(-4,4),random.choice([WY-0.9,WY+1.25]),random.uniform(0.25,3.35)),(random.uniform(.18,.42),0.05,random.uniform(.12,.3)),M['moss'])
box('atap jerami lumbung A',(5.1,2.5,3.06),(3.0,1.55,0.07),M['straw'],rot=(math.radians(38),0,0))
# fractal branching dahan-ranting pohon samping
def branch(a,dirv,length,r,depth):
    b=tuple(a[i]+dirv[i]*length for i in range(3))
    tube(f'dahan{depth}_{a[0]:.1f}_{a[2]:.1f}',a,b,r,M['trunk'])
    if depth<=0:
        sph(f'ranting daun{a[0]:.1f}_{a[2]:.1f}',b,(0.42,0.36,0.3),M['leaf']); return
    for s in (-1,1):
        nd=(dirv[0]+0.42*s,dirv[1]+random.uniform(-.15,.15),dirv[2]+0.28)
        n=math.sqrt(sum(v*v for v in nd)); branch(b,tuple(v/n for v in nd),length*0.68,r*0.62,depth-1)
branch((-7.6,3.4,0),(0.08,0,1),2.1,0.17,3); branch((7.9,3.8,0),(-0.08,0,1),2.0,0.16,3)
# flow map padanan: ripple ring genangan mengalir/mengembang pas hujan
ripples=[]
for i in range(14):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.16,minor_radius=0.012,major_segments=24,minor_segments=6,
        location=(random.uniform(-4.5,4.5),random.uniform(-6,-2.4),0.035))
    o=bpy.context.object; o.name=f'ripple hujan{i}'; o.data.materials.append(M['rain']); ripples.append(o)
    ph=i%5
    for fr in range(663,1288,30):
        o.scale=(0.6,0.6,0.6); o.keyframe_insert('scale',frame=fr+ph)
        o.scale=(2.1,2.1,1); o.keyframe_insert('scale',frame=fr+ph+24)
    for fr,hide in [(1,True),(662,True),(663,False),(1287,False),(1288,True),(1633,True)]:
        o.hide_render=hide; o.keyframe_insert('hide_render',frame=fr)
# atmospheric fog + volumetric light berkas kabut
fog_mat=bpy.data.materials.new('kabut volumetrik'); fog_mat.use_nodes=True
fnt=fog_mat.node_tree; fnt.nodes.clear()
fvol=fnt.nodes.new('ShaderNodeVolumePrincipled')
fvol.inputs['Density'].default_value=0.012; fvol.inputs['Color'].default_value=(0.82,0.88,1,1)
if 'Anisotropy' in fvol.inputs: fvol.inputs['Anisotropy'].default_value=0.55
fout=fnt.nodes.new('ShaderNodeOutputMaterial'); fnt.links.new(fvol.outputs[0],fout.inputs['Volume'])
box('volume kabut scene',(0,4,3.4),(24,20,7),fog_mat)
# ---------- petir Blender selaras ujung tiang + hujan ----------
bolt_pts=[(ROD[0]+1.5,ROD[1],13.5),(ROD[0]+0.7,ROD[1],11.4),(ROD[0]+1.15,ROD[1],9.6),(ROD[0]+0.35,ROD[1],8.1),ROD]
bolt_parts=[tube(f'petir{i}',bolt_pts[i],bolt_pts[i+1],0.055,M['bolt']) for i in range(len(bolt_pts)-1)]
bolt_parts.append(tube('petir cabang',bolt_pts[2],(ROD[0]+2.3,ROD[1],8.4),0.032,M['bolt']))
# hujan: streak tipis digabung satu object, animasi turun loop
rain_objs=[]
for i in range(420):
    o=box(f'hujan{i}',(random.uniform(-8,8),random.uniform(-2,5),random.uniform(0.4,7.5)),(0.026,0.026,0.72),M['rain'],rot=(math.radians(9),0,0))
    rain_objs.append(o)
bpy.ops.object.select_all(action='DESELECT')
for o in rain_objs: o.select_set(True)
bpy.context.view_layer.objects.active=rain_objs[0]; bpy.ops.object.join()
rain=bpy.context.object; rain.name='hujan'

# ---------- lighting sore -> badai malam -> pagi + lampu warung + flash petir ----------
world=bpy.data.worlds.new('World'); sc.world=world; world.use_nodes=True
bg=world.node_tree.nodes['Background']
sun_data=bpy.data.lights.new('matahari','SUN'); sun=bpy.data.objects.new('matahari',sun_data); sc.collection.objects.link(sun)
sun.rotation_euler=(math.radians(48),math.radians(-18),math.radians(-52)); sun_data.angle=1.4  # matahari kiri depan, soft shadow
soft_data=bpy.data.lights.new('softbox key','AREA'); soft=bpy.data.objects.new('softbox key',soft_data); sc.collection.objects.link(soft)
soft.location=(-7,-4,7); soft.rotation_euler=(math.radians(55),0,math.radians(-32))
soft_data.energy=650; soft_data.shape='RECTANGLE'; soft_data.size=6; soft_data.size_y=4; soft_data.color=(1,0.78,0.55)
fill_data=bpy.data.lights.new('fill','SUN'); fill=bpy.data.objects.new('fill',fill_data); sc.collection.objects.link(fill)
fill.rotation_euler=(math.radians(65),0,math.radians(140)); fill_data.energy=0.55; fill_data.color=(0.75,0.85,1)
lamp_data=bpy.data.lights.new('lampu warung','POINT'); lamp=bpy.data.objects.new('lampu warung',lamp_data); sc.collection.objects.link(lamp)
lamp.location=(0,WY-0.9,2.55); lamp_data.energy=0; lamp_data.color=(1,0.62,0.28); lamp_data.shadow_soft_size=0.25
flash_data=bpy.data.lights.new('flash petir','POINT'); flash=bpy.data.objects.new('flash petir',flash_data); sc.collection.objects.link(flash)
flash.location=(ROD[0],ROD[1]-1,ROD[2]); flash_data.energy=0; flash_data.color=(0.75,0.87,1)

def key(obj,path,frame,value):
    setattr(obj,path,value) if not isinstance(obj,bpy.types.ID) or True else None
    obj.keyframe_insert(data_path=path,frame=frame)
# timeline: pasang 1-287 sore, ejek 288-662 sore gelap, badai 663-952 malam hujan, sambar 953-1287, besok 1288-1633 pagi
for fr,sky,sun_e,sun_c,lamp_e in [
    (1,(0.55,0.68,0.95),3.6,(1,0.72,0.45),0),(287,(0.5,0.6,0.92),3.2,(1,0.66,0.4),0),
    (662,(0.32,0.36,0.58),1.7,(0.95,0.6,0.42),30),(700,(0.07,0.1,0.24),0.35,(0.6,0.7,1),260),
    (1287,(0.08,0.11,0.26),0.4,(0.6,0.7,1),260),(1340,(0.62,0.78,1.0),4.2,(1,0.85,0.6),0),
    (1633,(0.62,0.78,1.0),4.2,(1,0.85,0.6),0)]:
    bg.inputs[0].default_value=(*sky,1); bg.inputs[0].keyframe_insert('default_value',frame=fr)
    bg.inputs[1].default_value=0.55; bg.inputs[1].keyframe_insert('default_value',frame=fr)
    sun_data.energy=sun_e; sun_data.keyframe_insert('energy',frame=fr)
    sun_data.color=sun_c; sun_data.keyframe_insert('color',frame=fr)
    lamp_data.energy=lamp_e; lamp_data.keyframe_insert('energy',frame=fr)
    M['lamp'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=5 if lamp_e else 0
    M['lamp'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].keyframe_insert('default_value',frame=fr)
# flash + bolt: petir jauh badai, sambaran utama frame sambar+21 (0.7dtk)
strike=953+21
for fr,e in [(1,0),(818,0),(819,900),(828,0),(849,0),(850,1100),(860,0),(879,0),(880,1300),(892,0),(strike-1,0),(strike,2600),(strike+7,500),(strike+13,1800),(strike+24,0),(1633,0)]:
    flash_data.energy=e; flash_data.keyframe_insert('energy',frame=fr)
for o in bolt_parts:
    for fr,hide in [(1,True),(strike-1,True),(strike,False),(strike+22,False),(strike+23,True),(1633,True)]:
        o.hide_render=hide; o.keyframe_insert('hide_render',frame=fr)
for fr,hide in [(1,True),(662,True),(663,False),(1287,False),(1288,True),(1633,True)]:
    rain.hide_render=hide; rain.keyframe_insert('hide_render',frame=fr)
for fr in range(663,1288,12):
    rain.location.z=0; rain.keyframe_insert('location',frame=fr)
    rain.location.z=-1.7; rain.keyframe_insert('location',frame=fr+11)
for i,g in enumerate(clouds):
    for o in g:
        x0=o.location.x
        o.location.x=x0-0.7; o.keyframe_insert('location',frame=1)
        o.location.x=x0+0.9; o.keyframe_insert('location',frame=1633)

# ---------- kamera: gerak 2x gesit antar shot, framing karakter tengah ----------
cam_data=bpy.data.cameras.new('kamera'); cam=bpy.data.objects.new('kamera',cam_data); sc.collection.objects.link(cam); sc.camera=cam
cam_data.lens=26; cam_data.clip_end=120
cam_data.dof.use_dof=True; cam_data.dof.aperture_fstop=4.0; cam_data.dof.focus_distance=13.5
target=bpy.data.objects.new('target kamera',None); sc.collection.objects.link(target)
con=cam.constraints.new('TRACK_TO'); con.target=target; con.track_axis='TRACK_NEGATIVE_Z'; con.up_axis='UP_Y'
cam_keys=[  # frame, cam, target
 (1,(0,-10.69,3.05),(0,3.2,2.45)),(150,(-0.7,-9.66,2.90),(0.3,3.2,2.65)),(287,(0.9,-8.56,3.45),(1.5,3.8,3.65)),
 (288,(0.5,-9.11,2.85),(0,3.2,2.35)),(470,(1.1,-7.28,2.55),(0.5,3.2,2.25)),(662,(0.7,-6.81,2.45),(0.5,3.2,2.25)),
 (663,(0,-9.90,3.15),(0,3.2,2.45)),(952,(-0.6,-9.19,3.05),(0.4,3.4,2.75)),
 (953,(1.0,-8.87,3.65),(1.7,4.2,4.05)),(1100,(0.4,-8.39,3.15),(0.6,3.4,2.85)),(1287,(0,-9.35,2.95),(0,3.2,2.45)),
 (1288,(0,-10.14,3.05),(0,3.2,2.45)),(1633,(-0.5,-9.43,2.90),(0.2,3.2,2.50))]
for fr,cp,tp in cam_keys:
    cam.location=cp; cam.keyframe_insert('location',frame=fr)
    target.location=tp; target.keyframe_insert('location',frame=fr)

# ---------- render anti-burik 1080x1920 asli ----------
sc.frame_start=1; sc.frame_end=1633; sc.render.fps=30
sc.render.resolution_x=1080; sc.render.resolution_y=1920; sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'
sc.render.film_transparent=False
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=-0.15
if ENGINE=='cycles':
    sc.render.engine='CYCLES'
    cy=sc.cycles
    cy.samples=CYCLES_SAMPLES; cy.use_adaptive_sampling=True; cy.adaptive_threshold=0.03
    cy.use_denoising=True
    try: cy.denoiser='OPENIMAGEDENOISE'
    except Exception: pass
    cy.max_bounces=6; cy.transparent_max_bounces=4
    try:
        prefs=bpy.context.preferences.addons['cycles'].preferences
        for backend in ('OPTIX','CUDA'):
            try:
                prefs.compute_device_type=backend; prefs.get_devices()
                gpus=[d for d in prefs.devices if d.type in ('OPTIX','CUDA')]
                if gpus:
                    for d in prefs.devices: d.use=(d in gpus)
                    cy.device='GPU'; print('CYCLES GPU',backend,[d.name for d in gpus]); break
            except Exception as e:
                print('CYCLES backend gagal',backend,e)
        else:
            cy.device='CPU'; print('CYCLES CPU (GPU tidak ketemu)')
    except Exception as e:
        cy.device='CPU'; print('CYCLES CPU fallback',e)
else:
    try:
        sc.render.engine='BLENDER_EEVEE_NEXT'
    except Exception:
        sc.render.engine='BLENDER_EEVEE'
try:
    sc.eevee.taa_render_samples=16; sc.eevee.use_shadow_jitter_viewport=True
except Exception: pass
for attr,val in [('use_bloom',True),('bloom_threshold',0.75),('bloom_intensity',0.35),('use_ssr',True),('ssr_quality',0.5),('use_gtao',True),('gtao_distance',0.55),('gtao_factor',0.85),('volumetric_tile_size','4'),('volumetric_samples',24)]:
    try: setattr(sc.eevee,attr,val)
    except Exception: pass
sc.use_nodes=True
cnt=sc.node_tree; cnt.nodes.clear()
rl=cnt.nodes.new('CompositorNodeRLayers')
cb=cnt.nodes.new('CompositorNodeColorBalance'); cb.correction_method='LIFT_GAMMA_GAIN'
cb.lift=(0.92,1.03,1.08); cb.gamma=(1.0,1.0,1.0); cb.gain=(1.1,1.02,0.9)
comp=cnt.nodes.new('CompositorNodeComposite')
cnt.links.new(rl.outputs['Image'],cb.inputs['Image']); cnt.links.new(cb.outputs['Image'],comp.inputs['Image'])
sc.render.filepath=OUT
bpy.ops.wm.save_as_mainfile(filepath='blender/kampung-v6.blend')
if STILL:
    for f in [int(x) for x in STILL.split(',') if x]:
        sc.frame_set(f); sc.render.filepath=f'{OUT}{f:04d}.png'
        bpy.ops.render.render(write_still=True)
        print('STILL DONE',f)
else:
    sc.frame_start=START; sc.frame_end=END
    bpy.ops.render.render(animation=True)
    print('ANIM DONE',START,END)
