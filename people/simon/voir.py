"""look at an npz: blender -b --python voir.py -- in.npz out.png [front,side,34,back,hand] (workbench, no light to set)"""
import bpy, sys, numpy as np, math
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]
D = np.load(a[0]); views = a[2].split(",")
bpy.ops.wm.read_factory_settings(use_empty=True)
for nm in (a[3].split(",") if len(a) > 3 else [""]):
    p = D[nm + "pos"]; t = D[nm + "tri"]
    me = bpy.data.meshes.new("m" + nm); me.from_pydata([(q[0], -q[2], q[1]) for q in p.tolist()], [], t.tolist()); me.update()
    for f in me.polygons: f.use_smooth = True
    o = bpy.data.objects.new("m" + nm, me); bpy.context.scene.collection.objects.link(o)
sc = bpy.context.scene; sc.render.engine = "BLENDER_WORKBENCH"; sc.display.shading.light = "STUDIO"
sc.display.shading.show_cavity = True; sc.display.shading.cavity_type = "BOTH"; sc.display.shading.color_type = "OBJECT"
sc.render.resolution_x = 640; sc.render.resolution_y = 800
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam
VW = {"front": ((0, .95, 0), 0, 5.2, 85), "side": ((0, .95, 0), 90, 5.2, 85), "34": ((0, .95, 0), 35, 5.2, 85), "back": ((0, .95, 0), 180, 5.2, 85),
      "tete": ((0, 1.63, .03), 0, 1.5, 135), "tete34": ((0, 1.63, .03), 35, 1.5, 135), "profil": ((0, 1.63, .03), 90, 1.5, 135),
      "main": ((.187, .80, -.03), -90, .8, 85), "main2": ((.187, .80, -.03), 90, .8, 85), "epaule": ((.0, 1.40, 0), 25, 1.6, 85), "epauledos": ((.0, 1.40, 0), 155, 1.6, 85)}
import os
fs = []
for v in views:
    c, az, dist, lens = VW[v]; az = math.radians(az)
    pos = Vector((c[0] + dist * math.sin(az), -(c[2] + dist * math.cos(az)), c[1])); cam.location = pos
    cam.rotation_euler = (Vector((c[0], -c[2], c[1])) - pos).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = lens; cam.data.clip_start = .01
    f = a[1].replace(".png", "_" + v + ".png"); sc.render.filepath = f; bpy.ops.render.render(write_still=True); fs.append(f)
print("[voir]", " ".join(fs))
