# Blender 4.5, headless:  blender -b --python bake.py -- DUMP OUT [samples] [scale]
# Rebuilds the café from export.js's dump and bakes the "baked indirect" light
# maps for the receivers (see BAKED GI in index.html):
#   sky     the world through both glazings, direct AND indirect
#   emit    every emitter that is not a three.js light, direct AND indirect
#   lamp    the real-time lamps, INDIRECT only (their direct light stays live)
#   emitN / lampN   the same two with what is still lit once the cafe is closed
#   encode.py weighs them into a day set and a night set.
# Receivers: the six surfaces of the room, the counter's fluted front and
# ends (on flat sheets 11 mm out), and a grid of light probes for whatever
# stands in the room (six faces each: an ambient cube).
# Units: three's shading value for albedo 1 == radiance == Cycles' diffuse
# light pass with colour excluded; a three light of intensity I and falloff
# att(d) delivers E = pi*I*att(d), so lamp powers are matched at a reference
# distance (non-physical three falloff is not inverse-square).
import bpy, json, os, sys, math, time
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
DUMP, OUT = argv[0], argv[1]
SAMPLES = int(argv[2]) if len(argv) > 2 else 256
SCALE = float(argv[3]) if len(argv) > 3 else 1.0
PROBE_SAMPLES = 2048
PN = (14, 5, 12)          # probes along x, y (up), z: SONDE in index.html must match
PLO, PHI = (-3.15, .10, -4.62), (6.92, 3.00, 3.70)
os.makedirs(OUT, exist_ok=True)
T0 = time.time()
def log(*a): print('[gi]', '%.1fs' % (time.time() - T0), *a, flush=True)

H = json.load(open(os.path.join(DUMP, 'header.json')))
buf = np.concatenate([np.fromfile(os.path.join(DUMP, f), dtype=np.float32)
                      for f in sorted(os.listdir(DUMP)) if f.endswith('.bin')])
assert buf.size == H['floats'], (buf.size, H['floats'])

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences
    pr.compute_device_type = 'METAL'; pr.get_devices()
    for d in pr.devices: d.use = True
    sc.cycles.device = 'GPU'
    log('devices', [d.name for d in pr.devices if d.use])
except Exception as e:
    log('GPU unavailable, CPU', e)
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = False         # baking ignores it: see denoise() below
sc.cycles.seed = 7
sc.cycles.max_bounces = 8
sc.cycles.diffuse_bounces = 5
sc.cycles.glossy_bounces = 2
sc.cycles.transmission_bounces = 0
sc.cycles.caustics_reflective = False
sc.cycles.caustics_refractive = False
sc.render.bake.margin = 16

def B(p):  # three (x,y,z) -> blender (x,-z,y)
    return (p[0], -p[2], p[1])

# ---------- materials ----------
def boost_for(mesh, mat):
    """Displayed HDR values are not luminances: a 1 cm LED strip shown at 1.0
    in three really outshines the wall by two orders of magnitude. Each class
    is calibrated against the light the art direction had painted (see
    calibrate in the log)."""
    e = max(mat['emit'])
    if e < 0.15: return 1.0
    x0, y0, z0, x1, y1, z1 = mesh['bbox']
    dims = sorted([x1 - x0, y1 - y0, z1 - z0]); cx, cy, cz = (x0+x1)/2, (y0+y1)/2, (z0+z1)/2
    if cz < -4.5 and dims[1] > .5 and dims[2] > 1: return 0.0      # the TVs: each has its own real-time light
    strip = dims[0] < 0.035 and dims[2] > 0.25
    if strip and dims[2] > 9 and cy > 3.0: return BOOST['cove']
    if strip and cy < 0.2: return BOOST['kick']
    if strip and 3.5 < cx < 4.6 and cz < -3.9: return BOOST['fridge']
    if strip and cz > 3.0: return BOOST['picture'] if dims[1] < .1 else BOOST['cabinet']
    if strip: return BOOST['strip']
    return BOOST['other']
BOOST = json.loads(os.environ.get('GI_BOOST', '{}')) or {}
for k, v in {'cove': 14, 'kick': 30, 'fridge': 4, 'picture': 25, 'strip': 5, 'other': 0.6, 'key': 4, 'cabinet': 6}.items():
    BOOST.setdefault(k, v)
