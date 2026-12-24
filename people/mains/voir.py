"""Pictures of the hands while they are made (mains.py -- voir, or exec'd from it)."""
import bpy
from mathutils import Vector, Matrix
def scene(w=700, h=640):
    sc = bpy.context.scene; sc.render.engine = "BLENDER_WORKBENCH"; sh = sc.display.shading; sh.light = "MATCAP"; sh.studio_light = "basic_1.exr"; sh.color_type = "OBJECT"; sh.show_cavity = False
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = "Standard"; sc.render.film_transparent = False; sc.display.render_aa = "16"
    if sc.world is None: sc.world = bpy.data.worlds.new("w")
    sc.world.color = (.18, .18, .19); return sc
def show(name, V, T, color=(.85, .68, .58, 1), wire=0., smooth=True, col=None):
    me = bpy.data.meshes.new(name); me.from_pydata([list(map(float, v)) for v in V], [], [list(map(int, t)) for t in T]); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.color = color
    for p in me.polygons: p.use_smooth = smooth
    if wire:
        o2 = o.copy(); o2.data = me.copy(); bpy.context.collection.objects.link(o2); m = o2.modifiers.new("w", "WIREFRAME"); m.thickness = wire; o2.color = (.05, .05, .05, 1); return [o, o2]
    return [o]
def shot(path, at, toward, size, up):
    """an orthographic picture of `at`, seen from the side `toward` points to"""
    sc = bpy.context.scene; cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = size; cam.clip_start = .001; k = bpy.data.objects.new("c", cam); bpy.context.collection.objects.link(k)
    z = Vector(toward).normalized(); x = Vector(up).cross(z).normalized(); y = z.cross(x); M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = Vector(at) + z * .5; k.matrix_world = M
    sc.camera = k; sc.render.filepath = path; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(k)
def pictures():
    for i, (V_, T_) in enumerate([(LODS[0]["P"], LODS[0]["T"]), (LODS[0]["F"], LODS[0]["T"]), (LODS[1]["P"], LODS[1]["T"])]):
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
        scene(700, 840); show("a", V_, T_, wire=.0001 if i != 1 else 0)
        for n, d in (("b", (1, 0, .25)), ("p", (-1, 0, .25))): shot(OUT + "/l%d%s.png" % (i, n), (0, -.08, 0), d, .27, (0, 1, 0))
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    scene(700, 420); show("a", LODS[0]["P"], LODS[0]["T"])
    for n, r in (("i", NAIL["M"][1]), ("t", NAIL["M"][0])): shot(OUT + "/z%s.png" % n, r["c"], r["n"] + r["s"] * .5, .045, -r["d"])
