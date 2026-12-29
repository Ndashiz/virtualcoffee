"""  blender -b -P voir.py -- NAME [view ...]     a look at a vehicle, in Cycles """
import bpy, sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forme import *
def bsdf(name, col, metal=0, rough=.5, coat=0, trans=0, alpha=1, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .03; b.inputs['Alpha'].default_value = alpha
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m
def put(m, mat, at=(0, 0, 0)):
    """our space (x forward, y up, z right) -> Blender's"""
    V = m.V + at; me = bpy.data.meshes.new('p'); me.from_pydata(np.c_[V[:, 0], -V[:, 2], V[:, 1]].tolist(), [], m.T.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if m.N is not None: me.normals_split_custom_set_from_vertices(np.c_[m.N[:, 0], -m.N[:, 2], m.N[:, 1]].tolist())
    o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat); return o
def studio(w=1100, h=620, s=40):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = d.type == 'METAL'
    sc.cycles.device = 'GPU'; sc.cycles.samples = s; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'AgX'; sc.render.image_settings.file_format = 'JPEG'
    W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; n = W.node_tree; k = n.nodes.new('ShaderNodeTexSky'); k.sky_type = 'NISHITA'; k.sun_elevation = math.radians(48); k.sun_rotation = math.radians(60); k.sun_intensity = .5; n.links.new(k.outputs[0], n.nodes['Background'].inputs[0]); n.nodes['Background'].inputs[1].default_value = .30
    put(M([(-40, 0, -40), (-40, 0, 40), (40, 0, 40), (40, 0, -40)], [(0, 1, 2), (0, 2, 3)]), bsdf('road', (.05, .05, .055), 0, .9))
    b1, b2 = bsdf('b1', (.32, .13, .09), 0, .9), bsdf('b2', (.55, .52, .46), 0, .9); wd = bsdf('wd', (.03, .04, .05), 0, .1)
    for i in range(12):
        for s_ in (-1, 1):
            x = -33 + i * 6; put(box((x, 0, s_ * 9 if s_ > 0 else -15), (x + 5.98, 7 + (i * 37 % 5), 15 if s_ > 0 else -9), 0).flat(), b1 if (i + s_) % 3 else b2)
            for j in range(2):
                for l in range(3): put(box((x + 1 + j * 2.4, 1 + l * 2.5, s_ * 8.97 - .02), (x + 2.2 + j * 2.4, 2.8 + l * 2.5, s_ * 8.97 + .02), 0).flat(), wd)
def shoot(path, eye, at, fov=35):
    sc = bpy.context.scene; c = bpy.data.objects.get('cam')
    if not c: c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(c); sc.camera = c
    e, a = Vector((eye[0], -eye[2], eye[1])), Vector((at[0], -at[2], at[1])); c.location = e; c.rotation_euler = (a - e).to_track_quat('-Z', 'Y').to_euler(); c.data.angle = math.radians(fov); sc.render.filepath = path; bpy.ops.render.render(write_still=True)
VIEWS = {'av': ((5.2, 1.5, 3.6), (.2, .62, 0), 36), 'ar': ((-5.2, 1.6, 3.6), (-.2, .66, 0), 36), 'cote': ((0, 1.0, 7.5), (0, .68, 0), 36), 'dessus': ((3.4, 4.2, 2.8), (0, .5, 0), 40),
 'nez': ((3.9, .95, 1.2), (1.6, .62, .35), 34), 'cul': ((-3.9, 1.05, 1.2), (-1.6, .72, .35), 34), 'roue': ((1.9, .5, 2.6), (1.15, .42, .8), 30), 'vitre': ((1.6, 1.35, 2.4), (.1, 1.05, 0), 40), 'face': ((7.5, .9, 0), (0, .7, 0), 24), 'dos': ((-7.5, .9, 0), (0, .7, 0), 24)}