bmats = {}
def make_mat(mid, key, strength, top_only=False, segments=False):
    m = H['materials'][mid]
    mt = bpy.data.materials.new('m%d_%s' % (mid, key)); mt.use_nodes = True
    nt = mt.node_tree; bsdf = nt.nodes['Principled BSDF']
    a = [min(0.92, max(0.0, c)) for c in m['albedo']]
    bsdf.inputs['Base Color'].default_value = (*a, 1)
    bsdf.inputs['Roughness'].default_value = float(min(1, max(0.05, m['rough'])))
    bsdf.inputs['Metallic'].default_value = float(m['metal'])
    e = m['emit']; emax = max(e)
    if emax > 0.01 and strength > 0:
        bsdf.inputs['Emission Color'].default_value = (e[0] / emax, e[1] / emax, e[2] / emax, 1)
        bsdf.inputs['Emission Strength'].default_value = emax * strength
        if top_only:   # an opal globe whose downward light is a real-time spot
            geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
            mr = nt.nodes.new('ShaderNodeMapRange'); mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
            nt.links.new(geo.outputs['Normal'], sep.inputs[0])
            mr.inputs['From Min'].default_value = -0.2; mr.inputs['From Max'].default_value = 0.6
            mr.inputs['To Min'].default_value = 0.0; mr.inputs['To Max'].default_value = 1.0
            nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
            mul.inputs[1].default_value = emax * strength
            nt.links.new(mr.outputs['Result'], mul.inputs[0])
            nt.links.new(mul.outputs[0], bsdf.inputs['Emission Strength'])
        if segments:   # an LED profile is made of 50 cm modules, never two alike: +/-10 %
            geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
            fl = nt.nodes.new('ShaderNodeMath'); fl.operation = 'MULTIPLY_ADD'; fl.inputs[1].default_value = 2.0; fl.inputs[2].default_value = 40.0
            rd = nt.nodes.new('ShaderNodeMath'); rd.operation = 'FLOOR'
            wn_ = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn_.noise_dimensions = '1D'
            mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .9 * emax * strength; mr.inputs['To Max'].default_value = 1.1 * emax * strength
            nt.links.new(geo.outputs['Position'], sep.inputs[0]); nt.links.new(sep.outputs['X'], fl.inputs[0])
            nt.links.new(fl.outputs[0], rd.inputs[0]); nt.links.new(rd.outputs[0], wn_.inputs['W'])
            nt.links.new(wn_.outputs['Value'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], bsdf.inputs['Emission Strength'])
    mt['emit_default'] = float(bsdf.inputs['Emission Strength'].default_value)
    return mt

# ---------- geometry ----------
off = 0
recv_objs = {}
emit_mats = []
for mi, M in enumerate(H['meshes']):
    n = M['verts']
    pos = buf[off:off + n * 3].reshape(-1, 3); off += n * 3
    nrm = buf[off:off + n * 3].reshape(-1, 3); off += n * 3
    uv = None
    if M['recv']:
        uv = buf[off:off + n * 2].reshape(-1, 2); off += n * 2
    v = np.stack([pos[:, 0], -pos[:, 2], pos[:, 1]], axis=1)
    me = bpy.data.meshes.new(M['name'])
    me.vertices.add(n); me.vertices.foreach_set('co', v.ravel())
    nt = n // 3
    me.loops.add(nt * 3); me.loops.foreach_set('vertex_index', np.arange(nt * 3, dtype=np.int32))
    me.polygons.add(nt)
    me.polygons.foreach_set('loop_start', np.arange(0, nt * 3, 3, dtype=np.int32))
    me.polygons.foreach_set('loop_total', np.full(nt, 3, dtype=np.int32))
    if uv is not None:
        uvl = me.uv_layers.new(name='LM'); uvl.data.foreach_set('uv', uv.ravel())
    me.update(calc_edges=True); me.validate(clean_customdata=False)
    ob = bpy.data.objects.new(M['name'], me); sc.collection.objects.link(ob)
    mat = H['materials'][M['mat']]
    name = M['name']
    if M['recv']:
        mt = make_mat(M['mat'], 'recv_' + M['recv'], 0.0)
        recv_objs[M['recv']] = ob
    else:
        bb = M['bbox']; cxm = (bb[0] + bb[3]) / 2; cym = (bb[1] + bb[4]) / 2; szm = bb[4] - bb[1]
        ball = max(mat['emit']) > .3 and max(abs(bb[3] - bb[0] - szm), abs(bb[5] - bb[2] - szm)) < .05
        is_key = ball and 2.6 < cym < 3.1 and abs(cxm) < .3 and szm > .38
        is_bar_globe = ball and not is_key and 1.85 < cym < 2.25
        # the real-time lamp hangs INSIDE its globe: opaque to it, the globe
        # kept the whole of its bounce out of the bake until 2026-12-22
        if is_key or is_bar_globe: ob.visible_shadow = False; log('globe', name, 'key' if is_key else 'bar')
        if is_bar_globe:
            mt = make_mat(M['mat'], 'barglobe_%d' % mi, 0.0)       # its point light is live
        elif is_key:
            mt = make_mat(M['mat'], 'keyglobe_%d' % mi, BOOST['key'] / max(mat['emit']), top_only=True)
        else:
            k = boost_for(M, mat); mt = make_mat(M['mat'], 'o%d' % mi, k, segments=k == BOOST['kick'])
            if k in (0.0, BOOST['kick']) or k > 2: log('emitter', name, k, [round(v, 2) for v in mat['emit']])
        d, nn_ = max(mat['emit']), max(M.get('emitN', [0]))
        mt['night'] = nn_ / d if d > .02 else 0.0
        if bb[1] > 3.05 and szm < .02 and bb[5] - bb[2] > 3: mt['night'] *= .2      # the raft's uplight: off, but for its standby glow
    me.materials.append(mt)
    if mt['emit_default'] > 0: emit_mats.append(mt)
log('meshes', len(H['meshes']), 'receivers', list(recv_objs), 'emitters', len(emit_mats))

# ---------- world: the sky through two glazings, the street below ----------
w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True
wn = w.node_tree; bg = wn.nodes['Background']
tc = wn.nodes.new('ShaderNodeTexCoord'); sep = wn.nodes.new('ShaderNodeSeparateXYZ')
ramp = wn.nodes.new('ShaderNodeValToRGB')
wn.links.new(tc.outputs['Generated'], sep.inputs[0])
wn.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
cr = ramp.color_ramp
# Generated Z runs 0 (straight down) .. 1 (straight up) for the world
cr.elements[0].position = 0.46; cr.elements[0].color = (0.30, 0.29, 0.27, 1)    # street, pavement
cr.elements[1].position = 0.52; cr.elements[1].color = (0.84, 0.90, 0.96, 1)    # horizon
e3 = cr.elements.new(1.0); e3.color = (0.62, 0.70, 0.80, 1)                     # zenith
wn.links.new(ramp.outputs['Color'], bg.inputs['Color'])
SKY_STRENGTH = 2.3
bg.inputs['Strength'].default_value = SKY_STRENGTH

# ---------- lamps (three's real-time lights) ----------
REF = {'SpotLight': 1.9, 'PointLight': 1.2}
def add_lamp(L, lamps):
    col = L['color']; I = L['intensity']; D = L['distance']; dec = L['decay']
    if L['type'] == 'DirectionalLight':
        ld = bpy.data.lights.new('sun', 'SUN'); ld.energy = math.pi * I; ld.angle = math.radians(0.6)
        ob = bpy.data.objects.new('sun', ld)
        d = Vector(B(L['target'])) - Vector(B(L['pos']))
        ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    else:
        ref = 0.8 if (L['type'] == 'SpotLight' and L['pos'][1] > 3.0) else REF[L['type']]
        if I * max(col) < 0.2 or (D and D < 1.0): return            # laptop, jukebox: negligible
        att = (max(0.0, 1 - ref / D) ** dec) if D else 1.0
        P = 4 * math.pi ** 2 * ref ** 2 * I * att
        if L['type'] == 'SpotLight':
            ld = bpy.data.lights.new('spot', 'SPOT'); ld.spot_size = 2 * L['angle']; ld.spot_blend = L['penumbra']
            ob = bpy.data.objects.new('spot', ld)
            d = Vector(B(L['target'])) - Vector(B(L['pos']))
            ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        else:
            ld = bpy.data.lights.new('pt', 'POINT'); ob = bpy.data.objects.new('pt', ld)
        ld.energy = P; ld.shadow_soft_size = 0.05
        try: ld.use_soft_falloff = False
        except Exception: pass
    ld.color = col
    ob.location = B(L['pos']); sc.collection.objects.link(ob); lamps.append(ob)
lamps, lampsN = [], []
for L in H['lights']: add_lamp(L, lamps)
for L in H['lightsN']: add_lamp(L, lampsN)
log('lamps', [(o.data.type, round(o.data.energy, 1)) for o in lamps], 'night', [round(o.data.energy, 1) for o in lampsN])

# ---------- the counter's fluted front and ends: flat sheets, 11 mm out ----------
C = H['counter']; G_ = .011; CW, CD = C['x1'] - C['x0'], C['z1'] - C['z0']; CL = CW + 2 * CD
def quads(name, faces, mt):
    """faces: ((four three.js points), (four uv)), wound to face outwards"""
    me = bpy.data.meshes.new(name)
    me.from_pydata([B(p) for f in faces for p in f[0]], [], [tuple(range(i * 4, i * 4 + 4)) for i in range(len(faces))])
    uvl = me.uv_layers.new(name='LM')
    uvl.data.foreach_set('uv', np.array([q for f in faces for q in f[1]], np.float32).ravel())
    me.materials.append(mt); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); return ob
def sheet(ax, az, bx, bz, u0, u1):
    return (((ax, C['y0'], az), (bx, C['y0'], bz), (bx, C['y1'], bz), (ax, C['y1'], az)), ((u0, 0), (u1, 0), (u1, 1), (u0, 1)))
oak = bpy.data.materials.new('oak_front'); oak.use_nodes = True
oak.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.36, .225, .12, 1)
oak.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .6
recv_objs['counter'] = quads('RECV_counter', [
    sheet(C['x0'] - G_, C['z0'], C['x0'] - G_, C['z1'] + G_, 0, CD / CL),
    sheet(C['x0'] - G_, C['z1'] + G_, C['x1'] + G_, C['z1'] + G_, CD / CL, (CD + CW) / CL),
    sheet(C['x1'] + G_, C['z1'] + G_, C['x1'] + G_, C['z0'], (CD + CW) / CL, 1)], oak)

# ---------- light probes ----------
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
DIRS = [Vector(d).normalized() for d in [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1),(1,1,1),(-1,1,1),(1,-1,1),(1,1,-1),(-1,-1,1),(-1,1,-1),(1,-1,-1),(-1,-1,-1)]]
AX = [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]      # three.js axes, the order the shader reads
NX, NY, NZ = PN; PW, PH = NX * NZ, NY * 6
faces, valid = [], np.ones((NZ, NY, NX), bool)
for iz in range(NZ):
    for iy in range(NY):
        for ix in range(NX):
            p = [PLO[a] + (PHI[a] - PLO[a]) * i / (n - 1) for a, i, n in zip(range(3), (ix, iy, iz), PN)]
            back = near = 0
            for d in DIRS:      # inside a counter, a fridge, a table top: it sees the back of faces
                hit, loc, nrm_, *_ = sc.ray_cast(dg, Vector(B(p)), d)
                if hit and nrm_.dot(d) > 0: back += 1
                if hit and (loc - Vector(B(p))).length < .02: near += 1
            if back > 4 or near > 2: valid[iz, iy, ix] = False
            for f, n in enumerate(AX):
                n = Vector(n); t = Vector((0, 1, 0)) if abs(n.y) < .5 else Vector((1, 0, 0)); s_ = t.cross(n); c = Vector(p) + n * .001; e = .001
                tx, ty = ix + iz * NX, iy + f * NY
                pts = [c - s_ * e - t * e, c + s_ * e - t * e, c + s_ * e + t * e, c - s_ * e + t * e]
                faces.append(([tuple(q) for q in pts], [(tx / PW, ty / PH), ((tx + 1) / PW, ty / PH), ((tx + 1) / PW, (ty + 1) / PH), (tx / PW, (ty + 1) / PH)]))
white = bpy.data.materials.new('probe'); white.use_nodes = True
probes = quads('PROBES', faces, white)
np.save(os.path.join(OUT, 'probe_valid.npy'), valid)
log('probes', valid.size, 'inside something', int((~valid).sum()))

# ---------- bake targets ----------
R = H['room']; W_ = R['x1'] - R['x0']; D_ = R['z1'] - R['z0']; H_ = R['h']
PXM = 1024 * SCALE / max(W_, D_)                 # texels per metre
FLOOR_K = 1.5                                    # chair feet are 3 cm: the floor gets more
SIZES = {'floor': (W_ * FLOOR_K, D_ * FLOOR_K), 'ceiling': (W_, D_), 'backWall': (W_, H_), 'frontWall': (W_, H_),
         'leftWall': (D_, H_), 'shopWall': (D_, H_), 'counter': (CL * 1.6, (C['y1'] - C['y0']) * 1.6)}
imgs = {}
def target(k, ob, px, py):
    im = bpy.data.images.new('lm_' + k, px, py, alpha=False, float_buffer=True)
    mt = ob.data.materials[0]; nd = mt.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = im
    mt.node_tree.nodes.active = nd
    ob.data.uv_layers.active = ob.data.uv_layers['LM']
    imgs[k] = im
for k, ob in recv_objs.items(): target(k, ob, int(round(PXM * SIZES[k][0])), int(round(PXM * SIZES[k][1])))
target('probes', probes, PW, PH)

def read(k):
    im = imgs[k]; a = np.empty(im.size[0] * im.size[1] * 4, dtype=np.float32); im.pixels.foreach_get(a)
    return a.reshape(im.size[1], im.size[0], 4)[:, :, :3].copy()
def denoise(a):
    """Open Image Denoise, through the compositor (Cycles' own switch does nothing to a bake)"""
    h, w = a.shape[:2]
    s2 = bpy.data.scenes.get('dn')
    if not s2:
        s2 = bpy.data.scenes.new('dn'); s2.use_nodes = True; nt = s2.node_tree; nt.nodes.clear()
        i, d, c = nt.nodes.new('CompositorNodeImage'), nt.nodes.new('CompositorNodeDenoise'), nt.nodes.new('CompositorNodeComposite')
        d.use_hdr = True; nt.links.new(i.outputs[0], d.inputs[0]); nt.links.new(d.outputs[0], c.inputs[0])
        s2.render.image_settings.file_format = 'OPEN_EXR'; s2.render.image_settings.color_depth = '16'; s2.render.resolution_percentage = 100
    nd = next(n for n in s2.node_tree.nodes if n.type == 'IMAGE')
    im = bpy.data.images.new('dn_in', w, h, alpha=False, float_buffer=True)
    im.pixels.foreach_set(np.concatenate([a, np.ones((h, w, 1), np.float32)], 2).ravel()); im.update(); nd.image = im
    s2.render.resolution_x, s2.render.resolution_y = w, h
    f = os.path.join(OUT, 'dn.exr'); s2.render.filepath = f
    bpy.ops.render.render(write_still=True, scene='dn')
    o = bpy.data.images.load(f); r = np.empty(w * h * 4, np.float32); o.pixels.foreach_get(r)
    bpy.data.images.remove(o); bpy.data.images.remove(im); os.remove(f)
    return np.maximum(r.reshape(h, w, 4)[:, :, :3], 0)
def bake(filt, tag):
    if os.environ.get('GI_PASSES') and tag not in os.environ['GI_PASSES'].split(','): return
    for objs, spp, marg in ((list(recv_objs.values()), SAMPLES, 16), ([probes], PROBE_SAMPLES, 0)):
        bpy.ops.object.select_all(action='DESELECT')
        for ob in objs: ob.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        sc.cycles.samples = spp
        t = time.time()
        bpy.ops.object.bake(type='DIFFUSE', pass_filter=filt, margin=marg, use_clear=True)
        log('bake', tag, spp, '%.1fs' % (time.time() - t))
    t = time.time()
    for k in imgs:
        a = read(k)
        if k != 'probes' and not os.environ.get('GI_NODENOISE'): a = denoise(a)
        np.savez_compressed(os.path.join(OUT, k + '_' + tag + '.npz'), a=a.astype(np.float16))
    log('denoised, saved', tag, '%.1fs' % (time.time() - t))

# an emitter's strength may be wired (the key globe's top half, the LED modules): keep the wire
WIRES = {mt.name: [l.from_socket for l in mt.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].links] for mt in emit_mats}
def emitters(mode):
    for mt in emit_mats:
        s = mt.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
        for l in list(s.links): mt.node_tree.links.remove(l)
        s.default_value = {'off': 0.0, 'day': mt['emit_default'], 'night': mt['emit_default'] * mt.get('night', 0.0)}[mode]
        if mode == 'day' and WIRES[mt.name]: mt.node_tree.links.new(WIRES[mt.name][0], s)
def light(sky, em, on):
    bg.inputs['Strength'].default_value = SKY_STRENGTH if sky else 0.0
    emitters(em)
    for o in lamps + lampsN: o.hide_render = o not in on
D_I = {'DIRECT', 'INDIRECT'}
light(True, 'off', []); bake(D_I, 'sky')
light(False, 'day', []); bake(D_I, 'emit')
light(False, 'off', lamps); bake({'INDIRECT'}, 'lamp')
light(False, 'night', []); bake(D_I, 'emitN')
light(False, 'off', lampsN); bake({'INDIRECT'}, 'lampN')
log('components saved')
